// One tree is [x, y, z, scale, kind, yaw, shade, chance]. All trees use one
// shared mesh. The square world is centred on (0, 0) and includes both edges.
// Within each plot, sort records by ascending chance (tree[7] in [0, 1]),
// keeping original input order on ties. start[p]..start[p + 1] bounds plot p.
export function bucketPlotInstances(trees, worldSize, plotsPerSide) {
  const plotCount = plotsPerSide * plotsPerSide;
  const plots = Array.from({ length: plotCount }, () => []);
  const width = worldSize / plotsPerSide;
  const cell = position => Math.min(plotsPerSide - 1, Math.max(0,
    Math.floor((position + worldSize / 2) / width)));

  for (let index = 0; index < trees.length; index++) {
    const tree = trees[index];
    const plot = cell(tree[2]) * plotsPerSide + cell(tree[0]);
    plots[plot].push(index);
  }

  const data = new Float32Array(trees.length * 8);
  const start = new Uint32Array(plotCount + 1);
  let written = 0;
  for (let plot = 0; plot < plotCount; plot++) {
    start[plot] = written;
    for (const index of plots[plot]) {
      data.set(trees[index], written * 8);
      written++;
    }
  }
  start[plotCount] = written;
  return { data, start, worldSize, plotsPerSide };
}

// Planes use the flat [a,b,c,d, ...] buffer returned by frustumPlanes.
// A point is inside one plane when a*x + b*y + c*z + d >= 0.
// Heights[p] is [lowest base, highest treetop] in metres. visiblePlots lists
// nonempty plots that touch the view, even at zero density. Each batch draws
// count copies of the mesh starting at firstInstance (a record index).
export function planInstancedForestPass(bucketed, planes, plotHeights, density) {
  const { start, worldSize, plotsPerSide } = bucketed;
  const width = worldSize / plotsPerSide;
  const fraction = Math.min(1, Math.max(0, density));
  const visiblePlots = [];
  const batches = [];
  let totalInstances = 0;
  for (let plot = 0; plot < start.length - 1; plot++) {
    const available = start[plot + 1] - start[plot];
    if (!available) continue;
    const x = (plot % plotsPerSide) * width - worldSize / 2;
    const z = Math.floor(plot / plotsPerSide) * width - worldSize / 2;
    const [bottom, top] = plotHeights[plot];
    let hidden = false;
    for (let k = 0; k < planes.length; k += 4) {
      const a = planes[k], b = planes[k + 1], c = planes[k + 2];
      const bestX = x + width / 2;
      const bestY = (bottom + top) / 2;
      const bestZ = z + width / 2;
      if (a * bestX + b * bestY + c * bestZ + planes[k + 3] < 0) {
        hidden = true;
        break;
      }
    }
    if (hidden) continue;
    visiblePlots.push(plot);
    const count = Math.round(available * fraction);
    if (count) {
      batches.push({ plot, firstInstance: start[plot], count });
      totalInstances += count;
    }
  }
  return { visiblePlots, totalInstances, batches };
}

// A bird is [x,y,z,vx,vy,vz] in metres and metres per second. Step the array
// in place from first bird to last, as in the harbour simulation. Each bird
// sees earlier birds at their updated positions. goal is a point [x,y,z],
// heightAt(x,z) returns surface elevation (sampled 3 s ahead along vx, vz for
// 14 m clearance above sea/ground: max(ahead, 0) + 14), and dt is in seconds.
export function stepHarbourFlock(birds, dt, goal, heightAt) {
  for (const bird of birds) {
    const [x, y, z, vx, vy, vz] = bird;
    const acceleration = [(goal[0] - x) * 0.012, (goal[1] - y) * 0.02, (goal[2] - z) * 0.012];
    const centre = [0, 0, 0];
    const heading = [0, 0, 0];
    const push = [0, 0, 0];
    let neighbours = 0;
    for (const other of birds) {
      if (other === bird) continue;
      const delta = [other[0] - x, other[1] - y, other[2] - z];
      const distanceSquared = delta[0] ** 2 + delta[1] ** 2 + delta[2] ** 2;
      if (distanceSquared > 40 * 40) continue;
      neighbours++;
      for (let axis = 0; axis < 3; axis++) {
        centre[axis] += delta[axis];
        heading[axis] += other[axis + 3];
        if (distanceSquared < 6 * 6) {
          push[axis] -= delta[axis] / (distanceSquared + 0.5);
        }
      }
    }
    if (neighbours) {
      for (let axis = 0; axis < 3; axis++) {
        const cohesion = 0.035 * centre[axis] / neighbours;
        const alignment = 0.3 * (heading[axis] / neighbours - bird[axis + 3]);
        acceleration[axis] += cohesion + alignment + 14 * push[axis];
      }
    }
    const floor = heightAt(x, z) + 14;
    if (y < floor) acceleration[1] += 0.9 * (floor - y);

    bird[3] += dt * acceleration[0];
    bird[4] = (vy + dt * acceleration[1]) * (1 - 0.6 * dt);
    bird[5] += dt * acceleration[2];
    let speed = Math.hypot(bird[3], bird[4], bird[5]);
    if (speed === 0) {
      bird[3] = 9;
      speed = 9;
    }
    const factor = Math.min(15, Math.max(9, speed)) / speed;
    for (let axis = 0; axis < 3; axis++) {
      bird[axis + 3] *= factor;
      bird[axis] += dt * bird[axis + 3];
    }
  }
  return birds;
}

// Call once per frame-time check with recentMs in milliseconds:
// > 36 ms cuts * 0.82 (floor 0.45); > 21 ms cuts * 0.93 when scale > 0.7;
// 17.6..21 ms holds steady and resets calmCount; 4 consecutive < 17.6 ms checks
// raise * 1.08 (cap 1) and reset calmCount. Carry { scale, calmCount } forward.
export function nextRenderScale(scale, recentMs, calmCount) {
  if (recentMs > 36) return { scale: Math.max(0.45, scale * 0.82), calmCount: 0 };
  if (recentMs > 18 && scale > 0.7) return { scale: scale * 0.93, calmCount: 0 };
  if (recentMs < 17.6) {
    const calm = calmCount + 1;
    if (calm >= 2) return { scale: Math.min(1, scale * 1.08), calmCount: 0 };
    return { scale, calmCount: calm };
  }
  return { scale, calmCount: 0 };
}
