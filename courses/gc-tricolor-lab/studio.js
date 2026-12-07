import { abandonedLoop, threeColorWave, frameSlices, pointerSwap, guardedSwap } from './studio-engine.js';

// Each step turns the learner's switch (and slider) into a model run:
// boxes to draw, the true answer to the prediction, and why it came out that way.
const RUNGS = {
  1: ({ on }) => {
    const r = abandonedLoop({ trace: on });
    const boxes = ['A', 'B'].map((id) => [`${id} ${r.freed.includes(id) ? 'freed' : 'kept'}${r.count ? ` · count ${r.count[id]}` : ''}`, r.freed.includes(id) ? 'ok' : 'lost']);
    const answer = r.freed.length === 2 ? 'both' : r.freed.length ? 'A' : 'none';
    const why = on
      ? 'No chain of arrows from a root reaches A or B any more, so tracing frees both.'
      : 'B still points at A and A still points at B, so each count stays at one. Neither is ever freed: a leak.';
    return { boxes, answer, why, model: r };
  },
  2: ({ on }) => {
    const r = threeColorWave({ checkWhite: on });
    const boxes = r.visits.map((id, i) => [`${i + 1}. ${id}`, i < 3 ? 'ok' : 'lost']);
    if (r.finished) boxes.push(['D white · freed', 'skip']);
    else boxes.push(['still going…', 'lost']);
    const answer = r.finished ? 'once' : 'forever';
    const why = on
      ? 'When C points back at A, A is already black, so it is skipped. The wave stops; D was never reached, so it is freed.'
      : 'Without the check, C paints A grey again, A paints B grey again, and the wave circles the loop with no end.';
    return { boxes, answer, why, model: r };
  },
  3: ({ on, budget }) => {
    const r = frameSlices({ budget, sliced: on });
    const boxes = r.frames.map((n, i) => [`frame ${i + 1} · ${n.toLocaleString('en-US')}`, n > 300 ? 'lost' : 'ok']);
    const answer = r.stutters ? 'yes' : 'no';
    const why = !on
      ? `All 2,000 boxes in one frame: the picture freezes for about ${r.frozenMs} milliseconds.`
      : r.stutters
        ? `Each slice of ${budget} is more than the 300 a frame has room for, so ${r.stutters} frames run late.`
        : `Each slice fits in a frame's spare time. The collection spreads over ${r.frames.length} frames and the game never stalls.`;
    return { boxes, answer, why, model: r };
  },
  4: ({ on }) => {
    const r = pointerSwap({ appRunsMidScan: on });
    const boxes = ['X', 'G', 'W', 'Z'].map((id) => [`${id} ${r.freed.includes(id) ? 'freed' : 'kept'}`, r.freedLive.includes(id) ? 'lost' : r.freed.includes(id) ? 'skip' : 'ok']);
    const answer = r.freed.includes('W') ? 'freed' : 'kept';
    const why = on
      ? 'X was already finished, so nobody checks its arrows again. G lost its arrow before it was checked. W stays white and is freed while X still points at it.'
      : 'With the program waiting, G is checked while it still points at W, so W turns black and survives. Only Z, true garbage, is freed.';
    return { boxes, answer, why, model: r };
  },
  5: ({ on }) => {
    const r = guardedSwap({ queueOnShade: on });
    const boxes = ['X', 'G', 'W', 'C', 'Z'].map((id) => [`${id} ${r.freed.includes(id) ? 'freed' : 'kept'}`, r.freedLive.includes(id) ? 'lost' : r.freed.includes(id) ? 'skip' : 'ok']);
    const answer = r.freedLive.length === 0 ? 'none' : r.freedLive.join('') === 'C' ? 'C' : 'WC';
    const why = on
      ? 'W joins the to-visit list, so it is checked, C turns grey then black, and only Z, true garbage, is freed.'
      : 'W is grey, so it survives, but nothing ever checks its arrows. C stays white and is freed while W still points at it.';
    return { boxes, answer, why, model: r };
  },
};

// Coordinates are in a 320-unit viewBox. Keep each box in place as its state changes.
function diagramBox(x, y, width, label, detail, state = 'plain') {
  return `<g class="diagram-box diagram-${state}" transform="translate(${x} ${y})">
    <rect x="${-width / 2}" y="-23" width="${width}" height="46" rx="5"/>
    <text y="${detail ? -2 : 5}">${label}</text>
    ${detail ? `<text class="box-detail" y="16">${detail}</text>` : ''}
  </g>`;
}

function diagramArrow(step, path) {
  return `<path class="diagram-arrow" d="${path}" marker-end="url(#studio-arrow-${step})"/>`;
}

function loopDiagram(run) {
  const freed = run?.freed.includes('A');
  const detail = freed ? 'freed' : run ? 'count 1' : '';
  const state = freed ? 'freed' : 'plain';
  const edges = [];
  if (!run) edges.push('M94 42H126');
  if (!freed) edges.push('M193 33H241', 'M242 51H194');
  const boxes = diagramBox(52, 42, 84, 'Program', '') +
    diagramBox(160, 42, 62, 'A', detail, state) + diagramBox(276, 42, 62, 'B', detail, state);
  const caption = !run ? 'The program holds A. A and B hold each other.' :
    freed ? 'The program let go of A. Tracing freed the entire loop.' :
      'The program let go of A. Each box still has one arrow pointing in.';
  return { boxes, edges, caption, height: 84 };
}

function waveDiagram(run) {
  const colors = run?.color ?? { A: 'grey', B: 'white', C: 'white', D: 'white' };
  const positions = { A: [155, 35], B: [269, 35], C: [212, 116], D: [48, 116] };
  let boxes = diagramBox(48, 35, 74, 'Roots', '');
  for (const [id, [x, y]] of Object.entries(positions)) {
    const state = run?.freed.includes(id) ? 'freed' : colors[id];
    boxes += diagramBox(x, y, 70, id, state, state);
  }
  const edges = ['M85 35H118', 'M190 35H232', 'M261 58L228 90', 'M200 93L169 61'];
  const caption = !run ? 'The wave starts at A. Follow the loop back to A.' :
    run.finished ? 'The wave finished the loop. D had no incoming arrow and was freed.' :
      `After ${run.visits.length} visits, A is grey again. The wave is still going.`;
  return { boxes, edges, caption, height: 151 };
}

function frameDiagram(run) {
  if (!run) {
    const boxes = diagramBox(76, 40, 126, 'Heap', '2,000 boxes') +
      diagramBox(243, 40, 130, 'One frame', 'room for 300');
    return { boxes, edges: ['M139 40H176'], caption: 'The game and the collector share each frame.', height: 80 };
  }
  const last = run.frames.length - 1;
  const indices = last === 0 ? [0] : [0, 1, last];
  let boxes = '';
  for (const [slot, i] of indices.entries()) {
    const count = run.frames[i];
    boxes += diagramBox(52 + slot * 108, 40, 94, `Frame ${i + 1}`, `${count.toLocaleString('en-US')} boxes`, count > 300 ? 'late' : 'plain');
  }
  const edges = last === 0 ? [] : ['M100 40H111', 'M208 40H219'];
  const caption = last === 0 ? 'One frame had to check every box.' :
    `The first two frames and the last of ${last + 1} are shown. ${run.stutters} ran late.`;
  return { boxes, edges, caption, height: 80 };
}

function swapDiagram(step, run) {
  const colors = run?.color ?? { X: 'black', G: 'grey', W: 'white', C: 'white', Z: 'white' };
  const positions = { X: [66, 90], G: [254, 90], W: [160, 151], Z: [254, 210] };
  if (step === '5') positions.C = [66, 210];
  let boxes = diagramBox(160, 28, 80, 'Roots', '');
  for (const [id, [x, y]] of Object.entries(positions)) {
    const state = run?.freed.includes(id) ? 'freed' : colors[id];
    boxes += diagramBox(x, y, 76, id, state, state);
  }
  const edges = ['M134 51L86 65', 'M186 51L234 65', run ? 'M88 113L135 126' : 'M232 113L185 126'];
  if (step === '5') edges.push('M139 174L90 185');
  let caption = 'G holds the arrow to W. Z is out of reach.';
  if (run?.freedLive.length) {
    caption = step === '4' ? 'X now points at W, even though W was freed.' :
      'X now points at W. W still points at C, even though C was freed.';
  } else if (run) {
    caption = step === '4' ? 'X got its arrow after G found W. Only Z was freed.' :
      'X now points at W. Checking W saved C. Only Z was freed.';
  }
  return { boxes, edges, caption, height: 244 };
}

function drawDiagram(section, model) {
  const step = section.dataset.rung;
  const figure = section.querySelector('.studio-diagram');
  const svg = figure.querySelector('svg');
  const scenes = { 1: loopDiagram, 2: waveDiagram, 3: frameDiagram };
  const scene = scenes[step] ? scenes[step](model) : swapDiagram(step, model);
  svg.setAttribute('viewBox', `0 0 320 ${scene.height}`);
  svg.setAttribute('aria-label', scene.caption);
  svg.innerHTML = `<defs><marker id="studio-arrow-${step}" viewBox="0 0 8 8" refX="7" refY="4"
    markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto">
    <path class="diagram-tip" d="M0 0L8 4L0 8Z"/></marker></defs>
    ${scene.edges.map((path) => diagramArrow(step, path)).join('')}${scene.boxes}`;
  figure.querySelector('figcaption').textContent = scene.caption;
}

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
  return 'Your prediction failed. Look at what happened before reading why.';
}

function settings(section) {
  const slider = section.querySelector('[data-budget]');
  return { on: section.querySelector('[data-switch]').checked, budget: slider ? Number(slider.value) : 0 };
}

function run(section) {
  const guess = section.querySelector('input[type=radio]:checked')?.value;
  const result = RUNGS[section.dataset.rung](settings(section));
  const passed = guess === result.answer;
  const verdict = document.createElement('p');
  verdict.className = passed ? 'verdict verdict-held' : 'verdict verdict-failed';
  verdict.textContent = verdictText(guess, result.answer);
  const why = document.createElement('p');
  why.textContent = result.why;
  const out = section.querySelector('[data-outcome]');
  out.replaceChildren(verdict, renderBoxes(result.boxes), why);
  drawDiagram(section, result.model);
  out.hidden = false;
  if (typeof window.siteAnalytics === 'function') {
    const act = 'rung-' + section.dataset.rung;
    window.siteAnalytics('exercise_attempted', 'gc-tricolor-lab', act);
    window.siteAnalytics(passed ? 'exercise_passed' : 'exercise_failed', 'gc-tricolor-lab', act);
  }
}

function showLines(section) {
  const on = section.querySelector('[data-switch]').checked;
  section.querySelectorAll('.toggle-line').forEach((line) => {
    const active = line.classList.contains('toggle-inverse') ? !on : on;
    line.classList.toggle('removed', !active);
  });
}

function wire(section) {
  const button = section.querySelector('[data-run]');
  const hide = () => {
    section.querySelector('[data-outcome]').hidden = true;
    drawDiagram(section);
  };
  section.querySelectorAll('input[type=radio]').forEach((radio) => {
    radio.addEventListener('change', () => {
      button.disabled = false;
      hide();
    });
  });
  section.querySelector('[data-switch]').addEventListener('change', () => { showLines(section); hide(); });
  const slider = section.querySelector('[data-budget]');
  slider?.addEventListener('input', () => {
    section.querySelector('[data-budget-out]').textContent = slider.value;
    hide();
  });
  button.addEventListener('click', () => run(section));
  showLines(section);
  drawDiagram(section);
}

document.querySelectorAll('.studio .rung').forEach(wire);
if (location.hash === '#studio') document.getElementById('studio')?.scrollIntoView();
