import { writeFileSync } from 'node:fs';
import { lessons } from '../lessons.js';

// These are Ivy's reading copies of the same prediction and feedback displayed in the lab.
const terms = ['sector','unrecoverable read error','stripe','shard','parity','exclusive OR','XOR','hexadecimal','syndrome','checksum','finite field','primitive polynomial','exp table','log table','systematic code','Reed–Solomon','Vandermonde','Cauchy','erasures','Gaussian elimination','pivot','bit rot','CRC-32','cryptographic hash','matrix','inverse','scrub','RAID-5','RAID-6'];
function marked(text) {
  for (const term of terms) {
    const start = text.toLowerCase().indexOf(term.toLowerCase());
    if (start >= 0) text = text.slice(0,start)+'**'+text.slice(start,start+term.length)+'**'+text.slice(start+term.length);
  }
  return text;
}
for (const [i,l] of lessons.entries()) {
  const number = String(i+1).padStart(2,'0');
  const image = '!['+l.plate+'](../figures/'+(i+1)+'.svg)';
  const body = l.finding
    ? [image,l.caption,'## Make a prediction','{{practice:predict-'+(i+1)+'}}','## '+l.finding,marked(l.detail),
       '## Try it','{{practice:try-'+(i+1)+'}}',...(l.worked ? ['```text\n'+l.worked+'\n```'] : []),'## How the repair works',marked(l.principle)]
    : ['{{practice:invoice}}',l.task,'{{practice:archive}}',image,l.caption];
  const page = ['# '+l.title,marked(l.intro),...body,'[Open the interactive lesson](../index.html#lesson-'+(i+1)+')'].join('\n\n');
  writeFileSync(new URL('../lessons/'+number+'.md',import.meta.url),page+'\n');
}
