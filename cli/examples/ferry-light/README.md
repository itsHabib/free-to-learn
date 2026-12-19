# Read the first ferry time

Passengers need the departure time and pier on a poster whose sky changes with the light. Open `index.html` in a browser. Try **Night**, then **Morning**. Can the dark sea help white letters over a bright sky?

Turn on **Shade the sign** and compare those two skies again. The meter checks the weakest contrast anywhere in the sign rectangle. At Morning the poster needs 55% shade to reach the target of 4.5 to 1. Watch which parts of the picture stay bright.

In `rule.js`, change `minimum = 4.5` to `minimum = 7`. Reload, choose **Morning** and turn the shade on again. Look for 65% shade and a ratio of at least 7 to 1. Try moving the sign over a different part of the picture in `style.css`. Which reading changes?

Run `node check.mjs` to check the contrast rule on solid colors and a single bright spot. The sample checks opaque background pixels under white type. The caption keeps the ferry details readable during the experiment.
