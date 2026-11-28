// Runs the commands lesson 1 shows, in a new project folder made
// with node lab.mjs start, and prints what each one printed between
// region markers. The lesson's output listings are cut from this, so
// they are what the commands print.
//
//   node examples/01-runs.mjs > examples/01-runs.txt
//
// The project folders go in a new folder under PEEK_SCRATCH, or under
// the system's temporary folder, removed when it ends; nothing in the
// course is changed.
import { URL } from 'node:url';
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const course = fileURLToPath(new URL('..', import.meta.url));

// A folder holding project folders, and the commands to run in it.
export function workspace() {
  const base = process.env.PEEK_SCRATCH ?? tmpdir();
  const dir = mkdtempSync(join(base, 'peek-runs-'));
  const clean = () => rmSync(dir, { recursive: true, force: true });
  process.on('exit', clean);
  const run = (args, cwd) => {
    const r = spawnSync(process.execPath, args, {
      cwd,
      encoding: 'utf8',
    });
    return `${r.stdout}${r.stderr}`
      .split('\n')
      .filter((l) => !l.startsWith('Saved this attempt'))
      .join('\n')
      .trimEnd();
  };
  return {
    lab: (...args) => run([join(course, 'lab.mjs'), ...args], dir),
    peek: (name, ...args) =>
      run([join(dir, name, 'peek', 'peek.mjs'), ...args], course),
    // One exact edit to a project file: `from` must occur once.
    edit(name, file, from, to) {
      const path = join(dir, name, file);
      const text = readFileSync(path, 'utf8');
      if (text.split(from).length !== 2) {
        throw new Error(`${file}: the edit's text must occur once`);
      }
      writeFileSync(path, text.replace(from, to));
      return () => writeFileSync(path, text);
    },
  };
}

// The FAIL lines of a check, each with the lines that explain it.
export function failures(text) {
  const out = [];
  let keep = false;
  for (const line of text.split('\n')) {
    if (/^ {2}(PASS|BLOCKED)/.test(line) || !line.startsWith('  ')) {
      keep = false;
    }
    if (/^ {2}FAIL/.test(line)) keep = true;
    if (keep) out.push(line);
  }
  return out.join('\n');
}

export const region = (name, text) =>
  [`// region: ${name}`, text, `// endregion: ${name}`, ''].join('\n');

// The lines of `text` from the first one matching `from` to the
// first one after it matching `to`, both included.
export function lines(text, from, to) {
  const all = text.split('\n');
  const a = all.findIndex((l) => from.test(l));
  const b = all.findIndex((l, i) => i >= a && to.test(l));
  return all.slice(a, b + 1).join('\n');
}

function main() {
  const w = workspace();
  const out = [];
  w.lab('start', 'mine', 'write');
  const harbour = 'captures/harbour-le-usec.pcap';
  out.push(region('write-peek', w.peek('mine', harbour)));
  w.lab('start', 'project', 'supplied');
  out.push(region('peek', w.peek('project', harbour)));
  out.push(region('check', w.lab('check', 'project', '1')));
  out.push(region('wall', w.lab('wall', 'project', '1')));
  out.push(region('cut', w.peek('project', 'captures/cut.pcap')));
  const undo = w.edit(
    'project',
    'peek/capture.mjs',
    'return { little: kind.little, nano: kind.nano, snaplen, link };',
    'return { little: true, nano: kind.nano, snaplen, link };',
  );
  out.push(region('break', failures(w.lab('check', 'project', '1'))));
  undo();
  out.push(
    region(
      'oracle',
      w.lab('oracle', 'tcpdump', 'project', 'harbour-le-usec.pcap'),
    ),
  );
  out.push(
    region('transfer', w.lab('check', 'project', '1', '--transfer')),
  );
  console.log(out.join('\n').trimEnd());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
