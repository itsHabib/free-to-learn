// crc from stages/10/peek/infer.mjs on the nine bytes "123456789",
// for two parameter sets of the table, beside the check value the
// table publishes for each.
//
//   node examples/10-crc.mjs > examples/10-crc.txt
import { TextEncoder } from 'node:util';
import { crc, params } from '../stages/10/peek/infer.mjs';

// region: check
const input = new TextEncoder().encode('123456789');
const hex = (n) => `0x${n.toString(16).toUpperCase().padStart(4, '0')}`;
for (const name of ['CRC-16/XMODEM', 'CRC-16/KERMIT']) {
  const p = params().find((x) => x.name === name);
  const flags = `refin ${p.refin}, refout ${p.refout}`;
  console.log(
    `${name.padEnd(14)} poly ${hex(p.poly)} ` +
      `init ${hex(p.init)} ${flags}`,
  );
  console.log(`  crc ${hex(crc(p, input))}, check ${hex(p.check)}`);
}
// endregion: check
