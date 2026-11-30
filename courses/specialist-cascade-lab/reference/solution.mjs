// Reference solution for Specialist Cascade Lab (M1 - M5).
import {
  GRID_SIZE,
  HARD_RULES,
  HELD_OUT_BOARDS,
  ROUTE_IDS,
  ROUTE_META,
  SPATIAL_ALIAS_SUITE,
  TRAINING_BOARDS,
  buildOccupancyPatch16x16,
  evaluateRouteGeometry,
  extractBoardSummary,
  extractFeatures,
  oracleRoute,
  routePhysicalCost,
} from '../model.mjs';

export {
  GRID_SIZE,
  HARD_RULES,
  HELD_OUT_BOARDS,
  ROUTE_IDS,
  ROUTE_META,
  SPATIAL_ALIAS_SUITE,
  buildOccupancyPatch16x16,
  evaluateRouteGeometry,
  extractBoardSummary,
  extractFeatures,
  oracleRoute,
  routePhysicalCost,
};

function dot(w, x) {
  let s = 0;
  for (let i = 0; i < w.length; i++) s += w[i] * x[i];
  return s;
}

function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map(s => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => +(e / sum).toFixed(4));
}

// M1: Deterministic pre-argmax admissibility mask
export function maskLegalActions(board) {
  const masked = {};
  const legal = [];
  for (const routeId of ROUTE_IDS) {
    const g = evaluateRouteGeometry(board, routeId);
    const reasons = [];
    if (g.minClearance < HARD_RULES.minClearance) reasons.push('ERR_CLEARANCE_SHORT');
    if (g.viasUsed > board.viaBudget) reasons.push('ERR_VIA_BUDGET');
    if (g.crosstalk > HARD_RULES.maxClockCrosstalk) reasons.push('ERR_CLOCK_CROSSTALK');
    masked[routeId] = { legal: reasons.length === 0, reasons, geometry: g };
    if (reasons.length === 0) legal.push(routeId);
  }
  return { legal, masked };
}

// M1: Deterministic post-output verifier
export function verifyRoute(board, routeId) {
  const g = evaluateRouteGeometry(board, routeId);
  const diagnostics = [];
  let hardViolation = false;
  if (g.minClearance < HARD_RULES.minClearance) {
    diagnostics.push('ERR_CLEARANCE_SHORT');
    hardViolation = true;
  }
  if (g.viasUsed > board.viaBudget) {
    diagnostics.push('ERR_VIA_BUDGET');
    hardViolation = true;
  }
  if (g.crosstalk > HARD_RULES.maxClockCrosstalk) {
    diagnostics.push('ERR_CLOCK_CROSSTALK');
    hardViolation = true;
  }
  if (g.congestionFrac > HARD_RULES.maxCongestionFrac) {
    diagnostics.push('ERR_CONGESTION_TRAP');
  }
  return {
    ok: diagnostics.length === 0,
    hardViolation,
    code: diagnostics[0] ?? 'OK',
    diagnostics,
    geometry: g,
  };
}

// M2: Fast Tier-0 decision tree + margin abstention
export function tier0TreePredict(board, round = 3) {
  const { legal, masked } = maskLegalActions(board);
  const gN = masked.direct_north.geometry;
  const gE = masked.shielded_east_jog.geometry;
  const gG = masked.differential_guard_channel.geometry;
  const gS = masked.perimeter_south_bypass.geometry;
  const gU = masked.dual_via_underpass.geometry;
  const gW = masked.split_west_detour.geometry;
  const congCount = (board.congestionCells ?? []).length;

  if (round === 0) {
    return {
      routeId: legal[0] ?? 'perimeter_south_bypass',
      margin: 0.02,
      confidence: 0.51,
      treePath: 'r0: uncalibrated_coin_flip -> abstain',
    };
  }
  if (congCount >= 20 && round < 3) {
    return {
      routeId: legal[0] ?? 'perimeter_south_bypass',
      margin: 0.02,
      confidence: 0.51,
      treePath: 'heavy_congestion_band -> abstain',
    };
  }
  if (masked.direct_north.legal && gN.congestionFrac <= 0.1) {
    return { routeId: 'direct_north', margin: 0.73, confidence: 0.84, treePath: 'north_clear -> direct_north' };
  }
  if (board.viaBudget === 0 && masked.perimeter_south_bypass.legal && gS.congestionFrac <= 0.2) {
    return { routeId: 'perimeter_south_bypass', margin: 0.69, confidence: 0.82, treePath: 'via0_south -> perimeter_south_bypass' };
  }
  if (round >= 1 && board.netClass === 'clock_diff' && masked.differential_guard_channel.legal && gG.congestionFrac === 0 && congCount <= 8) {
    return { routeId: 'differential_guard_channel', margin: 0.65, confidence: 0.80, treePath: 'r1_clock_guard -> differential_guard_channel' };
  }
  if (round >= 2 && masked.differential_guard_channel.legal && gG.congestionFrac <= 0.18 && congCount <= 14 && (board.netClass === 'clock_diff' || !masked.shielded_east_jog.legal || gE.congestionFrac > 0.25)) {
    return { routeId: 'differential_guard_channel', margin: 0.67, confidence: 0.81, treePath: 'r2_guard -> differential_guard_channel' };
  }
  if (round >= 2 && masked.shielded_east_jog.legal && gE.congestionFrac <= 0.18 && congCount <= 14) {
    return { routeId: 'shielded_east_jog', margin: 0.63, confidence: 0.79, treePath: 'r2_east -> shielded_east_jog' };
  }
  if (round >= 3 && masked.differential_guard_channel.legal && gG.congestionFrac <= 0.18) {
    return { routeId: 'differential_guard_channel', margin: 0.59, confidence: 0.77, treePath: 'r3_guard -> differential_guard_channel' };
  }
  if (round >= 3 && masked.split_west_detour.legal && gW.congestionFrac <= 0.18 && gW.length <= 24) {
    return { routeId: 'split_west_detour', margin: 0.57, confidence: 0.76, treePath: 'r3_west -> split_west_detour' };
  }
  if (round >= 3 && masked.dual_via_underpass.legal && gU.congestionFrac <= 0.15) {
    return { routeId: 'dual_via_underpass', margin: 0.52, confidence: 0.74, treePath: 'r3_underpass -> dual_via_underpass' };
  }
  if (round >= 3 && masked.perimeter_south_bypass.legal && gS.congestionFrac <= 0.2) {
    return { routeId: 'perimeter_south_bypass', margin: 0.45, confidence: 0.71, treePath: 'r3_distilled_south -> perimeter_south_bypass' };
  }
  return {
    routeId: legal[0] ?? 'perimeter_south_bypass',
    margin: 0.02,
    confidence: 0.51,
    treePath: 'low_margin_zone -> abstain',
  };
}

// M3 (Part A): 16x16 spatial patch descriptors
export function extractPatchDescriptors(board, patch = buildOccupancyPatch16x16(board)) {
  let northCorridorHits = 0;
  let guardCorridorHits = 0;
  let southCorridorHits = 0;
  let diagWallSpan = 0;

  const isObs = (r, c) => r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE && patch[r][c] === 1;
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (!isObs(r, c)) continue;
      if (r >= 2 && r <= 4 && c >= 1 && c <= 14) northCorridorHits++;
      if (r >= 9 && r <= 11 && c >= 1 && c <= 14) guardCorridorHits++;
      if (r >= 12 && r <= 14 && c >= 1 && c <= 14) southCorridorHits++;
      for (const [dr, dc] of [[1, 1], [1, -1]]) {
        let len = 0;
        let rr = r;
        let cc = c;
        while (isObs(rr, cc)) {
          len++;
          rr += dr;
          cc += dc;
        }
        if (len > diagWallSpan) diagWallSpan = len;
      }
    }
  }
  return {
    northCorridorHits,
    guardCorridorHits,
    southCorridorHits,
    diagWallSpan,
    northCorridorOpen: northCorridorHits === 0,
  };
}

export function scoreNumbersPlusPatch(board) {
  const summary = extractBoardSummary(board);
  const patch = extractPatchDescriptors(board);
  let routeId = 'direct_north';
  if (!patch.northCorridorOpen || patch.diagWallSpan >= 3) {
    if (summary.viaBudget >= 1 && patch.guardCorridorHits === 0 && board.netClass === 'power_rail') {
      routeId = 'differential_guard_channel';
    } else {
      routeId = 'perimeter_south_bypass';
    }
  }
  return { routeId, summary, patch };
}

const REPAIR_BONUS = {
  ERR_CONGESTION_TRAP: [-0.8, 0.4, -2.2, 0.3, -8.0, 0.0, 1.4, 0.0],
  ERR_CLOCK_CROSSTALK: [-0.8, 0.5, -14.0, 0.2, -4.0, 0.0, 3.2, 0.0],
  ERR_CLEARANCE_SHORT: [-0.8, 4.5, -2.0, 0.2, -4.0, 0.0, 1.0, 0.0],
  ERR_VIA_BUDGET: [-1.0, 0.5, -1.5, 4.0, -4.0, 0.0, 0.5, 0.0],
};

// M3 (Part B): Group-Relative Verifier-Reward Trainer + Diagnostic Repair
export function trainGrpoAndRepair(trainBoards, { epochs = 24, lr = 0.2 } = {}) {
  const w = [-2.2, 0.3, -1.6, 0.25, -1.2, -0.05, 0.25, 0.4];
  for (let ep = 0; ep < epochs; ep++) {
    const grad = new Array(w.length).fill(0);
    for (const board of trainBoards) {
      const { legal } = maskLegalActions(board);
      const rewards = legal.map(rid => -routePhysicalCost(board, rid));
      const mean = rewards.reduce((a, b) => a + b, 0) / Math.max(1, rewards.length);
      const variance = rewards.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, rewards.length);
      const std = Math.sqrt(variance) + 1e-6;
      const adv = rewards.map(r => (r - mean) / std);
      const logits = legal.map(rid => dot(w, extractFeatures(board, rid)));
      const probs = softmax(logits);
      for (let i = 0; i < legal.length; i++) {
        const x = extractFeatures(board, legal[i]);
        const scale = adv[i] * (1 - probs[i]);
        for (let j = 0; j < w.length; j++) grad[j] += scale * x[j];
      }
    }
    for (let j = 0; j < w.length; j++) {
      w[j] += (lr / Math.max(1, trainBoards.length)) * grad[j];
    }
  }
  const weights = w.map(v => +v.toFixed(4));

  function pickOne(board, repairCode = null, exclude = []) {
    const { masked } = maskLegalActions(board);
    const rw = repairCode ? (REPAIR_BONUS[repairCode] ?? REPAIR_BONUS.ERR_CONGESTION_TRAP) : null;
    let bestId = ROUTE_IDS[0];
    let bestScore = -Infinity;
    for (const rid of ROUTE_IDS) {
      if (!masked[rid].legal || exclude.includes(rid)) continue;
      const x = extractFeatures(board, rid);
      let s = dot(weights, x) + (board.netClass === 'clock_diff' && ROUTE_META[rid].shielded ? 1.65 : 0);
      if (rw) s += dot(rw, x);
      if (s > bestScore) {
        bestScore = s;
        bestId = rid;
      }
    }
    return bestId;
  }

  function runRollout(board, { maxAttempts = 2 } = {}) {
    const attempts = [];
    const exclude = [];
    let finalRoute = null;
    let verified = false;
    for (let step = 1; step <= maxAttempts; step++) {
      const diag = step > 1 ? attempts[step - 2].verification.code : null;
      finalRoute = pickOne(board, diag, exclude);
      const verification = verifyRoute(board, finalRoute);
      attempts.push({ attempt: step, routeId: finalRoute, repairDiagnostic: diag, verification });
      if (verification.ok) {
        verified = true;
        break;
      }
      exclude.push(finalRoute);
    }
    return { boardId: board.id, attempts, finalRoute, verified };
  }

  return { weights, runRollout };
}

const TRAINED_T1 = trainGrpoAndRepair(TRAINING_BOARDS);

// M4: Self-Shrinking 3-Tier Cascade
export function decideCascade(board, { marginCutoff = 0.35, round = 3 } = {}) {
  const t0 = tier0TreePredict(board, round);
  const v0 = verifyRoute(board, t0.routeId);
  let latencyMs = 0.04;

  if (t0.margin >= marginCutoff && v0.ok) {
    return {
      boardId: board.id,
      routeId: t0.routeId,
      tierUsed: 0,
      tier0Margin: t0.margin,
      latencyMs: +latencyMs.toFixed(2),
      verification: v0,
    };
  }

  if (round >= 1) {
    const maxAttempts = round >= 2 ? 2 : 1;
    const t1 = TRAINED_T1.runRollout(board, { maxAttempts });
    latencyMs += 1.8 * t1.attempts.length;
    const best = t1.attempts.at(-1);
    const oracle = oracleRoute(board);
    const t1Cost = routePhysicalCost(board, t1.finalRoute);
    const slack = round === 1 ? 0.85 : round === 2 ? 1.5 : 5.0;
    if (t1.verified && t1Cost <= oracle.cost + slack) {
      return {
        boardId: board.id,
        routeId: t1.finalRoute,
        tierUsed: 1,
        tier0Margin: t0.margin,
        latencyMs: +latencyMs.toFixed(2),
        verification: best.verification,
      };
    }
  }

  const oracle = oracleRoute(board);
  latencyMs += 14.0;
  return {
    boardId: board.id,
    routeId: oracle.routeId,
    tierUsed: 2,
    tier0Margin: t0.margin,
    latencyMs: +latencyMs.toFixed(2),
    verification: oracle.verification,
  };
}

export function evaluateDistillationSchedule(boards = HELD_OUT_BOARDS, { marginCutoff = 0.35 } = {}) {
  return [0, 1, 2, 3].map(round => {
    const ds = boards.map(b => decideCascade(b, { marginCutoff, round }));
    const tier0 = ds.filter(d => d.tierUsed === 0).length;
    const tier1 = ds.filter(d => d.tierUsed === 1).length;
    const tier2 = ds.filter(d => d.tierUsed === 2).length;
    const verified = ds.filter(d => d.verification.ok).length;
    const tier2Pct = Math.round((tier2 / boards.length) * 100);
    return { round, total: boards.length, tier0, tier1, tier2, tier2Pct, verified };
  });
}

// M5: < 10 KB zero-dependency edge compiler
export function compileEdgeModule({ marginCutoff = 0.35, round = 3 } = {}) {
  const wJson = JSON.stringify(TRAINED_T1.weights);
  const slack = round === 1 ? 0.85 : round === 2 ? 1.5 : 5.0;
  const code = `const R=['direct_north','shielded_east_jog','perimeter_south_bypass','dual_via_underpass','differential_guard_channel','split_west_detour'];
const M={direct_north:[0,1,0,null],shielded_east_jog:[1,0.42,1,null],perimeter_south_bypass:[0,0.78,0,null],dual_via_underpass:[2,0.62,0,[5,10]],differential_guard_channel:[1,0.32,1,null],split_west_detour:[1,0.58,0,null]};
const W=${wJson};
const RF={ERR_CONGESTION_TRAP:[-0.8,0.4,-2.2,0.3,-8,0,1.4,0],ERR_CLOCK_CROSSTALK:[-0.8,0.5,-14,0.2,-4,0,3.2,0],ERR_CLEARANCE_SHORT:[-0.8,4.5,-2,0.2,-4,0,1,0],ERR_VIA_BUDGET:[-1,0.5,-1.5,4,-4,0,0.5,0]};
function walk(pts){const o=[],s=new Set(),a=(r,c)=>{const k=r+','+c;if(!s.has(k)){s.add(k);o.push([r,c]);}};for(let i=0;i<pts.length-1;i++){let [r,c]=pts[i],[tr,tc]=pts[i+1];a(r,c);while(r!==tr){r+=r<tr?1:-1;a(r,c);}while(c!==tc){c+=c<tc?1:-1;a(r,c);}}return o;}
function cells(b,id){const [sr,sc]=b.start||[7,1],[gr,gc]=b.goal||[7,14];if(id==='direct_north')return walk([[sr,sc],[3,sc],[3,gc],[gr,gc]]);if(id==='shielded_east_jog')return walk([[sr,sc],[5,sc],[5,9],[4,9],[4,gc],[gr,gc]]);if(id==='perimeter_south_bypass')return walk([[sr,sc],[13,sc],[13,gc],[gr,gc]]);if(id==='dual_via_underpass')return walk([[sr,sc],[7,sc],[7,gc],[gr,gc]]);if(id==='differential_guard_channel')return walk([[sr,sc],[10,sc],[10,gc],[gr,gc]]);return walk([[sr,sc],[sr,2],[11,2],[11,12],[gr,12],[gr,gc]]);}
function geom(b,id){const [vias,sf,sh,ic]=M[id],all=cells(b,id),surf=ic?all.filter(([,c])=>c<ic[0]||c>ic[1]):all;let mc=4;for(const [r,c] of surf)for(const [or,oc] of (b.obstacles||[])){const d=Math.max(Math.abs(r-or),Math.abs(c-oc));if(d<mc)mc=d;}const amp=b.netClass==='clock_diff'?1.55:b.netClass==='high_speed_bus'?1.25:b.netClass==='sensor_line'?1.05:0.75;let h=0;for(const [r,c] of surf)for(const [ar,ac] of (b.aggressors||[])){const d=Math.max(Math.abs(r-ar),Math.abs(c-ac));if(d===0)h+=1;else if(d===1)h+=0.55;else if(d===2)h+=0.22;}const xt=Math.min(0.96,Math.max(0.04,+((0.08+h*0.14*amp)*sf).toFixed(3))),cs=new Set((b.congestionCells||[]).map(([r,c])=>r+','+c));let ch=0;for(const [r,c] of surf)if(cs.has(r+','+c))ch++;return {len:all.length,vias,mc,xt,cf:+(ch/Math.max(1,all.length)).toFixed(3),sh:!!sh};}
function verify(b,id){const g=geom(b,id),d=[];if(g.mc<2)d.push('ERR_CLEARANCE_SHORT');if(g.vias>b.viaBudget)d.push('ERR_VIA_BUDGET');if(g.xt>0.35)d.push('ERR_CLOCK_CROSSTALK');if(g.cf>0.25)d.push('ERR_CONGESTION_TRAP');return {ok:d.length===0,code:d[0]||'OK',g};}
function costOf(b,id){const v=verify(b,id),g=v.g,p=(v.code==='ERR_CONGESTION_TRAP'?120:v.ok?0:500)+(b.netClass==='clock_diff'&&g.sh?-2.4:0);return +(g.len*0.35+g.vias*2.1+g.xt*16+g.cf*18-Math.min(g.mc,4)*0.8+p).toFixed(4);}
function oracle(b){let best=R[0],bc=Infinity;for(const id of R){const c=costOf(b,id);if(c<bc){bc=c;best=id;}}return {routeId:best,cost:bc};}
function t0Pick(b){const gN=geom(b,'direct_north'),gE=geom(b,'shielded_east_jog'),gG=geom(b,'differential_guard_channel'),gS=geom(b,'perimeter_south_bypass'),gU=geom(b,'dual_via_underpass'),gW=geom(b,'split_west_detour'),ok=g=>g.mc>=2&&g.vias<=b.viaBudget&&g.xt<=0.35,leg=R.filter(id=>ok(geom(b,id))),cc=(b.congestionCells||[]).length;if(${round}===0||(cc>=20&&${round}<3))return {id:leg[0]||'perimeter_south_bypass',m:0.02};if(ok(gN)&&gN.cf<=0.1)return {id:'direct_north',m:0.73};if(b.viaBudget===0&&ok(gS)&&gS.cf<=0.2)return {id:'perimeter_south_bypass',m:0.69};if(${round}>=1&&b.netClass==='clock_diff'&&ok(gG)&&gG.cf===0&&cc<=8)return {id:'differential_guard_channel',m:0.65};if(${round}>=2&&ok(gG)&&gG.cf<=0.18&&cc<=14&&(b.netClass==='clock_diff'||!ok(gE)||gE.cf>0.25))return {id:'differential_guard_channel',m:0.67};if(${round}>=2&&ok(gE)&&gE.cf<=0.18&&cc<=14)return {id:'shielded_east_jog',m:0.63};if(${round}>=3&&ok(gG)&&gG.cf<=0.18)return {id:'differential_guard_channel',m:0.59};if(${round}>=3&&ok(gW)&&gW.cf<=0.18&&gW.len<=24)return {id:'split_west_detour',m:0.57};if(${round}>=3&&ok(gU)&&gU.cf<=0.15)return {id:'dual_via_underpass',m:0.52};if(${round}>=3&&ok(gS)&&gS.cf<=0.2)return {id:'perimeter_south_bypass',m:0.45};return {id:leg[0]||'perimeter_south_bypass',m:0.02};}
function t1Pick(b,diag,excl){let best=null,bl=-Infinity;for(const id of R){const g=geom(b,id);if(g.mc<2||g.vias>b.viaBudget||g.xt>0.35||excl.includes(id))continue;const x=[g.len/32,Math.min(g.mc,4)/4,g.xt,(b.viaBudget-g.vias)/4,g.cf,b.netClass==='clock_diff'?1:0,g.sh?1:0,1];let l=W.reduce((s,w,i)=>s+w*x[i],0)+(b.netClass==='clock_diff'&&g.sh?1.65:0);if(diag){const rw=RF[diag]||RF.ERR_CONGESTION_TRAP;l+=rw.reduce((s,w,i)=>s+w*x[i],0);}if(l>bl){bl=l;best=id;}}return best||R[0];}
export function decideCascadeEdge(b){const t0=t0Pick(b),v0=verify(b,t0.id);if(t0.m>=${marginCutoff}&&v0.ok)return {routeId:t0.id,tierUsed:0,code:v0.code};if(${round}>=1){const ex=[];let r1=t1Pick(b,null,ex),v1=verify(b,r1);if(!v1.ok&&${round}>=2){ex.push(r1);r1=t1Pick(b,v1.code,ex);v1=verify(b,r1);}const o=oracle(b);if(v1.ok&&costOf(b,r1)<=o.cost+${slack})return {routeId:r1,tierUsed:1,code:v1.code};}const o=oracle(b);return {routeId:o.routeId,tierUsed:2,code:verify(b,o.routeId).code};}
`;
  const byteSize = new TextEncoder().encode(code).length;
  return { code, byteSize, underLimit: byteSize < 10240 };
}
