// Local teaching cases. The first prediction is recorded without a score.
// Each practice decision has a separate repair case.
export const chapters = [
  {
    title: 'Follow one fish',
    headline: 'Can Fish 23 change this turn?',
    lead: 'Two riders are about to split a school. Fish 17 takes cues from other fish in a circle with a radius of 48 units.',
    tool: 'Range',
    section: 'A circle around one fish',
    fn: 'isNeighbour',
    task: 'Use the circle to decide which fish can steer the fish you select.',
    try: 'Start at state 0 with Fish 17. Set the radius to 47, then 48. Watch for Fish 6 at the right edge.',
    principle:
      'Exclude your own ID. Keep a neighbour when the two squared gaps add up to at most the radius squared.',
    hints: [
      'The gaps describe the sides of a right triangle.',
      'Square both gaps. Compare their sum with the square of the radius.',
    ],
  },
  {
    title: 'Explain a turn',
    headline: 'Which way will Fish 17 turn?',
    lead: 'Fish 17 moves down at 0.3125 units per step. Its neighbours push up by 0.25 in total. Rider A adds another 0.1875 upward.',
    tool: 'Steering',
    section: 'Add the signed changes',
    fn: 'nextSpeed',
    task: 'Compare the same instant with and without the riders’ push.',
    try: 'Start at state 0 with Fish 17. Switch off both pushes, then bring them back. Below the table, try ignoring Fish 9. Which changes reverse the turn?',
    principle:
      'Positive vertical speed points down. Add all the signed changes to the starting speed, then limit the result to the range from −3 to 3.',
    hints: [
      'Start with the old speed. A negative change points up.',
      'Add all changes first. Apply the limit only to the final sum.',
    ],
  },
  {
    title: 'Search fewer fish',
    headline: 'How far must the search go?',
    lead: 'Checking each fish against every other fish costs time. Split the water into square cells and search nearby cells instead.',
    tool: 'Search',
    section: 'Search past the edge',
    fn: 'reach',
    task: 'Keep the same neighbours while changing which fish get a distance test.',
    try: 'Choose cells 24 units wide. Count the columns of gold cells that cover the circle with a radius of 48 units.',
    principle:
      'Divide radius by cell width and round up. Search that far on each side of the starting cell. Then test distance inside the square.',
    hints: [
      'A fish may sit just inside the edge of its own cell.',
      'A partial cell still matters. For a square search, include both sides and the middle.',
    ],
  },
  {
    title: 'Measure the cost',
    headline: 'Twice the fish, twice the work?',
    lead: 'A new race draws a larger school. The full search checks every other fish once for each fish. You need to know if it will keep up.',
    tool: 'Timing',
    section: 'Price a full search',
    fn: 'pairTests',
    task: 'Measure the time between frames, then check that both searches still agree.',
    try: 'Test both searches at 2,048 fish. Compare how many gaps ran longer than 33⅓ milliseconds.',
    principle:
      'N fish make N × (N − 1) directed tests per full step. A frame gap is the time between two drawing callbacks. Compare each gap to its own deadline.',
    hints: [
      'How many other fish can a single fish check?',
      'Multiply by the number of observers. When reading times, test each interval separately.',
    ],
  },
  {
    title: 'Repair a replay',
    headline: 'When do the two screens split?',
    lead: 'Two players start with the same fish. One player misses input 17. For one step, neither rider pushes the fish on that player’s screen. State 0 is the picture before input 0.',
    tool: 'Reconnect',
    section: 'Return to a trusted state',
    fn: 'replayInputs',
    task: 'Locate the first changed fish and reconstruct the correct school from a saved state.',
    try: 'Drop one input. Jump to the first difference, then restore the last trusted state and replay both riders.',
    principle:
      'Input k moves state k to state k + 1. Start at a trusted state. Use every input up to, but excluding, the target state number.',
    hints: [
      'Write down the number on the picture before the first input.',
      'The last input is one less than the target. Count both ends of the input list.',
    ],
  },
  {
    title: 'Test a busy channel',
    headline: 'Will the grid save as much work?',
    lead: 'The riders enter a narrow channel. The same 168 fish crowd into fewer cells. You must decide if the search still meets a frame deadline.',
    tool: 'Race test',
    section: 'Count late frames',
    fn: 'missed',
    task: 'Compare a crowded channel to open water, then test a race you can share.',
    try: 'Change the layout. Test both searches and save the race. Reload the coast and check the same fish.',
    principle:
      'A valid grid search matches the full search on every fish’s position and speed at each tested step. Compare horizontal and vertical speeds separately. On either axis, +1 and −1 point in opposite directions. A fast one must also meet the chosen deadline. A gap equal to the budget still fits.',
    hints: [
      'Check correctness and time separately.',
      'Count only gaps strictly over budget. A quick run with missing neighbours still fails the comparison.',
    ],
  },
];

function predict(prompt, options, answer, why) {
  return { prompt, options, answer, why, predict: true };
}
function number(prompt, answer, why, errors = {}) {
  return { prompt, answer, why, errors };
}

// A missing input can also leave every fish unchanged. Check the actual
// school on submission instead of assuming the starter's push took effect.
export function raceForecast(drop, first) {
  const prompt = 'If one player misses input ' + drop + ', when do the two schools first differ?';
  const options = ['State ' + drop, 'The schools always match', 'State ' + (drop + 1)];
  if (first === undefined) return { prompt, options, predict: true };
  const why = first
    ? 'Both players still agree at state ' + drop + '. After this input, Fish ' +
      first.id + ' has ' + first.key + ' = ' + first.left + ' with both riders and ' +
      first.right + ' without them.'
    : 'Removing both pushes at input ' + drop + ' changed no position or speed. ' +
      'Both schools get the same remaining inputs, so they still match.';
  return predict(prompt, options, first ? 2 : 1, why);
}

export const practice = {
  p1: predict(
    'Fish 23 is 40 units right and 40 down from Fish 17. Is it in range?',
    ['Yes, both gaps fit', 'No, the diagonal is longer', 'I need to measure it'],
    1,
    'The diagonal is about 56.6 units. Its square is 40² + 40² = 3,200. The limit is 48² = 2,304. Fish 23 is outside.',
  ),
  a1: number(
    'Fish 8 has a radius of 50. Other fish have gaps (30, 40), (40, 40) and (0, 12). How many count?',
    2,
    'The squared distances are 2,500, 3,200 and 144. The limit is 2,500. The first and third fish count.',
    {
      1: 'The edge of the circle counts.',
      3: 'Two gaps under 50 can still make a diagonal longer than 50.',
    },
  ),
  a1b: number(
    'A radius is 13. Check three other fish with gaps (5, 12), (9, 12) and (13, 1). How many count?',
    1,
    'The squares total 169, 225 and 170. Only the first fits the limit of 169.',
  ),
  t1: number(
    'A list contains your own ID at (0, 0), a different ID at (0, 0) and a third at (0, 11). Your radius is 10. How many neighbours remain?',
    1,
    'Reject the matching ID. The other fish at the same point still counts. The last fish is 11 units away.',
    {
      0: 'A distance of zero can belong to a different fish.',
      2: 'Reject the observer by ID before testing distance.',
    },
  ),
  t1b: number(
    'A fish checks a list of four IDs including its own. All four positions sit inside its circle. How many can affect its turn?',
    3,
    'The observer cannot steer itself as a neighbour. The three other IDs count.',
  ),

  p2: predict(
    'After both pushes, which way will it move on the next step?',
    ['Up', 'Down', 'Stay level'],
    0,
    'Without the riders, vertical speed stays just above zero at +0.0625. Rider A adds −0.1875. The result is −0.125, upward.',
  ),
  a2: number(
    'A fish moves down at +0.5. Its changes are −0.25, −0.75 and +0.125. What is its new vertical speed?',
    -0.375,
    'The changes sum to −0.875. Add the old +0.5 to get −0.375, which points up.',
    { '-0.875': 'The changes describe a difference. The fish already had a speed.' },
  ),
  a2b: number(
    'A fish moves up at −1. Its changes are +0.75 and +0.5. What is the new vertical speed?',
    0.25,
    'The two changes add to +1.25. Starting at −1 leaves +0.25, downward.',
  ),
  t2: number(
    'A turn starts at +2.5. One rider adds +1.5 and the other adds −1.5. The limit is 3 either way. What speed survives?',
    2.5,
    'The changes cancel before the limit applies. The original +2.5 fits.',
    { 1.5: 'Limiting after the first rider would make the result depend on who came first.' },
  ),
  t2b: number(
    'A fish starts at −2.75. Add −1 and +0.25, then apply a limit of 3 either way. What is the final speed?',
    -3,
    'The sum is −3.5, which goes past the lower limit. The final speed is −3.',
  ),

  p3: predict(
    'Each cell is 24 units wide. A fish can sense 48 units away. Will checking just the next cell on each side always find every neighbour?',
    ['Yes, the cells touch', 'No, a neighbour can be two cells away'],
    1,
    'A fish at x = 23 can see one at x = 49 on the same row. They are 26 apart but occupy columns 0 and 2.',
  ),
  a3: number(
    'A fish can sense 49 units. Each cell is 24 units wide. How many cells beyond its own must the search reach in each direction?',
    3,
    'Two widths cover only 48 units. The last unit can enter a third cell.',
    { 2: 'Do not discard the partial cell.' },
  ),
  a3b: number(
    'A fish can sense 75 units. A cell is 24 units wide. How many cells must you search on each side?',
    4,
    'Three cells cover 72 units. The remaining 3 need one more cell.',
  ),
  t3: number(
    'Use a 48-unit radius and 24-unit cells. The observer is far from shore. Including its own cell, how many cells are in the search square?',
    25,
    'The reach is two on either side. That gives five columns and five rows, or 25 cells.',
    { 9: 'The radius spans two widths here.', 16: 'Include the middle row and column.' },
  ),
  t3b: number(
    'In the top left corner of the map, the reach is two cells. Nothing wraps across the shore. How many cells remain in the clipped square?',
    9,
    'There are three columns and three rows from that corner, counting the starting cell.',
  ),

  p4: predict(
    'Double the school from 1,024 fish to 2,048. About how many times as many full-search distance tests will there be?',
    ['About twice', 'About four times', 'About eight times'],
    1,
    'Both the number of observers and the number of fish each checks nearly double. The totals are 1,047,552 and 4,192,256.',
  ),
  a4: number(
    'With 42 fish, how many distance tests does one full step run? Count both directions.',
    1722,
    'Each of 42 observers checks 41 other fish. That makes 42 × 41 = 1,722 tests.',
    {
      1764: 'Each observer skips its own ID.',
      861: 'The second fish also looks back at the first.',
    },
  ),
  a4b: number(
    'There are 25 fish. Count both directions of every full-search test in one step.',
    600,
    'Each of 25 observers checks 24 others, so the step runs 600 tests.',
  ),
  t4: number(
    'A renderer can afford 400 distance tests per step. What is the largest school that fits a full search?',
    20,
    'Twenty fish need 380 checks. The next size needs 21 × 20 = 420 checks, over budget.',
  ),
  t4b: number(
    'Two separate pools hold 10 fish each. Nobody checks the other pool. How many directed tests do both full searches make in total?',
    180,
    'Each pool runs 10 × 9 = 90 tests. Two separate pools make 180 in total.',
  ),

  p5: predict(
    'Assume the missing push changes a speed. Which state can show the first difference?',
    ['State 16', 'State 17', 'State 18'],
    2,
    'Both players have state 17 before the missing push. Input 17 changes the school while making state 18.',
  ),
  a5: number(
    'You trust state 12 and want state 30. How many rider inputs must you replay?',
    18,
    'Replay inputs 12 through 29. There are 30 − 12 = 18 steps.',
    { 19: 'Input 30 would take you one step too far.' },
  ),
  a5b: number(
    'You trust state 6. What is the last input used to reconstruct state 24?',
    23,
    'Input 23 moves state 23 to state 24. Input 24 would overshoot.',
  ),
  t5: number(
    'Inputs 0 to 10 are trusted. Input 11 first changed a fish. The only saved states are 0, 10 and 15. Which latest saved state can you trust?',
    10,
    'State 12 can already be wrong. State 15 comes later. The latest earlier save is 10.',
  ),
  t5b: number(
    'The first wrong state is 31. Saves are at states 0, 15 and 30. Starting at the latest sound save, how many inputs reconstruct state 45?',
    15,
    'State 30 still agrees. Apply the 15 inputs from 30 through 44.',
  ),

  p6: predict(
    'At the same cell size and radius, what happens to candidate checks when this school crowds into the channel?',
    ['Fewer checks', 'The same number', 'More checks'],
    2,
    'More fish share the cells being searched. With 168 fish the grid checks 2,272 candidates in open water and 9,474 in the channel at state 0.',
  ),
  a6: number(
    'Four frame gaps measure 16, 20, 21 and 33 milliseconds. How many miss a 20 millisecond budget?',
    2,
    'Only 21 and 33 are late. The 20 millisecond gap fits exactly.',
    { 3: 'Equality fits the deadline.' },
  ),
  a6b: number(
    'The frame budget is 25 milliseconds. The gaps are 25, 18, 24 and 27 milliseconds. How many are late?',
    1,
    'Only the 27 millisecond gap exceeds the limit.',
  ),
  t6: number(
    'A fast grid changes one fish and never runs late. A wider grid matches all fish but misses one deadline. How many methods pass both requirements?',
    0,
    'The fast grid changes the school. The wider grid misses a deadline. Neither result passes both checks.',
  ),
  t6b: number(
    'Two searches have the same final picture. One differs at state 5, the other matches every state. Both stay on time. How many pass an exact replay test?',
    1,
    'Test every state, even if the end looks alike. Only the search with an exact replay passes.',
  ),
};

// Use the changed facts on each transfer. The prediction can exercise
// a different skill from the short calculation in the same lesson.
const specificHints = {
  t1: [
    'Two fish can occupy one position. Read the ID before you look at the distance.',
    'Remove yourself, then compare the remaining gaps with 10. A different fish can be zero units away.',
  ],
  t1b: [
    'Check whose IDs are in the circle. Does a fish steer itself?',
    'Every position passes the distance test. Cross out just the observer’s own ID.',
  ],
  t2: [
    'Look at both rider changes before you limit the speed.',
    'What is the combined effect of two equal changes with opposite signs?',
  ],
  t2b: [
    'Add both signed changes, including the positive one.',
    'Compare the total to the lower limit as well as the upper one.',
  ],
  t3: [
    'Count the cells to the left and right of the observer. Include its own column.',
    'The same reach applies above and below. Multiply rows by columns.',
  ],
  t3b: [
    'Picture the observer in the corner. Which two directions lead out of the water?',
    'Count the starting column and those to its right. Do the same for rows, then multiply.',
  ],
  t4: [
    'Try a school close to the square root of 400. Each fish skips itself.',
    'Compare two consecutive sizes. The larger size must exceed the budget if the smaller one is your limit.',
  ],
  t4b: [
    'An observer can check only the other fish in its own pool.',
    'Compute one pool’s directed count, then add the second pool’s count.',
  ],
  f5: [
    'The state number on an input tells you when the step starts. Can the missed push affect a fish before that?',
    'A rider can be too far away to change any fish. Compare that possibility with a push that changes a speed.',
  ],
  p5: [
    'Picture the school just before input 17. Did the missed push act yet?',
    'Input 0 changes state 0 into state 1. Apply that same order to input 17.',
  ],
  a5b: [
    'Which input takes you from state 6 to state 7?',
    'Write the last two states you need. The final input carries the number of the earlier state.',
  ],
  t5: [
    'Which picture first contains the wrong push? Input 11 acts after state 11.',
    'Cross out every save at or after the first wrong picture. Choose the latest one left.',
  ],
  t5b: [
    'Choose the closest save strictly before the first wrong picture.',
    'The first replayed input has the save’s number. The last one is 44. Count both ends.',
  ],
  p6: [
    'Keep the search square the same size. Imagine gathering the fish into fewer cells.',
    'A candidate is a fish in a cell you search. What happens to the number of fish in each busy cell?',
  ],
  t6: [
    'Make two columns for each search. Did it keep every fish correct? Did it finish on time?',
    'A method needs both ticks on its own row. You cannot combine the two methods’ best results.',
  ],
  t6b: [
    'The players can see the steps before the last picture.',
    'Can a method that differs for one step still match every state in the recording?',
  ],
};

export function hintsFor(key) {
  return specificHints[key] ?? chapters[Number(key[1]) - 1].hints;
}

export function assess(key, text, q = practice[key]) {
  const answer = String(text).trim();
  const raw = answer.replace(/^−/, '-');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw) || !Number.isFinite(Number(raw)))
    throw new Error('Enter a number without commas.');
  const value = Number(raw);
  if (q.options && !q.options[value]) throw new Error('Choose a prediction.');
  const correct = value === q.answer;
  const label = (n) => q.options?.[n] ?? String(n);
  const reason = q.errors?.[value];
  return {
    key,
    prompt: q.prompt,
    options: q.options ?? null,
    answer: q.options ? label(value) : answer,
    expected: label(q.answer),
    correct,
    prediction: !!q.predict,
    explanation: (reason ? reason + ' ' : '') + q.why,
  };
}
