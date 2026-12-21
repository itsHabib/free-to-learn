// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M1. Ordinary ground and quiet status logs emit zero rewards or alerts", checks: [
    { fn: "scoreEdge", args: [[]], expected: 0 },
    { fn: "scoreEdge", args: [[".", ".", "."]], expected: 0 },
    { fn: "scoreExcursion", args: [[".", "."]], expected: 0 },
    { fn: "deduplicateAlerts", args: [["OK", "OK", "OK"]], expected: [] }
  ] },
  { title: "[INV-2] M1. Stepping onto a single pad or single outage fires once on entry", checks: [
    { fn: "scoreEdge", args: [[".", "A", "."]], expected: 1 },
    { fn: "scoreExcursion", args: [[".", "A", "."]], expected: 1 },
    { fn: "deduplicateAlerts", args: [["OK", "PAPER_OUT", "OK"]], expected: [{ beat: 1, code: "PAPER_OUT" }] }
  ] },
  { title: "[INV-3] M1. Standing still on a glowing pad pays only on the entering beat", checks: [
    { fn: "scoreEdge", args: [["A", "A", "A", "A", "A"]], expected: 1 },
    { fn: "scoreEdge", args: [["A", "B", "B", "A"]], expected: 3 },
    { fn: "scoreExcursion", args: [["A", "A", "A", "A", "A"]], expected: 1 },
    { fn: "deduplicateAlerts", args: [["PAPER_OUT", "PAPER_OUT", "PAPER_OUT"]], expected: [{ beat: 0, code: "PAPER_OUT" }] }
  ] },
  { title: "[INV-4] M2. Returning to ground resets the excursion set for legitimate return trips", checks: [
    { fn: "scoreExcursion", args: [["A", ".", "A"]], expected: 2 },
    { fn: "scoreExcursion", args: [["A", "A", ".", "A", ".", "B"]], expected: 3 },
    { fn: "deduplicateAlerts", args: [["PAPER_OUT", "PAPER_OUT", "OK", "PAPER_OUT"]], expected: [
      { beat: 0, code: "PAPER_OUT" },
      { beat: 3, code: "PAPER_OUT" }
    ] }
  ] },
  { title: "[INV-5] M2. Pacing between adjacent pads without touching ground pays once per pad", checks: [
    { fn: "scoreEdge", args: [["A", "B", "A", "B"]], expected: 4 },
    { fn: "scoreExcursion", args: [["A", "B", "A", "B"]], expected: 2 },
    { fn: "scoreExcursion", args: [["A", "B", "A", ".", "B", "A"]], expected: 4 },
    { fn: "deduplicateAlerts", args: [["PAPER_OUT", "JAM", "PAPER_OUT", "OK", "JAM"]], expected: [
      { beat: 0, code: "PAPER_OUT" },
      { beat: 1, code: "JAM" },
      { beat: 4, code: "JAM" }
    ] }
  ] }
];
