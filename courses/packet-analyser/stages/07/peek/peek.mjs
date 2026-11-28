// peek: a packet analyser.
//
//   node peek.mjs CAPTURE [FILTER] [--fields a,b,c] [--follow N]
//                 [--conv] [--policy first|last] [--records]
//
// With no option it prints one summary line per packet. A FILTER uses
// Wireshark's display-filter syntax for the subset filter.mjs knows.

import { readFileSync } from 'node:fs';
import { readCapture } from './capture.mjs';
import { analyse, unwritten } from './pipeline.mjs';
import { conversations, follow } from './conv.mjs';
import { FIELDS, optionalImport } from './fields.mjs';
import {
  convTable, fieldsTable, recordLine, summary,
} from './format.mjs';

const USAGE = `usage: node peek.mjs CAPTURE [FILTER] [--fields a,b,c]
         [--follow N] [--conv] [--policy first|last] [--records]`;

// region: main
async function main(argv) {
  const options = parseArgs(argv);
  const capture = readCapture(readFileSync(options.capture));
  for (const problem of capture.problems) note(problem);
  if (options.records) return printRecords(capture);
  const analysis = analyse(capture, { policy: options.policy });
  for (const { lesson, name } of analysis.skipped) {
    note(`skipped ${name} (lesson ${lesson}): not written yet`);
  }
  if (options.follow !== null) return printFollow(analysis, options);
  if (options.conv) return printConversations(analysis);
  const packets = await select(analysis.packets, options.filter);
  if (options.fields) return printFields(packets, options.fields);
  if (!layersWritten(analysis)) return printRecords(capture);
  const zero = analysis.packets[0]?.time ?? 0n;
  const lines = packets.map((packet) => summary(packet, zero));
  print(lines.join('\n') + '\n');
}
// endregion: main

function parseArgs(argv) {
  const options = {
    capture: null, filter: null, fields: null, follow: null,
    conv: false, policy: 'first', records: false,
  };
  const args = [...argv];
  while (args.length > 0) {
    const arg = args.shift();
    const value = () => need(args, arg);
    if (arg === '--fields') options.fields = value().split(',');
    else if (arg === '--follow') options.follow = whole(value());
    else if (arg === '--policy') options.policy = value();
    else if (arg === '--conv') options.conv = true;
    else if (arg === '--records') options.records = true;
    else if (arg.startsWith('--')) fail(`unknown option ${arg}`);
    else if (options.capture === null) options.capture = arg;
    else if (options.filter === null) options.filter = arg;
    else fail(`unexpected argument ${arg}`);
  }
  return checked(options);
}

function checked(options) {
  if (options.capture === null) fail('no capture file given');
  if (!['first', 'last'].includes(options.policy)) {
    fail(`--policy must be first or last, not ${options.policy}`);
  }
  const names = options.fields ?? [];
  const unknown = names.filter((name) => !FIELDS[name]);
  if (unknown.length > 0) fail(`unknown field ${unknown.join(', ')}`);
  return options;
}

function need(args, option) {
  if (args.length === 0) fail(`${option} needs a value`);
  return args.shift();
}

async function select(packets, text) {
  if (text === null) return packets;
  const filter = await optionalImport('./filter.mjs');
  if (!filter) fail('filters arrive in lesson 9: no filter.mjs yet');
  try {
    return packets.filter(filter.compileFilter(text, FIELDS));
  } catch (error) {
    if (error.col === undefined) throw error;
    const caret = `${' '.repeat(error.col - 1)}^`;
    stop(`filter error at column ${error.col}: ${error.message}\n` +
      `  ${text}\n  ${caret}`);
  }
}

// Until lesson 3's decoders exist, the packets are only records.
function layersWritten(analysis) {
  return !analysis.skipped.some(({ lesson }) => lesson === 3);
}

function printConversations(analysis) {
  print(convTable(conversations(analysis.packets)));
}

function printFields(packets, names) {
  print(fieldsTable(packets, names));
}

function whole(text) {
  const n = Number(text);
  if (Number.isInteger(n) && n >= 0) return n;
  fail(`not a stream number: ${text}`);
}

function printRecords(capture) {
  const lines = capture.records.map(recordLine);
  print(lines.join('\n') + (lines.length > 0 ? '\n' : ''));
}

function printFollow(analysis, { follow: index }) {
  const { client, server, chunks } = follow(analysis, index);
  const lines = [`tcp stream ${index}: ${client} → ${server}`];
  for (const { dir, bytes } of chunks) {
    const arrow = dir === 'c2s' ? '-->' : '<--';
    lines.push(`${arrow} ${bytes.length} bytes`, printable(bytes));
  }
  print(lines.join('\n') + '\n');
}

// Bytes as text: printable ASCII and line breaks as they are, every
// other byte as a dot.
const LINE_BREAKS = new Set([0x0a, 0x0d]);

function printable(bytes) {
  const keep = (b) => (b >= 0x20 && b < 0x7f) || LINE_BREAKS.has(b);
  const shown = bytes.map((b) => (keep(b) ? b : 0x2e));
  return new TextDecoder('latin1').decode(shown);
}

function print(text) {
  process.stdout.write(text);
}

function note(text) {
  process.stderr.write(`peek: ${text}\n`);
}

function fail(message) {
  stop(`${message}\n${USAGE}`);
}

function stop(message) {
  process.stderr.write(`peek: ${message}\n`);
  process.exit(2);
}

// A hole in the capture reader stops everything: with no records
// there is nothing to analyse.
main(process.argv.slice(2)).catch((error) => {
  const hole = unwritten(error);
  const why = hole ? ` (lesson ${hole.lesson})` : '';
  process.stderr.write(`peek: ${error.message}${why}\n`);
  process.exit(1);
});
