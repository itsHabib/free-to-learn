# Build a SQL query optimizer with your coding agent

A shop needs to check missing payment dates. Ada has a paid receipt, Bo has a receipt with a blank payment date, and Cy has no receipt. The report gives customers without receipts a blank date, then lists everyone whose date is blank. Your agent offers to discard paid receipts before matching and keep only matching customers. **Write down which names each version returns.** A fast plan that loses a customer leaves a payment unchecked.

You’ll build five decisions a database makes when it answers a query. Start in the directory containing this guide with Node.js 22 or newer and a terminal. A text editor works for the solo route.

```sh
mkdir -p agent-track/src/work
cp -n agent-track/src/traps/rung-*.mjs agent-track/src/work/
```

Open [Keep the customer with no receipt](agent-track/prompts/rung-01.md). Save your prediction, then run the command in that prompt. The initial **your planner** failure names the result your copy got wrong. A passing **trap** check means the harness caught the planted mistake. You can also implement the functions from their contracts in fresh files. All commands below run from this same directory.

| Prompt | What your planner decides | Related studio step |
| --- | --- | --- |
| [1. Keep the right customers](agent-track/prompts/rung-01.md) | Which filters can move below a join? | 1. Filter Early |
| [2. Count a viral buyer](agent-track/prompts/rung-02.md) | How many receipts will these keys match? | 3. Skewed Hotspots |
| [3. Count two linked tests](agent-track/prompts/rung-03.md) | Will both filters pass on the same rows? | 4. Linked Filters |
| [4. Price pages and memory](agent-track/prompts/rung-04.md) | Which read path and which hash build fit? | 2. Index vs Scan |
| [5. Keep useful order](agent-track/prompts/rung-05.md) | Which plan costs least through the final sorted report? | 5. Best Join Order |

For each prompt, save your prediction before running the case. Ask the agent for its design, make your own review decision, then append the observed result, assistance and repair beside your first answer. The worked versions live in `agent-track/src/reference/` for comparison after your attempt. The original broken versions stay in `src/traps/` under `agent-track/`.

## Run the whole report

```sh
OPTIMIZER_WORK=work node --test agent-track/test/*.test.mjs
OPTIMIZER_WORK=work node agent-track/replay.mjs
```

The replay generates customers, receipts and status codes for a report of euro receipts from Germany, sorted by buyer. It executes the filter tree, estimates its inputs and passes those estimates into a three-table search. Change which customer owns the bulk of the receipts in `agent-track/replay.mjs`. Predict which row-count estimate and physical choice should change. Check the output against your prediction.

The supplied models use finite in-memory rows, numeric histogram keys, observed pair counts and synthetic work units. Search compares connected left-deep plans, which add one table per join. A row count tells you how much work to expect. The unmodified query tells you which rows belong in the answer.
