# Can the button still fit?

A gardener wants two packets of flower seeds. The count and the button share one row. Can someone using larger text still read the full button and add the right quantity?

Open **index.html**. Compare **English** and **Deutsch** at the same text size. Turn on **Allow stacking**, then raise **Text size** to **200%**. Use **+** to choose two packets and press **Zur Liste hinzufügen** (Add to list). Switch to English. **My list** should still show 2. The list lives only in this tab until you reload.

## Follow the measurement

Suppose the count takes 135 pixels, the gap 12 and the translated button 268. Together they need 415 pixels. A 360-pixel row would lose 55 pixels. In `rule.js`, `arrange` compares that total with the available width. In `app.js`, `measure` reads the button on one unbroken line before deciding where to put it. That lets the button move back when a shorter label fits.

## Try longer English copy

At desktop width choose **English**, **150%** and **Allow stacking**. In `app.js`, change the English action from `Add to list` to `Add to my planting list`. Reload and repeat. The longer label should move below the count. At **100%** it should return to the same row.

Run `node check.mjs` in this folder for the width checks.
