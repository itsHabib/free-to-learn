// Runs the lab commands lesson 7 shows, in a new project folder made
// with node lab.mjs start on the supplied route, and prints what each
// one printed between region markers. The lesson's output listings
// are cut from this, so they are what the commands print.
//
//   node examples/07-runs.mjs > examples/07-runs.txt
//
// The project folder goes in a new folder under PEEK_SCRATCH, or under
// the system's temporary folder, removed when it ends; nothing in the
// course is changed.
import { fileURLToPath } from 'node:url';
import { workspace, region } from './01-runs.mjs';
import { supplied, firstFailure } from './06-runs.mjs';

const COLUMNS = 'frame.number,tcp.stream,tcp.flags,tcp.seq,tcp.len';

// The header and the rows of frames `from` to `to`.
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
  supplied(w, 7);
  const all = w.peek(
    'project',
    'captures/streams.pcapng',
    '--fields',
    COLUMNS,
  );
  out.push(region('streams', rows(all, 64, 79)));
  out.push(region('wall', w.lab('wall', 'project', '7')));
  const undo = w.edit(
    'project',
    'peek/conv.mjs',
    "packet.fields['peek.stream_bytes']?.[0] ?? 0",
    'packet.payload.length',
  );
  const broken = w.lab('check', 'project', '7');
  out.push(region('break', firstFailure(broken)));
  undo();
  console.log(out.join('\n').trimEnd());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
