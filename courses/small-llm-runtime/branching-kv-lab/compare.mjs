import {
  SCENARIO,
  makePrefixCache,
  maxError,
  recomputeBranch,
  sameStep,
  writeRow,
} from './core.mjs';

function expectedCache(branchTokens) {
  const cache = makePrefixCache(SCENARIO.prefix, SCENARIO.capacity);
  for (const token of branchTokens) writeRow(cache, token, cache.nextPosition);
  return cache;
}

function aliasesPrefix(cache, prefixCache) {
  if (!cache || !Array.isArray(cache.slots)) return false;
  if (cache === prefixCache || cache.slots === prefixCache.slots) return true;
  const prefixRows = new Set(prefixCache.slots.filter(Boolean));
  return cache.slots.some(row => row && prefixRows.has(row));
}

function firstLogitIndex(expected, actual, tolerance = 1e-12) {
  if (!Array.isArray(expected) || !Array.isArray(actual)) return null;
  const limit = Math.max(expected.length, actual.length);
  for (let index = 0; index < limit; index += 1) {
    if (Math.abs(expected[index] - actual[index]) > tolerance) return index;
  }
  return null;
}

export function compareDecoder(decodeBranch) {
  const prefixCache = makePrefixCache(SCENARIO.prefix, SCENARIO.capacity);
  const prefixBefore = structuredClone(prefixCache);
  const branches = {};
  let firstDivergence = null;
  let firstTokenDivergence = null;
  let firstCacheMismatch = null;
  let firstOutputAlias = null;

  for (const [name, tokens] of Object.entries(SCENARIO.branches)) {
    const full = recomputeBranch(SCENARIO.prefix, tokens, SCENARIO.capacity);
    const decoded = decodeBranch(prefixCache, tokens);
    const cached = Array.isArray(decoded?.steps) ? decoded.steps : [];
    const wantedCache = expectedCache(tokens);
    if (!firstCacheMismatch && JSON.stringify(decoded?.cache) !== JSON.stringify(wantedCache)) {
      firstCacheMismatch = { branch: name, expected: wantedCache, actual: decoded?.cache ?? null };
    }
    if (!firstOutputAlias && aliasesPrefix(decoded?.cache, prefixCache)) {
      firstOutputAlias = { branch: name };
    }
    branches[name] = { full, cached, expectedCache: wantedCache, actualCache: decoded?.cache ?? null };
    for (let step = 0; step < full.length; step += 1) {
      if (!firstTokenDivergence && full[step]?.nextToken !== cached[step]?.nextToken) {
        firstTokenDivergence = {
          branch: name,
          step,
          expectedToken: full[step]?.nextToken ?? null,
          actualToken: cached[step]?.nextToken ?? null,
        };
      }
      if (!firstDivergence && !sameStep(full[step], cached[step])) {
        firstDivergence = {
          branch: name,
          step,
          expectedPosition: full[step]?.position ?? null,
          actualPosition: cached[step]?.position ?? null,
          expectedSlot: full[step]?.slot ?? null,
          actualSlot: cached[step]?.slot ?? null,
          expectedVisiblePositions: full[step]?.visiblePositions ?? null,
          actualVisiblePositions: cached[step]?.visiblePositions ?? null,
          expectedLogits: full[step]?.logits ?? null,
          actualLogits: cached[step]?.logits ?? null,
          firstLogitIndex: firstLogitIndex(full[step]?.logits, cached[step]?.logits),
          maxLogitError: maxError(full[step]?.logits, cached[step]?.logits),
          expectedToken: full[step]?.nextToken ?? null,
          actualToken: cached[step]?.nextToken ?? null,
        };
      }
    }
  }

  return {
    prefixMutated: JSON.stringify(prefixCache) !== JSON.stringify(prefixBefore),
    firstDivergence,
    firstTokenDivergence,
    firstCacheMismatch,
    firstOutputAlias,
    branches,
  };
}
