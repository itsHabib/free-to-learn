# Light the toy robot

Pip’s toy box needs a portrait. The left lamp makes the enamel helmet look round. The ring in the ear on the right almost disappears. Recover that detail and keep the curve of the helmet.

## Try the photograph

Open `index.html` in a browser. Leave Pip at −22° and the main lamp at 100. Find the narrow gold ring around the dark spot on the right ear. Look again with **Add fill**. Alternate with **Main only**. Which details change? The eyes have their own light.

The main lamp is the key light. The weaker lamp on the other side is the fill. It reaches the dark side of the helmet. Both power readings use the same scale. Keeping the fill weaker leaves one side shaded. The width of the bright band also depends on where you stand and which way the enamel faces.

## Predict, change, check

1. With fill on, dim the main lamp from 100 to 60. The second lamp uses 45% of the power, so its reading falls from 45 to 27.
2. Open `rule.js` and change `ratio` from `0.45` to `0.25`. Reload the page. For the same two settings you should now see 25 and 15. Compare the ring and the bright curve. Which version belongs on the box?
3. Turn the toy. A ring on the far side can disappear behind the helmet. A lamp cannot bring a hidden part into view. If you have Node.js, run `node check.mjs` in this folder to check both the rule and the model. Use the photograph to judge the result.

## Borrow it

In a game’s character picker, try this on a solid button, seam or band you need to recognize from two views. Keep the camera and pose fixed while comparing lamps. Try the material that reflects the most light as well as a dull one. If both sides turn white, reduce the main power first. The ratio here is an artistic choice.

`app.js` maps the two numbers to the lamps and moves them with the camera. `model.js` builds the toy from original shapes. `stage.js` shades the surfaces in WebGL. Its offline software preview uses the same shape and light directions with simpler reflections. Both redraw on input.
