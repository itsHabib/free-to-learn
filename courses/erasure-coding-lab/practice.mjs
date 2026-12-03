import { lessons } from './lessons.js';
import { examCase } from './exam.js';

export const practice = {};
for (const [i, lesson] of lessons.entries()) {
  practice['predict-'+(i+1)] = { prompt:lesson.prompt, options:lesson.choices || [] };
  practice['try-'+(i+1)] = { prompt:lesson.task };
}
for (const id of ['invoice','archive']) {
  practice[id] = { prompt:examCase(id).ticket, options:['Enough to recover','Need another copy'] };
}
