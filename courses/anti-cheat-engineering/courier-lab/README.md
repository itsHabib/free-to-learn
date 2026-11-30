# Courier Lab

Build and test server-owned rules in a small local courier game.

Use Node 22 or newer. Start the server:

```sh
npm start
```

Open the printed `/learn` URL. Guided decisions work at phone width. Source editing and HTTP tests need a workstation.

## Source units

| Unit | Build | Prepare command |
| --- | --- | --- |
| authority | circular pickup guard | `npm run lab:prepare` |
| order | admission, expiry, and HTTP scenario | `npm run order:prepare` |
| timing | owner clock and reconnect predictor | `npm run core:prepare -- timing` |
| integrity | approved path and byte check | `npm run core:prepare -- integrity` |
| telemetry | complete-window replay | `npm run core:prepare -- telemetry` |
| evaluation | classifier and case metrics | `npm run core:prepare -- evaluation` |
| retention | bounded four-field export | `npm run core:prepare -- retention` |
| recovery | compatible release/configuration/state selection | `npm run core:prepare -- recovery` |
| capstone | repair transaction and HTTP scenario | `npm run core:prepare -- capstone` |

Each prepare command prints a fresh workspace. Save required predictions before the first check. Keep first answers and failed attempts when revising.

Run core checks inside a prepared workspace:

```sh
npm run core:check -- --assistance "none"
```

Replace `none` with actual help. Authority uses `lab:check`; order uses `order:check`.

## Reference experiments

Run these from this project directory with fresh output paths:

```sh
npm run start:verified
npm run trace:sample -- artifacts/window-01.json
npm run window:replay -- artifacts/window-01.json
npm run retention:measure -- /path/to/policy.mjs artifacts/measure-01.json 4095:512:64 4095:128:16 --warmup 5 --samples 20
npm run recovery:trial -- /path/to/policy.mjs artifacts/recovery-01.json
npm run capstone:trace -- /path/to/policy.mjs artifacts/repair-01.json
```

The game stays on loopback. Server checks establish behavior for named fixtures. They do not identify every modified client or estimate production error rates.

## Project checks

```sh
npm run ci
npm run test:browser
npm run test:analysis-browser
npm run test:completion-browser
node tests/prediction-browser.mjs
```

Browser artifacts go to `dist/anti-cheat-browser/`.
