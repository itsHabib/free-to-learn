// The recording starts at the tail of the previous run, three seconds into the file.
import { calculate } from './expression.mjs';
import { round } from './model.mjs';

export const recording = [
  { time: 3, height: 8 },
  { time: 3.1, height: 28 },
  { time: 3.55, height: 30 },
  { time: 3.9, height: 12 },
  { time: 4, height: 4 },
];
export const practices = [
  {
    slug: 'pin-a-label',
    title: 'Keep the line on the board',
    story:
      'A rider needs to know how close the board came to the water. Drag the camera. The orange dot slips off the underside. Make it meet the green dot from every angle.',
    aim: 'The camera gives y = 1 at the top and −1 at the bottom. The overlay draws the orange dot over the picture and counts pixels down from zero at the top. How far down should the orange dot go?',
    line: 'const down =',
    start: '(1 + y) * height / 2',
    hint: 'Try the top edge first. At y = 1 the answer should be zero. Keep the height in displayed pixels.',
    example:
      'The scene supplies a point after the camera moves. A picture 300 pixels high can use 600 rows of coloured dots internally. A label halfway down still sits 150 displayed pixels from the top. Use the displayed height when positioning the label.',
    examples: [
      [{ y: 1, height: 400 }, 0],
      [{ y: 0, height: 400 }, 200],
      [{ y: -1, height: 380 }, 380],
      [{ y: 0.5, height: 300 }, 75],
      [{ y: -0.25, height: 320 }, 200],
    ],
  },
  {
    slug: 'link-replay-time',
    title: 'Match the plot to the ride',
    story:
      'The board rises fast, then hangs near the top. The replay saves extra frames near takeoff. Step one frame at a time. The orange line can fall on either side of the green point. The slider moves by frame. The plot measures time.',
    aim: 'Place the cursor from 0 at the start to 1 at the end. Times on this clock are seconds from the start of a longer recording. The gaps between frames can vary.',
    line: 'const fraction =',
    start: 'index / last',
    hint: 'How many seconds have passed since the first sample? Compare that with the whole span of time.',
    example:
      'Frame 2 is one sample, a reading taken at 3.1 seconds. The ride started at 3 seconds, so 0.1 seconds have elapsed. The gap is 28 cm. The function select finds that reading and the one before it. Its cursor tells the plot how much time has passed as a fraction of the ride.',
    examples: [
      [{ index: 1, last: 4, time: 3.1, start: 3, end: 4 }, 0.1],
      [{ index: 0, last: 4, time: 5, start: 5, end: 9 }, 0],
      [{ index: 2, last: 3, time: 15, start: 0, end: 30 }, 0.5],
      [{ index: 3, last: 3, time: 12, start: 8, end: 12 }, 1],
      [{ index: 2, last: 6, time: 17, start: 11, end: 20 }, 2 / 3],
    ],
  },
  {
    slug: 'place-callouts',
    title: 'Leave room to land',
    story:
      'A distance label covers the spot where the rider will land. Keep the label’s top edge fixed. Set its left edge so the right edge stops just before the striped landing area. Check whether the label still fits on a narrow screen.',
    aim: 'The landing area starts at edge. Leave a gap of gap pixels between the text box and the stripes. The box has width size.',
    line: 'const left =',
    start: 'edge - gap',
    hint: 'The left edge can fit while the right edge still covers the landing. Work backwards from the right edge of the label.',
    example:
      'In this exercise there is always room on the left. If controls or a second rider can block that space, try the other sides and move the label into a separate row when none fit.',
    examples: [
      [{ edge: 185, size: 98, gap: 10 }, 77],
      [{ edge: 160, size: 96, gap: 9 }, 55],
      [{ edge: 202, size: 154, gap: 8 }, 40],
      [{ edge: 146, size: 128, gap: 10 }, 8],
      [{ edge: 300, size: 116, gap: 12 }, 172],
    ],
  },
];
export function grade(practice, code) {
  for (const [input, goal] of practice.examples) {
    try {
      const number = calculate(code, input);
      if (Math.abs(number - goal) > 1e-6) {
        const known = Object.entries(input)
          .map(([k, v]) => k + ' = ' + v)
          .join(', ');
        const suggestion =
          practice.slug === 'link-replay-time'
            ? `The end of this clip is ${input.end} s on the clock. What fraction should the cursor show there?`
            : practice.slug === 'pin-a-label'
              ? 'Compare the top and bottom edges of the picture.'
              : 'Check where the right edge of the label falls.';
        return {
          ok: false,
          comment: `At ${known}, you got ${round(number, 4)}. The target is ${round(goal, 4)}. ${suggestion}`,
        };
      }
    } catch (e) {
      return { ok: false, comment: e.message };
    }
  }
  return {
    ok: true,
    comment: `All ${practice.examples.length} example inputs match. ${practice.slug === 'link-replay-time' ? 'Step back. The gap between frames changes, but both marks should still agree.' : 'Try a different camera angle or a narrower screen to see what changes.'}`,
  };
}
