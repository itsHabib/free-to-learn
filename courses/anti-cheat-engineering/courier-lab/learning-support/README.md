# Implementation support

Use these helpers after saving a first attempt:

| Companion | Practice |
| --- | --- |
| [HTTP tests](http-tests.md) | request, observe server state, then assert |
| [Timing predictor](timing-predictor.md) | separate owner clock, processed ticks, and actor state |
| [Repair receipts](capstone-receipts.md) | preserve one transaction across retries and refusals |

## Attempt flow

1. Prepare a new workspace.
2. Save every required prediction or explicit skip reason.
3. Run the source check with a truthful help note.
4. Read `prediction-feedback.json` after capture.
5. Append a correction without deleting the first answer.
6. Complete `fresh-practice.json` and run the unit's practice command.

| Unit | Check | Fresh practice |
| --- | --- | --- |
| authority | `npm run lab:check -- --assistance "none"` | `npm run lab:practice -- --assistance "none"` |
| order | `npm run order:check -- --assistance "none"` | `npm run order:practice -- --assistance "none"` |
| core modules | `npm run core:check -- --assistance "none"` | `npm run core:practice -- --assistance "none"` |

Replace `none` with actual help. A source pass covers checks the code can run. Written transfer answers remain available for review.
