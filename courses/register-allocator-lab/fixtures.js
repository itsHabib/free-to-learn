// Every supplied program uses the same editable IR accepted by the engine.
const opening = `loop [1] -> loop, exit
  sample = loadslot sensor
  total = input
  head = add sample total
  mask = add sample head
  use head mask
  use sample total
  tail = add sample total
  step = add total tail
  use tail step
  use sample total
  storeslot output total
exit [0] ->
  return total`;

const debug = opening
  .replace('  head =', '  debug = const\n  head =')
  .replaceAll('  use sample total', '  use sample total debug')
  .replace('  storeslot', '  use debug\n  storeslot');

const liveness = `entry [0] -> loop
  count = const
  step = input
loop [1] -> loop, exit
  count = add count step
exit [0] ->
  return count`;

const overlap = `entry [0] ->
  left = input
  right = input
  sum = add left right
  return sum`;

const simplify = `entry [0] ->
  a = input
  b = input
  c = input
  use a b c
  a = input
  y = input
  z = input
  use a y z
  x = input
  b = input
  z = input
  use x b z
  x = input
  y = input
  c = input
  use x y c`;

const cost = `entry [0] -> loop
  receipt = input
  use receipt
  use receipt
loop [1] -> loop, exit
  a = input
  b = input
  c = input
  d = input
  use a b c d
exit [0] ->
  return receipt`;

const coalesce = `entry [0] ->
  a = input
  b = input
  c = input
  d = input
  use a b c d
  seed = input
  a = input
  b = input
  use a b seed
  kept = mov seed
  c = input
  d = input
  use c d kept
  final = mov kept
  return final`;

const scan = `entry [0] ->
  tag = input
  use tag
  a = input
  b = input
  c = input
  d = input
  use a b c d
  tag = input
  return tag`;

const exam = `gate [0] -> mix
  ticket = input
mix [1] -> mix, leave
  red = input
  blue = input
  green = input
  amber = input
  use red blue green amber
leave [0] -> verify
  use ticket
verify [2] -> verify, done
  use ticket
done [0] ->
  return ticket`;

export const examSplitPlan = Object.freeze({
  variable: 'ticket',
  block: 'mix',
  after: 'gate',
  before: 'leave',
});

const examSplit = exam
  .replace('mix [1]', '  storeslot ticket_saved ticket\nmix [1]')
  .replace('leave [0] -> verify\n', 'leave [0] -> verify\n  ticket_tail = loadslot ticket_saved\n')
  .replaceAll('use ticket', 'use ticket_tail')
  .replace('return ticket', 'return ticket_tail');

export const fixtures = Object.freeze({
  opening,
  debug,
  liveness,
  overlap,
  simplify,
  cost,
  coalesce,
  scan,
  exam,
  examSplit,
});

export function fixtureForLesson(lesson, { debug = false, split = false } = {}) {
  const names = [
    debug ? 'debug' : 'opening',
    'liveness',
    'overlap',
    'simplify',
    'cost',
    'coalesce',
    'scan',
    split ? 'examSplit' : 'exam',
  ];
  if (!Number.isInteger(lesson) || lesson < 1 || lesson > names.length) {
    throw new RangeError('Choose a lesson from 1 through 8.');
  }
  return fixtures[names[lesson - 1]];
}
