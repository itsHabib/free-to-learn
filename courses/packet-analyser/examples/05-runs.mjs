// Runs the commands lesson 5 shows, in new project folders, and prints
// what each printed between region markers.
//
//   node examples/05-runs.mjs > examples/05-runs.txt
import { fileURLToPath } from 'node:url';
import { workspace, failures, region } from './01-runs.mjs';

const FRAG = 'captures/fragments.pcapng';
const WIN = [
  'frame.number',
  'ip.id',
  'ip.flags.mf',
  'ip.frag_offset',
  'ip.reassembled_in',
  'udp.length',
  'udp.checksum.status',
].join(',');
const POLICY = [
  'frame.number',
  'ip.reassembled_in',
  'peek.conflict_bytes',
  'udp.checksum.status',
].join(',');

// The header line and the rows of frames `from` to `to`.
function rows(text, from, to) {
  return text
    .split('\n')
    .filter((l) => {
      const n = Number(l.split('\t')[0]);
      return l.startsWith('frame.') || (n >= from && n <= to);
    })
    .join('\n');
}

function main() {
  const w = workspace();
  const out = [];
  w.lab('start', 'project', 'supplied');
  for (const n of ['2', '3', '4', '5']) {
    w.lab('next', 'project', n, 'supplied');
  }
  const win = w.peek('project', FRAG, '--fields', WIN);
  out.push(region('win', rows(win, 1, 3)));
  for (const policy of ['first', 'last']) {
    const said = w.peek(
      'project',
      FRAG,
      '--policy',
      policy,
      '--fields',
      POLICY,
    );
    out.push(region(`policy-${policy}`, rows(said, 17, 21)));
  }
  out.push(region('check', w.lab('check', 'project', '5')));
  out.push(region('wall', w.lab('wall', 'project', '5')));
  const undo = w.edit(
    'project',
    'peek/ipfrag.mjs',
    "    if (policy === 'last') dg.bytes[at] = bytes[i];",
    '    dg.bytes[at] = bytes[i];',
  );
  out.push(region('break', failures(w.lab('check', 'project', '5'))));
  undo();
  out.push(
    region('transfer', w.lab('check', 'project', '5', '--transfer')),
  );
  console.log(out.join('\n').trimEnd());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
