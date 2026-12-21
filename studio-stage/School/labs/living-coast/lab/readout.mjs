import { el, num, safe, text } from './dom.mjs';
import { reach } from './model.mjs';

const meter = (value, label) => '<div><b>' + num(value) + '</b><span>' + label + '</span></div>';
const stats = (values) =>
  '<div class="stats">' + values.map((pair) => meter(...pair)).join('') + '</div>';

export function missingInput(frames, drop) {
  const max = frames - 1;
  return '<div class="control"><label for="miss">Missing input (0 to ' +
    max + ')</label><input type="number" id="miss" required value="' + drop +
    '" min="0" max="' + max + '"></div>';
}

export function instruments(unit, config, frames, drop, custom) {
  const range = (id, name, min, max, value, step = 1) =>
    '<div class="control"><label for="' +
    id +
    '">' +
    name +
    '</label><output id="' +
    id +
    '-value" for="' +
    id +
    '">' +
    value +
    '</output>' +
    '<input id="' +
    id +
    '" type="range" min="' +
    min +
    '" max="' +
    max +
    '" value="' +
    value +
    '" step="' +
    step +
    '"></div>';
  const list = (id, name, values, current) =>
    '<div class="control"><label for="' +
    id +
    '">' +
    name +
    '</label><select id="' +
    id +
    '">' +
    values
      .map(
        (x) =>
          '<option' +
          (String(x) === String(current) ? ' selected' : '') +
          ' value="' +
          x +
          '">' +
          (x === 'lagoon' ? 'Open water' : x === 'channel' ? 'Narrow channel' : num(x)) +
          '</option>',
      )
      .join('') +
    '</select></div>';
  const toggle = (name, label) =>
    '<button type="button" class="outline" id="' + name + '">' + label + '</button>';
  const test = toggle('measure', 'Time both searches') + '<p id="timing-note" class="note" hidden></p>';
  const people = list(
    'count',
    'School size',
    [...new Set([168, 512, 1024, 2048, 3072, config.count])].sort((a, b) => a - b),
    config.count,
  );
  const cells = list('cell', 'Cell width', [24, 48, 96], config.cell);
  const cutoff = range('radius', 'Radius in units', 16, 96, config.radius);
  const otherLab = (number, name) =>
    toggle('compare-race', 'Open lesson ' + number + ' · ' + name) +
    (custom
      ? '<p class="subtle">Keeps your imported race, school and current state.</p>'
      : '<p class="subtle">Keeps this race and goes straight to Inspect. If you still want to predict without help, use the lesson menu first.</p>');
  const lost = drop ?? Math.min(frames - 1, 17);
  return [
    '',
    cutoff,
    range('push', 'Rider push', 0, 2, config.push, 0.25) +
      toggle('toggle-push', config.push ? 'Remove both pushes' : 'Restore rider push'),
    cells + cutoff,
    people + cells + test,
    missingInput(frames, lost) +
      '<div class="buttons">' +
      toggle('drop', 'Drop input') +
      toggle('jump', 'First difference') +
      toggle('restore', 'Reconnect') +
      '</div>' +
      otherLab(6, 'Time this race'),
    list('layout', 'Route', ['lagoon', 'channel'], config.layout) +
      people +
      cells +
      test +
      otherLab(5, 'Check reconnect'),
  ][unit];
}

// Omitting one neighbour can change several averages, including one whose
// visible direction does not change. Show the original and new contributions.
function previewChanges({ force, omitted }, labels, row) {
  const changes = [1, 0].map((axis) => {
    const parts = Object.keys(labels)
      .filter((key) => force[key][axis] !== omitted.force[key][axis])
      .map((key) => row(labels[key], force[key][axis], omitted.force[key][axis]));
    if (!parts.length) return '';
    return '<div class="grid-table">' +
      row(axis ? 'Down (+y)' : 'Right (+x)', 'With all', 'Without ' + omitted.id) +
      parts.join('') + '</div>';
  }).join('');
  return changes ? '<h3>What changed in the preview?</h3>' + changes :
    '<p>All the contributions are unchanged at this step.</p>';
}

function steering(watch) {
  const labels = {
    match: 'Match speed',
    gather: 'Stay together',
    space: 'Make room',
    a: 'Rider A',
    b: 'Rider B',
    current: 'Current & shore',
  };
  const row = (key, x, y) =>
    '<div><span>' + key + '</span><span>' + x + '</span><span>' + y + '</span></div>';
  const { omitted, neighbours } = watch;
  const compare = omitted
    ? '<div class="control"><label for="omit">Ignore one neighbour for this step</label><select id="omit">' +
      neighbours
        .map(
          (n) =>
            '<option value="' +
            n.id +
            '"' +
            (n.id === omitted.id ? ' selected' : '') +
            '>Fish ' +
            n.id +
            '</option>',
        )
        .join('') +
      '</select></div>' +
      '<p id="if-omitted">Ignoring Fish ' +
      omitted.id +
      ' would give Fish ' +
      watch.id +
      ' a speed of (' +
      omitted.vx +
      ', ' +
      omitted.vy +
      '). The race and the table above keep all neighbours.</p>' +
      previewChanges(watch, labels, row)
    : '<p>No other fish are in range at this step.</p>';
  return (
    '<div class="grid-table">' +
    row('Speed per step', 'Right (+x)', 'Down (+y)') +
    row('Start', ...watch.old) +
    Object.entries(watch.force)
      .map(([name, p]) => row(labels[name], ...p))
      .join('') +
    row('Next', ...watch.now) +
    '</div><p class="note">The dashed arrow shows the old speed. The gold arrow shows the next speed. Changing the push returns you to state 0.</p>' +
    compare
  );
}

export function intervalReport(result) {
  if (!result) return '';
  const row = (label, a, b) =>
    '<div><span>' + label + '</span><span>' + a + '</span><span>' + b + '</span></div>';
  const { all, grid, mismatch } = result;
  const gaps = (run) => run.gaps.map((v) => v.toFixed(2)).join(', ');
  return (
    '<h3>One step and draw per frame</h3><div class="grid-table">' +
    row('Method', 'Full', 'Grid') +
    row('First checks', num(all.checks), num(grid.checks)) +
    row('Median ms', all.median.toFixed(2), grid.median.toFixed(2)) +
    row('Worst ms', all.worst.toFixed(2), grid.worst.toFixed(2)) +
    row('Over 33⅓ ms', all.above + ' / ' + all.n, grid.above + ' / ' + grid.n) +
    '</div>' +
    '<p>' +
    (mismatch
      ? 'First difference at state ' + mismatch.step + ', fish ' + mismatch.id + '.'
      : 'Every position and speed matched in all ' + all.n + ' tested states.') +
    '</p>' +
    '<p>Frame gaps can tie when both searches finish before the next screen refresh. See “Test the drawing loop” in the lesson 4 Field guide.</p>' +
    '<details><summary>All frame gaps in milliseconds</summary>' +
    '<p>Full search · ' +
    gaps(all) +
    '</p><p>Grid · ' +
    gaps(grid) +
    '</p><p>Gaps include the browser’s own schedule. Counts use the original values before rounding.</p></details>'
  );
}

export function updateReadout({ unit, state, config, stats: record, mode, report, beforeLast, trial }) {
  const { watch, checks, pairs } = record;
  const { id, neighbours, old, now } = watch;
  const n = state.count,
    total = n * (n - 1);
  if (mode === 'predict') return;
  const numbers =
    neighbours
      .slice(0, 16)
      .map((o) => o.id)
      .join(', ') + (neighbours.length > 16 ? '…' : '');
  let title = '',
    details = '';
  if (unit === 1) {
    title = neighbours.length + ' neighbours';
    details =
      stats([
        [config.radius, 'Radius'],
        [watch.checks, 'Candidates'],
        [neighbours.length, 'In range'],
      ]) +
      '<p>Candidates get a distance test. Neighbours pass it. Fish ' +
      id +
      ' checks these neighbours at state ' +
      state.step +
      ' · ' +
      (numbers || 'none') +
      '.</p>';
  }
  if (unit === 2) {
    title = beforeLast ? 'Vertical speed ' + old[1] + ' → ' + now[1] : 'End of race';
    details = beforeLast
      ? steering(watch)
      : '<p>Step back to inspect a push. No further rider input is recorded.</p>';
  }
  if (unit === 3) {
    const k = reach(config.radius, config.cell);
    title = 'Reach ' + k + ' · up to ' + (2 * k + 1) ** 2 + ' cells';
    details =
      stats([
        [watch.checks, 'Candidates'],
        [neighbours.length, 'In range'],
        [n - 1, 'Full check'],
      ]) +
      '<p>Gold marks the search square. The dashed circle decides which fish count. The square stops at the shore.</p>';
  }
  if (unit === 4 || unit === 6) {
    title = num(checks) + ' grid checks';
    details =
      stats([
        [total, 'Full check'],
        [checks, 'Grid checks'],
        [pairs, 'Accepted visits'],
      ]) +
      '<p>Checks are for the displayed state. Timing starts at state 0, runs the full search first, then the grid for the same inputs.</p>' +
      (unit === 6
        ? '<h3>Selected fish</h3><p>Fish ' + id + ' · State ' + state.step +
          '<br>Position (' + state.x[id - 1] + ', ' + state.y[id - 1] + ')' +
          '<br>Speed per step (' + state.vx[id - 1] + ', ' + state.vy[id - 1] + ')' +
          '<br>Candidates ' + watch.checks + ' · In range ' + neighbours.length + '</p>'
        : '') +
      intervalReport(trial);
    if (el('timing-note')) {
      el('timing-note').hidden = !trial;
      if (trial)
        text(
          'timing-note',
          'Frame gaps over 33⅓ ms · Full ' +
            trial.all.above +
            ' of ' +
            trial.all.n +
            ' · Grid ' +
            trial.grid.above +
            ' of ' +
            trial.grid.n +
            '. ' +
            (trial.mismatch ? 'The schools differed.' : 'All fish matched.'),
        );
    }
  }
  if (unit === 5) {
    title = report.title;
    details = '<p>' + safe(report.text) + '</p>';
    const active = report.active;
    if (el('jump')) el('jump').disabled = !active || !report.first;
    if (el('restore')) el('restore').disabled = !active;
  }
  text('live-title', title);
  text('live-state', 'Fish ' + id + ' · State ' + state.step);
  const visible = el('inspection');
  if (visible.source !== details) {
    const open = visible.querySelector('details')?.open;
    visible.innerHTML = details;
    visible.source = details;
    if (open && visible.querySelector('details')) visible.querySelector('details').open = true;
  }
}
