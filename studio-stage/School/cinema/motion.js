// The moving underline uses the same clock and units as dial.js.
// time is the instant someone picks another day, target is the new destination.
function retarget(move, time, target) {
  return redirect(move, time, target, false);
}
