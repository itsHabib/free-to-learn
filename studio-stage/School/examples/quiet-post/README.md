# Where did the letter go?

A postal clerk needs a record of the last stop. Open `index.html`. Leave **Reduce motion** on and press **Post a letter** twice. Could these totals tell you which box got the second letter?

Turn on **Keep a receipt**. Check the **Last** flag and read the receipt. The totals stay put when you turn the receipt off and on. If your device allows animation, turn off **Reduce motion** and post another letter. Does the receipt outlast the flight?

In `rule.js`, change the second stop in `route` from `"Hill"` to `"Lake"`. Reload and keep a receipt. Post twice. The flag stays on Lake, but the new receipt identifies letter 2 and a total of 6 in Lake.

Run `node check.mjs` for the delivery order, totals and motion choices. The page is an offline illustration. No mail leaves it.
