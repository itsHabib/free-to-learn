import test from 'node:test';
import assert from 'node:assert/strict';
import { implementation } from './implementation.mjs';
const { edges, selectCorpus } = await implementation('coverage');

test('two routes can reach the same stop through different transitions', () => {
  const rows = [
    { id: 'direct', blocks: [4, 5, 8] }, { id: 'repeat', blocks: [4, 5, 8] },
    { id: 'retry', blocks: [4, 5, 5, 8] }, { id: 'detour', blocks: [4, 6, 8] },
  ];
  const result = selectCorpus(rows);
  assert.deepEqual(result.kept, ['retry', 'detour']);
  const union = [...new Set(rows.flatMap(row => [...edges(row.blocks)]))].sort((a,b) => a-b);
  assert.deepEqual(result.edges, union);
  assert.deepEqual(selectCorpus(rows), result);
});

test('direction, self loops, and wide block IDs survive encoding', () => {
  assert.deepEqual([...edges([65535, 65535, 1, 65535])], [4294967295, 4294901761, 131071]);
  for (const bad of [[], [2,-1], [3,4.5], [65536], [NaN]]) assert.throws(() => edges(bad));
  assert.deepEqual(selectCorpus([{id:'idle',blocks:[0]}]), {kept:[],edges:[]});
  assert.throws(() => selectCorpus([{id:'a',blocks:[1]}, {id:'a',blocks:[2]}]));
});

test('new desk routes seed later single-field changes', async () => {
  const { exploreDesk } = await implementation('coverage');
  const { tried, rows } = exploreDesk();
  assert.deepEqual(tried, [0, 1, 2, 4, 3, 5, 7, 6]);
  assert.deepEqual(rows.map(row => row.id), ['slip-0', 'slip-1', 'slip-3', 'slip-7']);
  assert.deepEqual(selectCorpus(rows).kept, ['slip-3', 'slip-0', 'slip-1', 'slip-7']);
});
