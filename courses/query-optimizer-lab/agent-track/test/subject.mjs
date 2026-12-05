import assert from 'node:assert/strict'
import test from 'node:test'

// Negative controls must reach a particular failed result; a broken import or crash fails the suite.
export async function exercise(number, cases, witness, checkTrap) {
  const load = directory => import(new URL('../src/' + directory + '/rung-' + number + '.mjs', import.meta.url))
  const reference = await load('reference'), trap = await load('traps')
  for (const [name, run] of cases) test('reference | ' + name, () => run(reference))
  test('trap | ' + witness, () => checkTrap(trap))
  if (process.env.OPTIMIZER_WORK) {
    const work = await load(process.env.OPTIMIZER_WORK)
    for (const [name, run] of cases) test('your planner | ' + name, () => run(work))
  }
}

export function rejectsResult(check, message) {
  assert.throws(check, err => err instanceof assert.AssertionError && err.message.includes(message))
}
