import { crossing } from '../lab/model.mjs';

for (const lane of [0, 1]) {
  const jump = crossing({ lane, launch: 3.2 });
  console.log(lane, (100 * jump.gap).toFixed(1));
}
