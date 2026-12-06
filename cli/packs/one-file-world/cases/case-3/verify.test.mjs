import test from "node:test";
import assert from "node:assert/strict";
import {
  bucketPlotInstances,
  planInstancedForestPass,
  stepHarbourFlock,
  nextRenderScale,
} from "./solution.mjs";

function close(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) < 1e-8, `${message}: expected ${expected}, got ${actual}`);
}

function tree(x, z, chance, kind = 0) {
  return [x, 2, z, 1.25, kind, 0.125, 0.75, chance];
}

function drawnRows(buffer, batches) {
  return batches.flatMap(({ firstInstance, count }) =>
    Array.from({ length: count }, (_, index) => {
      const offset = 8 * (firstInstance + index);
      return Array.from(buffer.slice(offset, offset + 8));
    }));
}

test("[INV-1] The open harbour draws both groves and a lone gull cruises level", () => {
  const rows = [tree(-15, -5, 0.75), tree(12, -8, 0.25, 1)];
  const forest = bucketPlotInstances(rows, 40, 2);
  const pass = planInstancedForestPass(forest, [], [[0, 12], [0, 17], [0, 0], [0, 0]], 1);
  assert.deepEqual(pass, {
    visiblePlots: [0, 1],
    totalInstances: 2,
    batches: [{ plot: 0, firstInstance: 0, count: 1 }, { plot: 1, firstInstance: 1, count: 1 }],
  });
  assert.deepEqual(drawnRows(forest.data, pass.batches), rows);
  const flock = stepHarbourFlock([[0, 60, 0, 10, 0, 0]], 0.25, [0, 60, 0], () => 0);
  assert.deepEqual(flock, [[2.5, 60, 0, 10, 0, 0]]);
  close(nextRenderScale(1, 40, 0).scale, 0.82, "long frame");
});

test("[INV-2] Each plot owns an ordered prefix with stable ties and an inclusive world edge", () => {
  const rows = [
    tree(-10, -10, 1), tree(0, -10, 0), tree(-60, -60, 0.75, 2),
    tree(-40, -8, 0.125), tree(60, 60, 0.25), tree(-20, -12, 0.125, 3),
  ];
  const expected = [3, 5, 2, 0, 1, 4].map(index => rows[index]);
  for (let replay = 0; replay < 2; replay++) {
    const forest = bucketPlotInstances(rows, 120, 2);
    assert.deepEqual(Array.from(forest.start), [0, 4, 5, 5, 6]);
    assert.deepEqual(Array.from(forest.data), expected.flat());
    const pass = planInstancedForestPass(forest, [], Array(4).fill([0, 6]), 0.5);
    assert.deepEqual(drawnRows(forest.data, pass.batches), [rows[3], rows[5], rows[1], rows[4]]);
  }
});

test("[INV-3] A plot survives edge contact and each draw covers only its visible prefix", () => {
  const rows = [tree(-15, -15, 0.1), tree(-9, -8, 0.5), tree(10, -10, 0.3),
    tree(-5, 5, 0.2), tree(9, 7, 0.8), tree(16, 4, 0.25), tree(18, 9, 0.5)];
  const forest = bucketPlotInstances(rows, 40, 2);
  const heights = [[0, 4], [0, 4], [0, 9], [0, 8]];
  // x - z >= 0 touches plot 2 at one corner. y >= 8 touches plot 3 at its top.
  const planes = [[1, 0, -1, 0], [0, 1, 0, -8], [-1, 0, 0, 18]];
  for (const [density, counts] of [[0.5, [1, 2]], [2, [1, 3]], [-1, [0, 0]]]) {
    const pass = planInstancedForestPass(forest, Float64Array.from(planes.flat()), heights, density);
    assert.deepEqual(pass.visiblePlots, [2, 3]);
    const batches = [{ plot: 2, firstInstance: 3, count: counts[0] },
      { plot: 3, firstInstance: 4, count: counts[1] }].filter(batch => batch.count);
    assert.deepEqual(pass.batches, batches);
    assert.equal(pass.totalInstances, counts[0] + counts[1]);
  }
});

test("[INV-4] Neighbour distance and heading steer the flock within its speed limits", () => {
  // The lead gull moves along x. Its side velocity isolates forces along z.
  function sideSpeed(distance, neighbourVz = 0) {
    const flock = [[0, 60, 0, 10, 0, 0], [0, 60, distance, 10, 0, neighbourVz]];
    return stepHarbourFlock(flock, 0.1, [0, 60, 0], () => 0)[0][5];
  }
  close(sideSpeed(40.01), 0, "neighbour beyond sight");
  close(sideSpeed(40), 0.1 * 0.035 * 40, "cohesion at sight boundary");
  close(sideSpeed(12, 3) - sideSpeed(12), 0.1 * 0.3 * 3, "turn toward neighbour heading");
  close(sideSpeed(6), 0.1 * 0.035 * 6, "separation radius is open");
  close(sideSpeed(2), 0.1 * (0.035 * 2 - 14 * 2 / 4.5), "repel the close gull");
  close(sideSpeed(5), 0.1 * (0.035 * 5 - 14 * 5 / 25.5), "weaker push at five metres");
  for (const [vx, expected] of [[0, 9], [4, 9], [12, 12], [22, 15]]) {
    const [bird] = stepHarbourFlock([[0, 60, 0, vx, 0, 0]], 0.2, [0, 60, 0], () => 0);
    close(Math.hypot(...bird.slice(3)), expected, "speed bound");
    close(bird[0], 0.2 * bird[3], "move with the clamped velocity");
  }
});

test("[INV-5] The gull starts climbing before the ridge by sampling both horizontal axes three seconds ahead", () => {
  const probes = [];
  function surface(x, z) {
    probes.push([x, z]);
    return x >= 20 && z >= 27 ? 50 : 0;
  }
  const birds = [[2, 58, 3, 6, 0, 8]];
  const [bird] = stepHarbourFlock(birds, 0.1, [2, 58, 3], surface);
  assert.ok(probes.some(([px, pz]) => px === 20 && pz === 27), "must sample 3 seconds ahead at (20, 27)");
  // At the probe the target altitude is 64 m. The 6 m shortfall steers upward.
  close(bird[4], 6 * 0.9 * 0.1 * 0.94, "climb rate");
  close(bird[1], 58 + 0.1 * bird[4], "climb starts before reaching the ridge");
  const [clear] = stepHarbourFlock([[2, 64, 3, 6, 0, 8]], 0.1, [2, 64, 3], surface);
  assert.equal(clear[4], 0, "fourteen metres of clearance is enough");
});

test("[INV-6] Overload cuts respect both thresholds and the severe lower limit", () => {
  for (const [scale, ms, expected] of [
    [1, 36.001, 0.82], [0.5, 37, 0.45], [1, 36, 0.93], [0.8, 21.001, 0.8 * 0.93],
    [0.7, 30, 0.7], [0.701, 30, 0.701 * 0.93], [0.8, 21, 0.8], [0.8, 17.6, 0.8],
  ]) {
    const state = nextRenderScale(scale, ms, 3);
    close(state.scale, expected, `recent average ${ms} at scale ${scale}`);
    assert.equal(state.calmCount, 0);
  }
});

test("[INV-7] Only four consecutive checks with headroom restore sharpness", () => {
  let state = { scale: 0.9, calmCount: 0 };
  for (const [ms, calm, expected] of [
    [17.5, 1, 0.9], [16, 2, 0.9], [16, 3, 0.9], [19, 0, 0.9],
    [17.599, 1, 0.9], [17, 2, 0.9], [17, 3, 0.9], [17, 0, 0.972],
    [16, 1, 0.972], [16, 2, 0.972], [16, 3, 0.972], [16, 0, 1],
  ]) {
    state = nextRenderScale(state.scale, ms, state.calmCount);
    assert.equal(state.calmCount, calm, `streak after ${ms} ms`);
    close(state.scale, expected, "resolution following the streak");
  }
});

test("[INV-8] A ten-thousand-tree flyover matches a brute-force list of visible trees at half density", () => {
  // Interleave visits to 25 plots in the original planting log.
  const rows = [];
  const plots = Array.from({ length: 25 }, () => []);
  for (let index = 0; index < 10000; index++) {
    const plot = index % 25;
    const x = (plot % 5) * 20 - 49 + (index % 19);
    const z = Math.floor(plot / 5) * 20 - 49 + (Math.floor(index / 19) % 19);
    const row = tree(x, z, ((index * 347) % 1024) / 1024, index % 4);
    rows.push(row);
    plots[plot].push(index);
  }
  const heights = plots.map((_, p) => [1, 8 + p % 7]);
  const [gull] = stepHarbourFlock([[0, 30, 0, 10, 0, 0]], 0.1, [0, 30, 0], () => 0);
  const planes = [[1, 0, -1, -gull[0]], [0, -1, 1, 12], [-1, 1, 0, 17]];
  const visible = [];
  const wanted = [];
  for (let plot = 0; plot < plots.length; plot++) {
    const corners = [];
    for (const x of [0, 20]) for (const z of [0, 20]) for (const y of heights[plot]) {
      corners.push([plot % 5 * 20 - 50 + x, y, Math.floor(plot / 5) * 20 - 50 + z]);
    }
    if (planes.some(([a, b, c, d]) => corners.every(([x, y, z]) => a*x + b*y + c*z + d < 0))) continue;
    visible.push(plot);
    const ordered = plots[plot].sort((i, j) => rows[i][7] - rows[j][7] || i - j);
    wanted.push(...ordered.slice(0, 200).map(i => rows[i]));
  }
  const forest = bucketPlotInstances(rows, 100, 5);
  const pass = planInstancedForestPass(forest, Float64Array.from(planes.flat()), heights, 0.5);
  assert.ok(visible.length > 1 && visible.length < 25, "the view crosses the grove");
  assert.deepEqual(pass.visiblePlots, visible);
  assert.deepEqual(pass.batches.map(batch => batch.plot), visible);
  assert.equal(pass.totalInstances, wanted.length);
  assert.deepEqual(drawnRows(forest.data, pass.batches), wanted);
  assert.deepEqual(nextRenderScale(0.8, 19, 2), { scale: 0.8, calmCount: 0 });
});
