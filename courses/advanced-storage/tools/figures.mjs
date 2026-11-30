// Deterministic lesson figures derived from the engine's version, transaction,
// change, predicate, and plan-work shapes.
//
//   node tools/figures.mjs           regenerate all figures
//   node tools/figures.mjs --check   verify bytes, required SVG metadata, and layout
//   node tools/figures.mjs --data    print the data used to draw each figure
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_SCHEMA, identity, matches, valueKey } from '../runtime/base.mjs';
import { COST_WEIGHTS, weightedCost } from '../runtime/plans.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'lessons', 'figures');
const PAPER = '#FAF8F4';
const INK = '#20302D';
const MUTED = '#5D6B67';
const RULE = '#C9D2CE';
const GREEN = '#176B5D';
const GREEN_BG = '#DCEEE9';
const ORANGE = '#9A5415';
const ORANGE_BG = '#F7E7D5';
const RED = '#A6352C';
const RED_BG = '#F8E1DE';
const BLUE = '#275D82';
const BLUE_BG = '#E0ECF4';
const W = 390;
const H = 570;

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const row = (value, group = 'A') => ({ label: `item-${value}`, group, active: true, value });
const version = (key, csn, value, group = 'A') => ({ table: 'items', key, csn, row: value === null ? null : row(value, group) });
const visible = (history, snapshot) => history.filter(item => item.csn <= snapshot).at(-1) ?? null;

function snapshotData() {
  const history = [version(1, 2, 5), version(1, 7, 9)];
  const snapshot = 6;
  return { schema: DEFAULT_SCHEMA.items, history, snapshot, latest: history.at(-1), visible: visible(history, snapshot) };
}

function publicationData() {
  const before = [version(1, 4, 10), version(2, 4, 20)];
  const writes = [version(1, 5, 11), version(2, 5, 21)];
  return { before, writes, phases: ['persist-start', 'durable', 'published', 'committed'], oldReader: before.map(v => v.row.value), newReader: writes.map(v => v.row.value) };
}

function writeConflictData() {
  const tx = { snapshot: 7, writes: new Map([[identity('items', 2), { table: 'items', key: 2, row: row(40) }]]) };
  const committed = version(2, 8, 30);
  return { snapshot: tx.snapshot, writeKey: [...tx.writes.values()][0].key, committed, endpointEqual: false, conflict: committed.csn > tx.snapshot };
}

function readConflictData() {
  const read = { kind: 'predicate', table: 'items', predicate: { op: 'and', args: [{ op: 'ge', field: 'value', value: 20 }, { op: 'lt', field: 'value', value: 30 }] } };
  const change = { table: 'items', key: 4, csn: 5, before: null, row: row(25) };
  return { snapshot: 4, read, change, beforeMatches: matches(change.before, read.predicate), afterMatches: matches(change.row, read.predicate) };
}

function indexData() {
  const history = [version(7, 2, 10, 'A'), version(7, 6, 10, 'B'), version(7, 9, 10, 'A')];
  const memberships = [...new Set(history.filter(v => v.row).map(v => valueKey(v.row.group)))];
  return { field: 'group', history, memberships, current: history.at(-1).row.group, oldSnapshot: visible(history, 6).row.group };
}

function retentionData() {
  const history = [version(1, 2, 20), version(1, 7, 70), version(1, 12, 120)];
  const watermark = 10;
  const anchor = visible(history, watermark);
  const retained = [anchor, ...history.filter(v => v.csn > watermark)];
  return { history, watermark, anchor, retained, removed: history.filter(v => !retained.includes(v)) };
}

function planData() {
  const work = {
    'scan-loop': { candidateVisits: 18, versionExaminations: 18, predicateEvaluations: 18, hashBuild: 0, hashProbe: 0, outputRows: 2 },
    'scan-hash': { candidateVisits: 12, versionExaminations: 12, predicateEvaluations: 12, hashBuild: 8, hashProbe: 2, outputRows: 2 },
    'index-loop': { candidateVisits: 5, versionExaminations: 5, predicateEvaluations: 5, hashBuild: 0, hashProbe: 0, outputRows: 2 }
  };
  return { weights: COST_WEIGHTS, plans: Object.entries(work).map(([id, vector]) => ({ id, work: vector, cost: weightedCost(vector) })) };
}

function scheduleData() {
  const initial = [version(1, 1, 1), version(2, 1, 1)];
  const actions = [
    { op: 'begin', tx: 'A', snapshot: 1 }, { op: 'begin', tx: 'B', snapshot: 1 },
    { op: 'get', tx: 'A', key: 2 }, { op: 'get', tx: 'B', key: 1 },
    { op: 'put', tx: 'A', key: 1, value: 0 }, { op: 'put', tx: 'B', key: 2, value: 0 }
  ];
  return { initial, actions, snapshotMode: ['committed', 'committed'], serializableMode: ['committed', 'aborted'] };
}

function exportData() {
  const exportTx = { id: 1, snapshot: 12, state: 'active', readOnly: true, writes: new Map(), reads: [], handles: new Set() };
  const hold = { table: 'holds', key: 9, csn: 13, row: { item: 7, active: true } };
  const pins = [{ tx: exportTx.id, snapshot: exportTx.snapshot, openQueries: 1 }];
  return { exportTx: { id: exportTx.id, snapshot: exportTx.snapshot, readOnly: exportTx.readOnly }, hold, pins, vacuumWatermark: Math.min(13, ...pins.map(p => p.snapshot)), exportSeesHold: hold.csn <= exportTx.snapshot };
}

const specs = [
  ['01-snapshot-visibility.svg', 'Snapshot visibility', 'A reader pinned at commit sequence number 6 sees value 5 from sequence 2, not value 9 from sequence 7.', snapshotData, d => [
    ['INPUT', `history CSNs ${d.history.map(v => v.csn).join(', ')}`, `reader snapshot ${d.snapshot}`],
    ['INTUITION', `latest CSN ${d.latest.csn}`, `value ${d.latest.row.value}`],
    ['ENGINE RULE', `largest CSN <= ${d.snapshot}`, `visible value ${d.visible.row.value}`]
  ]],
  ['02-atomic-publication.svg', 'Atomic publication', 'An old reader sees both old values while a new reader sees both values from the published batch.', publicationData, d => [
    ['PRIVATE BATCH', `key 1 -> ${d.writes[0].row.value}`, `key 2 -> ${d.writes[1].row.value}`],
    ['ORDER', d.phases.slice(0, 2).join(' -> '), d.phases.slice(2).join(' -> ')],
    ['READERS', `old: ${d.oldReader.join(', ')}`, `new: ${d.newReader.join(', ')}`]
  ]],
  ['03-write-conflict.svg', 'Write conflict', 'A transaction from snapshot 7 conflicts because key 2 was committed at sequence 8.', writeConflictData, d => [
    ['STALE WRITER', `snapshot ${d.snapshot}`, `stages key ${d.writeKey}`],
    ['LATER WRITE', `key ${d.committed.key}`, `commit CSN ${d.committed.csn}`],
    ['VALIDATION', `${d.committed.csn} > ${d.snapshot}`, d.conflict ? 'abort stale writer' : 'commit writer']
  ]],
  ['04-read-conflict.svg', 'Read conflict', 'An empty range at snapshot 4 conflicts with a value 25 inserted at sequence 5.', readConflictData, d => [
    ['EMPTY READ', '20 <= value < 30', `snapshot ${d.snapshot}`],
    ['INSERT', `key ${d.change.key}, value ${d.change.row.value}`, `commit CSN ${d.change.csn}`],
    ['TWO IMAGES', `before matches: ${d.beforeMatches}`, `after matches: ${d.afterMatches}`]
  ]],
  ['05-index-membership.svg', 'Historical index membership', 'A key that moved from group A to B and back remains a candidate for both historical groups.', indexData, d => [
    ['ROW HISTORY', d.history.map(v => `${v.csn}:${v.row.group}`).join('  '), `field ${d.field}`],
    ['CURRENT ROW', `group ${d.current}`, 'latest version only'],
    ['INDEX CANDIDATES', `snapshot 6 sees ${d.oldSnapshot}`, `${d.memberships.length} stored memberships`]
  ]],
  ['06-version-retention.svg', 'Version retention', 'Vacuum keeps the version at sequence 7 as the anchor for a reader pinned at sequence 10.', retentionData, d => [
    ['HISTORY', `CSNs ${d.history.map(v => v.csn).join(', ')}`, `watermark ${d.watermark}`],
    ['TEMPTING CUT', `keep only CSN > ${d.watermark}`, 'reader loses its row'],
    ['SAFE CUT', `anchor CSN ${d.anchor.csn}`, `retain ${d.retained.map(v => v.csn).join(', ')}`]
  ]],
  ['07-plan-choice.svg', 'Measured plan choice', 'The weighted work vectors make index-loop cheaper than either scan plan for this data shape.', planData, d => [
    ['WORK WEIGHTS', `visit ${d.weights.candidateVisits} · version ${d.weights.versionExaminations} · test ${d.weights.predicateEvaluations}`, `build ${d.weights.hashBuild} · probe ${d.weights.hashProbe} · out ${d.weights.outputRows}`],
    ['SCAN COSTS', d.plans.slice(0, 2).map(p => `${p.id} ${p.cost}`).join(' / '), 'same output rows'],
    ['LOWEST COST', d.plans.at(-1).id, `cost ${d.plans.at(-1).cost}`]
  ]],
  ['08-adversarial-schedule.svg', 'Adversarial schedule', 'Two disjoint writes both commit in snapshot mode, while dependency validation aborts one in serializable mode.', scheduleData, d => [
    ['START', `values ${d.initial.map(v => v.row.value).join(', ')}`, 'A and B read opposite keys'],
    ['DISJOINT WRITES', 'A: key 1 -> 0', 'B: key 2 -> 0'],
    ['OUTCOME', `snapshot: ${d.snapshotMode.join(' + ')}`, `serial: ${d.serializableMode.join(' + ')}`]
  ]],
  ['09-protected-export.svg', 'Protected export', 'A read-only export pinned at sequence 12 excludes a hold committed at 13 and keeps vacuum at watermark 12.', exportData, d => [
    ['EXPORT', `read-only snapshot ${d.exportTx.snapshot}`, 'one open query'],
    ['CONCURRENT HOLD', `hold CSN ${d.hold.csn}`, `visible to export: ${d.exportSeesHold}`],
    ['VACUUM', `watermark ${d.vacuumWatermark}`, 'snapshot anchor retained']
  ]]
];

function render(title, desc, cards) {
  const labels = [];
  const text = (x, y, value, attrs = '', bounds = { x: 8, width: W - 16 }) => {
    const size = Number(attrs.match(/font-size="(\d+)"/)?.[1] ?? 15);
    const anchor = attrs.includes('text-anchor="middle"') ? 'middle' : 'start';
    const width = String(value).length * size * 0.58;
    labels.push({ x: anchor === 'middle' ? x - width / 2 : x, y: y - size, width, height: size + 4, value: String(value), bounds });
    return `<text x="${x}" y="${y}" ${attrs}>${esc(value)}</text>`;
  };
  const parts = [text(20, 35, title, 'font-size="22" font-weight="700"')];
  cards.forEach((card, index) => {
    const x = 20;
    const y = 62 + index * 158;
    const cardBounds = { x: x + 16, width: 318 };
    const color = index === 0 ? BLUE : index === 1 ? ORANGE : GREEN;
    const fill = index === 0 ? BLUE_BG : index === 1 ? ORANGE_BG : GREEN_BG;
    parts.push(`<rect x="${x}" y="${y}" width="350" height="136" rx="12" fill="${fill}" stroke="${color}" stroke-width="2"/>`);
    parts.push(text(195, y + 30, card[0], `text-anchor="middle" font-size="14" font-weight="700" fill="${color}"`, cardBounds));
    parts.push(`<line x1="${x + 18}" y1="${y + 44}" x2="${x + 332}" y2="${y + 44}" stroke="${RULE}"/>`);
    parts.push(text(195, y + 78, card[1], 'text-anchor="middle" font-size="17" font-family="ui-monospace, Menlo, monospace"', cardBounds));
    parts.push(text(195, y + 112, card[2], 'text-anchor="middle" font-size="17" font-family="ui-monospace, Menlo, monospace"', cardBounds));
    if (index < 2) {
      parts.push(`<line x1="195" y1="${y + 140}" x2="195" y2="${y + 154}" stroke="${MUTED}" stroke-width="2" marker-end="url(#arrow)"/>`);
    }
  });
  parts.push(text(195, 554, 'Values come from the course runtime shapes.', 'text-anchor="middle" font-size="13" fill="#5D6B67"'));
  assertNoLabelOverlap(labels, title);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title desc" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" fill="${INK}">
<title id="title">${esc(title)}</title>
<desc id="desc">${esc(desc)}</desc>
<rect width="${W}" height="${H}" fill="${PAPER}"/>
<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${MUTED}"/></marker></defs>
${parts.join('\n')}
</svg>
`;
}

function assertNoLabelOverlap(labels, name) {
  for (const label of labels) {
    if (label.x < label.bounds.x || label.x + label.width > label.bounds.x + label.bounds.width || label.y < 0 || label.y + label.height > H) {
      throw Error(`${name}: label outside its bounds: "${label.value}"`);
    }
  }
  for (let i = 0; i < labels.length; i++) {
    for (let j = i + 1; j < labels.length; j++) {
      const a = labels[i], b = labels[j];
      const overlap = a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
      if (overlap) throw Error(`${name}: overlapping labels "${a.value}" and "${b.value}"`);
    }
  }
}

function generated() {
  return specs.map(([file, title, desc, data, cards]) => {
    const values = data();
    return { file, title, desc, values, svg: render(title, desc, cards(values)) };
  });
}

const mode = process.argv[2];
if (mode !== undefined && !['--check', '--data'].includes(mode)) {
  console.error('usage: node tools/figures.mjs [--check | --data]');
  process.exit(2);
}

if (mode === '--data') {
  for (const item of generated()) console.log(item.file, JSON.stringify(item.values, (_key, value) => value instanceof Map ? [...value] : value, 2));
} else if (mode === '--check') {
  let failures = 0;
  for (const item of generated()) {
    const file = join(out, item.file);
    if (!item.svg.includes(`<rect width="${W}" height="${H}" fill="${PAPER}"/>`) || !item.svg.includes('<desc id="desc">')) {
      console.error(`invalid SVG contract: ${item.file}`);
      failures++;
    } else if (!existsSync(file) || readFileSync(file, 'utf8') !== item.svg) {
      console.error(`stale: lessons/figures/${item.file}`);
      failures++;
    }
  }
  if (failures) process.exitCode = 1;
  else console.log(`${specs.length} figures match; light background, descriptions, and non-overlapping text labels verified`);
} else {
  mkdirSync(out, { recursive: true });
  for (const item of generated()) writeFileSync(join(out, item.file), item.svg);
  console.log(`wrote ${specs.length} figures to lessons/figures/`);
}
