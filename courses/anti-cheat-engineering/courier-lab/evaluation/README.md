# Evaluation author notes

Learners implement `classify(signals,settings)` and `evaluate(cases,settings)`. A **signal** is one saved rule result. Preparation copies the starter file, prompt, learner guide, and response form. Keep the reference policy, fixtures, controls, and case builder outside the learner slot.

## Policy and checks

An allowed signal is a `range` **denial**, meaning the server refused a move, with squared distance above the set minimum. The window is open on the left and closed on the right. Evaluation counts each case once and returns `null` for a zero rate denominator.

`fixtures.mjs` checks allowed inputs, window edges, equal ticks, case order, ignored labels, matrix counts, rates, and empty sets. Two correct controls use different algorithms. Each wrong control has one named defect.

## Corpus boundary

`corpus.mjs` builds a **corpus**, or saved set, of fourteen fixed test cases through the real recorder. It keeps fixed setup and evaluation IDs.

| Export | Role |
| --- | --- |
| `generateCorpus` | create fresh records |
| `loadCorpus` | validate and replay a supplied corpus |
| `casesForSplit` | project detached policy inputs |
| `extractSignals` | return one actor's denial signals |

Plan and report APIs pin source, settings, and corpus fingerprints before evaluation. Those fingerprints identify exact bytes. They do not prove the labels are right or describe a live service.

Validate:

```sh
node --test tests/evaluation.test.mjs
```
