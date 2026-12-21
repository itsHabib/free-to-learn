# Where can the trail note fit?

A walker taps the lookout on a trail map and sees part of a note. Try **index.html** offline. Which edge of the map cuts off the message? Tap pin **2** or choose it under **Trail stop**. Predict where the note could fit, then choose **Fit the note**.

Choose **Longer note** and try all four stops on a narrow screen. When there’s too little room, look below the map. You should still be able to select every stop.

## Keep the triangle on its pin

Imagine a 600-pixel map with a pin 530 pixels from the left. A 240-pixel note centered on that pin ends at 650. The last 50 pixels disappear.

In `rule.js`, `placeNote` leaves a 10-pixel margin. The right edge moves to 590 and the left edge to 350. That puts the triangle 180 pixels from the left edge of the note, directly over the pin at 530. A triangle centered in the shifted box would point 60 pixels too far left.

## Widen the note

At desktop width change the `#note` width in `style.css` from `16.5rem` to `18.5rem`. Reload with the default type size and a 960-pixel map. The note at stop 4 should lose 52 pixels on the right. Choose **Fit the note**. Look for a 10-pixel gap on the right and the triangle still pointing at 4.

Run `node check.mjs` here to test placement with different pin and note sizes.
