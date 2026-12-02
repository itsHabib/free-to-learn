import { committeeGate, draftBusPlan, getBoardById, getPlanById, scoreMultiScaleSpecialist, verifyPlanParallel } from '../model.mjs';
const c201 = committeeGate(getBoardById('c-201'));
const escalate = c201.variance >= 0.12;
const p402 = scoreMultiScaleSpecialist(getBoardById('p-402')), wallAtCol44 = p402.distantBarHits >= 5, pinGap = p402.eastPinShort ? 1 : 3, detourSouth = () => 'south_detour';
const route = (pinGap < 2 || wallAtCol44) ? detourSouth() : 'east_trunk';
const job = getPlanById('plan-801'), draft = draftBusPlan(job);
const check = verifyPlanParallel(job, draft.draftSteps);
console.log(JSON.stringify({ c201: { split: c201.splitLabel, variance: c201.variance, escalate }, p402: { route, wallAtCol44, pinGap }, plan: { prefix: check.acceptedPrefixLen, failAt: check.firstFailIndex, code: check.code } }));
