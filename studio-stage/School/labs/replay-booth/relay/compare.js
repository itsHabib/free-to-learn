// Change this one file, save and refresh the page. No rebuild needed.
// Both distances are integer centimetres at the SAME clock reading.
// A positive number means this screen put the board farther down the course.
function compareRiderPositions(screen, official) {
  const orange = screen.A.x - official.A.x;
  const green = screen.B.x - official.B.x;
  if (orange === 0 && green === 0) return 'Both positions match the referee.';
  const signed = (cm) => (cm > 0 ? '+' : '') + cm + ' cm';
  return 'Screen minus official · A ' + signed(orange) + ' / B ' + signed(green);
}

// Keep the page and the optional terminal check on exactly the same function.
globalThis.compareRiderPositions = compareRiderPositions;
