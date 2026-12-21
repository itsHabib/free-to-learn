import * as T from './vendor/three.module.js';

// World distances in metres. The surfer is built in board coordinates. The
// point between the lenses is deliberately at (0, 1.35, 0) for the ruler.
export function createRun() {
  const local = new T.Group();
  const rider = new T.Group();
  const gate = new T.Group();
  const bank = new T.Group();
  local.add(rider, gate, bank);
  const color = (value, roughness = 0.74) =>
    new T.MeshStandardMaterial({ color: value, roughness });
  const cap = color(0xffa43d),
    foam = color(0xfff0da),
    dark = color(0x092935);
  const teal = color(0x137c82),
    orange = color(0xe84716),
    skin = color(0x995136);
  const glass = color(0x104c60, 0.15);
  const rounded = new T.SphereGeometry(1, 20, 16);
  const block = new T.BoxGeometry();
  function add(parent, geometry, material, x, y, z) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function bulb(mat, xyz, x, y, z) {
    const shape = add(rider, rounded, mat, ...xyz);
    shape.scale.set(x, y, z);
    return shape;
  }
  function limb(a, b, r1, r2, mat) {
    const start = new T.Vector3(...a);
    const end = new T.Vector3(...b);
    const len = start.distanceTo(end);
    const rod = add(
      rider,
      new T.CylinderGeometry(r2, r1, len, 14),
      mat,
      ...start.clone().lerp(end, 0.5).toArray()
    );
    rod.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize());
    return rod;
  }
  for (const dir of [-1, 1]) {
    const foot = [dir * 0.355 - 0.045, 0.127, dir * 0.068];
    const knee = [dir * 0.39 + 0.045, 0.478, dir * 0.13];
    const hip = [dir * 0.091 - 0.15, 0.73, dir * 0.013];
    bulb(dark, foot, 0.076, 0.05, 0.113).rotation.y = dir * 0.43;
    limb(foot, knee, 0.052, 0.085, dark);
    bulb(teal, knee, 0.086, 0.085, 0.089);
    limb(knee, hip, 0.082, 0.105, dark);
    const shoulder = [dir * 0.148 - 0.035, 1.09, dir * 0.01];
    const elbow = [dir * 0.375 - 0.085, 0.917, -dir * 0.17];
    const wrist = [dir * 0.56 - 0.026, dir > 0 ? 1.018 : 0.81, -dir * 0.32];
    bulb(orange, shoulder, 0.09, 0.098, 0.093);
    limb(shoulder, elbow, 0.086, 0.064, orange);
    bulb(dark, elbow, 0.063, 0.064, 0.062);
    limb(elbow, wrist, 0.061, 0.038, dark);
    limb(
      elbow,
      new T.Vector3(...elbow).lerp(new T.Vector3(...wrist), 0.23).toArray(),
      0.064,
      0.059,
      foam
    );
    bulb(skin, wrist, 0.054, 0.043, 0.063);
  }
  bulb(dark, [-0.142, 0.735, 0], 0.197, 0.132, 0.131).rotation.z = -0.14;
  bulb(teal, [-0.097, 0.893, 0], 0.179, 0.23, 0.135).rotation.z = -0.28;
  bulb(orange, [-0.054, 1.034, 0], 0.213, 0.165, 0.142).rotation.z = -0.28;
  bulb(foam, [-0.054, 1.04, 0.135], 0.065, 0.056, 0.012).rotation.z = -0.28;
  limb([-0.024, 1.102, 0], [-0.07, 1.27, 0], 0.071, 0.063, skin);
  bulb(skin, [-0.088, 1.313, 0], 0.106, 0.133, 0.107);
  bulb(dark, [-0.121, 1.342, 0], 0.122, 0.133, 0.118);
  bulb(cap, [-0.108, 1.394, 0], 0.151, 0.12, 0.14);
  bulb(dark, [-0.088, 1.345, 0], 0.14, 0.037, 0.142);
  bulb(glass, [0.006, 1.352, 0], 0.05, 0.054, 0.113);
  bulb(foam, [0.023, 1.37, 0], 0.033, 0.008, 0.103);
  // The crest spans two metres. Move the entire gate sideways under the rider
  // to select a lane, keeping the crossing directly below the measured point.
  const curtainMat = new T.MeshStandardMaterial({
    color: 0x04c1cf,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  const curtain = add(gate, new T.PlaneGeometry(1, 1), curtainMat, 0, 0, 0);
  const edge = add(gate, block, foam, 0, 0, 0);
  const start = add(local, block, foam, 0, 0.028, 0);
  start.scale.set(0.048, 0.05, 2.2);
  for (const sign of [-1, 1]) {
    for (const parent of [gate, bank]) {
      const x = parent === bank ? -0.18 : 0;
      const pole = add(
        parent,
        new T.CylinderGeometry(0.014, 0.018, 0.97, 10),
        dark,
        x,
        0.43,
        sign * 1.47
      );
      const flag = add(
        parent,
        block,
        parent === gate ? orange : teal,
        x + 0.112,
        0.832,
        pole.position.z
      );
      flag.scale.set(0.22, 0.155, 0.012);
      add(parent, rounded, foam, x, 0.938, pole.position.z).scale.setScalar(0.029);
    }
  }
  // The landing strip marks the range for the board's centre at y = .10.
  add(bank, block, teal, 0, 0.04, 0).scale.set(0.36, 0.114, 2.18);
  for (const x of [-0.17, 0.17]) add(bank, block, foam, x, 0.098, 0).scale.set(0.022, 0.004, 2.18);
  for (let k = -8; k <= 8; k++)
    add(bank, block, cap, 0, 0.098, k * 0.128).scale.set(0.095, 0.004, 0.036);
  function update(sample, boardY) {
    local.visible = !!sample.jump;
    if (!local.visible) return;
    const { distance, lane, sloping } = sample.jump;
    rider.position.y = boardY;
    const dz = sloping ? 2 * lane - 1 : 0;
    gate.position.set(1.6 - distance, 0, dz);
    bank.position.set(2.66 - distance, 0, dz);
    start.position.set(-distance, 0.028, dz);
    const left = 0.32,
      right = sloping ? 0.68 : 0.32,
      angle = Math.atan2(right - left, 2);
    edge.position.y = (left + right) / 2;
    edge.scale.set(0.031, 0.025, 2 / Math.cos(angle));
    edge.rotation.x = angle;
    const p = curtain.geometry.attributes.position;
    p.setXYZ(0, 0, left, 1);
    p.setXYZ(1, 0, right, -1);
    p.setXYZ(2, 0, 0, 1);
    p.setXYZ(3, 0, 0, -1);
    p.needsUpdate = true;
    curtain.geometry.computeVertexNormals();
    curtain.geometry.computeBoundingSphere();
  }
  return { local, update };
}
