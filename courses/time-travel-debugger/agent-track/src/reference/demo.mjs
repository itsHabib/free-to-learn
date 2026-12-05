import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const entry = process.env.TTD_IMPL
  ? pathToFileURL(resolve(process.env.TTD_IMPL))
  : new URL('./index.mjs', import.meta.url);
const { Timeline } = await import(entry);
const pickup = Number(process.argv[2] ?? 2);
if (!Number.isInteger(pickup) || pickup < 0 || pickup > 255) {
  throw new RangeError('supply a pickup value from 0 to 255');
}

const program = [
  ['set', 0, 7],      // initial balance
  ['store', 3, 0],    // put it on the ticket counter
  ['sys', 1, 'input'], // collect a pickup
  ['set', 0, 0],      // the broken pickup clears the balance
  ['store', 3, 0],    // display the balance
];
const recorded = new Timeline(program, { world: () => pickup });
for (const _ of program) recorded.step();
recorded.seekToStep(3);
const fixed = recorded.fork({ replaceNext: ['add', 0, 1] });
while (fixed.stepCount < recorded.end) fixed.step();
recorded.seekToStep(recorded.end);
console.log('Original last change:', recorded.reverseWatch(3, recorded.end));
console.log('Patched last change:', fixed.reverseWatch(3, recorded.end));
console.log('Original balance:', recorded.inspect().memory[3]);
console.log('Patched balance:', fixed.inspect().memory[3]);
console.log('Where the patched balance came from:', JSON.stringify(fixed.provenance(3), null, 2));
