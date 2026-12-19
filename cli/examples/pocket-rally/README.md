# The shrinking steering buttons

You are steering a rally car on a narrow screen. You tap the right arrow and the car stays in the middle lane. How far from the centre can you press and still turn?

Open **index.html** offline. Choose **Keep a minimum**. The cross marks the same tap on both versions. Move **Track width** to change the playfield. It can grow as wide as the page allows, up to 700 browser pixels (px).

## Drive five gates

Aim at the striped gate. Tap a square or focus one and use the left and right arrow keys. Each attempt starts from that gate’s original lane. **Next gate** changes the start and goal. **Previous** lets you try a saved tap again.

When you tap, **Tap offset** shows how far left or right you pressed. A negative value means left. A real tap can also land above or below the middle. Move the slider to place a tap on the horizontal line through the centre. Try 21 px. A 38 px square extends only 19 px each way. A 48 px square extends 24 px, so the same tap lands inside.

Try −24 px and 24 px on the 48 px button. A tap on the left edge counts. The right edge is the first point outside the square. If another button starts there, only that button gets the press.

## Choose a smaller minimum

In `rule.js`, change `minimum = 48` to `minimum = 40`. Reload and choose **Keep a minimum**. On the opening track the 21 px tap misses. Try 19 px. Can the car get through the gate now?

The 48 px choice is a design setting for this game. Compare it with real thumbs on your device. Run `node check.mjs` with Node.js in the original folder for the button and lane checks.
