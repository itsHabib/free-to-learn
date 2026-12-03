import { analyze } from './wasm-verifier.js';
import { lessons } from './lessons.js';
import { bench } from './view.js';

// The shipped HTML already contains all lesson traces. Serving it from localhost
// additionally enables experiments with arbitrary programs in the teaching subset.
const lessonNumber = Number(document.body.dataset.lesson);
const lesson = lessons[lessonNumber - 1];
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
          ['params','results'].some(k => ins[k] !== undefined && !Array.isArray(ins[k])))) {
      throw new Error('Use up to 64 instruction objects, each with an op name and arrays for any params or results.');
    }
    const result = analyze(program);
    // Keep repeated loop traces cheap to inspect in the editable console.
    const frames = result.runtime.trace;
    if (frames.length > 64) result.runtime = {...result.runtime,trace:frames.slice(0,64),truncated:true};
    output.innerHTML = bench('custom',program,result);
    status.textContent = (result.validation.ok?'Types accepted. ':'Types rejected. ')+
      ({done:'Run finished.',trap:'Run trapped.',limit:'Run reached its step limit.',invalid:'Execution blocked.'})[result.runtime.status]+
      (frames.length>64?' Showing the first 64 executed instructions.':'');
  } catch(error) {
    output.replaceChildren();
    status.textContent = error.message;
  }
});
