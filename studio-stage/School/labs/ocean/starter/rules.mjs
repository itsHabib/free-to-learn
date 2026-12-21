// Change one return line at a time. Each starting rule has a mistake.
// Keep the function names and argument order so the replay can call them.
export function changeCm(now, before) {
  return now + before;
}

export function period(spacing, speed) {
  return spacing * speed;
}

export function height(swell, ripple) {
  return swell - ripple;
}

export function slope(left, right, apart) {
  return (left - right) / apart;
}

export function riseMetres(nose, tail) {
  return nose / 100;
}

export function clearance(board, eyes, lip) {
  return (eyes - lip) * 100;
}

export function pixels(width, height, scale) {
  return width * height * scale;
}

export function edgeCm(left, right, lane) {
  return (left + right) / 2;
}
