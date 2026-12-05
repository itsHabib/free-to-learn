export function fitBaselines() {
  let seed = 17;
  return { coin: () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed < 2 ** 31 ? 'east' : 'west';
  } };
}
export function compare(fold, policies) {
  return Object.fromEntries(Object.entries(policies).map(([name, choose]) =>
    [name, { hits: fold.rows.filter(row => choose(row.input) === row.label).length, total: fold.rows.length }]));
}
