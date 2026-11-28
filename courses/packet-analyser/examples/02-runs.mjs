// Runs the commands lesson 2 shows, in new project folders, and prints
// what each printed between region markers.
//
//   node examples/02-runs.mjs > examples/02-runs.txt
import { fileURLToPath } from 'node:url';
import { workspace, failures, region } from './01-runs.mjs';

function main() {
  const w = workspace();
  const out = [];
  w.lab('start', 'mine', 'supplied');
  w.lab('next', 'mine', '2', 'write');
  const harbour = 'captures/harbour.pcapng';
  out.push(region('write-peek', w.peek('mine', harbour)));
  w.lab('start', 'project', 'supplied');
  out.push(region('next', w.lab('next', 'project', '2', 'supplied')));
  out.push(region('peek', w.peek('project', harbour)));
  out.push(
    region('two-ports', w.peek('project', 'captures/two-ports.pcapng')),
  );
  out.push(region('check', w.lab('check', 'project', '2')));
  out.push(region('wall', w.lab('wall', 'project', '2')));
  const undo = w.edit(
    'project',
    'peek/capture.mjs',
    'return tsresol & 0x80 ? 2n ** exponent : 10n ** exponent;',
    'return 10n ** exponent;',
  );
  out.push(region('break', failures(w.lab('check', 'project', '2'))));
  undo();
  out.push(
    region('transfer', w.lab('check', 'project', '2', '--transfer')),
  );
  console.log(out.join('\n').trimEnd());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
