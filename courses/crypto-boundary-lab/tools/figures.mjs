// Draw the lesson figures by running the case inspector used by the browser bench.
//   node tools/figures.mjs           redraw figures
//   node tools/figures.mjs --check   verify that stored figures match
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const course = fileURLToPath(new URL('../', import.meta.url));
const width = 520;
const ink = '#172f3a';
const muted = '#435967';
const rule = '#a4b7c1';
const pale = '#ebf2f6';
const teal = '#d8eeec';
const amber = '#fff0d4';

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const text = (x, y, words, attrs = '') => `<text x="${x}" y="${y}"${attrs ? ` ${attrs}` : ''}>${escape(words)}</text>`;
const box = (x, y, w, h, fill = pale) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${rule}"/>`;
const strong = 'font-weight="700"';
const quiet = `fill="${muted}"`;
const mono = 'font-family="ui-monospace, Menlo, Consolas, monospace" font-size="14"';
const center = 'text-anchor="middle"';
const label = (x, y, words) => text(x, y, words, `${strong} ${center}`);

function svg(title, description, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-size="16" font-family="system-ui, Arial, sans-serif" fill="${ink}">
<title id="title">${escape(title)}</title>
<desc id="desc">${escape(description)}</desc>
<rect width="${width}" height="${height}" fill="#ffffff"/>
${body.join('\n')}
</svg>
`;
}

function inspect(id) {
  const item = JSON.parse(execFileSync('python3', ['lab.py', 'inspect', id], {
    cwd: course, encoding: 'utf8',
  }));
  if (item.id !== id || !Array.isArray(item.events) || !Number.isInteger(item.releasedBytes)) {
    throw Error(`incomplete case inspector output for ${id}`);
  }
  return item;
}

function event(item, stage) {
  const step = item.events.find(step => step.stage === stage);
  return step?.status ?? 'not run';
}

function showStatus(x, y, status) {
  const fill = { pass: teal, fail: amber, 'not run': pale }[status];
  if (!fill) throw Error(`unknown case status ${status}`);
  return [box(x, y, 124, 26, fill), text(x + 62, y + 18, status, `${mono} ${center}`)];
}

function envelope(item) {
  const hex = item.hex.replace(/\s/g, '');
  const fields = item.fields.map(field => {
    const end = field.offset + field.length;
    return {
      ...field,
      range: field.length === 1 ? String(field.offset) : `${field.offset}–${end - 1}`,
      sample: hex.slice(field.offset * 2, Math.min(end, field.offset + 6) * 2).match(/../g)?.join(' ') + (field.length > 6 ? ' …' : ''),
    };
  });
  const body = [
    text(20, 33, `One envelope · ${hex.length / 2} bytes`, strong),
    text(20, 59, 'Byte range', quiet),
    text(138, 59, 'Field', quiet),
    text(334, 59, 'First bytes (hex)', quiet),
  ];
  fields.forEach((field, index) => {
    const y = 70 + 34 * index;
    body.push(
      box(14, y, 492, 30, index % 2 ? '#ffffff' : pale),
      text(22, y + 20, field.range, mono),
      text(138, y + 20, field.name, strong),
      text(334, y + 20, field.sample, mono),
    );
  });
  const desc = fields.map(field => `${field.name}: ${field.length === 1 ? "byte" : "bytes"} ${field.range}, beginning ${field.sample}`).join('. ');
  return svg('Byte fields in the good update envelope', desc, 86 + 34 * fields.length, body);
}

function authenticationOrder(good, tag) {
  const stages = [
    ['authentication', 'Envelope tag'],
    ['signature', 'Manifest signature'],
    ['policy', 'Device policy'],
  ];
  const body = [
    text(20, 33, 'Check the tag before using the opened bytes', strong),
    label(314, 62, 'Valid envelope'),
    label(445, 62, 'Invalid tag'),
  ];
  for (const [index, [stage, heading]] of stages.entries()) {
    const y = 72 + index * 42;
    body.push(text(20, y + 19, heading), ...showStatus(252, y, event(good, stage)), ...showStatus(383, y, event(tag, stage)));
  }
  body.push(
    text(20, 220, 'Image bytes released', strong),
    label(314, 220, good.releasedBytes),
    label(445, 220, tag.releasedBytes),
  );
  const desc = stages.map(([stage, heading]) =>
    `${heading}: ${event(good, stage)} for the valid envelope, ${event(tag, stage)} for the invalid tag.`
  ).join(' ');
  return svg('Tag verification controls use of the opened bytes',
    `${desc} Bytes released: ${good.releasedBytes} from the valid envelope and ${tag.releasedBytes} from the invalid tag.`, 240, body);
}

function manifestBinding(signature, header) {
  const stages = [
    ['authentication', 'Envelope tag'],
    ['signature', 'Manifest signature'],
    ['agreement', 'Outer and inner fields'],
  ];
  const body = [
    text(20, 33, 'The signature and field checks can fail separately', strong),
    label(314, 62, 'Signature case'),
    label(445, 62, 'Header case'),
  ];
  for (const [index, [stage, heading]] of stages.entries()) {
    const y = 72 + index * 42;
    body.push(text(20, y + 19, heading), ...showStatus(252, y, event(signature, stage)), ...showStatus(383, y, event(header, stage)));
  }
  const desc = stages.map(([stage, heading]) =>
    `${heading}: ${event(signature, stage)} in signature case, ${event(header, stage)} in header case.`
  ).join(' ');
  return svg('Envelope, signature and field agreement checks', desc, 204, body);
}

function deviceAdmission(good, wrong, stale) {
  if (![wrong, stale].every(item => item.hex === good.hex)) {
    throw Error('device comparison must use the exact same envelope');
  }
  const body = [
    text(20, 33, 'One envelope across three receiving devices', strong),
    text(20, 61, 'Device product', quiet),
    text(173, 61, 'Installed release', quiet),
    label(353, 61, 'Policy'),
    label(455, 61, 'Bytes out'),
  ];
  for (const [index, item] of [good, wrong, stale].entries()) {
    const y = 72 + index * 40;
    body.push(
      box(14, y, 492, 34, index % 2 ? '#ffffff' : pale),
      text(26, y + 22, item.device.product, mono),
      text(173, y + 22, item.device.installed, mono),
      ...showStatus(291, y + 4, event(item, 'policy')),
      label(455, y + 22, item.releasedBytes),
    );
  }
  const desc = [good, wrong, stale].map(item =>
    `Device product ${item.device.product}, installed release ${item.device.installed}: policy ${event(item, 'policy')}, ${item.releasedBytes} bytes released.`
  ).join(' ');
  return svg('Admission depends on local device state', `All devices receive the same envelope. ${desc}`, 203, body);
}

const check = process.argv[2] === '--check';
if (process.argv.length > (check ? 3 : 2)) throw Error('usage: node tools/figures.mjs [--check]');
const good = inspect('good');
const figures = {
  'envelope-fields.svg': envelope(good),
  'authentication-order.svg': authenticationOrder(good, inspect('tag')),
  'manifest-binding.svg': manifestBinding(inspect('signature'), inspect('header')),
  'device-admission.svg': deviceAdmission(good, inspect('wrong-device'), inspect('stale')),
};
for (const [name, content] of Object.entries(figures)) {
  const path = join(course, 'figures', name);
  if (!check) {
    writeFileSync(path, content);
    continue;
  }
  if (!existsSync(path) || readFileSync(path, 'utf8') !== content) {
    console.error(`Missing or stale figure: ${name}`);
    process.exitCode = 1;
  }
}
if (!process.exitCode) console.log(`${check ? 'Verified' : 'Drew'} ${Object.keys(figures).length} case figures`);
