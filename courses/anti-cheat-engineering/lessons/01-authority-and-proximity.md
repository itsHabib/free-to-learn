# Why 250 plus 250 misses

You will make one trusted program decide **pickup distance** and test the circle's exact edge.

**Start here.** In an online game, each player's browser runs its own copy of the game, while one shared computer, the **server**, keeps the official record. A player can change what their browser sends, so the server checks every request against its own record before it accepts the request. In this lesson the request is a pickup: a player asks to grab an item, and the server decides whether they stand close enough.

The server owns **cargo**, the item a player carries. A position `(x,y)` gives horizontal and vertical millimetres (`mm`). A browser claims a pickup from `(1000,1000)` to `(1250,1250)`. Checking each gap against the `250` mm limit predicts success. The server instead adds the squared gaps. It allows a total at most `250²`; success returns `null`, meaning no refusal, and the game sets cargo to true. This input returns `range`, meaning too far away. Predict whether cargo changes, then run this check with `node` (the Node.js command-line runner):

```sh
node courses/anti-cheat-engineering/lessons/practice.mjs 01
```

The output keeps `cargo:false`, meaning the player still carries nothing. A refused request changes no server-owned **state** (the game's current saved values).

{{figure:01-authority}}

## Put the decision beside the state

**Authority** means the right to change a value. The server owns the **actor**, one player in the game, plus its position, pickup position, cargo, score, and current **tick**, which is one numbered game step. The browser only sends `interact:true` to ask for a pickup.

| Source | Value | May decide pickup? |
| --- | ---: | --- |
| Browser request | `interact:true` | No |
| Server actor | `(1000,1000)` | Yes |
| Server pickup | `(1250,1250)` | Yes |
| Server clock | `tick:4` | Yes |

**Intent** is the action requested by the browser. It does not carry a trusted result.

## Check the circular boundary

The rule avoids a square root. It compares squared distance with `250² = 62,500`. `dx` and `dy` are the horizontal and vertical gaps. `distanceSquared` is the sum of their squares.

```text
dx = 1250 - 1000 = 250
dy = 1250 - 1000 = 250
distanceSquared = dx² + dy² = 125,000
limitSquared = 62,500
125,000 > 62,500  =>  range
```

An actor exactly `250` mm away on one coordinate has squared distance `62,500`. Equality is allowed. Moving `250` mm on both coordinates is outside the circle.

## Preserve the other rules

The server guard function `interactionDenial(actor, target, tick)` compares the player `actor`, the pickup `target`, and the current `tick`. It checks the **cooldown**, the wait after a successful interaction, before checking range (`cooldown` is returned when the wait has not ended). A range refusal must leave cargo, score, and the next allowed interaction tick unchanged.

| Case | Expected result |
| --- | --- |
| At `(1000,1000)`, target `(1250,1000)` | allow equality |
| At `(1000,1000)`, target `(1251,1000)` | `range` |
| At `(1000,1000)`, target `(1250,1250)` | `range` |
| Inside range before cooldown ends | `cooldown` |

Move (`cd`) into the project directory and run `npm` (Node's package script runner) with `lab:prepare` to create your editable copy:

```sh
cd courses/anti-cheat-engineering/project
npm run lab:prepare
```

The command prints a separate workspace folder. Record your first boundary predictions before changing its guard.

## Transfer the rule

A repair station has radius `400` mm and charges one **energy unit** on success. Which program must own position and energy? Write three cases: exact range, `1` mm outside, and the same request delivered twice.

Your answer should keep the second delivery from charging energy again. A refusal establishes only that this request failed the rule. It does not establish who changed the browser.
