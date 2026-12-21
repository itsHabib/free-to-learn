// Heights are in metres. Only these two waves move the surface. The fine
// highlights on it come from lighting, never a hidden displacement map.
export const waveDefaults = Object.freeze({
  time: 0,
  wave: 0.1,
  wavelength: 4.6,
  speed: 1.4,
  cross: 0.32,
  phase: 0,
  phase2: 0,
});

export function surface(
  x,
  z,
  {
    time = waveDefaults.time,
    wave = waveDefaults.wave,
    wavelength = waveDefaults.wavelength,
    speed = waveDefaults.speed,
    cross = waveDefaults.cross,
    phase = waveDefaults.phase,
    phase2 = waveDefaults.phase2,
  } = {},
) {
  if (!Number.isFinite(wavelength) || wavelength <= 0)
    throw new RangeError('Wavelength must be positive');
  const k = (2 * Math.PI) / wavelength;
  const travel = speed * time;
  const swell = Math.sin(k * (x - travel) + phase);
  const chop = Math.sin(k * (0.86 * x + 1.32 * z - 1.24 * travel) + phase2);
  return wave * (swell + cross * chop);
}

// A low sun at 2°, rising to 72°. The azimuth stays fixed as you orbit.
export const azimuth = 0.7;
export function sunDirection(sun = 0.04) {
  const angle = ((2 + 70 * sun) * Math.PI) / 180;
  return [Math.cos(angle) * Math.sin(azimuth), Math.sin(angle), -Math.cos(angle) * Math.cos(azimuth)];
}
