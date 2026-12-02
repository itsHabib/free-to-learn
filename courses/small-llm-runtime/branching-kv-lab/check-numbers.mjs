import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compareDecoder } from './compare.mjs';
import { SCENARIO } from './core.mjs';
import { decodeBranch as buggy } from './broken-control.mjs';

const precision = 12;
const round = value => Number(value.toFixed(precision));
const roundStep = step => ({
  position: step.position,
  slot: step.slot,
  visiblePositions: step.visiblePositions,
  logits: step.logits.map(round),
  nextToken: step.nextToken,
});

export function computeNumbers() {
  const broken = compareDecoder(buggy);
  return {
    precision,
    scenario: SCENARIO,
    correctBranchBFirstStep: roundStep(broken.branches.B.full[0]),
    brokenBranchBFirstStep: roundStep(broken.branches.B.cached[0]),
    firstDivergence: {
      branch: broken.firstDivergence.branch,
      step: broken.firstDivergence.step,
      expectedPosition: broken.firstDivergence.expectedPosition,
      actualPosition: broken.firstDivergence.actualPosition,
      expectedSlot: broken.firstDivergence.expectedSlot,
      actualSlot: broken.firstDivergence.actualSlot,
      expectedVisiblePositions: broken.firstDivergence.expectedVisiblePositions,
      actualVisiblePositions: broken.firstDivergence.actualVisiblePositions,
      expectedLogits: broken.firstDivergence.expectedLogits.map(round),
      actualLogits: broken.firstDivergence.actualLogits.map(round),
      firstLogitIndex: broken.firstDivergence.firstLogitIndex,
      maxLogitError: round(broken.firstDivergence.maxLogitError),
      expectedToken: broken.firstDivergence.expectedToken,
      actualToken: broken.firstDivergence.actualToken,
    },
    firstTokenDivergence: broken.firstTokenDivergence,
  };
}

const actual = computeNumbers();
if (process.argv.includes('--print')) {
  console.log(JSON.stringify(actual, null, 2));
} else {
  const candidateAt = process.argv.indexOf('--candidate');
  const candidate = candidateAt >= 0 ? process.argv[candidateAt + 1] : './starter.mjs';
  const moduleUrl = pathToFileURL(resolve(import.meta.dirname, candidate));
  const implementation = await import(moduleUrl);
  if (typeof implementation.decodeBranch !== 'function') {
    throw new Error(`${candidate} must export decodeBranch`);
  }
  const candidateReport = compareDecoder(implementation.decodeBranch);
  if (candidateReport.prefixMutated || candidateReport.firstDivergence) {
    console.error('candidate still diverges; repair it before checking the published numbers');
    process.exitCode = 1;
  }
  const expected = JSON.parse(await readFile(new URL('./expected-numbers.json', import.meta.url)));
  if (!process.exitCode && JSON.stringify(actual) !== JSON.stringify(expected)) {
    console.error('numeric fixture is stale; run check-numbers.mjs --print and inspect the change');
    process.exitCode = 1;
  } else if (!process.exitCode) {
    console.log('check-numbers passed: scenario and 12-digit trace agree');
  }
}
