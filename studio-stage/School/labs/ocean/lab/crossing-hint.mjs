// This is the entire optional request. Neither a replay nor an edit belongs here.
const hints = [
  [
    'eyes-clear',
    'At 0.40 s, which point is your ruler following, and which part has to pass the edge?',
  ],
  null,
  ['positive-gap', 'At 0.40 s, which is higher, the 29.6 cm mark or the 32 cm edge?'],
];

export function crossingHint(choice) {
  if (choice !== 0 && choice !== 2) return null;
  const [attempt, question] = hints[choice];
  return { request: { event: 'ocean-6-crossing', attempt }, question };
}
