import { dot, neg, reflect, refract, schlick } from '../../../raytracer-core.js';
export { sampleCosine, tracePath } from '../path.mjs';

// Unit vectors; the normal always points from the solid into the surrounding air.
export function dielectric(incoming, outward, ior) {
  const entering = dot(incoming, outward) < 0;
  const normal = entering ? outward : neg(outward);
  const eta = entering ? 1 / ior : ior;
  const cosine = Math.min(1, Math.max(0, -dot(incoming, normal)));
  const transmitted = refract(incoming, normal, eta);
  return {
    eta, transmitted, reflected: reflect(incoming, normal),
    reflectance: transmitted === null ? 1 : schlick(cosine, ior)
  };
}
