// HTTP/1.1 (RFC 9112): the decoder for TCP port 80.
//
// HTTP runs over a byte stream, not over packets. One segment can
// hold the end of one request and the start of the next, and one
// header block can arrive in two segments, so this decoder reads a
// direction's rebuilt bytes and finds where each message ends.
//
// A message is a start line, header fields, an empty line, and a
// body whose length the headers decide. Field names follow
// Wireshark 4.6, except `peek.http.body_sha256`, which is peek's own.
import { createHash } from 'node:crypto';

export const FIELDS = {
  http: { type: 'proto', title: 'Hypertext Transfer Protocol' },
  'http.request': { type: 'bool', title: 'Request' },
  'http.response': { type: 'bool', title: 'Response' },
  'http.request.method': { type: 'string', title: 'Request Method' },
  'http.request.uri': { type: 'string', title: 'Request URI' },
  'http.request.version': { type: 'string', title: 'Request Version' },
  'http.host': { type: 'string', title: 'Host' },
  'http.response.code': { type: 'uint', title: 'Status Code' },
  'http.response.phrase': { type: 'string', title: 'Response Phrase' },
  'http.content_length': { type: 'uint', title: 'Content length' },
  'http.content_type': { type: 'string', title: 'Content-Type' },
  'http.transfer_encoding': {
    type: 'string',
    title: 'Transfer-Encoding',
  },
  'peek.http.body_sha256': {
    type: 'string',
    title: 'SHA-256 of the body, transfer coding removed',
  },
};

export const decoder = {
  name: 'http',
  udp: [],
  tcp: [80],
  stream: (bytes) => messages(bytes),
};

const CR = 0x0d;
const LF = 0x0a;

// region: messages
// Splits one direction of a connection into messages. Each entry
// says which stream bytes [start, end) the message took and holds
// its fields. A short framed message is left out. For a body
// delimited by a close, the capture's tail is provisional.
export function messages(bytes) {
  const out = [];
  let at = skipEmptyLines(bytes, 0);
  while (at < bytes.length) {
    const headEnd = blockEnd(bytes, at);
    if (headEnd < 0) break; // the header block is not complete yet
    const head = parseHead(bytes, at, headEnd);
    const body = bodyLength(head, bytes, headEnd);
    if (body === null) break; // nor is the body
    const end = headEnd + body.length;
    out.push({ start: at, end, fields: fieldsOf(head, bytes, body) });
    at = skipEmptyLines(bytes, end);
  }
  return out;
}
// endregion: messages

// region: bodyLength
// Where the body of the message whose header block ends at `at` lies
// (RFC 9112 section 6). Returns `length`, the bytes the body takes in
// the stream, and `parts`, the [from, to) ranges holding its content
// with any chunked framing left out. Returns null when the stream
// so far ends inside an explicitly framed body.
export function bodyLength(head, bytes, at) {
  const { code, headers } = head;
  // 1xx, 204 and 304 responses never have a body. (A request has no
  // code, and `undefined < 200` is false.)
  if (code < 200 || code === 204 || code === 304) {
    return { length: 0, parts: [] };
  }
  if (!isChunked(headers)) {
    let size = headers['content-length'];
    // With no length a response runs until the connection closes,
    // and a request has no body.
    if (size === undefined) size = code ? bytes.length - at : 0;
    if (at + size > bytes.length) return null;
    return { length: size, parts: [[at, at + size]] };
  }
  // Chunked: a size line in hexadecimal, that many bytes and CRLF,
  // until a chunk of size 0; then trailer fields and an empty line.
  const parts = [];
  let pos = at;
  for (;;) {
    const eol = lineEnd(bytes, pos);
    if (eol < 0) return null;
    const size = chunkSize(bytes, pos, eol);
    pos = eol + 2;
    if (size === 0) break;
    if (pos + size + 2 > bytes.length) return null;
    if (!isCrlf(bytes, pos + size)) throw chunkError(pos + size);
    parts.push([pos, pos + size]);
    pos += size + 2;
  }
  const end = blockEnd(bytes, pos);
  return end < 0 ? null : { length: end - at, parts };
}
// endregion: bodyLength

// The chunk size at the start of the line [from, eol): hexadecimal
// digits, optionally followed by ";" and chunk extensions.
function chunkSize(bytes, from, eol) {
  const digits = /^[0-9A-Fa-f]+/.exec(latin1(bytes, from, eol));
  if (!digits) throw chunkError(from);
  return parseInt(digits[0], 16);
}

function chunkError(at) {
  return new Error(`HTTP chunk framing broken at stream byte ${at}`);
}

// A transfer coding list ending in "chunked" means chunked framing,
// and it wins over any Content-Length (RFC 9112 section 6.3).
function isChunked(headers) {
  const coding = headers['transfer-encoding'] ?? '';
  return /(^|,)\s*chunked\s*$/i.test(coding);
}

// region: parseHead
// The start line and header fields in bytes [at, end). A start line
// beginning "HTTP/" is a status line; anything else is a request.
// Header names are case-insensitive, so they are kept in lowercase.
function parseHead(bytes, at, end) {
  const lines = latin1(bytes, at, end - 4).split('\r\n');
  const head = startLine(lines[0], at);
  for (const line of lines.slice(1)) {
    const colon = line.indexOf(':');
    if (colon < 1) throw headError(`header line "${line}"`, at);
    const name = line.slice(0, colon).toLowerCase();
    const value = line.slice(colon + 1).trim();
    // A repeated field is one list (RFC 9110 section 5.3).
    const before = head.headers[name];
    head.headers[name] = before ? `${before}, ${value}` : value;
  }
  checkLength(head, at);
  return head;
}
// endregion: parseHead

// method SP request-target SP version; a method is a token.
const REQUEST_LINE = /^([\w!#$%&'*+.^`|~-]+) (\S+) (HTTP\/\d\.\d)$/;

function startLine(line, at) {
  const status = /^(HTTP\/\d\.\d) (\d{3}) ?(.*)$/.exec(line);
  if (status) {
    const [, version, code, phrase] = status;
    return { version, code: Number(code), phrase, headers: {} };
  }
  const parts = REQUEST_LINE.exec(line);
  if (!parts) throw headError(`start line "${line}"`, at);
  const [, method, uri, version] = parts;
  return { method, uri, version, headers: {} };
}

// Content-Length must be one decimal number; it becomes a number here
// so that bodyLength can add it to an offset.
function checkLength(head, at) {
  const text = head.headers['content-length'];
  if (text === undefined) return;
  if (!/^\d+$/.test(text)) {
    throw headError(`Content-Length "${text}"`, at);
  }
  head.headers['content-length'] = Number(text);
}

function headError(what, at) {
  return new Error(`HTTP message at stream byte ${at}: bad ${what}`);
}

// The fields Wireshark shows for one message, plus the body's hash.
function fieldsOf(head, bytes, body) {
  const fields = {}; // the pipeline adds `http` itself
  const set = (name, value) => {
    if (value !== undefined) fields[name] = [value];
  };
  const h = head.headers;
  if (head.method) {
    set('http.request', true);
    set('http.request.method', head.method);
    set('http.request.uri', head.uri);
    set('http.request.version', head.version);
  } else {
    set('http.response', true);
    set('http.response.code', head.code);
    set('http.response.phrase', head.phrase);
  }
  set('http.host', h.host);
  set('http.content_length', h['content-length']);
  set('http.content_type', h['content-type']);
  set('http.transfer_encoding', h['transfer-encoding']);
  if (body.parts.some(([from, to]) => to > from)) {
    set('peek.http.body_sha256', sha256(bytes, body.parts));
  }
  return fields;
}

function sha256(bytes, parts) {
  const hash = createHash('sha256');
  for (const [from, to] of parts) hash.update(bytes.subarray(from, to));
  return hash.digest('hex');
}

// ------------------------------------------------------------ bytes

const latin1 = (b, from, to) =>
  String.fromCharCode(...b.subarray(from, to));

const isCrlf = (b, at) => b[at] === CR && b[at + 1] === LF;

// The offset of the next CRLF at or after `from`, or -1.
function lineEnd(bytes, from) {
  for (let i = from; i + 1 < bytes.length; i++) {
    if (isCrlf(bytes, i)) return i;
  }
  return -1;
}

// The offset just after the first empty line at or after `from`: the
// end of a header block or of a trailer section. -1 if none yet.
function blockEnd(bytes, from) {
  let pos = from;
  for (;;) {
    const eol = lineEnd(bytes, pos);
    if (eol < 0) return -1;
    if (eol === pos) return eol + 2;
    pos = eol + 2;
  }
}

// Empty lines before a message are ignored (RFC 9112 section 2.2).
function skipEmptyLines(bytes, from) {
  let at = from;
  while (isCrlf(bytes, at)) at += 2;
  return at;
}
