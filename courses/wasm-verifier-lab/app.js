import { mountWasmVerifier3dStage } from './3d-stage.js';
import { analyze } from './wasm-verifier.js';
import { startHere, lessons } from './lessons.js';
import { bench } from './view.js';

// The shipped HTML already contains all lesson traces. Serving it from localhost
// additionally enables experiments with arbitrary programs in the teaching subset.
const lessonNumber = Number(document.body.dataset.lesson);
const lesson = lessons[lessonNumber - 1];
const stageHost = document.createElement('div');
const stageSlot = () => document.querySelector('#lesson-1-view:not([hidden]) [data-wasm-stage], #start-here-view:not([hidden]) [data-wasm-stage], main > [data-wasm-stage]');
stageSlot()?.append(stageHost);
mountWasmVerifier3dStage(stageHost);

const editor = document.querySelector('#editor');
const field = editor.querySelector('textarea');
field.value = JSON.stringify(lesson.program, null, 2);
editor.hidden = false;

editor.querySelector('button').addEventListener('click', () => {
  const output = editor.querySelector('.experiment-output');
  const status = editor.querySelector('[role="status"]');
  try {
    const program = JSON.parse(field.value);
    if (!Array.isArray(program?.code) || program.code.length > 64 ||
        program.code.some(ins => !ins || typeof ins.op !== 'string' ||
          ['params', 'results'].some(k => ins[k] !== undefined && !Array.isArray(ins[k])))) {
      throw new Error('Use up to 64 instruction objects, each with an op name and arrays for any params or results.');
    }
    const result = analyze(program);
    const frames = result.runtime.trace;
    if (frames.length > 64) result.runtime = { ...result.runtime, trace: frames.slice(0, 64), truncated: true };
    output.innerHTML = bench('custom', program, result);
    status.textContent = (result.validation.ok ? 'Types accepted. ' : 'Types rejected. ') +
      ({ done: 'Run finished.', trap: 'Run trapped.', limit: 'Run reached its step limit.', invalid: 'Execution blocked.' })[result.runtime.status] +
      (frames.length > 64 ? ' Showing the first 64 executed instructions.' : '');
  } catch (error) {
    output.replaceChildren();
    status.textContent = error.message;
  }
});

// On index.html (lessonNumber === 1), toggle between Start Here (#start-here) and Lesson 1 (#lesson-1)
// and power the interactive Start Here Stack Machine Tray + 64 KiB Memory Wall primer.
if (lessonNumber === 1) {
  const startView = document.querySelector('#start-here-view');
  const lessonView = document.querySelector('#lesson-1-view');
  const crumbLabel = document.querySelector('#crumb-label');

  const syncView = (shouldScroll = false) => {
    const h = location.hash;
    const showLesson = h === '#lesson-1' || h === '#build' || h === '#editor';
    if (startView && lessonView) {
      startView.hidden = showLesson;
      lessonView.hidden = !showLesson;
    }
    stageSlot()?.append(stageHost);
    if (crumbLabel) crumbLabel.textContent = showLesson ? 'Lesson 01' : 'Start Here';
    document.querySelectorAll('[data-nav="start-here"]').forEach(a => {
      if (showLesson) a.removeAttribute('aria-current');
      else a.setAttribute('aria-current', 'page');
    });
    document.querySelectorAll('[data-nav="lesson-1"]').forEach(a => {
      if (showLesson) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('.rail-progress a[aria-label="Lesson 1"]').forEach(a => {
      a.classList.toggle('active', showLesson);
    });
    if (shouldScroll) window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', () => syncView(true));
  syncView(false);

  const stackBtns = document.querySelector('#sh-stack-btns');
  const stackTray = document.querySelector('#sh-stack-tray');
  const stackNote = document.querySelector('#sh-stack-note');
  if (stackBtns && stackTray && stackNote) {
    stackBtns.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sh-step]');
      if (!btn) return;
      const idx = Number(btn.dataset.shStep);
      const st = startHere.stackSteps[idx];
      if (!st) return;
      stackBtns.querySelectorAll('[data-sh-step]').forEach(b => {
        b.setAttribute('aria-pressed', String(Number(b.dataset.shStep) === idx));
      });
      if (st.stack.length) {
        stackTray.replaceChildren(...st.stack.map(item => {
          const span = document.createElement('span');
          span.className = 'stack-item';
          span.textContent = item;
          return span;
        }));
      } else {
        const empty = document.createElement('span');
        empty.className = 'empty';
        empty.textContent = '[ ] Empty Tray';
        stackTray.replaceChildren(empty);
      }
      stackNote.className = 'primer-note' + (st.ok ? '' : ' bad');
      stackNote.textContent = st.note;
    });
  }

  const memBtns = document.querySelector('#sh-mem-btns');
  const memNote = document.querySelector('#sh-mem-note');
  if (memBtns && memNote) {
    memBtns.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sh-mem]');
      if (!btn) return;
      const mode = btn.dataset.shMem;
      memBtns.querySelectorAll('[data-sh-mem]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.shMem === mode));
      });
      if (mode === 'fit') {
        memNote.className = 'primer-note';
        memNote.innerHTML = '<strong>ALLOWED:</strong> Bytes 65532, 65533, 65534, and 65535 all sit inside page 0 (&lt; 65536). Value 42 (0x2A) is written cleanly.';
      } else {
        memNote.className = 'primer-note bad';
        memNote.innerHTML = '<strong>TRAPPED (0 BYTES WRITTEN):</strong> The 4th byte lands on 65536 (past the 64 KiB wall!). WebAssembly rejects the whole write before touching bytes 65533–65535.';
      }
    });
  }
}
