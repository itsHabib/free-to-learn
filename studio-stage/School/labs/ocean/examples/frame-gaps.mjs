const smooth = [20, 20, 20];
const uneven = [10, 40, 10];
for (const [a, b, c] of [smooth, uneven]) {
  console.log((a + b + c) / 3, Math.max(a, b, c));
}
