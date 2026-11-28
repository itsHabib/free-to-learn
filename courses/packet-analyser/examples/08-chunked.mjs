// bodyLength on a small chunked response: where its body ends in the
// stream and which byte ranges hold content. Uses stages/08/peek.
//
//   node examples/08-chunked.mjs > examples/08-chunked.txt
import { TextEncoder } from 'node:util';
import { bodyLength } from '../stages/08/peek/http.mjs';

// region: chunked
const head = { code: 200, headers: { 'transfer-encoding': 'chunked' } };
const body =
  '1a\r\nabcdefghijklmnopqrstuvwxyz\r\n' +
  '3;src=quay\r\nend\r\n0\r\n\r\n';
const bytes = new TextEncoder().encode(body + 'HTTP/1.1 204 ...');
const { length, parts } = bodyLength(head, bytes, 0);
console.log('body takes', length, 'stream bytes');
for (const [from, to] of parts) {
  const text = Buffer.from(bytes.subarray(from, to)).toString();
  console.log(`content [${from}, ${to}): ${text}`);
}
console.log(
  'the next message starts with',
  JSON.stringify(Buffer.from(bytes.subarray(length)).toString()),
);
// endregion: chunked
