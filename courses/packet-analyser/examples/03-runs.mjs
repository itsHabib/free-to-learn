// Runs the commands lesson 3 shows, in new project folders, and prints
// what each printed between region markers.
//
//   node examples/03-runs.mjs > examples/03-runs.txt
import { fileURLToPath } from 'node:url';
import { workspace, failures, region } from './01-runs.mjs';

const LAYERS = 'captures/layers.pcapng';
const V6 = [
  'frame.number',
  'ipv6.nxt',
  'ipv6.plen',
  'udp.srcport',
  'udp.dstport',
  'udp.length',
].join(',');

function main() {
  const w = workspace();
  const out = [];
  w.lab('start', 'project', 'supplied');
  w.lab('next', 'project', '2', 'supplied');
  w.lab('next', 'project', '3', 'supplied');
  const harbour = 'captures/harbour.pcapng';
  out.push(region('peek', w.peek('project', harbour)));
  const v6 = w
    .peek('project', LAYERS, '--fields', V6)
    .split('\n')
    .filter((l) => /^(frame\.|2[678]\t)/.test(l));
  out.push(region('v6', v6.join('\n')));
  out.push(region('check', w.lab('check', 'project', '3')));
  out.push(region('wall', w.lab('wall', 'project', '3')));
  const undo = w.edit(
    'project',
    'peek/layers.mjs',
    'const hdrLen = (data[at] & 0x0f) * 4;',
    'const hdrLen = 20;',
  );
  out.push(region('break', failures(w.lab('check', 'project', '3'))));
  undo();
  for (const name of ['harbour.pcapng', 'layers.pcapng']) {
    const said = w.lab('oracle', 'tcpdump', 'project', name);
    out.push(region(`oracle-${name.split('.')[0]}`, said));
  }
  out.push(
    region('transfer', w.lab('check', 'project', '3', '--transfer')),
  );
  console.log(out.join('\n').trimEnd());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
