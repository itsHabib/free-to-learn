// Runs the commands lesson 4 shows, in new project folders, and prints
// what each printed between region markers.
//
//   node examples/04-runs.mjs > examples/04-runs.txt
import { fileURLToPath } from 'node:url';
import { workspace, failures, region } from './01-runs.mjs';

const SUMS = [
  'frame.number',
  'ip.checksum.status',
  'tcp.checksum.status',
  'udp.checksum',
  'udp.checksum.status',
].join(',');

function main() {
  const w = workspace();
  const out = [];
  w.lab('start', 'project', 'supplied');
  for (const n of ['2', '3', '4']) {
    w.lab('next', 'project', n, 'supplied');
  }
  const fields = (name) =>
    w
      .peek('project', `captures/${name}`, '--fields', SUMS)
      .split('\n')
      .filter((l) => !l.startsWith('peek: '));
  out.push(region('harbour', fields('harbour.pcapng').join('\n')));
  out.push(region('crafted', fields('checksums.pcapng').join('\n')));
  out.push(region('check', w.lab('check', 'project', '4')));
  out.push(region('wall', w.lab('wall', 'project', '4')));
  const undo = w.edit(
    'project',
    'peek/checksum.mjs',
    'return sum === 0xffff ? STATUS.GOOD : STATUS.BAD;',
    'return STATUS.GOOD;',
  );
  out.push(region('break', failures(w.lab('check', 'project', '4'))));
  undo();
  for (const name of ['harbour', 'offload', 'checksums']) {
    const capture = `${name}.pcapng`;
    const said = w.lab('oracle', 'tcpdump', 'project', capture);
    out.push(region(`oracle-${name}`, said));
  }
  out.push(
    region('transfer', w.lab('check', 'project', '4', '--transfer')),
  );
  console.log(out.join('\n').trimEnd());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
