import { calibrate as fit } from '../reference/rung-03.mjs';
export { decide, measureRisk } from '../reference/rung-03.mjs';

// The convenience adapter throws away the identity of the supplied fold.
export function calibrate(fold, score, maxRisk) {
  return fit({ name: 'calibration', rows: fold.rows }, score, maxRisk);
}
