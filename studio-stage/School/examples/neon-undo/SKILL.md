---
name: neon-undo
description: Undo one selected edit in an ordered history while preserving later colour changes, including later writes to the same light.
---

# Replay the other edits

A motel sign has three colour changes. Restoring an old copy of the whole sign to fix its star loses the new letters and arrow. Open `index.html` offline. With change 1 selected, compare **Rewind** and **Skip one**.

1. Take `restore` from `rule.js`. Keep the original values unchanged. Give each edit a unique ID, the property it sets and its new value. The fourth argument selects the repair. With `true`, skip the chosen ID and apply all the other assignments in order.
2. For `const edits = [{ id: 'a', light: 'star', colour: 'pink' }, { id: 'b', light: 'arrow', colour: 'amber' }]`, the call `restore({ star: 'amber', arrow: 'blue' }, edits, 'a', true)` returns `{ star: 'amber', arrow: 'amber' }`. Passing `false` also rolls the arrow back to blue.
3. Follow `render` in `app.js` to paint every light from the returned values. Keep the selected change when switching methods. Check the first, middle and last rows. List colour names alongside the sign. On a phone let that text wrap below the art and keep the three comparison buttons together when they fit.

Use this rule for independent assignments to existing properties with simple values. A later edit that needs a deleted object or depends on a calculated earlier value needs an explicit conflict rule.

**Independent edit.** In `app.js`, change the second row’s `light: 'letters'` to `light: 'star'`. Reload and choose **Skip one**. When skipping change 1, check for a mint star and 2 of 2 later edits. Skip change 2 and check for a pink star with the amber arrow. The browser shows the edited sign. The optional `node check.mjs` run here with Node.js 20 or later uses its own history to check the rule.
