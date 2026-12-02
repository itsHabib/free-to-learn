#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { admitInput } from '../courier-lab/admission.mjs';
import { repair } from '../courier-lab/capstone/policy.mjs';
import { addActor, initialState } from '../courier-lab/capstone/state.mjs';
import { interactionDenial } from '../courier-lab/defense.mjs';
import { classify } from '../courier-lab/evaluation/policy.mjs';
import { checkPackage } from '../courier-lab/integrity/policy.mjs';
import { selectRecovery } from '../courier-lab/recovery/policy.mjs';
import { retain } from '../courier-lab/retention/policy.mjs';
import { cases as telemetryCases } from '../courier-lab/telemetry/fixtures.mjs';
import { createReplayEngine } from '../courier-lab/telemetry/runtime.mjs';
import { replayWindow } from '../courier-lab/telemetry/policy.mjs';
import { investigations, runInvestigation } from '../courier-lab/timing/runtime.mjs';

const digest = (letter) => letter.repeat(64);
const print = (value) => process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);

function authority() {
  const actor = { x: 1000, y: 1000, nextInteractTick: 0, cargo: false };
  const target = { x: 1250, y: 1250 };
  return {
    input: { clientClaim: 'pickup', actor, target, tick: 4 },
    prediction: { result: 'pickup', cargo: true },
    actual: { result: interactionDenial(actor, target, 4), cargo: actor.cargo },
  };
}

function order() {
  const state = { lastSeq: 17, lastSeen: 8, expiresAt: 12, move: 'E', pendingInteract: true };
  const input = { seq: 16, move: 'W', interact: true };
  const result = admitInput(state, input, 9);
  return {
    input: { state, input, tick: 9 },
    prediction: { status: 'admitted', move: 'W' },
    actual: { status: result.status, move: result.next.move, pendingInteract: result.next.pendingInteract },
  };
}

function timing() {
  const item = investigations().find(({ name }) => name === 'bounded-pause');
  const result = runInvestigation(item.record);
  const paused = result.observed.checkpoints.find(({ label }) => label === 'long-pause');
  return {
    input: { move: 'E', pauseMs: 826.5 },
    prediction: { processedTicks: 16, x: 5000 },
    actual: { processedTicks: paused.tick, x: paused.actors[0].x, clock: paused.clock },
  };
}

function integrity() {
  const manifest = {
    schema: 1,
    packageId: 'courier-runtime',
    release: 'courier-runtime-1',
    files: [{ path: 'engine.mjs', sha256: digest('a') }],
  };
  const observed = [{ path: 'engine.mjs', sha256: digest('b') }];
  return {
    input: { manifest, observed, supported: ['courier-runtime-1'] },
    prediction: { ok: true, reason: 'verified' },
    actual: checkPackage({ manifest, observed, supported: ['courier-runtime-1'] }),
  };
}

function replay() {
  const item = telemetryCases().find(({ name }) => name === 'sequence: removing a middle input leaves a gap');
  const indices = item.record.events.map(({ index }) => index);
  return {
    input: { startIndex: item.record.startIndex, endIndex: item.record.endIndex, indices },
    prediction: { ok: true },
    actual: replayWindow(item.record, createReplayEngine()),
  };
}

function evaluation() {
  const signals = [1, 11].map((tick) => ({ tick, reason: 'range', distanceSquared: 1_000_000 }));
  const settings = { threshold: 2, windowTicks: 10, minDistanceMm: 500 };
  return {
    input: { signals, settings },
    prediction: true,
    actual: classify(signals, settings),
  };
}

function retention() {
  const events = [8, 9, 12].map((tick) => ({ tick, actorId: `actor-${tick}`, reason: 'range', distanceSquared: 640_000 }));
  const settings = { nowTick: 12, maxAgeTicks: 4, maxEvents: 9 };
  return {
    input: { ticks: events.map(({ tick }) => tick), settings },
    prediction: [8, 9, 12],
    actual: retain(events, settings).map(({ tick }) => tick),
  };
}

function recovery() {
  const evidence = {
    targetReleaseId: 'baseline',
    releases: [{ id: 'baseline', packageHash: digest('a'), stateSchema: 1, configId: 'baseline-config', configHash: digest('b') }],
    configurations: [{ id: 'baseline-config', hash: digest('b'), releaseId: 'baseline', stateSchema: 1 }],
    snapshots: [
      { id: 'ready', ordinal: 3, stateSchema: 1, configId: 'baseline-config', configHash: digest('b'), hash: digest('c') },
      { id: 'new-wrong-config', ordinal: 10, stateSchema: 1, configId: 'other-config', configHash: digest('d'), hash: digest('e') },
    ],
  };
  const actual = selectRecovery(evidence);
  return {
    input: { snapshots: evidence.snapshots.map(({ id, ordinal, configId }) => ({ id, ordinal, configId })) },
    prediction: 'new-wrong-config',
    actual: actual.snapshotId,
  };
}

function capstone() {
  const state = addActor(initialState(), 'actor-1');
  Object.assign(state.actors[0], { x: 300, y: 300 });
  const request = { requestId: 'first', stationId: 'alpha' };
  return {
    input: { actor: { x: 300, y: 300 }, station: { x: 0, y: 0 }, rangeMm: 400, request },
    prediction: 'repaired',
    actual: repair(state, 'actor-1', request).reason,
  };
}

const practices = new Map([
  ['01', authority],
  ['02', order],
  ['03', timing],
  ['04', integrity],
  ['05', replay],
  ['06', evaluation],
  ['07', retention],
  ['08', recovery],
  ['09', capstone],
]);

export function runPractice(id) {
  const practice = practices.get(String(id).padStart(2, '0'));
  if (!practice) throw new RangeError('Choose a lesson number from 01 through 09.');
  return practice();
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  try {
    print(runPractice(process.argv[2] ?? ''));
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
