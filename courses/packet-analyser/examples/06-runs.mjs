// Runs the lab commands lesson 6 shows, in a new project folder made
// with node lab.mjs start on the supplied route, and prints what each
// one printed between region markers. The lesson's output listings
// are cut from this, so they are what the commands print.
//
//   node examples/06-runs.mjs > examples/06-runs.txt
//
// The project folder goes in a new folder under PEEK_SCRATCH, or under
// the system's temporary folder, removed when it ends; nothing in the
// course is changed.
import { fileURLToPath } from 'node:url';
import { workspace, failures, region } from './01-runs.mjs';

// A supplied-route project at lesson N, ready to check.
export function supplied(w, n) {
  w.lab('start', 'project', 'supplied');
  for (let k = 2; k <= n; k++) {
    w.lab('next', 'project', String(k), 'supplied');
  }
}

// The first FAIL block of a check's output.
export function firstFailure(text) {
  const blocks = failures(text).split(/\n(?= {2}FAIL)/);
  return blocks[0];
}

function main() {
  const w = workspace();
  const out = [];
  supplied(w, 6);
  out.push(region('wall', w.lab('wall', 'project', '6')));
  const undo = w.edit(
    'project',
    'peek/tcp.mjs',
    "if (this.policy === 'last') this.buffer[at] = byte;",
    "if (this.policy !== 'last') this.buffer[at] = byte;",
  );
  const broken = w.lab('check', 'project', '6');
  out.push(region('break', firstFailure(broken)));
  undo();
  console.log(out.join('\n').trimEnd());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
