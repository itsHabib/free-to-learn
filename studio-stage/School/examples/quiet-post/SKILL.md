---
name: quiet-post
description: Preserve visible feedback when motion is reduced or an animation stops midway. Use for delivery confirmations and changes to counters or lists.
---

# Keep a record after the flight

A postal clerk needs to know where the latest letter went. A moving envelope shows the destination briefly. Two boxes with changed totals leave the order unclear when that motion is missing.

1. Open `index.html`. With **Reduce motion** on, post twice and turn on **Keep a receipt**. Check that the **Last** flag and the receipt identify Hill without another delivery.
2. Borrow `postLetter` from `rule.js`. Update the total and the most recent destination together. Use a sequence number so two deliveries to the same place still produce different receipts.
3. Follow `presentation` in `rule.js` and `post` in `app.js`. First draw the new totals and the still message. Only animate when both the device and the user allow it. Never wait for an animation event to apply the change.
4. Cancel a flight on a new delivery, a resize or a request for reduced motion. Anchor the flag to the destination and keep the receipt legible on narrow screens. Pair the symbol with words. Keep the place for the message on the page from the start.

```html
<div class="note" role="status" aria-atomic="true">
  <strong id="posted"></strong>
  <p id="result"></p>
</div>
```

Set the text in `#posted` and `#result` as each letter arrives. The [status role](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22) lets a screen reader announce a change when it has a pause. `aria-atomic` asks it to read the whole receipt. Leave keyboard focus on the post button. Test two quick deliveries with a screen reader, as announcements can run together.

## Try consecutive deliveries

In `rule.js`, set the second stop in `route` to `"Lake"`. Reload with **Keep a receipt** on. Post twice. The flag should stay over Lake while the receipt changes from letter 1 with five in Lake to letter 2 with six. Reset and repeat with motion enabled if the device allows it. Run `node check.mjs`.

## Limits

This illustration handles local actions immediately. A real delivery service must wait for confirmation before showing a successful delivery. The example keeps only the latest receipt. Keep a history when readers need all the events.
