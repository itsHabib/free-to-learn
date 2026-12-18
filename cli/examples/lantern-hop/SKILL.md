---
name: lantern-hop
description: Keep one early jump press until a landing, then use or expire it. Use for a platform game that drops short taps.
---

# Keep an early jump

A landing arrives between frames and the player has already released Jump. Open `index.html`. Compare **Ground only** with **Save early tap** at 80 ms early. The dot trail shows the path and the ring records the press.

## Borrow the decision

Use `takeoff` in `rule.js`. In a live game, record a fresh press on the game clock. On landing subtract the press time from the landing time. At half speed the watch reads 1,840 ms at the example press and 2,000 ms at landing. The game reads 920 and 1,000 ms, so compare 80 ms with the 120 ms allowance. Jump if the age fits the buffer. Clear that press on use or expiry so one tap cannot make two jumps. A press on the ground starts immediately. A held key needs a separate repeat policy.

Read `attempt` for the lantern test. It checks the panda’s head once at the crossing. Use the host game’s collision system for moving surfaces and multiple obstacles. Clear pending input when a run restarts.

## Try a shorter buffer

Change `bufferMs` from 120 to 60 in `rule.js`. With **Save early tap**, 80 ms early misses and 60 ms early catches. At 150 ms late both rules miss because the panda is still rising. Run `node check.mjs` on the unchanged source for the original cases.

Keep the press ring distinct from the landing triangle on a small screen. Use a dark outline over the bright sky. Keep the clock and the Jump button within reach of the picture. Preserve the manual clock so timing can be tested without motion.
