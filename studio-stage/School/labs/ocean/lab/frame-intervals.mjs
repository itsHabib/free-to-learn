import { initial, reading, round } from './model.mjs';

// In the four-second recording the nose first reaches its lowest tilt at 1.50 s.
// Keep unrounded animation timestamps. Two calls can share a 50 ms lesson tick.
export const dip = 1.5;

export function summarizeFrames(times, calls) {
  if (times.length < 2) return null;
  const intervals = [];
  let longest, atDip;
  for (let i = 1; i < times.length; i++) {
    const start = times[i - 1] - times[0];
    const end = times[i] - times[0];
    if (!Number.isFinite(end) || end <= start) throw Error('Expected increasing frame times.');
    const span = { start, end, ms: end - start };
    intervals.push(span);
    if (!longest || span.ms > longest.ms) longest = span;
    if (start < dip * 1000 && end >= dip * 1000) atDip = span;
  }
  if (!atDip) return null;
  let work;
  if (calls) {
    if (calls.length !== intervals.length) throw Error('Expected one draw per interval.');
    let sampleMs = 0,
      sceneMs = 0;
    for (const call of calls) {
      for (const key of ['sampleMs', 'sceneMs']) {
        if (!Number.isFinite(call[key]) || call[key] < 0) throw Error('Invalid call time.');
      }
      sampleMs += call.sampleMs;
      sceneMs += call.sceneMs;
    }
    work = {
      calls,
      atDip: calls[intervals.indexOf(atDip)],
      sampleMeanMs: sampleMs / calls.length,
      sceneMeanMs: sceneMs / calls.length,
    };
  }
  return {
    intervals,
    work,
    longest,
    atDip,
    mean: intervals.at(-1).end / intervals.length,
    tilt: reading(7, dip, initial(7)),
  };
}

export function frameCard(stats, previous) {
  const { intervals, longest, atDip, mean, tilt, width, height, scale } = stats;
  const x = (ms) => round(7 + (626 * ms) / intervals.at(-1).end);
  const y = (ms) => round(95 - (79 * ms) / longest.ms);
  const bars = intervals.map((span) => `M${x(span.end)},95V${y(span.ms)}`).join('');
  const mark = x(1000 * dip);
  const row = (v) => `<tr><th scope="row">${100 * v.scale}%</th><td>${v.width} × ${v.height}</td>
    <td>${round(v.mean, 1)}</td><td>${round(v.atDip.ms, 1)}</td><td>${round(v.longest.ms, 1)}</td></tr>`;
  const pair = previous && previous.scale !== scale && previous.view === stats.view;
  const rows = pair ? [previous, stats] : [stats];
  const interpretation = !pair
    ? 'Keep this view, change Drawing scale and time another run to compare.'
    : round(previous.mean, 1) === round(mean, 1)
      ? 'Both averages round to the same wait. Both runs might already fit between screen refreshes. Compare the dip and the longest wait, then repeat before claiming a speedup.'
      : 'The averages differ. Compare the dip and the longest wait too. Repeat in the opposite order to check whether the change holds.';
  const duration = (n) => (n < 0.01 ? '&lt;0.01' : n.toFixed(2));
  const cost = rows.every((v) => v.work)
    ? `<table><caption>Time inside each call · mean in ms</caption>
    <thead><tr><th>Scale</th><th>Board</th><th>Scene</th></tr></thead>
    <tbody>${rows
      .map(
        (v) => `<tr><th scope="row">${100 * v.scale}%</th><td>${duration(v.work.sampleMeanMs)}</td>
      <td>${duration(v.work.sceneMeanMs)}</td></tr>`
      )
      .join('')}</tbody></table>
    <p>Board calculates height and tilt. Scene asks the browser to draw the picture. The graphics chip can keep working after that call ends.</p>
    <p><b>Frame before the dip</b> · At ${stats.work.atDip.time.toFixed(2)} s on the replay, the board call took ${duration(stats.work.atDip.sampleMs)} ms and the scene call ${duration(stats.work.atDip.sceneMs)} ms. The gap to the next frame was ${round(atDip.ms, 1)} ms. The replay clock rounds to 0.05 s. A very short call can fall between clock ticks.</p>`
    : '';
  return `<section class="frame-card">
    <div class="result"><b>Wait between frames</b><span>${intervals.length} intervals · ${round(mean, 1)} ms on average</span></div>
    <svg viewBox="0 0 640 102" width="100%" aria-hidden="true" focusable="false">
      <path d="${bars}" stroke="#08716c" stroke-width="2.4" fill="none"/>
      <path d="M7 ${y(mean)}H633" stroke="#073f42" stroke-width="1.5" stroke-dasharray="5 6"/>
      <path d="M${mark} 0V98" stroke="#ab4319" stroke-width="3"/>
      <circle cx="${x(atDip.end)}" cy="${y(atDip.ms)}" r="7" fill="#f3762a" stroke="#662c0f" stroke-width="2"/>
    </svg>
    <div class="result"><span>Start</span><strong>Dip at 1.50 s</strong><span>End · 4 s</span></div>
    <p>One bar per interval. The dashed line is the mean. The orange dot marks the interval at the dip, from ${round(atDip.start, 1)} to ${round(atDip.end, 1)} ms. The longest wait ended at ${round(longest.end / 1000, 3)} s.</p>
    <table><caption>Wait in milliseconds · latest run at ${100 * scale}%</caption>
      <thead><tr><th>Scale</th><th>Pixels</th><th>Mean</th><th>Dip</th><th>Peak</th></tr></thead>
      <tbody>${rows.map(row).join('')}</tbody>
    </table>
    <p>${interpretation}</p>
    ${cost}
    <div class="runline"><button class="guide" id="dip">Inspect dip · ${round(tilt, 1)}°</button>
    <button class="guide" id="save-timing">Save times</button></div></section>`;
}
