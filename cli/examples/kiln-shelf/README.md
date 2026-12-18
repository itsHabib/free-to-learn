# The kiln shelf

A pottery catalog holds 720 illustrations, but the cabinet fits just three shelves. Open `index.html`. Keep your eye on the blue flask on shelf 120 and choose **Nearby shelves**. Check the pot count and the position of the flask. Scroll inside the cabinet or use the arrow keys while it has focus.

## Count the shelves

Each shelf has three pots. Shelves 120 through 122 are visible. Keeping one shelf above and one below gives 119 through 123. Those five shelves put 5 × 3 = 15 pots on the page.

Choose **Down half a shelf**. The first shelf is still partly visible and another peeks in below. How many pots are on the page now? Check the displayed shelf range. Try **Last** and see which extra row drops away.

The list reserves space for every shelf. If each is 144 pixels tall, the full list is 240 × 144 = 34,560 pixels tall. Shelf 120 starts 119 × 144 = 17,136 pixels down. Removing earlier rows leaves that offset intact. The page works out the same numbers for your window under **What holds the empty space?**

## Keep more nearby

In `rule.js`, change `neighbors` from 1 to 2. Reload, choose **Nearby shelves** and **Shelf 120**. Shelves 118 through 124 should put 21 pots on the page. Choose **Down half a shelf** and check for 24. Restore 1 and run `node check.mjs` here with Node.js 20 or later.
