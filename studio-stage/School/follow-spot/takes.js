// Recorded proposals, inspected before inclusion. Each function body is verbatim.
const Takes = {
  A: function cue(leg, now, destination) {
  let left = leg.left;
  let right = destination.right;
  let begin = leg.begin;
  let span = leg.span;

  if (now < left && now > left + span) {
    left = now - span;
  }
  if (right < now || right > now + span) {
    right = now;
  }

  return { left, right, begin, span };
},
  B: function cue(leg, now, destination) {
    let visiblePosition = leg.left + (leg.right - leg.left) * ((now - leg.begin) / leg.span);
    if (visiblePosition < leg.left) {
        visiblePosition = leg.left;
    } else if (visiblePosition > leg.right) {
        visiblePosition = leg.right;
    }
    return { left: visiblePosition, right: destination, begin: now, span: leg.span };
},
  C: function cue(leg, now, destination) {
    const progress = Math.max(0, Math.min(1, (now - leg.begin) / leg.span));
    const visiblePosition = leg.left + (leg.right - leg.left) * progress;
    return { left: visiblePosition, right: destination, begin: now, span: leg.span };
},
};
