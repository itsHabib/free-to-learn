// Controls desk. Both readings use the game clock in milliseconds.
// Return null for a rejected tap. Each accepted tap can schedule just one jump.
function queueJump(pressedAt, readyAt) {
  if (pressedAt < readyAt) return null;
  return { pressedAt, takeoffAt: pressedAt };
}
