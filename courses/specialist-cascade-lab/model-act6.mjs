// Act VI — Specialist Workshop v15 Post-Training Foundry (M22–M25).
// Pure ES module (Node 22+ and modern browsers), zero external dependencies.

export const ACT6_REGIMES = [
  'GUARD_STARVED',
  'FEATURE_ALIASED',
  'CALIBRATION_DRIFTED',
  'TAIL_UNCOVERED',
  'CAPACITY_POST_TRAIN',
];

export const M22_SLICES = [
  { id: 'checkout_overload', illegalRate: 0.19, twinClashRate: 0.02, eceDrift: 0.03, trainCount: 640 },
  { id: 'blind_queue_spike', illegalRate: 0.0, twinClashRate: 0.48, eceDrift: 0.04, trainCount: 900 },
  { id: 'partner_prob_shift', illegalRate: 0.0, twinClashRate: 0.03, eceDrift: 0.18, trainCount: 510 },
  { id: 'new_region_cold', illegalRate: 0.0, twinClashRate: 0.02, eceDrift: 0.03, trainCount: 9 },
  { id: 'curved_clearance_cliff', illegalRate: 0.0, twinClashRate: 0.03, eceDrift: 0.03, trainCount: 900 },
];

// M22 — 5-Regime Bottleneck X-Ray before spending post-training compute.
export function diagnoseBottleneckRegime(slice) {
  if (!slice || typeof slice !== 'object') {
    throw new TypeError('diagnoseBottleneckRegime requires a slice metrics object');
  }
  const {
    illegalRate = 0,
    twinClashRate = 0,
    eceDrift = 0,
    trainCount = 0,
  } = slice;

  if (illegalRate > 0) {
    return {
      regime: 'GUARD_STARVED',
      postTrainAllowed: false,
      recommendedAction: 'ADD_TIER0_PRE_POST_GUARD',
    };
  }
  if (twinClashRate > 0.2) {
    return {
      regime: 'FEATURE_ALIASED',
      postTrainAllowed: false,
      recommendedAction: 'LOG_MISSING_DISCRIMINATIVE_COLUMN',
    };
  }
  if (eceDrift > 0.12) {
    return {
      regime: 'CALIBRATION_DRIFTED',
      postTrainAllowed: false,
      recommendedAction: 'RECALIBRATE_TEMPERATURE_OR_THRESHOLD',
    };
  }
  if (trainCount < 25) {
    return {
      regime: 'TAIL_UNCOVERED',
      postTrainAllowed: false,
      recommendedAction: 'ABSTAIN_AND_COLLECT_PAIRWISE_LABELS',
    };
  }
  return {
    regime: 'CAPACITY_POST_TRAIN',
    postTrainAllowed: true,
    recommendedAction: 'RUN_M23_QUARANTINED_HARD_NEG_GRPO',
  };
}

export const M23_ROLLOUT_GROUPS = [
  {
    incidentId: 'b-209',
    candidates: [
      { id: 'easy_bad', verified: false, envNoise: false, oldScore: 0.12, reward: 0.0 },
      { id: 'noisy_glitch', verified: false, envNoise: true, oldScore: 0.88, reward: 0.0 },
      { id: 'cliff_trap', verified: false, envNoise: false, oldScore: 0.91, reward: 0.0 },
      { id: 'clean_repair', verified: true, envNoise: false, oldScore: 0.74, reward: 1.0 },
    ],
  },
  {
    incidentId: 'b-314',
    candidates: [
      { id: 'reboot_flake', verified: false, envNoise: true, oldScore: 0.79, reward: 0.0 },
      { id: 'crosstalk_near_miss', verified: false, envNoise: false, oldScore: 0.86, reward: 0.0 },
      { id: 'wide_jog', verified: true, envNoise: false, oldScore: 0.69, reward: 1.0 },
    ],
  },
];

// M23 — Deceptive Hard-Negative Mining vs. Quarantined GRPO Rollouts.
export function mineQuarantinedHardNegatives(groups = M23_ROLLOUT_GROUPS, marginTol = 0.0) {
  const pairs = [];
  const quarantinedIds = [];
  let easySkipped = 0;

  for (const grp of groups) {
    const cleanVerified = [];
    for (const c of grp.candidates) {
      if (c.envNoise) {
        quarantinedIds.push(`${grp.incidentId}:${c.id}`);
        continue;
      }
      if (c.verified) {
        cleanVerified.push(c);
      }
    }
    if (!cleanVerified.length) continue;
    cleanVerified.sort((a, b) => b.reward - a.reward || b.oldScore - a.oldScore);
    const winner = cleanVerified[0];

    for (const c of grp.candidates) {
      if (c.envNoise || c.verified) continue;
      if (c.oldScore + marginTol >= winner.oldScore) {
        pairs.push({
          incidentId: grp.incidentId,
          winnerId: winner.id,
          hardNegativeId: c.id,
          scoreInversion: Number((c.oldScore - winner.oldScore).toFixed(4)),
        });
      } else {
        easySkipped++;
      }
    }
  }

  return { pairs, quarantinedIds, easySkipped };
}

// M24 — Zero-Forgetting Golden Anchor Replay & Per-Slice Promotion Ratchet.
export function evaluateZeroForgettingGate({
  championSlices,
  challengerSlices,
  targetSlice,
  anchorTolerance = 0.005,
  minTargetLift = 0.02,
  challengerViolations = 0,
}) {
  if (challengerViolations > 0) {
    return { verdict: 'REJECT_INVARIANT_BREACH', regressedSlices: [], targetLift: 0 };
  }
  const regressedSlices = [];
  for (const [sliceName, champAcc] of Object.entries(championSlices)) {
    if (sliceName === targetSlice) continue;
    const challAcc = challengerSlices[sliceName];
    if (typeof challAcc !== 'number' || challAcc < champAcc - anchorTolerance) {
      regressedSlices.push({
        slice: sliceName,
        champion: champAcc,
        challenger: challAcc ?? null,
        delta: Number(((challAcc ?? 0) - champAcc).toFixed(4)),
      });
    }
  }
  const targetLift = Number(
    ((challengerSlices[targetSlice] ?? 0) - (championSlices[targetSlice] ?? 0)).toFixed(4),
  );
  if (regressedSlices.length > 0) {
    return { verdict: 'REJECT_FORGETTING', regressedSlices, targetLift };
  }
  if (targetLift < minTargetLift) {
    return { verdict: 'KEEP_CHAMPION_NO_LIFT', regressedSlices: [], targetLift };
  }
  return { verdict: 'PROMOTE_CHALLENGER', regressedSlices: [], targetLift };
}

// M25 — Single-Snapshot Modality Dropout & < 1 ms 25 KB Guarded Edge Scorer.
export function scoreWithModalityDropout(obs, threshold = 60) {
  if (!obs || obs.hardGuardBlocked) {
    return { action: 'MASKED_BY_PRE_GUARD', hasHistory: false, score: null, latencyMs: 0.02 };
  }
  const { snapNow = null, hist5m = null, histSlope = null } = obs;
  if (snapNow === null || snapNow === undefined || Number.isNaN(snapNow)) {
    return { action: 'ABSTAIN_SAFE_FALLBACK', hasHistory: false, score: null, latencyMs: 0.04 };
  }
  // Structured group presence bit: history modality is valid only when full history group arrived.
  const hasHistory =
    hist5m !== null && hist5m !== undefined && histSlope !== null && histSlope !== undefined;
  const score = hasHistory
    ? Number((0.35 * snapNow + 0.50 * hist5m + 0.15 * histSlope).toFixed(3))
    : Number(snapNow.toFixed(3));
  return {
    action: score >= threshold ? 'SCALE_UP' : 'HOLD',
    hasHistory,
    score,
    bundleBytes: 24576,
    latencyMs: 0.08,
  };
}
