import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compareDecoder } from './compare.mjs';

const args = process.argv.slice(2);
const predictionAt = args.indexOf('--prediction');
const prediction = predictionAt >= 0 ? args[predictionAt + 1] : null;
const candidateAt = args.indexOf('--candidate');
const candidate = candidateAt >= 0 ? args[candidateAt + 1] : './starter.mjs';

if (!['identical', 'different'].includes(prediction)) {
  console.error('Commit first: use --prediction identical or --prediction different');
  process.exitCode = 2;
} else {
  const moduleUrl = pathToFileURL(resolve(import.meta.dirname, candidate));
  const implementation = await import(moduleUrl);
  if (typeof implementation.decodeBranch !== 'function') {
    throw new Error(`${candidate} must export decodeBranch`);
  }
  const report = compareDecoder(implementation.decodeBranch);
  console.log(`prediction: ${prediction}`);
  console.log(JSON.stringify({
    prefixMutated: report.prefixMutated,
    firstDivergence: report.firstDivergence,
    firstTokenDivergence: report.firstTokenDivergence,
  }, null, 2));
}
