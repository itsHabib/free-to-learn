// Repair the readouts. All dimensions, separations and speeds are positive.
// The inputs are measurements. Leave them unchanged.

// Seconds between crests for a fixed buoy. Metres and metres per second.
export function period({ spacing, speed }) {
  return spacing * speed;
}

// Two simultaneous contributions to water height, both in signed cm.
export function height({ swell, ripple }) {
  return swell - ripple;
}

// Rise per metre, from left to right. All three lengths are in metres.
export function slope({ left, right, apart }) {
  return (left - right) / apart;
}

// Signed rise from tail to nose, returned in metres. Inputs are in cm.
export function riseMetres({ nose, tail }) {
  return nose / 100;
}

// Draw both dimensions at the chosen scale. Scaled lengths are whole pixels.
export function pixels({ width, height, scale }) {
  return width * height * scale;
}
