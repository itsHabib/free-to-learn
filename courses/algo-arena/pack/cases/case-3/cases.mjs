// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M4. Unweighted BFS finds fewest steps around dead-end wall pockets", checks: [
    { fn: "shortestStepsBfs", args: [[
      [0, 0, 0, -1],
      [1, -1, -1, 0],
      [0, 0, 0, 0]
    ]], expected: 5 },
    { fn: "shortestStepsBfs", args: [[
      [0, 9, 1],
      [1, 1, 1]
    ]], expected: 3 }
  ] },
  { title: "[INV-2] M4. Sealed wall barriers report unreachable with null step and cost", checks: [
    { fn: "shortestStepsBfs", args: [[
      [0, -1],
      [-1, 1]
    ]], expected: null },
    { fn: "cheapestTollDijkstra", args: [[
      [0, -1],
      [-1, 1]
    ]], expected: { reachable: false, minSteps: null, minCost: null } }
  ] },
  { title: "[INV-3] M5. Zero-cost free stone tiles add zero toll to cumulative path cost", checks: [
    { fn: "cheapestTollDijkstra", args: [[
      [0, 0, 0],
      [-1, -1, 0]
    ]], expected: { reachable: true, minSteps: 3, minCost: 0 } },
    { fn: "cheapestTollDijkstra", args: [[
      [0, 0],
      [0, 2]
    ]], expected: { reachable: true, minSteps: 2, minCost: 2 } }
  ] },
  { title: "[INV-4] M5. Weighted Dijkstra detours around high-toll lava when longer roads cost less", checks: [
    { fn: "cheapestTollDijkstra", args: [[
      [0, 9, 9, 1],
      [0, -1, -1, 1],
      [0, 0, 0, 0]
    ]], expected: { reachable: true, minSteps: 5, minCost: 0 } },
    { fn: "cheapestTollDijkstra", args: [[
      [0, 0, 9, 9, 1],
      [2, -1, -1, -1, 1],
      [0, -1, 0, 0, 0],
      [0, -1, 0, -1, 1],
      [0, 0, 0, -1, 1]
    ]], expected: { reachable: true, minSteps: 8, minCost: 4 } }
  ] },
  { title: "[INV-5] M5. Late-discovered cheaper paths relax and supersede expensive early paths", checks: [
    { fn: "cheapestTollDijkstra", args: [[
      [0, 8, 1],
      [2, 2, 1]
    ]], expected: { reachable: true, minSteps: 3, minCost: 5 } },
    { fn: "cheapestTollDijkstra", args: [[
      [0, 5, 0],
      [1, 1, 9],
      [9, 1, 1]
    ]], expected: { reachable: true, minSteps: 4, minCost: 4 } }
  ] },
  { title: "[INV-6] M5. Equal-grid comparison separates minimum-step BFS from minimum-cost Dijkstra", checks: [
    { fn: "cheapestTollDijkstra", args: [[
      [0, 9, 0],
      [0, -1, 0],
      [0, 0, 1]
    ]], expected: { reachable: true, minSteps: 4, minCost: 1 } }
  ] }
];
