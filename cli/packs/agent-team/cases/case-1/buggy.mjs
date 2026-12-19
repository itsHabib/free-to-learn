// Night Owl's ledger.js counts open seats. Try book(2) on paper first.
// Lines that start with // are notes. The test calls this function by name.
// In book(2), left stands for 2. The return line sends back the new count.
export function book(left) {
  // Math.max picks the larger number. Math.max(0, -1) gives 0.
  return Math.max(0, left - 2);
}
