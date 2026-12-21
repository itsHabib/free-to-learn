# Undo one light

You’ve recoloured a motel sign. You want the original amber star back, along with the new mint letters and amber arrow. Restoring the entire old sign loses both later edits.

Open **index.html** offline. Choose **All edits** to see the finished sign. Leave the first change selected. Switch between **Rewind** and **Skip one**. The star should be amber in both views. What happens to the arrow?

## Undo the middle change

Select **2. Letters**. The original letters were pink. Both methods bring back the pink. Rewind stops after the first change, so it also takes the arrow back to blue. Skip one still applies change 3, leaving the arrow amber.

In `rule.js`, `restore` starts with a copy of the sign. It uses each row’s ID, a unique name for that edit, to find the one to skip. Select **3. Arrow**. Why do both methods agree now?

## Edit the same light twice

In `app.js`, change `light: 'letters'` in the second edit to `light: 'star'`. Reload. Select change 1 and choose **Skip one**. The star should be mint because change 2 still applies. Select change 2 instead. The star should be pink and the arrow amber.

For an optional check of the original rule, run `node check.mjs` in this folder with Node.js 20 or later. It supplies its own edits. Check your changed sign in the browser.
