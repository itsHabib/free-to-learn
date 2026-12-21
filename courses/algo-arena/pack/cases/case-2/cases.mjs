// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M3. Orders within available stock and an empty line serve immediately", checks: [
    { fn: "canServeNow", args: [4, 0, 2], expected: true },
    { fn: "canServeNow", args: [2, 0, 2], expected: true },
    { fn: "runPizzaCounter", args: [5, [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 2 }
    ]], expected: { stock: 0, served: ["Mia", "Leo"], waiting: [] } }
  ] },
  { title: "[INV-2] M3. A single waiting order stays queued until baking covers its slices", checks: [
    { fn: "runPizzaCounter", args: [1, [
      { type: "ORDER", guest: "Mia", slices: 3 }
    ]], expected: { stock: 1, served: [], waiting: ["Mia"] } },
    { fn: "runPizzaCounter", args: [1, [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "BAKE", slices: 2 }
    ]], expected: { stock: 0, served: ["Mia"], waiting: [] } }
  ] },
  { title: "[INV-3] M3. Stock guard rejects every request that would drop slices below zero", checks: [
    { fn: "canServeNow", args: [2, 0, 3], expected: false },
    { fn: "canServeNow", args: [0, 0, 1], expected: false },
    { fn: "canServeNow", args: [3, 1, 1], expected: false }
  ] },
  { title: "[INV-4] M3. New small orders never jump ahead of a waiting guest in the FIFO line", checks: [
    { fn: "runPizzaCounter", args: [2, [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 1 }
    ]], expected: { stock: 2, served: [], waiting: ["Mia", "Leo"] } },
    { fn: "runPizzaCounter", args: [2, [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 1 },
      { type: "BAKE", slices: 1 }
    ]], expected: { stock: 0, served: ["Mia"], waiting: ["Leo"] } }
  ] },
  { title: "[INV-5] M3. A fresh oven tray drains every consecutive head-of-line order it can cover", checks: [
    { fn: "runPizzaCounter", args: [2, [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 1 },
      { type: "BAKE", slices: 2 }
    ]], expected: { stock: 0, served: ["Mia", "Leo"], waiting: [] } },
    { fn: "runPizzaCounter", args: [0, [
      { type: "ORDER", guest: "Mia", slices: 2 },
      { type: "ORDER", guest: "Zoe", slices: 2 },
      { type: "ORDER", guest: "Sam", slices: 4 },
      { type: "BAKE", slices: 5 }
    ]], expected: { stock: 1, served: ["Mia", "Zoe"], waiting: ["Sam"] } }
  ] }
];
