import { lessons } from './lessons.js';
export const practice=Object.fromEntries(lessons.flatMap(l=>[
  ['predict-'+l.id,{prompt:l.question,options:l.choices}],
  ['repair-'+l.id,{prompt:l.build.prompt,options:l.build.choices}]
]));
