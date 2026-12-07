import { splitCrash, tornWrite, compactPage, recoverTwice, checkpointRedo } from './studio-engine.js';

// Each step turns the switch into a model run: boxes to draw, the true answer, and why.
const RUNGS = {
  1: (keep) => {
    const r = splitCrash({ journal: keep, cutAfter: 2 });
    const boxes = [10, 20, 30, 40, 50, 60, 70, 80].map((k) => [String(k), r.lost.includes(k) ? 'lost' : 'ok']);
    const answer = r.lost.length ? 'half' : 'all';
    const why = keep
      ? 'The split receipt was saved first, so recovery finishes the parent pointer. Every row is reachable.'
      : 'Rows 50 to 80 sit on a page that no parent points to. They are on disk but no search can reach them.';
    return { boxes, answer, why };
  },
  2: (keep) => {
    const r = tornWrite({ receiptFirst: keep });
    const answer = r.repaired ? '150' : 'torn';
    const boxes = [['on disk: ' + r.onDisk, 'lost'], ['after recovery: ' + r.recovered, r.repaired ? 'ok' : 'lost']];
    const why = keep
      ? 'The receipt reached the journal before the page write, so recovery rewrites the whole page from it.'
      : 'Nothing outside the page says what it should hold. The torn bytes stay torn.';
    return { boxes, answer, why };
  },
  3: (keep) => {
    const r = compactPage({ updateSlots: keep });
    const boxes = Object.entries(r.reads).map(([k, v]) => [`read ${k} → ${v}`, k === v ? 'ok' : 'lost']);
    const answer = r.reads.C;
    const why = keep
      ? 'Each slot points to its row’s new place, so every read finds the right row.'
      : 'C moved into B\'s old spot, but its slot still points at the old place, where D now sits.';
    return { boxes, answer, why };
  },
  4: (keep) => {
    const r = recoverTwice({ compensation: keep });
    const boxes = [['A ' + r.final.A, 'ok'], ['B ' + r.final.B, r.correct ? 'ok' : 'lost']];
    const answer = String(r.final.B);
    const why = keep
      ? 'The "undone" receipt tells the second recovery that B\'s +5 was already erased, so it skips it.'
      : 'With no "undone" receipt, the second recovery erases B\'s +5 again and B drops below where it started.';
    return { boxes, answer, why };
  },
  5: (keep) => {
    const r = checkpointRedo({ startAtOldest: keep });
    const boxes = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => [String(n), r.replayed.includes(n) ? 'ok' : 'skip']);
    const answer = r.pageSurvives ? 'yes' : 'no';
    const why = keep
      ? 'Replay starts at receipt 3, the oldest unsaved page\'s receipt, so page P gets its change back.'
      : 'Replay starts at the checkpoint, receipt 5. The change at receipt 3 is never replayed, so P loses it.';
    return { boxes, answer, why };
  },
};

function renderBoxes(boxes) {
  const row = document.createElement('div');
  row.className = 'boxes';
  for (const [label, state] of boxes) {
    const box = document.createElement('span');
    box.className = `box box-${state}`;
    box.textContent = label;
    row.append(box);
  }
  return row;
}

function verdictText(guess, answer) {
  if (guess === answer) return 'Your prediction held.';
  return 'Your prediction failed. Look at what survived before reading why.';
}

function run(section) {
  const keep = section.querySelector('[data-switch]').checked;
  const guess = section.querySelector('input[type=radio]:checked')?.value;
  const result = RUNGS[section.dataset.rung](keep);
  const out = section.querySelector('[data-outcome]');
  const passed = guess === result.answer;
  const verdict = document.createElement('p');
  verdict.className = passed ? 'verdict verdict-held' : 'verdict verdict-failed';
  verdict.textContent = verdictText(guess, result.answer);
  const why = document.createElement('p');
  why.textContent = result.why;
  out.replaceChildren(verdict, renderBoxes(result.boxes), why);
  out.hidden = false;
  if (typeof window.siteAnalytics === 'function') {
    const act = 'rung-' + section.dataset.rung;
    window.siteAnalytics('exercise_attempted', 'btree-wal-lab', act);
    window.siteAnalytics(passed ? 'exercise_passed' : 'exercise_failed', 'btree-wal-lab', act);
  }
}

function wire(section) {
  const button = section.querySelector('[data-run]');
  const toggle = section.querySelector('[data-switch]');
  section.querySelectorAll('input[type=radio]').forEach((radio) => {
    radio.addEventListener('change', () => { button.disabled = false; });
  });
  toggle.addEventListener('change', () => {
    section.querySelectorAll('.toggle-line').forEach((line) => line.classList.toggle('removed', !toggle.checked));
    section.querySelector('[data-outcome]').hidden = true;
  });
  button.addEventListener('click', () => run(section));
}

document.querySelectorAll('.rung').forEach(wire);
if (location.hash === '#studio') document.getElementById('studio')?.scrollIntoView();
