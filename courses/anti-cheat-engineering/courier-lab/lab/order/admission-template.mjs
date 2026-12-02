/** state: { lastSeq, lastSeen, expiresAt, move, pendingInteract }; input is already parsed. */
export function admitInput(state, input, tick) {
  // TODO: implement strict ordering, four-tick renewal, and interaction coalescing.
  const error = new Error('Implement admitInput before submitting.');
  error.code = 'INCOMPLETE_ADMISSION_POLICY';
  throw error;
}

export function movementActive(state, tick) {
  // TODO: decide whether this tick is within the admitted intent lifetime.
  const error = new Error('Implement movementActive before submitting.');
  error.code = 'INCOMPLETE_ADMISSION_POLICY';
  throw error;
}
