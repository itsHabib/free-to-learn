# Rung 1: A fair order book

An exchange keeps two waiting lines. Buyers wait on one side, sellers on the other. When a new order arrives, the book decides who trades with whom and at what price. In this rung you and your coding agent build that book: limit, market and immediate-or-cancel (IOC) orders with partial fills.

## Architect prompt

Paste this to your agent before it writes any code:

> Build a price-time priority limit order book in one ES module with no dependencies. Export `createBook()`. The book has `submit(order)`, `cancel(id)` and `depth(side)`.
>
> An order is `{ id, side: 'buy'|'sell', type: 'limit'|'market'|'ioc', price, qty }`. Prices are positive integer ticks. Quantities are positive integers. Market orders have no price.
>
> Invariants:
> 1. The best price trades first: the lowest ask for a buyer, the highest bid for a seller.
> 2. At one price, the earliest arrival trades first.
> 3. Every trade executes at the resting order's price. The incoming order's limit only says how far it may reach.
> 4. A limit remainder joins the book. A market or IOC remainder expires and never rests.
> 5. `submit` returns `{ fills, remaining, rested, expired }`. Each fill is `{ taker, maker, price, qty }`.
>
> Write the tests first, one per invariant. Show me the tests before the implementation.

## Review gate: the trap

Unguided agents often price a crossing limit order at its own limit. A buyer willing to pay 105 meets a seller asking 100, and the agent records the trade at 105. The test suite still looks green if every example uses equal prices.

Ask your agent: "A resting ask is at 100. A buy limit at 105 arrives. What price does the fill carry, and which test proves it?" The answer must be 100, from the resting order.

## Verify

```sh
node --test agent-track/test/rung-01.test.mjs
```

The suite runs every check on the reference and confirms that the trap in `agent-track/src/traps/rung-01-price-time-book.mjs` fails the maker-price check. Point the import at your own file to grade your agent's work.
