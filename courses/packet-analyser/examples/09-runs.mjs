// Runs the lab commands lesson 9 shows, in a new project folder made
// with node lab.mjs start on the supplied route, and prints what each
// one printed between region markers. The lesson's output listings
// are cut from this, so they are what the commands print.
//
//   node examples/09-runs.mjs > examples/09-runs.txt
//
// The project folder goes in a new folder under PEEK_SCRATCH, or under
// the system's temporary folder, removed when it ends; nothing in the
// course is changed.
import { fileURLToPath } from 'node:url';
import { workspace, failures, region } from './01-runs.mjs';
import { supplied } from './06-runs.mjs';

const HARBOUR = 'captures/harbour.pcapng';

function main() {
  const w = workspace();
  const out = [];
  supplied(w, 9);
  out.push(
    region(
      'first',
      w.peek(
        'project',
        HARBOUR,
        'tcp.port == 80 && ip.src == 192.0.2.10',
      ),
    ),
  );
  out.push(region('wall', w.lab('wall', 'project', '9')));
  const error = w.peek('project', HARBOUR, 'tcp.port == "x"');
  out.push(region('error', error));
  const undo = w.edit(
    'project',
    'peek/filter.mjs',
    'const PRECEDENCE = { or: 1, and: 2 };',
    'const PRECEDENCE = { or: 2, and: 1 };',
  );
  out.push(region('break', failures(w.lab('check', 'project', '9'))));
  undo();
  console.log(out.join('\n').trimEnd());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
