// Lesson 10 checks: crc against every published check value and two
// check-only sets where refin and refout differ, then the
// learner's gauge link decoder on the senders' bytes of gauge-b against
// the salted hashes (framing, then fields), the answers to the
// questions, and the Lua dissector beside the decoder when tshark is
// here. The capture-side cases make sure lessons 1 to 9 still hold on
// the capstone's captures.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  COURSE, analyseFor, compareFields, expectedText, planColumns, truth,
  fail, notWritten, readTsv, report,
} from './common.mjs';
import {
  decodeAll, compare, checkAnswer, sources, impliedAnswers, derivedHash, GROUPS,
} from './capstone.mjs';
import { compareConv } from './07.mjs';
import { rebuild } from './06.mjs';
import { findTshark, runTshark, fieldArgs, normCell, PREFS } from './tshark.mjs';

const B = 'gauge-b.pcapng';
const answers = () => JSON.parse(readFileSync(join(COURSE, 'checks/answers.json'), 'utf8'));

function crcParams() {
  const file = join(COURSE, 'stages/10/peek/crc-params.json');
  return JSON.parse(readFileSync(file, 'utf8')).map((row) => ({
    ...row, poly: Number(row.poly), init: Number(row.init),
    xorout: Number(row.xorout), check: Number(row.check),
  }));
}

// A second CRC, written differently from the lesson's: one message bit
// at a time, in BigInt, feeding the bit into the register's top. It
// gives the check values of the sets below, which crc-params.json
// lacks: in all of its sets refin equals refout, so a crc that keys the
// final reflection on refin would pass them. It agrees with all of
// crc-params.json and with the catalogue's check value for CRC-12/UMTS.
function crcByBits({ width, poly, init, refin, refout, xorout }, bytes) {
  const w = BigInt(width);
  const mask = (1n << w) - 1n;
  const top = 1n << (w - 1n);
  let reg = BigInt(init);
  for (const byte of bytes) {
    for (let i = 0; i < 8; i++) {
      const bit = refin ? (byte >> i) & 1 : (byte >> (7 - i)) & 1;
      const feed = ((reg & top) !== 0n ? 1 : 0) ^ bit;
      reg = (reg << 1n) & mask;
      if (feed) reg ^= BigInt(poly);
    }
  }
  if (refout) {
    let out = 0n;
    for (let i = 0n; i < w; i++) out = (out << 1n) | ((reg >> i) & 1n);
    reg = out;
  }
  return Number(reg ^ BigInt(xorout));
}

// Parameter sets only the check uses, each with refin and refout
// different. CRC-12/UMTS is in the published catalogue (check 0xDAF);
// the 16-bit one is made up for the check.
const CHECK_ONLY = [
  { name: 'CRC-12/UMTS', width: 12, poly: 0x80f, init: 0x000,
    refin: false, refout: true, xorout: 0x000 },
  { name: 'a 16-bit set with refin true and refout false', width: 16,
    poly: 0x1021, init: 0xffff, refin: true, refout: false, xorout: 0x0000 },
].map((p) => ({
  ...p, check: crcByBits(p, new TextEncoder().encode('123456789')),
}));

async function decoded(ctx) {
  const { decoder } = await ctx.peek('gauge.mjs');
  if (!decoder) throw notWritten('gauge', 'gauge.mjs exports no decoder');
  return decodeAll(decoder, truth(B));
}

// The first source whose messages differ in one of `parts`.
function firstProblem(result, parts) {
  for (const r of result.sources) {
    if (r.got !== r.expected) {
      return { key: r.key, what: 'messages', expected: `${r.expected} messages`,
        got: `${r.got} messages` };
    }
    const d = r.first.find((x) => x.parts.some((p) => parts.includes(p)));
    if (d) {
      const which = d.parts.filter((p) => parts.includes(p));
      const count = parts.reduce((n, p) => n + r.counts[p], 0);
      return { key: r.key, what: `message ${d.index}`,
        expected: `the right ${which.join(' and ')}`,
        got: `${which.join(' and ')} differ${count > 1 ? ` (${count} differences in this source)` : ''}` };
    }
  }
  return null;
}

function gaugeCase(id, title, parts) {
  return {
    id, title,
    async run(ctx) {
      const result = compare(await decoded(ctx), answers());
      const p = firstProblem(result, parts);
      if (p) fail({ capture: `${B}, ${p.key}`, field: p.what, expected: p.expected, got: p.got });
      const n = result.sources.reduce((s, r) => s + r.expected, 0);
      return `${n} messages in ${result.sources.length} sources`;
    },
  };
}

// Boundaries from the decoder itself, not a table of offsets: each
// stream, started at one of its later message boundaries, must split
// into the same messages, shifted by where it now starts.
async function shiftedFraming(ctx) {
  const { decoder } = await ctx.peek('gauge.mjs');
  const spans = (list, by = 0) => (list ?? []).map((m) => `${m.start - by}-${m.end - by}`);
  let n = 0;
  for (const src of sources(truth(B)).filter((x) => x.stream)) {
    const whole = decoder.stream(src.stream) ?? [];
    if (whole.length < 3) continue;
    const k = Math.floor(whole.length / 3);
    const from = whole[k].start;
    const want = spans(whole.slice(k), from);
    const got = spans(decoder.stream(src.stream.subarray(from)));
    n++;
    if (got.join() === want.join()) continue;
    const at = got.findIndex((x, i) => x !== want[i]);
    fail({ capture: `${B}, ${src.key}`,
      field: `stream() on the bytes from ${from}, where message ${k + 1} starts`,
      expected: `${want.length} messages, the same as before, shifted by ${from}`,
      got: `${got.length} messages, ${at < 0 ? 'fewer' : `message ${at + 1} different`}` });
  }
  return `${n} streams also split from a later boundary`;
}

// The Lua dissector's gauge fields against the decoder's, frame by frame.
async function luaAgainstDecoder(ctx, tshark) {
  const lua = join(ctx.work, 'gauge.lua');
  if (!existsSync(lua)) throw notWritten('gauge.lua', 'there is no gauge.lua');
  if (/-- not written yet/.test(readFileSync(lua, 'utf8'))) {
    throw notWritten('gauge.lua', 'its functions are still the starter\'s');
  }
  const { FIELDS } = await ctx.peek('gauge.mjs');
  // The protocol marker is a display-filter presence test. Wireshark
  // prints its name, while peek tracks one marker per message.
  const declared = Object.keys(FIELDS).filter((n) => n.startsWith('gauge.'));
  const names = ['frame.number', ...new Set([...Object.values(GROUPS).flat(), ...declared])];
  const { analysis } = await analyseFor(ctx, 10, B, { need: ['gauge', 'crc'] });
  const argv = ['-r', join(COURSE, 'captures', B), '-X', `lua_script:${lua}`, ...PREFS,
    ...fieldArgs(names)];
  const r = runTshark(tshark.path, argv);
  if (r.status !== 0) {
    fail({ capture: B, field: 'tshark', expected: 'gauge.lua loads and runs',
      got: (r.stderr || 'tshark failed').split('\n')[0] });
  }
  const theirs = readTsv(r.stdout);
  if (theirs.rows.length !== analysis.packets.length) {
    fail({ capture: B, field: 'frame count', expected: analysis.packets.length,
      got: theirs.rows.length });
  }
  const columns = names.map((name) => {
    const index = theirs.head.indexOf(name);
    if (index < 0) fail({ capture: B, field: name, expected: 'a tshark column', got: 'missing' });
    return [name, index];
  });
  const diffs = [];
  analysis.packets.forEach((p, i) => {
    for (const [name, index] of columns) {
      const ours = (p.fields[name] ?? []).map(String).join(',');
      const lua = theirs.rows[i][index] ?? '';
      if (normCell(ours) !== normCell(lua)) {
        diffs.push({ frame: i + 1, field: name, want: ours, got: lua });
      }
    }
  });
  report(`${B} (gauge.lua against gauge.mjs)`, diffs);
  return `${analysis.packets.length} frames, ${names.length} fields (${tshark.version})`;
}

export const cases = [
  {
    id: '10.crc',
    title: 'crc gives every parameter set\'s check value, and two more',
    async run(ctx) {
      const { crc } = await ctx.peek('infer.mjs');
      const input = new TextEncoder().encode('123456789');
      const all = [...crcParams(), ...CHECK_ONLY];
      for (const p of all) {
        const got = crc(p, input);
        if (got === p.check) continue;
        fail({ capture: 'the bytes of "123456789"', field: `crc with ${p.name}`,
          expected: `0x${p.check.toString(16)}`,
          got: typeof got === 'number' ? `0x${got.toString(16)}` : String(got) });
      }
      return `${all.length} parameter sets`;
    },
  },
  {
    id: '10.bell-fields',
    title: 'bell.pcapng: the worked protocol\'s datagrams',
    async run(ctx) {
      const name = 'bell.pcapng';
      const { analysis } = await analyseFor(ctx, 9, name);
      return compareFields(name, analysis.packets, planColumns(10, name),
        expectedText(`${name}.fields.tsv`));
    },
  },
  {
    id: '10.gauge-streams',
    title: 'gauge-a and gauge-b: TCP streams as the stations wrote them',
    async run(ctx) {
      let n = 0;
      for (const name of ['gauge-a.pcapng', B]) {
        for (const { truth: s, dirs } of await rebuild(ctx, name, 'first')) {
          for (const side of ['c2s', 's2c']) {
            const got = Buffer.from(dirs[side].bytes());
            const want = Buffer.from(s[side], 'base64');
            if (got.equals(want)) continue;
            fail({ capture: name, field: `stream ${s.stream} ${side}`,
              expected: `${want.length} bytes as written`, got: `${got.length} bytes, different` });
          }
          n++;
        }
      }
      return `${n} streams`;
    },
  },
  {
    id: '10.gauge-a-conv',
    title: 'gauge-a.pcapng: the conversation table',
    async run(ctx) {
      const { conversations } = await ctx.peek('conv.mjs');
      const { analysis } = await analyseFor(ctx, 9, 'gauge-a.pcapng');
      return compareConv('gauge-a.pcapng', conversations(analysis.packets));
    },
  },
  {
    ...gaugeCase('10.framing', 'gauge-b: every message boundary, also from a later start', ['span']),
    async run(ctx) {
      const note = await gaugeCase('10.framing', '', ['span']).run(ctx);
      return `${note}; ${await shiftedFraming(ctx)}`;
    },
  },
  {
    id: '10.partial',
    title: 'gauge-b: a stream that ends inside a message stops before it',
    async run(ctx) {
      const { decoder } = await ctx.peek('gauge.mjs');
      const spans = (list) => (list ?? []).map((m) => `${m.start}-${m.end}`);
      let n = 0;
      for (const src of sources(truth(B)).filter((x) => x.stream)) {
        const whole = decoder.stream(src.stream) ?? [];
        if (whole.length < 2) continue;
        const k = Math.floor(whole.length / 2);
        const want = spans(whole.slice(0, k));
        // Cut three bytes into message k, then one byte short of its end.
        for (const cut of [whole[k].start + 3, whole[k].end - 1]) {
          const got = spans(decoder.stream(src.stream.subarray(0, cut)));
          n++;
          if (got.join() === want.join()) continue;
          fail({ capture: `${B}, ${src.key}`,
            field: `stream() on the first ${cut} bytes, which end inside message ${k + 1}`,
            expected: `${want.length} messages, the last ending at byte ${whole[k - 1].end}`,
            got: `${got.length} messages${got.length ? `, the last ending at byte ${got.at(-1).split('-')[1]}` : ''}` });
        }
      }
      return `${n} cut streams`;
    },
  },
  gaugeCase('10.fields', 'gauge-b: every message\'s fields, group by group',
    ['span', 'frame', 'crc', 'body', 'readings']),
  {
    id: '10.questions',
    title: 'the questions, answered from your decoder',
    async run(ctx) {
      if (!ctx.exists('answers.json')) throw notWritten('answers.json', 'there is no answers.json');
      const given = JSON.parse(ctx.text('answers.json'));
      const expected = answers();
      const qs = expected.questions;
      const empty = qs.find((q) => !String(given[q.id] ?? '').trim());
      if (empty) throw notWritten('answers.json', `no answer to "${empty.id}"`);
      // Each answer is worked out again from your decoder's output.
      let out;
      try {
        out = await decoded(ctx);
      } catch (error) {
        fail({ capture: 'answers.json', field: 'your decoder',
          expected: 'a decoder the answers come from: this case works each one out from its output on gauge-b',
          got: /not written yet/.test(error.message) ? 'peek/gauge.mjs is not written yet'
            : `the decoder stopped with "${error.message}"` });
      }
      const { values, problems } = impliedAnswers(out, expected);
      const norm = (t) => String(t).trim().replace(/\s+/g, ' ').toLowerCase();
      for (const q of qs) {
        if (problems[q.id]) {
          fail({ capture: 'your decoder on gauge-b', field: q.id,
            expected: 'an answer worked out from your decoder\'s output', got: problems[q.id] });
        }
        const typed = norm(given[q.id]);
        const high = q.id === 'high-water';
        const mine = String(high ? values[q.id].value : values[q.id]);
        const part = high ? typed.split(' ')[0] : typed;
        if (part !== norm(mine)) {
          fail({ capture: 'answers.json', field: q.id,
            expected: `what your decoder's output gives, ${mine}${high ? ' and a time' : ''}`,
            got: `"${given[q.id]}"` });
        }
        const timeOk = !high || derivedHash(expected.salt, 'time', values[q.id].time)
          === expected.derived['high-water-time'];
        if (checkAnswer(expected, q.id, given[q.id]) && timeOk) continue;
        fail({ capture: 'answers.json', field: q.id, expected: `the answer to: ${q.ask}`,
          got: `"${given[q.id]}", which your decoder's output ${timeOk ? 'gives' : 'gives (its reading time differs)'}, ` +
            'but which is not it: look for the field your decoder gets wrong' });
      }
      return `${qs.length} answers, each from your decoder's output`;
    },
  },
  {
    id: '10.lua',
    title: 'gauge.lua in tshark gives the same fields as gauge.mjs',
    limitMs: 120000,
    async run(ctx) {
      const tshark = findTshark();
      if (!tshark) return { blocked: 'tshark not found' };
      return luaAgainstDecoder(ctx, tshark);
    },
  },
];
