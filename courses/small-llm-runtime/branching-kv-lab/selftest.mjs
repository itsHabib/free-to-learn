import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compareDecoder } from './compare.mjs';
import { makePrefixCache, SCENARIO } from './core.mjs';

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const child of Object.values(value)) deepFreeze(child);
  return value;
}

function frozenInputError(decodeBranch) {
  for (const tokens of Object.values(SCENARIO.branches)) {
    const input = deepFreeze(makePrefixCache(SCENARIO.prefix, SCENARIO.capacity));
    try {
      decodeBranch(input, tokens);
    } catch (error) {
      return String(error?.message ?? error);
    }
  }
  return null;
}

function failuresFor(decodeBranch) {
  const report = compareDecoder(decodeBranch);
  const failures = [];
  const writeError = frozenInputError(decodeBranch);
  if (writeError) failures.push(`branch decode attempted to write through its input cache: ${writeError}`);
  if (report.prefixMutated) failures.push('branch decode mutated the shared prefix cache');
  if (report.firstOutputAlias) {
    failures.push(`branch ${report.firstOutputAlias.branch} returned cache rows owned by the shared prefix`);
  }
  if (report.firstCacheMismatch) {
    failures.push(`branch ${report.firstCacheMismatch.branch} returned cache state that does not match its tokens`);
  }
  if (report.firstDivergence) {
    const d = report.firstDivergence;
    failures.push(
      `first divergence: branch ${d.branch} step ${d.step}; position ${d.actualPosition} instead of ${d.expectedPosition}; `
      + `visible positions ${JSON.stringify(d.actualVisiblePositions)} instead of ${JSON.stringify(d.expectedVisiblePositions)}; `
      + `max logit error ${d.maxLogitError}`,
    );
  }
  return failures;
}

async function loadCandidate(candidate) {
  const moduleUrl = pathToFileURL(resolve(import.meta.dirname, candidate));
  const implementation = await import(moduleUrl);
  if (typeof implementation.decodeBranch !== 'function') {
    throw new Error(`${candidate} must export decodeBranch`);
  }
  return implementation.decodeBranch;
}

async function runCandidate(candidate, expectFail) {
  const failures = failuresFor(await loadCandidate(candidate));
  if (expectFail) {
    if (!failures.length) throw new Error(`${candidate} unexpectedly passed`);
    console.log(`expected failure caught in ${candidate}`);
    failures.forEach(failure => console.log(`- ${failure}`));
    return;
  }
  if (failures.length) throw new Error(failures.join('\n'));
  console.log(`selftest passed: ${candidate}`);
}

async function runMutations() {
  const { MUTATIONS } = await import('./author/mutations.mjs');
  for (const [name, mutation] of MUTATIONS) {
    const failures = failuresFor(mutation);
    if (!failures.length) throw new Error(`selftest missed mutation: ${name}`);
    console.log(`mutation caught: ${name}`);
  }
  console.log(`mutation sweep passed: ${MUTATIONS.length}/${MUTATIONS.length} caught`);
}

const args = process.argv.slice(2);
if (args[0] === '--mutations') {
  await runMutations();
} else if (args[0] === '--expect-fail') {
  await runCandidate(args[1] ?? './starter.mjs', true);
} else {
  await runCandidate(args[0] ?? './starter.mjs', false);
}
