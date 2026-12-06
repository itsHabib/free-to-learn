// Glass transport for a path tracer: Snell refraction, Schlick Fresnel reflectance,
// total internal reflection, and the bounce loop that carries a path through glass.
export const vec = (x = 0, y = 0, z = 0) => ({ x, y, z });
const add = (a, b) => vec(a.x + b.x, a.y + b.y, a.z + b.z);
const scale = (a, s) => vec(a.x * s, a.y * s, a.z * s);
const mulv = (a, b) => vec(a.x * b.x, a.y * b.y, a.z * b.z);
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const neg = a => scale(a, -1);
const normalize = a => scale(a, 1 / Math.sqrt(dot(a, a)));

// Mirror direction d about a unit normal n.
export function reflect(d, n) {
  return add(d, scale(n, -2 * dot(d, n)));
}

// Unit direction d, unit normal n facing against d, eta = index on d's side / index beyond.
// Returns null when Snell's law has no real solution on the far side.
export function refract(d, n, eta) {
  const cosIn = -dot(d, n);
  const sinOutSquared = eta * eta * (1 - cosIn * cosIn);
  if (sinOutSquared > 1) return null;
  return add(scale(d, eta), scale(n, eta * cosIn - Math.sqrt(1 - sinOutSquared)));
}

// Schlick's approximation, evaluated with the cosine measured on the air side.
export function schlick(cosine, ior) {
  const r0 = ((1 - ior) / (1 + ior)) ** 2;
  return r0 + (1 - r0) * (1 - cosine) ** 5;
}

// Unit vectors. outward always points out of the solid into the surrounding air.
export function dielectric(incoming, outward, ior) {
  const entering = dot(incoming, outward) < 0;
  const normal = entering ? outward : neg(outward);
  const eta = entering ? 1 / ior : ior;
  const reflected = reflect(incoming, normal);
  const transmitted = refract(incoming, normal, eta);
  if (transmitted === null) return { eta, transmitted, reflected, reflectance: 1 };
  const airSide = entering ? incoming : transmitted;
  const cosine = Math.min(1, Math.max(0, Math.abs(dot(airSide, normal))));
  return { eta, transmitted, reflected, reflectance: schlick(cosine, ior) };
}

// Cosine-weighted direction around a unit normal, built on a uniform disk sample.
export function sampleCosine(normal, u, v) {
  const radius = Math.sqrt(u), phi = 2 * Math.PI * v;
  const guide = Math.abs(normal.z) < 0.9 ? vec(0, 0, 1) : vec(0, 1, 0);
  const tangent = normalize(cross(guide, normal)), bitangent = cross(normal, tangent);
  const disk = add(scale(tangent, radius * Math.cos(phi)), scale(bitangent, radius * Math.sin(phi)));
  return add(disk, scale(normal, Math.sqrt(1 - u)));
}

// Start the next ray on the side it travels into, so it cannot hit its own surface again.
// The nudge covers double-precision rounding of the hit point measured along the normal.
// Distance from the origin in directions the normal does not point along adds nothing to it,
// so a thin sheet far away in x with a z normal keeps a nudge far smaller than its thickness.
export function spawnRay(point, outward, direction) {
  const side = dot(direction, outward) < 0 ? -1 : 1;
  const alongNormal = Math.abs(point.x * outward.x) + Math.abs(point.y * outward.y) + Math.abs(point.z * outward.z);
  const epsilon = 1e-9 * Math.max(1, alongNormal);
  return { origin: add(point, scale(outward, side * epsilon)), dir: direction };
}

// hit(ray) returns { p, n, material } with n pointing out of the solid, or null for a miss.
// environment(dir) returns the linear RGB radiance arriving along a ray that escaped.
export function tracePath(ray, hit, environment, random, maxBounces = 8) {
  let weight = vec(1, 1, 1);
  for (let bounce = 0; ; bounce++) {
    const surface = hit(ray);
    if (!surface) return mulv(weight, environment(ray.dir));
    if (bounce === maxBounces) return vec();
    const { p, n, material } = surface;
    let direction;
    if (material.kind === "glass") {
      const event = dielectric(ray.dir, n, material.ior);
      const mirror = event.transmitted === null || random() < event.reflectance;
      direction = mirror ? event.reflected : event.transmitted;
      // Radiance is scaled by eta squared when a refracted path crosses the interface.
      if (!mirror) weight = scale(weight, event.eta ** 2);
    } else {
      // Cosine sampling cancels the Lambert cosine and pdf, leaving the surface colour.
      direction = sampleCosine(dot(ray.dir, n) < 0 ? n : neg(n), random(), random());
      weight = mulv(weight, material.color);
    }
    ray = spawnRay(p, n, direction);
  }
}
