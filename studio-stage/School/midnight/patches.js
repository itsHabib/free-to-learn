// Reviewed proposals, from local text-only model calls. Only function names
// change so the replies can coexist on this page. The lead wrote startAtLift.
// The downloadable practice copy contains none of these answers.
function firstTap(pressedAt, readyAt) {
  if (pressedAt < readyAt || pressedAt > readyAt + 180) return null;
  const takeoffAt = Math.max(pressedAt, readyAt);
  return { pressedAt, takeoffAt };
}

function firstCrossing(before, after, letterAt) {
  if (after === letterAt) {
    const diff = after - before;
    if (diff > 0 && diff <= 50) {
      return true;
    }
  }
  return false;
}

function crossedOnce(before, after, letterAt) {
  if (letterAt > before && letterAt <= after) {
    return true;
  }
  return false;
}

function keepTap(pressedAt, readyAt) {
  if (pressedAt === null) return null;
  if (pressedAt >= readyAt) return { pressedAt, takeoffAt: pressedAt };
  const limit = 180;
  if (readyAt - pressedAt <= limit) return { pressedAt, takeoffAt: readyAt };
  return null;
}

function startAtLift(jump) {
  return jump.takeoffAt;
}

const Trial = {
  draft: { tap: queueJump, crossing: crossed, start: startForScore },
  first: { tap: firstTap, crossing: firstCrossing, start: startForScore },
  coached: { tap: firstTap, crossing: crossedOnce, start: startForScore },
  both: { tap: keepTap, crossing: crossedOnce, start: startForScore },
  joined: { tap: keepTap, crossing: crossedOnce, start: startAtLift },
};
