import { add, cross, dot, mulv, neg, normalize, scale, vec } from '../../raytracer-core.js';

// Sample a uniform disk, lift it onto the hemisphere, then rotate to this surface.
export function sampleCosine(normal, u, v) {
  const radius = Math.sqrt(u), phi = 2 * Math.PI * v;
  const guide = Math.abs(normal.z) < 0.9 ? vec(0, 0, 1) : vec(0, 1, 0);
  const tangent = normalize(cross(guide, normal)), bitangent = cross(normal, tangent);
  const disk = add(scale(tangent, radius * Math.cos(phi)), scale(bitangent, radius * Math.sin(phi)));
  const cosine = Math.sqrt(1 - u);
  return { dir: add(disk, scale(normal, cosine)), pdf: cosine / Math.PI };
}

// hit(ray) gives { p, n, material }, where n points out and material.color is linear RGB.
export function tracePath(ray, hit, environment, random, physics, maxBounces = 8) {
  let weight = vec(1, 1, 1);
  for (let bounce = 0; ; bounce++) {
    const surface = hit(ray);
    if (!surface) return mulv(weight, environment(ray.dir));
    if (bounce === maxBounces) return vec();
    const { p, n, material } = surface;
    let direction;
    if (material.kind === 'glass') {
      const event = physics.dielectric(ray.dir, n, material.ior);
      const reflect = !event.transmitted || random() < event.reflectance;
      direction = reflect ? event.reflected : event.transmitted;
      // In radiance mode a refracted path changes solid angle across the interface.
      if (!reflect) weight = scale(weight, event.eta ** 2);
    } else {
      const facing = dot(ray.dir, n) < 0 ? n : neg(n);
      const sample = physics.sampleCosine(facing, random(), random());
      const cosine = Math.max(0, dot(facing, sample.dir));
      weight = scale(mulv(weight, material.color), cosine / (Math.PI * sample.pdf));
      direction = sample.dir;
    }
    ray = physics.spawnRay(p, n, direction);
  }
}
