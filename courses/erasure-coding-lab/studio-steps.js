// What each studio step says, asks and reports. Drawing lives in studio.js.
import { copiesVersusChecks, sumRepair, SUM_DRIVES, curveRepair, byteMath, bitRot } from './studio-model.js';

const list = items => items.join(', ');

export const STEPS = [
  {
    id: 'copies', title: 'Copies vs Check Slices',
    intro: 'A video site keeps its videos on hard drives, and drives die. The simple plan stores three full copies of every video on three different drives, so any two drives can die. The other plan cuts each video into slices, one per data drive, and adds two <em>check slices</em> on two extra drives. They hold numbers worked out from the data, enough to rebuild any two missing drives.',
    knob: { label: 'Data drives of videos', min: 2, max: 12, value: 6 },
    question: 'Both plans must survive every possible pair of dead drives. Which plans pass?',
    choices: [
      { id: 'copies', label: 'Only three copies. Two small check drives cannot replace two lost video drives.' },
      { id: 'both', label: 'Both plans survive every pair.' }
    ],
    run({ value }) {
      const r = copiesVersusChecks(value);
      return {
        answer: r.checkPairs.survived === r.checkPairs.tried ? 'both' : 'copies', detail: r,
        observed: `Three copies: ${r.copyDrives} drives, ${r.copyPairs.survived} of ${r.copyPairs.tried} pairs survived. Check slices: ${r.checkDrives} drives, ${r.checkPairs.survived} of ${r.checkPairs.tried} pairs survived.`,
        explain: `The studio erased and rebuilt every pair. Both plans pass, but copies pay ${r.copyExtra} extra drives and check slices pay 2. Check drives hold no video; they hold clues the survivors use to rebuild. The next steps open those clues up.`
      };
    }
  },
  {
    id: 'double-loss', title: 'Two Dead Drives',
    intro: 'Here are four data drives, each holding one digit, plus one <em>sum drive</em> that stores their total. When one drive dies, the total tells you exactly what it held. Now try losing two drives at the same moment.',
    knob: { label: 'Drives lost at once', min: 1, max: 2, value: 2 },
    question: 'The sum drive is still healthy. Can it tell you exactly what the lost drives held?',
    choices: [
      { id: 'one', label: 'Yes. Take the survivors away from the total and the answer is left.' },
      { id: 'many', label: 'No. More than one answer fits.' }
    ],
    run({ value }) {
      const r = sumRepair(value);
      const pairs = r.candidates.map(c => c.join(' and '));
      return {
        answer: r.candidates.length === 1 ? 'one' : 'many', detail: r,
        observed: r.candidates.length === 1
          ? `The lost drive must hold ${r.missing}. Exactly one answer.`
          : `The two lost drives must add up to ${r.missing}. ${r.candidates.length} different pairs fit: ${list(pairs)}.`,
        explain: 'One total is one clue, and one clue pins down one unknown, not two. Real drives hold numbers from 0 to 255, so even more pairs add up to the same sum. Surviving two losses needs two different clues: the next step shows how to make them.'
      };
    }
  },
  {
    id: 'curve', title: 'Dots on a Curve',
    intro: 'Treat the four data values as the heights of four dots. Exactly one smooth curve with up to two bends passes through all four. Read that same curve at two more places and store those heights on two check drives. Six dots now share one curve. Choose how many drives die—even losing data and check dots together leaves four dots to redraw the curve.',
    knob: { label: 'Dots lost', min: 0, max: 3, value: 2 },
    question: 'Can the surviving dots redraw the exact original curve, lost data included?',
    choices: [
      { id: 'gone', label: 'No. Lost data dots are gone for good.' },
      { id: 'exact', label: 'Yes, exactly.' }
    ],
    run({ value }) {
      const r = curveRepair(value);
      const heights = r.lost.map(i => `dot ${i + 1} at height ${r.all[i][1].toFixed(0)}`);
      return {
        answer: r.unique ? 'exact' : 'gone', detail: r,
        observed: r.unique
          ? (r.lost.length ? `The curve through four survivors passes through every lost dot: ${list(heights)}.` : 'Nothing was lost. Any four of the six dots redraw the same curve.')
          : 'Only three dots survive. The dashed curve passes through all three survivors too, yet it misses the lost dots.',
        explain: r.unique
          ? 'Four dots fix one curve, so any four survivors are enough, whichever ones died. This is the idea behind Reed-Solomon codes, which protect real storage systems.'
          : 'Three dots allow endless curves, just as one total allowed many pairs. Two check dots cover any two losses; a third loss needs a third check dot.'
      };
    }
  },
  {
    id: 'byte', title: 'Wrapping Past 255',
    intro: 'Each drive stores numbers as bytes — eight on/off switches (called bits) holding whole numbers from <code>0</code> to <code>255</code>. Curve math multiplies and divides, and ordinary products soon pass <code>255</code> and stop fitting in one byte. Storage systems use a <em>byte wheel</em> instead: every product lands back on the wheel, and dividing by the same number takes you back where you started. The wheel steps in a special scramble order, not ordinary clock counting, so expect answers that look odd at first.',
    knob: { label: 'Multiply 200 by', min: 2, max: 20, value: 2 },
    question: 'On the byte wheel, does 200 times this number come out bigger than 200?',
    choices: [
      { id: 'bigger', label: 'Bigger than 200.' },
      { id: 'smaller', label: 'Smaller than 200.' }
    ],
    run({ value }) {
      const r = byteMath(200, value);
      return {
        answer: r.wheelBigger ? 'bigger' : 'smaller', detail: r,
        observed: `Ordinary product: ${r.ordinary}, too big for one byte. Wheel product: ${r.wheel}, still one byte. Dividing ${r.wheel} by ${value} on the wheel gives back ${r.undone}.`,
        explain: 'Wheel answers do not track size, and they do not need to. Every answer fits in one byte and every step reverses exactly, so the curve trick works on real bytes without overflow or lost information.'
      };
    }
  },
  {
    id: 'rot', title: 'Quiet Data Decay',
    intro: 'Rebuilding works when a drive admits it is dead. Sometimes a drive keeps answering while one stored bit has quietly flipped: <em>bit rot</em>. Each slice saves a short check number worked out from its contents — a <em>fingerprint</em> (called a checksum). A flipped bit changes the fingerprint. The file is four data slices plus two check slices. Pick which slice rots, and whether to check fingerprints first.',
    knob: { label: 'Slice that rots', min: 1, max: 6, value: 3 },
    toggle: 'Check fingerprints before rebuilding',
    question: 'Every drive reports “OK”. The rebuild uses the first four slices that answer. Will the file come back exactly right?',
    choices: [
      { id: 'right', label: 'Yes. Every drive said it was fine.' },
      { id: 'wrong', label: 'No. The file comes back damaged.' }
    ],
    run({ value, toggle }) {
      const r = bitRot(value - 1, toggle);
      const flagged = toggle ? (r.flagged.length ? `Fingerprints flagged slice ${r.flagged[0] + 1}.` : 'Fingerprints flagged nothing.') : 'Fingerprints were not checked.';
      let explain = 'A rotted slice fed the rebuild and nothing complained. Turn on the fingerprint check: the bad slice becomes a known missing slice, and a healthy check slice takes its place.';
      if (r.correct && toggle) explain = 'The fingerprint turned a silent error into a known missing slice, so the rebuild skipped it. Real systems also <em>scrub</em>: they reread every slice in the background to catch rot before a second failure arrives.';
      if (r.correct && !toggle) explain = 'The rot hit a check slice the rebuild never read, so this run was lucky. Move the rot to a data slice and run again.';
      return {
        answer: r.correct ? 'right' : 'wrong', detail: r,
        observed: `Rebuilt file: “${r.text}”. Slices used: ${list(r.used.map(i => i + 1))}. ${flagged}`,
        explain
      };
    }
  }
];

export { SUM_DRIVES };
