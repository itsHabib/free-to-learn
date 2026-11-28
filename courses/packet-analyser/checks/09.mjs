// Lesson 9 checks: the filter case table (expected/filters.tsv) by
// selected frames, parse errors by column, and the field-read gate on
// day.pcapng; MAC addresses in filters (transfer).
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import {
  COURSE, analyseFor, compareFields, expectedText, planColumns, fail,
  notWritten, SEE,
} from './common.mjs';
import { compareConv } from './07.mjs';

export const READ_FILTER = 'udp && dns.qry.name == "tide.harbour.test"';
export const READ_CAPTURE = 'day.pcapng';
// A tenth of 89,816: the field reads of an evaluator that reads every
// field of every packet of day.pcapng, as the reference decodes it
// (the course's own decoder reads 2,616 for READ_FILTER).
export const EAGER_REFERENCE = 89816;
export const READ_GATE = Math.floor(EAGER_REFERENCE / 10);

// Rows that need a transfer answer: arp.* fields come from lesson 3's,
// MAC comparisons from this lesson's ether type.
const ARP = /\barp\.\w/;
const MX = /\bdns\.mx\./;
const ETHER = /\beth\.(src|dst|addr)\s*(==|!=|<=|>=|<|>|\bin\b|\beq\b|\bne\b)/;
const PRECEDENCE = /(\bor\b|\|\|)[\s\S]*(\band\b|&&|\bnot\b|!(?!=))|(\band\b|&&|\bnot\b|!(?!=))[\s\S]*(\bor\b|\|\|)/;

export function rows() {
  return expectedText('filters.tsv').trim().split('\n').map((line, i) => {
    const [filter, capture, frames] = line.split('\t');
    return { line: i + 1, filter, capture, frames };
  });
}

const isError = (r) => r.frames.startsWith('error:');
const plain = (r) => ![ARP, MX, ETHER].some((x) => x.test(r.filter));

// Runs rows with the learner's filter; returns failures as diffs.
async function runRows(ctx, list) {
  const { compileFilter } = await ctx.peek('filter.mjs');
  const { FIELDS } = await ctx.peek('fields.mjs');
  const cache = new Map();
  const packetsOf = async (name) => {
    if (!cache.has(name)) cache.set(name, (await analyseFor(ctx, 8, name)).analysis.packets);
    return cache.get(name);
  };
  const diffs = [];
  for (const r of list) {
    const got = await runOne(compileFilter, FIELDS, r, packetsOf);
    if (got !== r.frames) diffs.push({ ...r, got });
  }
  return diffs;
}

async function runOne(compileFilter, FIELDS, r, packetsOf) {
  let test;
  try {
    test = compileFilter(r.filter, FIELDS);
  } catch (error) {
    if (/not written yet/.test(error.message)) throw error;
    if (error.col === undefined) throw error;
    return `error:${error.col}`;
  }
  if (isError(r)) return 'no error';
  const packets = await packetsOf(r.capture);
  return packets.filter(test).map((p) => p.number).join(',');
}

function short(frames) {
  const list = frames.split(',');
  if (frames === '' ) return '(no frames)';
  if (list.length <= 8) return frames;
  return `${list.slice(0, 8).join(',')},... (${list.length} frames)`;
}

function reportRows(diffs, total, extra = {}) {
  if (!diffs.length) return `${total} rows`;
  const d = diffs[0];
  const want = d.frames.startsWith('error:')
    ? `a parse error at column ${d.frames.slice(6)}` : short(d.frames);
  const got = d.got.startsWith('error:') ? `a parse error at column ${d.got.slice(6)}`
    : d.got === 'no error' ? 'no error' : short(d.got);
  return fail({ capture: d.capture, field: `filter ${d.filter}`,
    expected: want, got, more: diffs.length - 1,
    message: `${diffs.length} of ${total} rows differ`, ...extra });
}

const tableCase = (id, title, pick) => ({
  id, title, limitMs: 30000,
  async run(ctx) {
    const list = rows().filter(pick);
    return reportRows(await runRows(ctx, list), list.length);
  },
});

// How many times a filter reads packet.fields over a capture.
export async function countReads(compileFilter, FIELDS, packets, text) {
  let reads = 0;
  const watched = packets.map((p) => ({
    ...p,
    fields: new Proxy(p.fields, { get(t, k) { reads++; return t[k]; } }),
  }));
  const selected = watched.filter(compileFilter(text, FIELDS)).length;
  return { reads, selected };
}

// What an evaluator that reads every field of every packet reads.
// `leaveOut` drops the fields a pattern names.
export const eagerReads = (packets, { leaveOut = null } = {}) =>
  packets.reduce((n, p) => n + Object.keys(p.fields)
    .filter((k) => !leaveOut?.test(k)).length, 0);

// The fields only a new case decodes, lesson 3's ARP fields and lesson
// 8's MX fields. The wall leaves them out, so its count is the same
// whichever new cases a learner did.
export const NEW_CASE_FIELDS = /^arp\.|^dns\.mx\./;

// A tree with every grouping in parentheses, as examples/09-tree.mjs
// prints it.
function shape(node) {
  if (node.kind === 'not') return `(not ${shape(node.expr)})`;
  if (node.kind === 'test') return node.op ? `${node.field} ${node.op} ${node.value?.text}` : node.field;
  return `(${shape(node.left)} ${node.kind} ${shape(node.right)})`;
}

const GROUPING = [
  ['udp or tcp or arp', '((udp or tcp) or arp)'],
  ['udp and tcp and arp', '((udp and tcp) and arp)'],
];

const BOOLEAN = /\b(or|and|not)\b|\|\||&&|!(?!=)/;

// Precedence rows differ. Rows with no and, or or not at all test
// compare alone; rows that chain one operator test the loop's
// condition; when both pass, the mixing itself is wrong.
async function explainPrecedence(ctx, diffs, total) {
  const usable = (r) => !isError(r) && plain(r) && !PRECEDENCE.test(r.filter);
  const single = rows().filter((r) => usable(r) && !BOOLEAN.test(r.filter));
  const wrong = await runRows(ctx, single);
  if (wrong.length) {
    return reportRows(wrong, single.length, { see: SEE(9, 'Comparing typed values'),
      message: `compare is wrong first: ${wrong.length} of ${single.length} rows ` +
        'with no and, or or not differ' });
  }
  const chains = rows().filter((r) => usable(r) && BOOLEAN.test(r.filter));
  const broken = await runRows(ctx, chains);
  if (broken.length) {
    return reportRows(broken, chains.length, { see: SEE(9, 'Precedence climbing'),
      message: `parseExpr's loop is wrong first: rows with no and, or or not pass, ` +
        `but ${broken.length} of ${chains.length} that chain one operator differ. ` +
        'Look at the test that decides whether the loop takes the next operator' });
  }
  return reportRows(diffs, total);
}

export const cases = [
  {
    id: '9.precedence',
    title: 'filters mixing or with and or not: precedence',
    limitMs: 30000,
    async run(ctx) {
      const list = rows().filter((r) => !isError(r) && plain(r) && PRECEDENCE.test(r.filter));
      const diffs = await runRows(ctx, list);
      if (diffs.length) return explainPrecedence(ctx, diffs, list.length);
      // Every row selects the same frames whichever way a chain such
      // as `a or b or c` groups, so the grouping is read from the tree.
      const { parse } = await ctx.peek('filter.mjs');
      for (const [text, want] of GROUPING) {
        let got;
        try {
          got = shape(parse(text));
        } catch (error) {
          got = `an error: ${error.message}`;
        }
        if (got !== want) {
          fail({ capture: 'parse', field: `the tree of ${text}`, expected: want, got,
            message: 'a chain of one operator groups from the left: ' +
              'parseExpr parses each right side with prec + 1' });
        }
      }
      return `${list.length} rows, ${GROUPING.length} trees`;
    },
  },
  tableCase('9.compare', 'every other filter row: typed comparisons',
    (r) => !isError(r) && plain(r) && !PRECEDENCE.test(r.filter)),
  tableCase('9.errors', 'filters that must not parse: the column of the fault',
    (r) => isError(r) && plain(r)),
  {
    id: '9.reads',
    title: 'field reads at most a tenth of reading every field',
    limitMs: 30000,
    async run(ctx) {
      const { compileFilter } = await ctx.peek('filter.mjs');
      const { FIELDS } = await ctx.peek('fields.mjs');
      const { analysis } = await analyseFor(ctx, 8, READ_CAPTURE);
      const gate = READ_GATE;
      const eager = EAGER_REFERENCE;
      const { reads } = await countReads(compileFilter, FIELDS,
        analysis.packets, READ_FILTER);
      if (reads > gate) {
        fail({ capture: READ_CAPTURE, field: `field reads for ${READ_FILTER}`,
          expected: `at most ${gate.toLocaleString('en-US')} (a tenth of ${eager.toLocaleString('en-US')})`,
          got: reads.toLocaleString('en-US') });
      }
      return `${reads.toLocaleString('en-US')} reads, gate ${gate.toLocaleString('en-US')}`;
    },
  },
  {
    id: '9.day-fields',
    title: 'day.pcapng: every field of every lesson so far',
    limitMs: 30000,
    async run(ctx) {
      const { analysis } = await analyseFor(ctx, 8, READ_CAPTURE);
      const columns = planColumns(9, READ_CAPTURE).filter((c) => !ARP.test(c));
      return compareFields(READ_CAPTURE, analysis.packets, columns,
        expectedText(`${READ_CAPTURE}.fields.tsv`));
    },
  },
  {
    id: '9.day-conv',
    title: 'day.pcapng: the conversation table',
    limitMs: 30000,
    async run(ctx) {
      const { conversations } = await ctx.peek('conv.mjs');
      const { analysis } = await analyseFor(ctx, 8, READ_CAPTURE);
      return compareConv(READ_CAPTURE, conversations(analysis.packets));
    },
  },
  {
    id: '9.t.mac',
    transfer: true,
    title: 'MAC addresses through peek\'s own filter: ==, ranges and in { }',
    limitMs: 30000,
    async run(ctx) {
      // The two lines added to peek/filter.mjs are part of the answer:
      // the rows run through peek's TYPES, and peek itself runs once.
      const filter = await ctx.peek('filter.mjs');
      if (!filter.TYPES?.ether) {
        throw notWritten('ether', 'peek/filter.mjs has no ether entry in TYPES; ' +
          'add the two lines the lesson gives');
      }
      const list = rows().filter((r) => ETHER.test(r.filter) && !ARP.test(r.filter));
      const diffs = await runRows(ctx, list);
      if (diffs.some((d) => /cannot compare ether/.test(d.got))) {
        throw notWritten('ether', 'peek cannot compare ether fields yet');
      }
      reportRows(diffs, list.length);
      const row = list.find((r) => /^eth\.src in \{[^.]*\}$/.test(r.filter));
      const r = spawnSync(process.execPath, [join(ctx.work, 'peek/peek.mjs'),
        join(COURSE, 'captures', row.capture), row.filter],
      { encoding: 'utf8', timeout: 25000, maxBuffer: 64 * 1024 * 1024 });
      const got = (r.stdout ?? '').split('\n').map((l) => /^\s*(\d+)\s/.exec(l)?.[1])
        .filter(Boolean).join(',');
      if (r.status !== 0 || got !== row.frames) {
        fail({ capture: row.capture, field: `node peek/peek.mjs ${row.capture} '${row.filter}'`,
          expected: short(row.frames),
          got: r.status !== 0 ? `exit ${r.status}: ${(r.stderr ?? '').trim().split('\n')[0]}` : short(got) });
      }
      return `${list.length} rows, and peek on one`;
    },
  },
  {
    id: '9.t.arp-rows',
    transfer: true,
    title: 'filters on ARP fields (they need lesson 3\'s arp)',
    limitMs: 30000,
    async run(ctx) {
      const text = ctx.text('peek/layers.mjs');
      if (/return null; \/\/ not written yet: lesson 3/.test(text)) {
        throw notWritten('arp', 'the function arp in peek/layers.mjs is ' +
          'lesson 3\'s new case, which these rows need. Write it as lesson 3, ' +
          '"Use it on a new case", says, and check it with ' +
          'node lab.mjs check project 3 --transfer');
      }
      const list = rows().filter((r) => ARP.test(r.filter) && !ETHER.test(r.filter));
      return reportRows(await runRows(ctx, list), list.length);
    },
  },
  {
    id: '9.t.mx-rows',
    transfer: true,
    title: 'filters on MX fields (they need lesson 8\'s MX records)',
    limitMs: 30000,
    async run(ctx) {
      if (!/^\s*15:/m.test(ctx.text('peek/dns.mjs'))) {
        throw notWritten('MX', 'dns.mjs has no RDATA entry for type 15');
      }
      const list = rows().filter((r) => MX.test(r.filter));
      return reportRows(await runRows(ctx, list), list.length);
    },
  },
];
