/**
 * Owned toy-arena teaching model, not production anti-cheat or network security.
 *
 * The caller owns state, rules, policy and `action.at` (server receipt time).
 * Only seq, dtMs and dx model client claims. The function accepts parsed numeric
 * data, not network bytes: authentication, packet parsing/size limits, transport
 * ordering, server ticks and real clock measurement are outside this model.
 * Rejection means "do not apply this action", never "ban this player".
 */

export const DEFAULT_POLICY = Object.freeze({
  schema: true,
  sequence: true,
  movement: true,
  clock: 'arrival',
  capacityMs: 200,
});

export const RULES = Object.freeze({ speed: 6, maxCommandMs: 100, width: 12 });
export const INITIAL_STATE = Object.freeze({ x: 1, seq: 0, at: 0, creditMs: 0 });

function snapshot(state) {
  return { x: state.x, seq: state.seq, at: state.at, creditMs: state.creditMs };
}

function normalizePolicy(policy = DEFAULT_POLICY) {
  const value = { ...DEFAULT_POLICY, ...policy };
  if (!['schema', 'sequence', 'movement'].every((key) => typeof value[key] === 'boolean')) {
    throw new TypeError('Policy switches must be boolean.');
  }
  if (!['arrival', 'bank', 'client'].includes(value.clock)) {
    throw new RangeError('Clock must be arrival, bank or client.');
  }
  if (!Number.isFinite(value.capacityMs) || value.capacityMs < 0) {
    throw new RangeError('Bank capacity must be a finite nonnegative number of milliseconds.');
  }
  return value;
}

function assertTrustedInputs(state, rules) {
  if (!rules || !['speed', 'maxCommandMs', 'width'].every((key) => Number.isFinite(rules[key]) && rules[key] > 0)) {
    throw new RangeError('Trusted rules must contain finite positive speed, maxCommandMs and width.');
  }
  if (!state || !['x', 'seq', 'at', 'creditMs'].every((key) => Number.isFinite(state[key]))) {
    throw new TypeError('Trusted state must contain finite numeric x, seq, at and creditMs.');
  }
  if (state.x < 0 || state.x > rules.width || state.seq < 0 || state.at < 0 || state.creditMs < 0) {
    throw new RangeError('Trusted state is outside the arena or has negative sequence, time or credit.');
  }
}

function withinRoundoff(value, limit) {
  // A few floating-point rounding units, not an allowance for network jitter.
  const slack = Number.EPSILON * Math.max(1, Math.abs(value), Math.abs(limit)) * 8;
  return value <= limit + slack;
}

/**
 * Return a fresh state snapshot on both acceptance and rejection; never mutate.
 * Finite numeric fields, positive duration, nonnegative sequence/receipt time and
 * arena bounds form a non-toggleable arithmetic floor. Turning schema off only
 * removes the positive safe-integer sequence and 1..max-duration checks. This
 * keeps NaN/Infinity out of the renderer while exposing an inflated-dt defect.
 */
export function validate(state, action, policy = DEFAULT_POLICY, rules = RULES) {
  assertTrustedInputs(state, rules);
  const selected = normalizePolicy(policy);
  const details = { availableMs: null, costMs: null, limitDx: null };
  const reject = (reason) => ({ accepted: false, reason, state: snapshot(state), details: { ...details } });

  if (!action || typeof action !== 'object' || Array.isArray(action)) {
    return reject('schema: action must be a parsed object.');
  }
  if (!['seq', 'dtMs', 'dx', 'at'].every((key) => Number.isFinite(action[key]))) {
    return reject('schema: seq, dtMs, dx and trusted receipt time must be finite numbers.');
  }
  if (action.dtMs <= 0 || action.seq < 0 || action.at < 0) {
    return reject('schema: duration must be positive; sequence and receipt time cannot be negative.');
  }
  if (action.at < state.at) {
    return reject('receipt: trusted server time cannot move backward.');
  }

  const elapsedMs = action.at - state.at;
  details.availableMs = elapsedMs;
  if (selected.clock === 'bank') details.availableMs = Math.min(selected.capacityMs, state.creditMs + elapsedMs);
  if (selected.clock === 'client') details.availableMs = action.dtMs;
  details.costMs = action.dtMs;
  details.limitDx = rules.speed * action.dtMs / 1000;

  if (!Number.isFinite(details.limitDx)) return reject('schema: movement arithmetic exceeds the numeric range.');
  if (selected.schema && (!Number.isSafeInteger(action.seq) || action.seq <= 0)) {
    return reject('schema: sequence must be a positive safe integer.');
  }
  if (selected.schema && (action.dtMs < 1 || action.dtMs > rules.maxCommandMs)) {
    return reject(`schema: duration must be from 1 to ${rules.maxCommandMs} ms per command.`);
  }
  if (selected.sequence && action.seq !== state.seq + 1) {
    return reject(`sequence: expected ${state.seq + 1}, received ${action.seq}.`);
  }

  const nextX = state.x + action.dx;
  if (!Number.isFinite(nextX) || nextX < 0 || nextX > rules.width) {
    return reject(`world: resulting position must stay between 0 and ${rules.width}.`);
  }
  if (selected.movement && !withinRoundoff(Math.abs(action.dx), details.limitDx)) {
    return reject(`movement: displacement exceeds ${details.limitDx} units for this duration.`);
  }
  if (!withinRoundoff(action.dtMs, details.availableMs)) {
    return reject(`clock: ${action.dtMs} ms claimed, ${details.availableMs} ms available.`);
  }

  return {
    accepted: true,
    reason: 'accepted: enabled checks and selected time budget permit this action.',
    state: {
      x: nextX,
      seq: action.seq,
      at: action.at,
      creditMs: selected.clock === 'bank' ? Math.max(0, details.availableMs - action.dtMs) : 0,
    },
    details: { ...details },
  };
}

function fixture(value) {
  return Object.freeze({
    ...value,
    actions: Object.freeze(value.actions.map((action) => Object.freeze(action))),
    expectedAccepted: Object.freeze(value.expectedAccepted),
    eventKinds: Object.freeze(value.eventKinds),
  });
}

/**
 * Authored case labels, not evidence of cheating intent or population error rates.
 * Contract: legal commands are <=100 ms and <=6 units/s; the delivery envelope
 * permits at most 400 ms of cumulative command time, regardless of packet count.
 * Four 100 ms or five 80 ms commands can arrive together. A duplicate, an
 * impossible movement, malformed data, or time beyond that envelope is invalid.
 * A harmless reordered delivery is a protocol event: reject and retry it, but do
 * not count the rejection as detecting cheating or as a gameplay false positive.
 */
export const TRAINING_CASES = Object.freeze([
  fixture({
    id: 'steady', title: 'Steady movement', kind: 'valid',
    description: 'Three legal commands arrive 100 ms apart; reversing direction is allowed.',
    actions: [
      { seq: 1, dtMs: 100, dx: 0.6, at: 100 },
      { seq: 2, dtMs: 100, dx: 0.6, at: 200 },
      { seq: 3, dtMs: 100, dx: -0.6, at: 300 },
    ],
    expectedAccepted: [true, true, true], eventKinds: ['valid', 'valid', 'valid'],
  }),
  fixture({
    id: 'latency', title: 'Delayed but legal', kind: 'valid',
    description: 'Commands arrive late with uneven spacing; a late packet is not itself invalid movement.',
    actions: [
      { seq: 1, dtMs: 100, dx: 0.6, at: 250 },
      { seq: 2, dtMs: 100, dx: 0.6, at: 350 },
      { seq: 3, dtMs: 100, dx: -0.6, at: 500 },
    ],
    expectedAccepted: [true, true, true], eventKinds: ['valid', 'valid', 'valid'],
  }),
  fixture({
    id: 'jitter', title: 'Four packets, one delivery', kind: 'valid',
    description: 'Four legal 100 ms commands arrive together after 400 ms. A 400 ms bank can pay all four.',
    actions: [
      { seq: 1, dtMs: 100, dx: 0.6, at: 400 },
      { seq: 2, dtMs: 100, dx: 0.6, at: 400 },
      { seq: 3, dtMs: 100, dx: 0.6, at: 400 },
      { seq: 4, dtMs: 100, dx: 0.6, at: 400 },
    ],
    expectedAccepted: [true, true, true, true], eventKinds: ['valid', 'valid', 'valid', 'valid'],
  }),
  fixture({
    id: 'reordered', title: 'Reorder, retry and reverse', kind: 'valid',
    description: 'Sequence 3 arrives before 2. Reject that delivery, accept 2, then accept the retried 3. No player accusation follows.',
    actions: [
      { seq: 1, dtMs: 100, dx: 0.6, at: 100 },
      { seq: 3, dtMs: 100, dx: -0.6, at: 200 },
      { seq: 2, dtMs: 100, dx: -0.6, at: 200 },
      { seq: 3, dtMs: 100, dx: -0.6, at: 300 },
    ],
    expectedAccepted: [true, false, true, true], eventKinds: ['valid', 'protocol', 'valid', 'valid'],
  }),
  fixture({
    id: 'teleport', title: 'Impossible displacement', kind: 'invalid',
    description: 'After a legal step, a command claims 5 units in 100 ms. A legal retry uses the unchanged sequence.',
    actions: [
      { seq: 1, dtMs: 100, dx: 0.6, at: 100 },
      { seq: 2, dtMs: 100, dx: 5, at: 200 },
      { seq: 2, dtMs: 100, dx: 0.6, at: 300 },
    ],
    expectedAccepted: [true, false, true], eventKinds: ['valid', 'invalid', 'valid'],
  }),
  fixture({
    id: 'duplicate', title: 'Same command twice', kind: 'invalid',
    description: 'A repeated sequence has enough time credit but must not move the player twice.',
    actions: [
      { seq: 1, dtMs: 100, dx: 0.6, at: 100 },
      { seq: 1, dtMs: 100, dx: 0.6, at: 200 },
    ],
    expectedAccepted: [true, false], eventKinds: ['valid', 'invalid'],
  }),
  fixture({
    id: 'nonfinite', title: 'Malformed parsed values', kind: 'invalid',
    description: 'Reject a NaN displacement, a fractional sequence and a duration below 1 ms. NaN is a decoder-boundary test, not a valid JSON number.',
    actions: [
      { seq: 1, dtMs: 100, dx: Number.NaN, at: 100 },
      { seq: 1.5, dtMs: 100, dx: 0.6, at: 100 },
      { seq: 1, dtMs: 0.5, dx: 0.003, at: 100 },
    ],
    expectedAccepted: [false, false, false], eventKinds: ['invalid', 'invalid', 'invalid'],
  }),
  fixture({
    id: 'inflated-dt', title: 'Inflated command duration', kind: 'invalid',
    description: 'Claiming 150 ms in one command violates the 100 ms schema. It fits the 400 ms bank, so the schema check must catch it.',
    actions: [{ seq: 1, dtMs: 150, dx: 0.9, at: 150 }],
    expectedAccepted: [false], eventKinds: ['invalid'],
  }),
  fixture({
    id: 'unearned-burst', title: 'Time that has not passed', kind: 'invalid',
    description: 'Two 100 ms commands arrive after only 100 ms. The second has no earned time budget.',
    actions: [
      { seq: 1, dtMs: 100, dx: 0.6, at: 100 },
      { seq: 2, dtMs: 100, dx: 0.6, at: 100 },
    ],
    expectedAccepted: [true, false], eventKinds: ['valid', 'invalid'],
  }),
  fixture({
    id: 'idle-cap', title: 'Idle time has a cap', kind: 'invalid',
    description: 'After 10 seconds idle, only 400 ms of command time is available. Four 100 ms commands exhaust it; both a further 100 ms command and its 1 ms replacement must be refused.',
    actions: [
      { seq: 1, dtMs: 100, dx: 0.6, at: 10000 },
      { seq: 2, dtMs: 100, dx: 0.6, at: 10000 },
      { seq: 3, dtMs: 100, dx: 0.6, at: 10000 },
      { seq: 4, dtMs: 100, dx: 0.6, at: 10000 },
      { seq: 5, dtMs: 100, dx: 0.6, at: 10000 },
      { seq: 5, dtMs: 1, dx: 0.006, at: 10000 },
    ],
    expectedAccepted: [true, true, true, true, false, false], eventKinds: ['valid', 'valid', 'valid', 'valid', 'invalid', 'invalid'],
  }),
]);

/** Event-level confusion counts. Positive means "reject an invalid action". */
export function runScenario(scenario, policy = DEFAULT_POLICY) {
  if (!scenario || !Array.isArray(scenario.actions)) throw new TypeError('A scenario needs an actions array.');
  const expected = scenario.expectedAccepted ?? scenario.actions.map(() => scenario.kind === 'valid');
  const kinds = scenario.eventKinds ?? expected.map((accepted) => accepted ? 'valid' : 'invalid');
  if (expected.length !== scenario.actions.length || kinds.length !== scenario.actions.length ||
      !expected.every((value) => typeof value === 'boolean') || !kinds.every((kind) => ['valid', 'invalid', 'protocol'].includes(kind))) {
    throw new TypeError('Each scenario action needs a boolean expectation and valid, invalid or protocol event kind.');
  }

  let state = snapshot(INITIAL_STATE);
  const confusion = { truePositives: 0, falsePositives: 0, trueNegatives: 0, falseNegatives: 0, excludedProtocol: 0 };
  const rows = scenario.actions.map((action, index) => {
    const result = validate(state, action, policy);
    state = result.state;
    const eventKind = kinds[index];
    if (eventKind === 'protocol') confusion.excludedProtocol += 1;
    if (eventKind === 'valid' && result.accepted) confusion.trueNegatives += 1;
    if (eventKind === 'valid' && !result.accepted) confusion.falsePositives += 1;
    if (eventKind === 'invalid' && result.accepted) confusion.falseNegatives += 1;
    if (eventKind === 'invalid' && !result.accepted) confusion.truePositives += 1;
    return { action: { ...action }, ...result, expectedAccepted: expected[index], eventKind, matched: result.accepted === expected[index] };
  });
  return { rows, final: snapshot(state), matched: rows.every((row) => row.matched), expected: [...expected], confusion };
}

/**
 * Inspectable, dependency-free ESM generated from the exact functions above.
 * Its DEFAULT_POLICY/POLICY is fixed to the learner's selection; import validate
 * and call it without a policy argument to use that selection. Local Node check:
 *   node --input-type=module -e "import('./validator.mjs').then(m => console.log(m.validate(m.INITIAL_STATE, {seq:1,dtMs:100,dx:0.6,at:100})))"
 */
export function sourceForPolicy(policy = DEFAULT_POLICY) {
  const selected = normalizePolicy(policy);
  return [
    '// Owned toy-arena teaching model; not production anti-cheat or network security.',
    '// Trust boundary: server owns state, policy, rules and at. Client claims seq, dtMs and dx.',
    '// Input is already parsed. No transport, authentication, real clock or ban policy is implemented.',
    '// Rejection refuses this action; it does not establish cheating intent.',
    '// Arithmetic floor stays enabled: finite numbers, positive dt, nonnegative seq/at and world bounds.',
    `export const DEFAULT_POLICY = Object.freeze(${JSON.stringify(selected, null, 2)});`,
    'export const POLICY = DEFAULT_POLICY;',
    `export const RULES = Object.freeze(${JSON.stringify(RULES)});`,
    `export const INITIAL_STATE = Object.freeze(${JSON.stringify(INITIAL_STATE)});`,
    snapshot.toString(), normalizePolicy.toString(), assertTrustedInputs.toString(), withinRoundoff.toString(),
    `export ${validate.toString()}`,
    '',
  ].join('\n\n');
}
