// Draw from the same native run that produces the offline byte bench.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const course = fileURLToPath(new URL('../', import.meta.url));
const width = 360;
const paper = '#FAF8F4';
const ink = '#192e38';
const muted = '#415b64';
const green = '#215b51';
const rust = '#884227';
const paleGreen = '#dfefe7';
const paleRust = '#f7e8db';
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function words(x, y, content, size = 18, color = ink, weight = 500, anchor = 'start') {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${escape(content)}</text>`;
}

function panel(x, y, w, h, fill) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}"/>`;
}

function svg(title, description, height, elements) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-family="system-ui, sans-serif">
<title id="title">${escape(title)}</title>
<desc id="desc">${escape(description)}</desc>
<rect width="${width}" height="${height}" fill="${paper}"/>
${elements.join('\n')}
</svg>
`;
}

function readCases() {
  const js = execFileSync('python3', ['lab.py', 'export-bench'], { cwd: course, encoding: 'utf8' });
  const exported = /^window\.BENCH_DATA = (\{[\s\S]*\});\s*$/.exec(js);
  if (!exported) throw Error('Unrecognized byte bench export');
  return new Map(JSON.parse(exported[1]).cases.map(item => [item.id, item]));
}

function runStatus(item, stage) {
  return item.events.find(event => event.stage === stage)?.status;
}

function envelope(first, other) {
  const field = first.fields.find(field => field.name === 'Nonce');
  const slot = first.fields.find(field => field.name === 'Key slot');
  if (first.nonce !== other.nonce || first.key === other.key) throw Error('Expected shared nonce and distinct keys');
  const end = field.offset + field.length - 1;
  const body = [words(18, 31, 'One number, two keys', 23, ink, 700),
    words(18, 68, `Key · byte ${slot.offset}`, 17, muted),
    words(152, 68, `Nonce · bytes ${field.offset}–${end}`, 17, muted)];
  [first, other].forEach((item, i) => {
    const y = 80 + i * 76;
    const keyByte = item.hex.slice(slot.offset * 2, (slot.offset + 1) * 2);
    body.push(panel(14, y, 116, 64, i ? '#e3eaf0' : paleRust),
      words(26, y + 26, item.key, 19, ink, 650), words(26, y + 49, keyByte, 18, muted),
      panel(144, y, 202, 64, paleGreen),
      words(156, y + 27, item.nonce.slice(0, 12), 20, green, 600),
      words(156, y + 51, item.nonce.slice(12), 20, green, 600));
  });
  return svg('The key changes while the nonce stays identical',
    `Byte ${slot.offset} selects ${first.key} or ${other.key}. In both records bytes ${field.offset} to ${end} are ${first.nonce}.`, 235, body);
}

function authenticationOrder(good, rejected) {
  const body = [words(18, 31, 'What reaches the installer?', 23, ink, 700)];
  [good, rejected].forEach((item, i) => {
    const y = 52 + i * 101;
    const released = item.verdict === 'release';
    const color = released ? green : rust;
    const result = runStatus(item, 'authentication') === 'pass' ? 'passes' : 'fails';
    body.push(panel(14, y, 332, 88, released ? paleGreen : paleRust),
      words(26, y + 28, `Tag ${result}`, 21, color, 700),
      words(26, y + 64, released ? 'Other checks pass' : 'Checks stop here', 17, ink),
      words(326, y + 62, `${item.releasedBytes} bytes`, 24, color, 700, 'end'));
  });
  return svg('Bytes handed to the installer after the receiver checks the tag',
    `The intact tag passes, as do the later checks. The installer gets ${good.releasedBytes} bytes. The damaged tag fails and the installer gets ${rejected.releasedBytes}.`, 256, body);
}

function manifestBinding(header) {
  const record = header.events.find(event => event.stage === 'agreement');
  const labels = record.detail.match(/Header product (\d+), release (\d+)\. Signed product (\d+), release (\d+)\./);
  if (!labels || runStatus(header, 'authentication') !== 'pass' || runStatus(header, 'signature') !== 'pass' ||
      record.status !== 'fail' || header.verdict !== 'hold') throw Error('Expected two valid labels in conflict');
  const [, outer, , inner] = labels;
  return svg('Two checked labels disagree about the product',
    `Delivery label product ${outer} passes its tag check. Publisher label product ${inner} passes its signature check. The receiver holds the update because the products differ.`, 242, [
      words(18, 31, 'Which product?', 23, ink, 700),
      panel(14, 53, 153, 101, '#e3eaf0'), words(29, 80, 'Delivery label', 18),
      words(30, 136, outer, 44, ink, 700),
      panel(193, 53, 153, 101, paleGreen), words(207, 80, 'Signed label', 18),
      words(208, 136, inner, 44, green, 700),
      '<path d="M90 157v16h180v-16m-90 16v13" fill="none" stroke="#506770" stroke-width="2"/>',
      panel(36, 186, 288, 42, paleRust), words(180, 214, 'Different products · hold', 19, rust, 700, 'middle'),
    ]);
}

function deviceAdmission(good, stale, wrong) {
  const items = [good, stale, wrong];
  if (items.some(item => item.hex !== good.hex)) throw Error('Expected identical deliveries');
  const product = good.hex.slice(6, 8);
  const release = good.hex.slice(8, 16);
  if (runStatus(good, 'agreement') !== 'pass') throw Error('Unconfirmed signed fields');
  const body = [words(18, 30, `Product ${parseInt(product, 16)} · release ${parseInt(release, 16)}`, 23, ink, 700),
    words(24, 72, 'Station', 17, muted), words(122, 72, 'Installed', 17, muted), words(237, 72, 'Decision', 17, muted)];
  items.forEach((item, i) => {
    const y = 84 + 51 * i;
    const allowed = runStatus(item, 'policy') === 'pass';
    body.push(panel(14, y, 332, 44, allowed ? paleGreen : paleRust),
      words(27, y + 29, item.device.product, 21), words(125, y + 29, item.device.installed, 21),
      words(238, y + 29, allowed ? 'Install' : 'Hold', 21, allowed ? green : rust, 700));
  });
  const desc = items.map(item => `Product ${item.device.product}, installed ${item.device.installed}: ${item.verdict}.`).join(' ');
  return svg('The same update reaches three station states', desc, 244, body);
}

const check = process.argv[2] === '--check';
if (process.argv.length !== (check ? 3 : 2)) throw Error('usage: node tools/figures.mjs [--check]');
const cases = readCases();
const good = cases.get('good');
const figures = {
  'envelope-fields.svg': envelope(good, cases.get('repeat-other-key')),
  'authentication-order.svg': authenticationOrder(good, cases.get('tag')),
  'manifest-binding.svg': manifestBinding(cases.get('header')),
  'device-admission.svg': deviceAdmission(good, cases.get('stale'), cases.get('wrong-device')),
};
for (const [name, content] of Object.entries(figures)) {
  const path = join(course, 'figures', name);
  if (check && readFileSync(path, 'utf8') !== content) throw Error(`Stale figure: ${name}`);
  if (!check) writeFileSync(path, content);
}
console.log(`${check ? 'Verified' : 'Drew'} ${Object.keys(figures).length} case figures`);
