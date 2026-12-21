// A cue changes where the light is going. Keep these four field names.
// The new cue should start at the light's current position.
// You can use the position(move, time) helper provided in rule.js.
function cue(leg, now, destination) {
  return {
    left: leg.right,
    right: destination,
    begin: now,
    span: leg.span,
  };
}
