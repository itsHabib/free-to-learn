# Recovery author notes

Learners implement `selectRecovery(evidence)`. This **recovery selector** chooses saved state after a failure. A **compatible snapshot** matches the chosen release and its exact configuration. An **ordinal** is its increasing save number. The selector picks the newest compatible ordinal, then uses ID as a stable tie break.

Preparation copies the starter file, prompt, learner guide, and response form. Keep the reference policy, fixtures, controls, and trial runtime outside the learner slot.

## Selection and trial

| Module | Role |
| --- | --- |
| `fixtures.mjs` | pure selection cases and integrated trial assertion |
| `runtime.mjs` | build release, configuration, and snapshot evidence |
| `policy.mjs` | reference selector |
| `controls.mjs` | independent correct and isolated wrong policies |

The real trial saves baseline state at tick 3, runs later collection and delivery actions, then compares candidate-only and full recovery paths. Full recovery returns to the compatible snapshot. It reports discarded actions, lost score, **rollback** to an earlier sequence, and branch **lineage**, the history that produced it.

Package, configuration, and snapshot fingerprints name exact bytes or JSON values. They do not prove who produced them.

Validate:

```sh
node --test tests/recovery.test.mjs
```

The trial exposes rollback effects. It does not add a shared recovery number, lasting payment repair, or a client retry plan.
