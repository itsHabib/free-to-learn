# Orbit the music box

A shopper is turning a 3D preview to see the swans on a carousel. The box sits to one side of the room. The front view looks fine. Will it still fit in the picture when the shopper turns it around?

## Find the drift

Open `index.html`. Set **Camera turn** to 0° and **Box position** to +1. The white dot at the bottom marks the middle of the axle. The gold marks stay in the center of the picture.

1. Choose **Room center**. Turn to 90°, then 180°. The axle ends up 29.0% of a picture width from where it started.
2. Stay at 180° and move the box to position 0. The room and the axle share a center, so the problem vanishes. Move it back. This is why a demo with a centered object can pass while the real shop fails.
3. Choose **Box axle**. Try both endpoints and a side view. Look for 0.0% even after moving the box. Check **Distance to axle** too. With the axle as pivot it stays at 8.33 units even at a side view. Can you see the back of a swan without chasing it?

## Move the pivot

The pivot is the point you turn around. A half turn around the room takes a camera aimed at +1 to one aimed at −1. The box stayed at +1. Aiming at a point two units away from the axle puts the object off center.

Read `Orbit.view` in `rule.js`. Measure the camera’s starting position relative to the chosen pivot, rotate that small offset, then add the pivot back. Do the same for the aiming point. A point right on the pivot has no offset, so it stays still.

In a copy of the example folder, open `rule.js` in a text editor. Set `startX` to `1.5` and reload. After a half turn the two aiming points are three units apart. **Room center** shows a 43.4% gap. Predict the reading for **Box axle** before trying it.

## Try your own subject

A trophy’s model might be positioned by its feet. Choose the point you want centered in a photograph. Test it away from the room’s middle, at the front, side and back. Check the distance too. A camera can point at the right spot yet slide closer on one side.

The rule uses ordinary numbers. `model.js` builds the carousel. `app.js` applies the view and measures the gap. `stage.js` draws with WebGL or an offline software preview. With Node.js, run `node check.mjs` here to check the target and distance across 25 angles.
