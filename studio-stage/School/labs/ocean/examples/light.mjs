import { initial, reading } from '../lab/model.mjs';

const wave = initial(4);
for (const sun of [0, 1]) {
  const degrees = reading(4, 0.5, { ...wave, sun });
  console.log(sun, degrees.toFixed(2));
}
