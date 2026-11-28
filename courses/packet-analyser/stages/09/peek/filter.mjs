// Display filters: the subset of Wireshark's filter language peek
// implements, with Wireshark's meaning (the wireshark-filter manual,
// version 4.6).
//
//   tcp.port == 80 && ip.src == 192.0.2.10
//   dns.qry.name contains "harbour" or not udp
//   ip.dst in { 192.0.2.0/24, 198.51.100.20 }
//
// Text becomes a filter in three steps: `lex` cuts it into tokens,
// the parser builds a tree, and `typecheck` checks every field and
// literal against the field table and converts each literal once.
// The result is a function from a packet to true or false.
//
// The rules that matter, all from the manual:
// - `not` binds tighter than `and`, and `and` tighter than `or`;
//   `and` and `or` group from the left.
// - A field can occur several times in one packet (`ip.addr` is both
//   addresses). `==` and the other comparisons hold when any
//   occurrence matches. `!=` is the negation of `==`: it holds when
//   every occurrence differs (the meaning since Wireshark 3.6).
// - Each comparison first tests that the field exists, so on a packet
//   without the field it is false, `!=` included. `tcp.port != 80`
//   is false on a UDP packet, and `!(tcp.port == 80)` is true.
// - A field name alone is that existence test: `dns.flags.response`
//   holds for every DNS message, queries included.
//
// Not in the subset, and refused with an error saying so: `xor`,
// slices (`eth.src[0:3]`), `matches`, arithmetic, functions, and
// comparing a field with another field.

export class FilterError extends Error {
  constructor(col, message) {
    super(message);
    this.name = 'FilterError';
    this.col = col; // 1-based column of the offending text
  }
}

// ------------------------------------------------------------ lexer

// Words cover field names, keywords, numbers and addresses:
// letters, digits and `_ . : / -`. A word stops before `..` so that
// `80..90` is a range.
const WORD = /[\w.:/-]/;

const KEYWORDS = {
  and: 'and', or: 'or', not: 'not', in: 'in', contains: 'contains',
  eq: '==', ne: '!=', lt: '<', le: '<=', gt: '>', ge: '>=',
};

// Longest first, so `<=` is read before `<`.
const SYMBOLS = [
  ['&&', 'and'], ['||', 'or'], ['==', '=='], ['!=', '!='],
  ['<=', '<='], ['>=', '>='], ['..', '..'], ['!', 'not'],
  ['<', '<'], ['>', '>'], ['(', '('], [')', ')'], ['{', '{'],
  ['}', '}'], [',', ','],
];

const OUTSIDE = {
  xor: '"xor" is not in peek\'s filter subset',
  '^^': '"^^" (xor) is not in peek\'s filter subset',
  matches: '"matches" is not in peek\'s filter subset',
  '~': '"~" (matches) is not in peek\'s filter subset',
  '[': 'slices are not in peek\'s filter subset',
  arithmetic: 'arithmetic is not in peek\'s filter subset',
};
OUTSIDE['-'] = OUTSIDE.arithmetic; // alone, not inside a word
OUTSIDE['/'] = OUTSIDE.arithmetic;

// region: lex
// Cuts the filter text into tokens: { kind, text, col }. `kind` is
// the operator for symbols and keywords (`&&` and `and` are both
// 'and'), or 'word', 'string', and 'end' after the last token.
export function lex(text) {
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const col = i + 1;
    if (/\s/.test(text[i])) {
      i++;
      continue;
    }
    if (text[i] === '"') {
      const { value, end } = readString(text, i);
      tokens.push({ kind: 'string', text: value, col });
      i = end;
      continue;
    }
    const symbol = SYMBOLS.find(([s]) => text.startsWith(s, i));
    if (symbol) {
      tokens.push({ kind: symbol[1], text: symbol[0], col });
      i += symbol[0].length;
      continue;
    }
    const end = wordEnd(text, i);
    if (end === i) throw outside(text, i);
    tokens.push(word(text.slice(i, end), col));
    i = end;
  }
  tokens.push({ kind: 'end', text: '', col: text.length + 1 });
  return tokens;
}
// endregion: lex

function wordEnd(text, from) {
  let i = from;
  while (i < text.length && WORD.test(text[i])) {
    if (text.startsWith('..', i)) break;
    i++;
  }
  return i;
}

function word(text, col) {
  if (OUTSIDE[text]) throw new FilterError(col, OUTSIDE[text]);
  return { kind: KEYWORDS[text] ?? 'word', text, col };
}

// A character no token can start with.
function outside(text, i) {
  const two = text.slice(i, i + 2);
  if (OUTSIDE[two]) return new FilterError(i + 1, OUTSIDE[two]);
  if (OUTSIDE[text[i]]) return new FilterError(i + 1, OUTSIDE[text[i]]);
  if ('+*%'.includes(text[i])) {
    return new FilterError(i + 1, OUTSIDE.arithmetic);
  }
  return new FilterError(i + 1, `unexpected character "${text[i]}"`);
}

const ESCAPES = { '"': '"', '\\': '\\', n: '\n', r: '\r', t: '\t' };

// A double-quoted string starting at `from`, with the escapes
// \" \\ \n \r \t and \xNN.
function readString(text, from) {
  let value = '';
  let i = from + 1;
  while (i < text.length && text[i] !== '"') {
    if (text[i] !== '\\') {
      value += text[i++];
      continue;
    }
    const hex = /^x([0-9A-Fa-f]{2})/.exec(text.slice(i + 1, i + 4));
    const plain = ESCAPES[text[i + 1]];
    if (!hex && plain === undefined) {
      throw new FilterError(i + 1, `unknown escape "\\${text[i + 1]}"`);
    }
    value += hex ? String.fromCharCode(parseInt(hex[1], 16)) : plain;
    i += hex ? 4 : 2;
  }
  if (i >= text.length) throw new FilterError(from + 1, 'unclosed "');
  return { value, end: i + 1 };
}

// ------------------------------------------------------------ parser

// Binding power of the binary operators: a higher number binds
// tighter. `not` binds tighter still; parseUnary handles it.
const PRECEDENCE = { or: 1, and: 2 };

const RELATIONS = new Set([
  '==', '!=', '<', '<=', '>', '>=', 'contains',
]);

// Trees: { kind: 'or'|'and', left, right }, { kind: 'not', expr },
// and { kind: 'test', field, col, op?, value? | items? }.
class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.at = 0;
  }

  peek() {
    return this.tokens[this.at];
  }

  next() {
    return this.tokens[this.at++];
  }

  expect(kind, wanted) {
    const token = this.next();
    if (token.kind !== kind) throw unexpected(token, wanted);
    return token;
  }

  // region: parseExpr
  // Precedence climbing. Reads one operand, then keeps absorbing
  // binary operators that bind at least as tightly as `minPrec`. The
  // right operand is parsed with `prec + 1`, so an operator of the
  // same strength is left for this loop: `a or b or c` groups as
  // `(a or b) or c`, and `a or b and c` as `a or (b and c)`.
  parseExpr(minPrec) {
    let left = this.parseUnary();
    for (;;) {
      const op = this.peek().kind;
      const prec = PRECEDENCE[op];
      if (prec === undefined || prec < minPrec) return left;
      this.next();
      const right = this.parseExpr(prec + 1);
      left = { kind: op, left, right };
    }
  }
  // endregion: parseExpr

  // `not` applies to the smallest thing after it: `not a and b` is
  // `(not a) and b`, and `not tcp.port == 80` is
  // `not (tcp.port == 80)`.
  parseUnary() {
    if (this.peek().kind === 'not') {
      this.next();
      return { kind: 'not', expr: this.parseUnary() };
    }
    if (this.peek().kind !== '(') return this.parseTest();
    this.next();
    const inner = this.parseExpr(1);
    this.expect(')', '")"');
    return inner;
  }

  // A field alone, a field compared with a value, or `field in {...}`.
  parseTest() {
    const field = this.expect('word', 'a field name');
    const node = { kind: 'test', field: field.text, col: field.col };
    const op = this.peek();
    if (op.kind === 'in') {
      this.next();
      return { ...node, op: 'in', items: this.parseSet() };
    }
    if (!RELATIONS.has(op.kind)) return node;
    this.next();
    const value = this.parseValue();
    return { ...node, op: op.kind, opCol: op.col, value };
  }

  parseValue() {
    const token = this.next();
    if (token.kind === 'word' || token.kind === 'string') return token;
    throw unexpected(token, 'a value');
  }

  // { item, item, ... } where an item is a value or a range lo..hi.
  parseSet() {
    this.expect('{', '"{"');
    const items = [this.parseItem()];
    while (this.peek().kind === ',') {
      this.next();
      items.push(this.parseItem());
    }
    this.expect('}', '"," or "}"');
    return items;
  }

  parseItem() {
    const lo = this.parseValue();
    if (this.peek().kind !== '..') return { lo };
    this.next();
    return { lo, hi: this.parseValue() };
  }
}

function unexpected(token, wanted) {
  if (token.kind === 'end') {
    return new FilterError(token.col, `expected ${wanted} at the end`);
  }
  const why = `expected ${wanted}, found ${shown(token)}`;
  return new FilterError(token.col, why);
}

function shown(token) {
  return token.kind === 'string' ? `"${token.text}"` : token.text;
}

// ------------------------------------------------------------ types

// What each field type allows. `literal` reads a value from the
// filter text (a word or a quoted string) and returns its key;
// `key` turns a field's value into the same kind of key, so that
// one comparison works for every type. IP and MAC addresses become
// BigInts: compared as text, "10.0.0.10" would sort before
// "10.0.0.9".
export const TYPES = {
  uint: { literal: (t) => integer(t, false), key: same, order: true },
  int: { literal: (t) => integer(t, true), key: same, order: true },
  bool: { literal: boolean, key: same },
  ipv4: { literal: ipv4Literal, key: ipv4Key, order: true },
  ipv6: { literal: ipv6Literal, key: ipv6Key, order: true },
  string: { literal: quoted, key: same, order: true, contains: true },
  bytes: { literal: bytesLiteral, key: bytesKey, order: true,
    contains: true },
  time: { literal: seconds, key: same, order: true },
  proto: { literal: null }, // a protocol can only be tested for
};

// region: typecheck
// Checks the tree against the field table and returns a tree whose
// tests carry what evaluation needs: the field's key function and
// the literal already converted. Errors name the column of the
// offending field, operator or value.
export function typecheck(node, fields) {
  if (node.kind !== 'test') {
    const out = { ...node };
    for (const part of ['left', 'right', 'expr']) {
      if (node[part]) out[part] = typecheck(node[part], fields);
    }
    return out;
  }
  const info = fields[node.field];
  if (!info) {
    throw new FilterError(node.col, `unknown field "${node.field}"`);
  }
  const type = TYPES[info.type];
  if (!node.op) return { kind: 'test', field: node.field };
  if (!type) {
    const why = `peek cannot compare ${info.type} fields yet`;
    throw new FilterError(node.col, why);
  }
  if (!type.literal) {
    const why = `${node.field} is a protocol: test it alone`;
    throw new FilterError(node.col, why);
  }
  allowed(node, info.type, type);
  const literal = node.op === 'in'
    ? { items: node.items.map((item) => setItem(item, type, info)) }
    : convert(node.value, type, info);
  const equality = node.op === '==' || node.op === '!=';
  if (literal.bits !== undefined && !equality) {
    throw new FilterError(node.value.col, 'a subnet needs == or !=');
  }
  return { kind: 'test', field: node.field, op: node.op,
    key: type.key, literal };
}
// endregion: typecheck

function allowed(node, typeName, type) {
  const ordered = ['<', '<=', '>', '>='].includes(node.op);
  if (ordered && !type.order) {
    const why = `${node.field} (${typeName}) cannot be ordered`;
    throw new FilterError(node.opCol, why);
  }
  if (node.op === 'contains' && !type.contains) {
    const why = `${node.field} (${typeName}) cannot use "contains"`;
    throw new FilterError(node.opCol, why);
  }
}

function setItem(item, type, info) {
  const lo = convert(item.lo, type, info);
  if (!item.hi) return { lo };
  const hi = convert(item.hi, type, info);
  if (!type.order || lo.bits !== undefined || hi.bits !== undefined) {
    throw new FilterError(item.lo.col, 'this range cannot be ordered');
  }
  return { lo, hi };
}

// Converts one value token; a conversion error gets the token's column.
function convert(token, type, info) {
  try {
    return type.literal(token);
  } catch (err) {
    const why = `${shown(token)} is not a valid ${info.type}: ` +
      err.message;
    throw new FilterError(token.col, why);
  }
}

// ------------------------------------------------------------ literals

function same(value) {
  return value;
}

function bare(token, what) {
  if (token.kind !== 'string') return token.text;
  throw new Error(`write ${what} without quotes`);
}

// Decimal, hex (0x1f), octal (017) or binary (0b101), as in
// Wireshark; a minus sign only for signed fields.
function integer(token, signed) {
  const text = bare(token, 'a number');
  const negative = text.startsWith('-');
  const digits = negative ? text.slice(1) : text;
  if (negative && !signed) throw new Error('it cannot be negative');
  const octal = /^0[0-7]+$/.test(digits);
  const plain = /^(0x[0-9a-f]+|0b[01]+|0|[1-9]\d*)$/i.test(digits);
  if (!octal && !plain) throw new Error('expected an integer');
  const value = octal ? parseInt(digits, 8) : Number(digits);
  return { key: negative ? -value : value };
}

function boolean(token) {
  const text = bare(token, 'true or false').toLowerCase();
  if (text === 'true') return { key: true };
  if (text === 'false') return { key: false };
  if (/^\d+$/.test(text)) return { key: Number(text) !== 0 };
  throw new Error('expected true, false or a number');
}

// frame.time_epoch: seconds since 1970 with up to nine decimals,
// kept as BigInt nanoseconds like the field's value.
function seconds(token) {
  const match = /^(\d+)(?:\.(\d{1,9}))?$/.exec(bare(token, 'seconds'));
  if (!match) throw new Error('expected seconds like 1764000000.25');
  const fraction = (match[2] ?? '').padEnd(9, '0');
  return { key: BigInt(match[1]) * 1_000_000_000n + BigInt(fraction) };
}

function quoted(token) {
  if (token.kind !== 'string') throw new Error('put text in "quotes"');
  return { key: token.text };
}

// An address with an optional /bits prefix length.
function withPrefix(token, width, parse) {
  const [addr, bits, extra] = bare(token, 'an address').split('/');
  if (extra !== undefined) throw new Error('more than one "/"');
  const key = parse(addr);
  if (bits === undefined) return { key };
  if (!/^\d+$/.test(bits) || Number(bits) > width) {
    throw new Error(`prefix length must be 0 to ${width}`);
  }
  return { key, bits: Number(bits), width };
}

function ipv4Literal(token) {
  return withPrefix(token, 32, ipv4Key);
}

function ipv6Literal(token) {
  return withPrefix(token, 128, ipv6Key);
}

// "192.0.2.10" → 3221226010n.
function ipv4Key(text) {
  const parts = text.split('.');
  const octet = (p) => /^\d{1,3}$/.test(p) && Number(p) <= 255;
  if (parts.length !== 4 || !parts.every(octet)) {
    throw new Error('expected four numbers 0 to 255');
  }
  return parts.reduce((n, p) => (n << 8n) | BigInt(p), 0n);
}

// "2001:db8::1" → a 128-bit BigInt.
function ipv6Key(text) {
  const halves = text.split('::');
  const groups = (s) => (s ? s.split(':') : []);
  const head = groups(halves[0]);
  const tail = groups(halves[1]);
  const fill = 8 - head.length - tail.length;
  const all = [...head, ...Array(Math.max(fill, 0)).fill('0'), ...tail];
  const valid = all.every((g) => /^[0-9a-f]{1,4}$/i.test(g));
  const shaped = halves.length === 1 ? fill === 0 : fill >= 1;
  if (halves.length > 2 || !valid || !shaped || all.length !== 8) {
    throw new Error('expected eight groups of hex digits');
  }
  return all.reduce((n, g) => (n << 16n) | BigInt(`0x${g}`), 0n);
}

// Bytes compare as lowercase hex pairs joined by ":", so `contains`
// on the text finds whole bytes: a pair never straddles a ":".
function bytesLiteral(token) {
  if (token.kind === 'string') {
    return { key: bytesKey(new TextEncoder().encode(token.text)) };
  }
  if (!/^[0-9a-f]{2}([:.-]?[0-9a-f]{2})*$/i.test(token.text)) {
    throw new Error('expected hex bytes like 47:45:54');
  }
  const pairs = token.text.replace(/[:.-]/g, '').match(/../g);
  return { key: pairs.join(':').toLowerCase() };
}

function bytesKey(value) {
  if (typeof value === 'string') return value.toLowerCase();
  const pair = (b) => b.toString(16).padStart(2, '0');
  return Array.from(value, pair).join(':');
}

// ------------------------------------------------------- evaluation

// region: compare
// Does a comparison hold for one field? `keys` holds every occurrence
// of the field in the packet, already turned into keys; `literal` is
// { key }, { key, bits, width } for a subnet, or { items } for `in`,
// where each item is { lo } or a range { lo, hi }.
export function compare(op, keys, literal) {
  // The existence test: no occurrence, no comparison holds.
  if (keys.length === 0) return false;
  // != is the negation of ==: no occurrence is equal.
  if (op === '!=') return !compare('==', keys, literal);
  // Equal, or for a subnet: the first `bits` bits agree.
  const equal = (key, lit) => {
    if (lit.bits === undefined) return key === lit.key;
    return (key ^ lit.key) >> BigInt(lit.width - lit.bits) === 0n;
  };
  const inSet = (key) => literal.items.some(({ lo, hi }) =>
    hi ? lo.key <= key && key <= hi.key : equal(key, lo));
  // Every other comparison holds if any occurrence satisfies it.
  return keys.some((key) => {
    switch (op) {
      case '==': return equal(key, literal);
      case '<': return key < literal.key;
      case '<=': return key <= literal.key;
      case '>': return key > literal.key;
      case '>=': return key >= literal.key;
      case 'contains': return key.includes(literal.key);
      case 'in': return inSet(key);
      default: throw new Error(`compare: unknown operator ${op}`);
    }
  });
}
// endregion: compare

// region: evaluate
// JavaScript's || and && stop as soon as the answer is known, so a
// field is read only when the filter needs it.
function evaluate(node, packet) {
  switch (node.kind) {
    case 'or':
      return evaluate(node.left, packet) ||
        evaluate(node.right, packet);
    case 'and':
      return evaluate(node.left, packet) &&
        evaluate(node.right, packet);
    case 'not':
      return !evaluate(node.expr, packet);
    default:
      return test(node, packet);
  }
}

// The only place a packet's fields are read.
function test(node, packet) {
  const values = packet.fields[node.field] ?? [];
  if (!node.op) return values.length > 0;
  return compare(node.op, values.map(node.key), node.literal);
}
// endregion: evaluate

// region: compileFilter
// Filter text → (packet) => boolean. Throws FilterError on a filter
// that does not parse or does not typecheck against `fields`.
export function compileFilter(text, fields) {
  const checked = typecheck(parse(text), fields);
  return (packet) => evaluate(checked, packet);
}
// endregion: compileFilter

// Filter text → the tree, before type checking.
export function parse(text) {
  const parser = new Parser(lex(text));
  const tree = parser.parseExpr(1);
  parser.expect('end', 'an operator or the end');
  return tree;
}
