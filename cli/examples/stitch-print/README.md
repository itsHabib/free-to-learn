# A pattern in two yarns

A knitter needs to tell two yarns apart on a printed chart. Open `index.html`. Will a black and white copy still show where to switch yarn? Select **Print in gray**.

Keep that setting and select **Mark each stitch**. Match the symbols on the two balls to the stitches. Pick **Fir tree** and follow the first row. Open **Read the yarns row by row** to check your count.

Try a different symbol. In `rule.js`, change `mark: "bar"` to `mark: "cross"`. Reload and turn on both settings. The Berry ball and every Berry stitch should share a cross. Check the heart and the fir tree at phone width.

Run `node check.mjs` to test how many different combinations of color and mark survive the copy.
