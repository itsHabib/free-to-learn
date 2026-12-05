import { dot, reflect, refract, schlick } from '../../../raytracer-core.js';
export { sampleCosine, tracePath } from '../path.mjs';

export function dielectric(incoming, outward, ior) {
  const eta = 1 / ior;
  const transmitted = refract(incoming, outward, eta);
  const cosine = Math.abs(dot(incoming, outward));
  return { eta, transmitted, reflected: reflect(incoming, outward),
    reflectance: transmitted === null ? 1 : schlick(cosine, ior) };
}
