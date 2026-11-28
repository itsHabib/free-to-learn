// Runs the lab commands lesson 8 shows, in a new project folder made
// with node lab.mjs start on the supplied route, and prints what each
// one printed between region markers. The lesson's output listings
// are cut from this, so they are what the commands print.
//
//   node examples/08-runs.mjs > examples/08-runs.txt
//
// The project folder goes in a new folder under PEEK_SCRATCH, or under
// the system's temporary folder, removed when it ends; nothing in the
// course is changed.
import { fileURLToPath } from 'node:url';
import { workspace, region } from './01-runs.mjs';
import { supplied, firstFailure } from './06-runs.mjs';

function main() {
  const w = workspace();
  const out = [];
  supplied(w, 8);
  out.push(region('wall', w.lab('wall', 'project', '8')));
  const guard =
    'if (!(target < run)) ' + 'throw pointerError(pos, target, run);';
  const undo = w.edit(
    'project',
    'peek/dns.mjs',
    `      ${guard}\n`,
    '',
  );
  const broken = w.lab('check', 'project', '8');
  out.push(region('break', firstFailure(broken)));
  undo();
  console.log(out.join('\n').trimEnd());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
