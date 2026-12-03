import assert from 'node:assert/strict';
import test from 'node:test';
import { createScenario } from '../scenarios.js';

function atRepair() {
  const scenario = createScenario(9);
  for (const step of scenario.steps) step.run(scenario.engine);
  return scenario;
}

test('resplitting after restoring cross-cut connectivity cannot restart the transfer exam', () => {
  // Exercise a full heal and a narrower breach across just one pair.
  for (const breach of [null, [['A', 'C'], ['B'], ['D', 'E']]]) {
    const scenario = atRepair();
    const r = scenario.engine;
    r.setPartition(breach);
    r.setPartition([['C', 'D', 'E'], ['A', 'B']]);
    scenario.repair(r);
    assert.ok(r.ids.every(id => r.nodes[id].state.X === 4 && r.nodes[id].state.Y === 1));
    assert.equal(scenario.verify(r), false);
  }
});

test('changing fault settings or isolating A from B preserves the first outage', () => {
  const scenario = atRepair();
  const r = scenario.engine;
  r.setFaults({ delay: 1 });
  r.setPartition([['E', 'D', 'C'], ['A'], ['B']]);
  scenario.repair(r);
  assert.equal(scenario.verify(r), true);
});
