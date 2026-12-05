# Free to Learn: Build a Reed-Solomon Erasure-Coding & RAID-6 Bit-Rot Repair Lab

A customer’s drive is down. A second drive refuses to read a block of the same photo. Can you return the whole file? Start with a prediction, change the faults, and trace the bytes that make a repair possible. The final two customers need different decisions.

On a Mac with Python 3, double-click **Start lab.command**. It opens the course in your browser and serves this folder on loopback. Close its Terminal window or press Control-C when finished.

On any computer with Python 3, run this command inside the course folder and open **http://127.0.0.1:8765/**.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

The browser loads the course’s ES modules from that local address. All assets ship in this folder. Prediction history and progress use browser storage for the current local address. Use the fixed port command to resume between launches at the same address.

## Three ways in

1. **5-Step Studio:** Five prediction-first browser experiments comparing replication vs. parity, two-drive faults, curve sampling, GF(256) byte math, and silent bit rot.
2. **Interactive Lessons (8 lessons):** Open `index.html?lessons#start-here` (via `python3 -m http.server 8765 --bind 127.0.0.1`) to work through every repair lab (`node --test tests/erasure.test.mjs`).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Build a complete erasure-coded store with your coding agent where every rung catches a classic agent bug (`cd agent-track && node --test test/*.test.mjs`).

## Work through the lab

| Lesson | What you do |
| --- | --- |
| 1 | Predict what a spare can restore after a drive loss and one unreadable sector. |
| 2 | Construct two possible originals with the same pair of copied checks. |
| 3 | Multiply bytes in GF(2⁸), trace an overflow, and find an inverse. |
| 4 | Choose lost drives and compare systematic Vandermonde and Cauchy rows. |
| 5 | Locate one changed byte from the P and Q differences. |
| 6 | Undo two weighted mixes one row operation at a time. |
| 7 | Find two changes that pass a parity scrub, then verify the repaired bytes. |
| 8 | Diagnose a corrupted rebuild and decide which customer can safely receive a file. |

**Open simulator** gives you three sectors per drive. A drive outage affects all three. A read error or bit flip affects the selected sector. Inspect mixed faults in RAID-5, RAID-6, and both matrix families. At each sector the general code needs `k` trustworthy survivors from `k + m` shards. It can reconstruct any `m` *known* erasures. CRC-32 uses separately trusted values saved before damage.

## Run the engine yourself

From the course folder, this example loses original drives A and C. Change `'cauchy'` to `'vandermonde'`, rerun it, and compare the surviving check rows and restored bytes.

```sh
node --input-type=module <<'JS'
import { encode, recover, crc32, verify } from './rs-engine.js';

const data = [0x31, 0x52, 0x63, 0x74].map(n => Uint8Array.of(n));
const kind = 'cauchy';
const stripe = encode(data, 2, kind);
const checks = stripe.map(crc32);
const read = stripe.map((shard, i) => [0, 2].includes(i) ? null : shard);
const repair = recover(read, 4, 2, kind, true);
console.log('Surviving checks', stripe.slice(4).map(row => row[0]));
console.log('Restored data', repair.shards.slice(0, 4).map(row => row[0]));
console.log('Mismatched checks', verify(repair.shards, checks));
JS
```

Expect the original decimal values 49, 82, 99 and 116, and an empty list of mismatches. `repair.steps` holds snapshots of the augmented matrix, which pairs the source weights with the operations used to undo them.

Run the verification suite with a current Node.js installation. No package installation or build is needed.

```sh
node --test
```

## Technical references

The course adopts the systematic construction and any-k-survivors argument in [RFC 5510, §8](https://www.rfc-editor.org/rfc/rfc5510.html#section-8). Its small demonstration arrays choose consecutive field labels. For the disk-specific P and Q equations, see [The mathematics of RAID-6](https://www.kernel.org/pub/linux/kernel/people/hpa/raid6.pdf).
