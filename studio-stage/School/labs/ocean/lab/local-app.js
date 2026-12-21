(()=>{var gf={"README.md":`# Build an Ocean You Can Ride

A friend sends you two clips for a surfing game. In both, the board hangs ten centimetres above the water. You need to cut to the first splash. Which clip should you keep playing? You can choose a clip or ask for another picture.

You\u2019ll build an inspector that can rewind the ride, pin a ruler to the board and explain a missed jump. Start with two still pictures. Finish by sending a friend a replay they can test for themselves.

## Make a first prediction

In the browser edition, extract the whole ZIP first. On Windows, right-click and choose **Extract All**. On a Mac, double-click the ZIP. Open [index.html](index.html) in the extracted folder. In the full collection, choose **Open the bay**. The smaller Ocean ZIP opens the rides directly. All eight lessons work offline. You can use the on-screen hints without an assistant.

Switch between **Ride A** and **Ride B**. Both opening pictures are **step 0**. Compare the ruler marks before moving the timeline. Look for the gap from the water up to the board. Even if both rise, that gap can shrink. If you can\u2019t tell from this picture, say so. Press **Check prediction**. Select **Ride A**. Press **One step back**, the button to the left of Play. You\u2019re at **step \u22121**. Write down the reading. Try B at that same step. Return to step 0. Choose **Read the field guide** and follow [Reading motion](lessons/01.md) to put two measurements side by side.

**Watching the optional surfing game episode?** Open [Wave bench](bench.html) in the browser edition. It starts with the same post, clock and crest as the film. Choose **Board** to change the tilt. Change the expression after \`return\`, the line of JavaScript that calculates how much higher the nose sits than the tail. Choose **Try my rule** to see the result on the board.

**Can you surf a reflection?** In [Pin a wave](probe.html), tap the glare on the water. Predict what moving the sun will do to the height at your pin. Choose **Heights** to see where the peaks actually are. Then fix a meter that ignores one wave. In the Studio terminal, \`ftl play ocean\` shows each wave and the combined height when you open **Pin a wave**. Try the illustration under **One pixel, three possible hits** to see how the camera finds the water.

**Can your label survive a narrower screen?** [Cabin 7](project.html) lets you inspect the first wrong frame on a cable railway, test for a delay and fix the pin. To bring a local JavaScript function, open **Try my project**. The [recording guide](skills/replay-kit/project/README.md) explains how to keep your inputs fixed and compare two runs.

## Make the instrument yours

Choose a chapter from the menu. In **Predict**, make a first call. In **Build**, change one expression and test it on more than one input. In **Apply**, try a different recording. You can use the lessons in any order. It helps to be able to read a short JavaScript function. The course introduces the graphics and the maths.

1. [Reading motion](lessons/01.md) \xB7 Can two identical heights hide opposite movements?
2. [Make a wave](lessons/02.md) \xB7 Time the next crest from a fixed post.
3. [Crossing waves](lessons/03.md) \xB7 Find a pair that cancel at one place.
4. [Light and slope](lessons/04.md) \xB7 Change the reflection without moving the water.
5. [Float a board](lessons/05.md) \xB7 Turn two heights into a tilt.
6. [Land the jump](lessons/06.md) \xB7 Move the ruler, then change the flight.
7. [Keep it smooth](lessons/07.md) \xB7 Time two drawings of the same ride.
8. [The far bank](lessons/08.md) \xB7 Find a launch that clears the high side and lands on the strip.

Try [Build the inspector](craft.html) after the first prediction. Keep the ruler attached to the board as the camera turns, bring the graph\u2019s clock in line with the ride and move a label out of the landing area on a phone. Return to the ride to see your last passing expressions in use. A small AI wrote two versions of a different replay. [Compare its attempts](compare.html), then [check which numbers stand for time and height](bindings.html) in another proposed replay. You can do both with the recordings here. You don\u2019t need to run an AI.

## Inspect the ride

Drag to orbit, or turn the camera around the board. On a keyboard, focus the picture and use the arrows to orbit or the plus and minus keys to zoom. Shift with left or right moves the cursor one step. Space plays or pauses. You can also focus the timeline and use the arrow keys. WebGL 2 lets the browser draw the 3D bay. If it is unavailable you get a flat side view with the same measurements.

Try the sixth chapter. The rider must pass a raised water edge and land on a green strip. Move the ruler between the eyes and the board. Play the flight, change the upward speed and play it again. The game checks the centre of the underside. That keeps the test the same for a long or short board. The nose could catch the edge in a real game that checked the whole board. After a miss it shows where the board would have gone if it had continued through the edge.

## Save and compare

Choose **Save replay**. Your notebook keeps each answer, hint, retry and saved measurement in this browser at this address. Download a single replay to share the camera, settings and measurement without your answers. Open it in another copy with **Notebook** and **Open replay file**. Compare the time on the graph, the point under the ruler and the reading. The page calculates the measurement again when it opens a file. If it disagrees with the saved number, the page warns that the readings disagree and leaves the current run on screen. Compare the replay time first, then the measuring point and settings. Ask your friend which copy of the project made the file. Keep your full notebook export private.

## Use a terminal if you want the code beside the ride

The **Studio** download includes \`ftl\`, the program that starts the player. Extract the package for your computer. Open the folder containing the program. On Windows, type \`powershell\` in the File Explorer address bar and press Enter. At the prompt, type \`.\\ftl.exe play ocean\`. On a Mac, open Terminal, type \`cd \` with a space, drag the extracted folder into Terminal and press Return. Then run \`./ftl play ocean\`. Keep the window open while you use the player. Stop it with Ctrl+C.

If you have the source files from the repository instead, open a terminal in this course folder. The browser needs a local address to load the separate pieces of JavaScript. With Python 3, run \`python3 -m http.server 8089 --bind 127.0.0.1\` on macOS or \`py -3 -m http.server 8089 --bind 127.0.0.1\` on Windows. Open [http://127.0.0.1:8089/](http://127.0.0.1:8089/) and stop it with Ctrl+C when you finish.

The [local project](starter/README.md) gives you eight functions, examples and checkpoints. The four guides in \`skills\` include working JavaScript that any editor can open. Node.js 20 or later runs the command-line checks. If you installed \`ftl\` so it works from any folder, change a jump while you watch. Run \`ftl play ocean --experiment starter/jump/experiment.json\` from the course folder. Save \`starter/jump/experiment.json\` without moving the replay cursor to keep the camera in place. Try the original jump first so you know what changed.

We made up the rides and prediction questions for this course. [Three.js](scene/vendor/) is the drawing library behind the 3D bay. The [fonts](fonts/) also come with the course. The accompanying notices give their terms.
`,"lessons/01.md":`# 1 \xB7 Which way is the board moving?

A friend is editing a video of two surfboard **rides**. They want to cut to the first splash. Both clips pause with the board 10 cm above the **water**. Which one should they keep playing? You can ask for another picture if these two leave the question open.

You will build a **replay inspector**. It lets you go back to an earlier picture, measure a gap and put that reading next to the picture you have now.

## Make the first call

Open [the two rides](../index.html#lesson-1-predict). Switch between A and B. Each ruler goes from the water to the middle of the board\u2019s **underside**. We leave the fins out of this test. Both clips use the same camera.

Pick a ride or ask for another frame. A **frame** is one picture in the sequence. Press **Check prediction** before you look back.

## Put one old mark beside the new one

At step 0, select A and press **One step back**, just left of Play. A was 18 cm up. Switch to B. It was 2 cm up. Step forward, then turn on **Outline**. The dotted board stays where the previous reading was taken.

![The two gaps end together at 10 cm. One starts higher and one lower.](figures/one-step.svg)

Take the new gap and subtract the old gap. The sign tells you which way the gap changed. A went down by 8 cm. B went up by 8 cm.

Try a third ride on paper. Its gap shrinks from 13 cm to 9 cm. The same calculation gives \`9 - 13\`, or \u22124 cm. If the rule returns 4 in both directions, your friend cannot tell whether the board is getting closer to the water.

The short file \`examples/01.mjs\` prints \u22124. Change the first reading to 5. What should it print now?

<!-- code-example {"file":"examples/01.mjs","language":"js","title":"The two gaps in one record","focus":[3],"change":"Read this example. Try the change above in your copy."} -->
\`\`\`js {"file":"examples/01.mjs","title":"The two gaps in one record","focus":[3],"change":"Read this example. Try the change above in your copy."}
const previous = 13;
const current = 9;
const change = current - previous;
console.log(change);
\`\`\`
<!-- /code-example -->

## Write the first line

Select **Build**. Edit the expression for \`changeCm\`. The names \`now\` and \`before\` are the two readings. Run the checks. If you see 28 for A, trace how adding two heights can give a positive answer even when a board falls.

The browser gives you the camera, the measurements and four checks. In the local project, change the return line of \`changeCm\` in \`starter/rules.mjs\`. That file has eight short functions in 33 lines. Work on one at a time. From the course folder run the following command with Node.

\`\`\`sh
node starter/check.mjs 1 --keep
\`\`\`

This saves a fresh copy when the rule passes. The other seven rules can still be wrong. The [project notes](../starter/README.md) explain how to resume. You can also stay in the browser and save each function from **Build**.

## Connect the line to the picture

Open [Build the inspector](../craft.html). Your first rule measured a change in centimetres. This separate exercise places the top of the ruler on the screen. The orange dot marks where the starter code puts that end. The green dot marks the actual point under the board. Drag the camera. Does the line stay on that point?

In **Pin**, the camera calls the top of the view 1, the middle 0 and the bottom \u22121. The screen counts tiny squares called **pixels** down from the top. In a view 200 pixels high, the top edge is at 0 pixels, the middle at 100 and the bottom edge at 200.

Try a camera reading of 0.5. It lies halfway from the middle to the top. How far down would you put it? The distance down from the top is \`1 - 0.5\` in camera units. The whole span is 2 units. Divide the distance by that span, then multiply by the height in pixels. Aim for 50 pixels. Change one line to keep the two dots together even when you resize the window.

In **Sync**, the plot is a graph of the gap over time. The cursor marks how far the replay has come. The five pictures were taken at 3, 3.1, 3.55, 3.9 and 4 seconds. At 3.1 seconds, a tenth of that second has passed. The cursor should move a tenth of the way across. On a plot 300 pixels wide that\u2019s 30 pixels from the left. The pictures leave four intervals. If you gave each one equal space, the first interval would fill a quarter of the plot, or 75 pixels. Which placement tells your friend how much time passed?

Run \`node examples/time-cursor.mjs\`. Subtracting the start gives the time so far. Dividing by the full second gives the share of the plot to use. Round to the nearest pixel only at the end.

<!-- code-example {"file":"examples/time-cursor.mjs","language":"js","title":"Put the clock on a 300 pixel plot","focus":[3],"change":"Try the third picture at 3.55 s. Predict its pixel before running the file."} -->
\`\`\`js {"file":"examples/time-cursor.mjs","title":"Put the clock on a 300 pixel plot","focus":[3],"change":"Try the third picture at 3.55 s. Predict its pixel before running the file."}
const time = 3.1;
const width = 300;
const fraction = (time - 3) / (4 - 3);
console.log(Math.round(width * fraction));
\`\`\`
<!-- /code-example -->

At 3.55 seconds, look for 165 pixels. If the dot is at 150, you have put picture three in the middle even though it came late.

In **Fit**, leave the landing clear on a narrow screen. Try a label 80 pixels wide with a 10 pixel gap before the landing stripe at 220. The right edge must stop at 210. Where does the left edge go? For each repair, compare **My code** with **Target**.

Open **See how the code fits together** and choose **Download the example**. Select **Use saved rules** in Fit. On the first ride, switch between your own rules and the originals. Pin anchors the ruler. Sync positions the plot cursor. In the exercise, Fit follows the stripe. In the ride there is no stripe. We put the boundary just left of the measured point and keep it inside the picture. Fit uses that moving boundary.

## How far can the two frames take you?

Back in the ride, select A and return to step 0. Before you move, predict the gap at +1. Take one step forward to check it. If A keeps closing by 8 cm each step, there are 2 cm left. Those 2 cm take 2 \xF7 8 of a step. That\u2019s a quarter step. B rises 8 cm per step, from 10 cm at step 0 to 18 cm at +1. If it keeps that pace for another quarter step, it reaches 20 cm. Try +2. The plot continues A\u2019s straight line to \u22126 cm. A reaches zero first, a quarter step after +1. You have found the moment to cut to the splash. Once the board hits water it can slow down. The straight line cannot tell you what that splash looks like.

In **Apply**, the water moves too. Before you answer, mark the water and the underside at each instant. Which two distances should your function compare?
`,"lessons/02.md":`# 2 \xB7 Time a wave in the bay

You want to launch a board from the high part of a wave. A small marker fixed to the bottom of the bay gives you a place to wait. You will build a clock that tells you when the next high point will reach it.

Open [Make a wave](../index.html#lesson-2-predict). The first high point, or **crest**, is at the marker. The next is 4 **metres** away. Each moves 2 metres per second. How long should you wait? Check your prediction.

## Follow a place, then a shape

The marker in the bay is called a **buoy**. The orange dot is a **probe**. It stays over the same spot and reads the water height there. Follow the dot as you play. Its plot records time along the bottom. The horizontal line through the middle marks calm water, or zero. One second in, the height is \u221216 cm, sixteen centimetres below calm. The low point between two crests is called a **trough**.

![Three crests pass the probe at zero, two and four seconds.](figures/return.svg)

Step to 2 seconds. The water reads +16 cm again. That wait for one full repeat is the **period**. A different crest has reached the fixed marker. The water there is back at its starting height.

Run \`node examples/02.mjs\`. It prints how many metres the pattern travels in two seconds. Now change the speed. What would you have to change to get the same distance again?

<!-- code-example {"file":"examples/02.mjs","language":"js","title":"A trip of four metres","focus":[3],"change":"Read this example. Try the change above in your copy."} -->
\`\`\`js {"file":"examples/02.mjs","title":"A trip of four metres","focus":[3],"change":"Read this example. Try the change above in your copy."}
const seconds = 2;
const speed = 2;
const travel = speed * seconds;
console.log(travel);
\`\`\`
<!-- /code-example -->

Now watch one crest travel past the dot. The distance to the next crest is the **wavelength**. You need both that distance and the speed to find the wait.

## Change one thing

With spacing at 4 m and speed at 2 m/s, raise the crest from 16 to 24 cm. Before playing, put your finger over the next peak on the time axis. Did the peak move sideways?

Leave the height there. Change speed to 1 m/s. A crest now covers a metre in each second. The next one needs four seconds to travel four metres. If you multiplied the two numbers, this one case would look right. Try a speed of 2 m/s to tell the rules apart.

## Put a clock in the instrument

In **Build**, repair the line in \`period\`. The local version lives in \`starter/rules.mjs\`. Keep distances in metres and time in seconds. In a race of 12 metres at 3 metres each second, \`12 / 3\` counts four seconds. Apply that reasoning to a wave of any spacing.

\`\`\`sh
node starter/check.mjs 2 --keep
\`\`\`

## Why the crest moves

Reset the controls to a 16 cm crest, 4 m spacing and a speed of 2 m/s.

Imagine a dot on a circle of radius one. Start at the right edge and turn towards the top. The dot\u2019s height above the centre is the **sine** of the turn. At the start its height is zero. After a quarter turn it is 1. After half a turn it is zero again. After three quarters it is \u22121.

In \`scene/waves.mjs\` find \`surface\`. The letter \`x\` is distance in metres from the marker along the bay. The program multiplies speed by time to get \`travel\`, the distance the pattern has moved. A change of one wavelength in \`x - travel\` gives one full turn.

Start on the right and give the dot a quarter turn before the clock starts. That starting turn is called **phase**. It puts the dot at the top when \`x - travel\` is zero. Sine gives 1 there. The water is 16 \xD7 1 = 16 cm high.

Stay at the marker for one second. Now \`x\` is 0 and \`travel\` is 2. The difference is \u22122 metres. That\u2019s half of a four-metre wavelength backwards. From the top of the circle, half a turn backwards takes you to the bottom. Sine is \u22121 there. The water reads \u221216 cm.

Check the same reading in JavaScript. Your dot starts a quarter turn up, then moves back half a turn. That gives \`0.25 - 2 / 4\` turns. JavaScript measures angles in radians, with \`2 * Math.PI\` radians in a full turn. Try \`16 * Math.sin((0.25 - 2 / 4) * 2 * Math.PI)\`. Which part would you change to read a 6 m wave spacing?

Start again at 0 metres and 0 seconds. One second later, look 2 metres to the right. With a speed of 2 m/s, \`x - travel\` is again zero. You found the same crest.

A board will need the water at its own position. A clock tied to the marker can give the wrong answer for a moving board. In **Apply**, the boat runs away from the next crest. Put the boat at 6 m and the following crest at 0 m. The boat moves 1 metre each second. The crest moves 3. Draw both positions after one second. How much has the distance between them changed?
`,"lessons/03.md":`# 3 \xB7 Read two waves at once

A friend sees the marker sitting at the calm level and thinks the sea has stopped. You will build a reading that can show two waves working against each other at one spot.

The probe marks one spot. Use the height of calm water as zero. Open [Crossing waves](../index.html#lesson-3-predict). One wave would lift the water 16 cm. Another would pull it down 16 cm. Where should you draw the dot? Make your prediction first.

## Separate the two readings

Pause at 0 seconds. Set **Second wave** to 0%. The probe shows the first wave on its own. Bring the second back to 100%. Below the controls, read the two **contributions** and their sum.

![At first the heights cancel. Half a second later the second wave adds 5.89 cm.](figures/cancellation.svg)

A **dip** has a negative sign. A rise of 9 cm together with a dip of 4 cm gives \`9 + (-4)\`, or 5 cm above calm. Taking away the signed dip would make the rise larger.

Run \`node examples/03.mjs\` and look for 5. Change the rise to 4. Can this new reading alone tell you whether the water is flat?

<!-- code-example {"file":"examples/03.mjs","language":"js","title":"Add one rise and one dip","focus":[3],"change":"Read this example. Try the change above in your copy."} -->
\`\`\`js {"file":"examples/03.mjs","title":"Add one rise and one dip","focus":[3],"change":"Read this example. Try the change above in your copy."}
const rise = 9;
const dip = -4;
console.log(rise + dip);
\`\`\`
<!-- /code-example -->

## Slide one crest into place

At the start, the second wave is half a turn ahead. That shift within a repeat is called **phase**. A full turn is 360 degrees. The **Shift wave two** control gives the angle to add to the first wave\u2019s 90-degree start. At 180 degrees the second wave therefore starts at 270 degrees. Move that control from 180 degrees to zero. The two crests now pile up to 32 cm. Try a full turn at 360 degrees. Does the height now match the reading at 0 degrees or the one at 180?

Reset the second wave to 180 degrees. The two waves cancel at the start. Drag the plot to 0.5 seconds. It reads about 5.89 cm. The waves reach their peaks at different rates, so the water can move away from the calm level.

To check the 5.89 cm, use a calculator set to degrees. The first wave makes a full turn in two seconds. In half a second the pattern moves 90 degrees past the probe. The probe stays put while the pattern moves. In the first wave\u2019s \`x - travel\`, \`x\` stays fixed and \`travel\` grows. So we subtract the turn from the starting angle. The first wave starts at the top, 90 degrees. After subtracting 90 degrees it contributes zero.

The second starts 180 degrees further round. That puts it at \`90 + 180\`, or 270 degrees, the low point. Look for \`1.24 * travel\` in \`scene/waves.mjs\`. We chose the factor 1.24 so the crests drift apart. At this fixed probe the second wave turns 1.24 times as fast. Subtract \`90 \xD7 1.24\` from 270 to get 158.4 degrees. The \`sin\` button gives the sine, the vertical position of the dot on the circle. Try \`16 \xD7 sin(158.4\xB0)\`. The second wave\u2019s height is about 5.89 cm.

Run \`node examples/turns.mjs\`. Try moving the second crest at the same rate as the first.

<!-- code-example {"file":"examples/turns.mjs","language":"js","title":"Move the crest at a different rate","focus":[3],"change":"Change 1.24 to 1. What angle would leave the probe still at zero?"} -->
\`\`\`js {"file":"examples/turns.mjs","title":"Move the crest at a different rate","focus":[3],"change":"Change 1.24 to 1. What angle would leave the probe still at zero?"}
const secondStart = 270;
const firstTurn = 90;
const secondTurn = firstTurn * 1.24;
console.log(secondStart - secondTurn);
\`\`\`
<!-- /code-example -->

With both rates equal the second angle is 180 degrees. At this instant both contributions are zero. Leave the factor at 1 and change \`firstTurn\` to 45. The first angle is now 45 degrees and the second is 225. Try both sines. Each dot is the same distance from the centre line, one above and one below. The two heights are about +11.31 cm and \u221211.31 cm. They still cancel.

In \`scene/waves.mjs\` look for \`swell\` and \`chop\` in \`surface\`. The first depends on the distance along the bay. The second also uses \`z\`, the distance across the bay. Switch to **Top**. Pause at 0 seconds with the shift back at 180 degrees. Compare the water at the probe with the water across the bay at the same distance along it. Follow a crest away from the probe to see why a quiet spot can sit beside rough water.

## Give the board one surface

The drawing and the board both need a single height at a position and time. In **Build**, change the return line in \`height\`. The starter takes two signed values in centimetres. The scene multiplies each wave\u2019s sine by its crest height in metres. The **Second wave** slider multiplies the second result again. At 50% it contributes half as much. Add the two final heights. For this exercise, both waves pass through each other without breaking.

\`\`\`sh
node starter/check.mjs 3 --keep
\`\`\`

The check includes two dips. Before running it, predict the sign of their sum. If the water goes up, check whether your line changes the second sign twice.

In **Apply**, you get a single reading of zero. Name a measurement that would distinguish two waves from flat water. Could taking the same reading to more decimal places ever settle it?
`,"lessons/04.md":`# 4 \xB7 Move the bright streak without changing the wave

A camera points across the bay. A bright streak hides the edge of the board. You want the same ride with a clearer view. A patch of water rises a little as you look along it. The rise per metre across is its **slope**. You will move the light while keeping that slope fixed.

Pause [Light and slope](../index.html#lesson-4-predict) at half a second. Which control would you touch first? Pick an answer and press **Check prediction**, then try the control.

The angle between the patch and a level line is its **tilt**. Read it on the plot before and after you move **Sun angle**. To repeat this in code, run \`node examples/light.mjs\` from the project folder. The 4 selects this lesson. The 0.5 holds the clock at half a second. Each turn through the loop copies the wave settings and replaces just the light. Move the slider to its left end for \`sun = 0\` (2 degrees above the horizon) and its right end for \`sun = 1\` (72 degrees).

<!-- code-example {"file":"examples/light.mjs","language":"js","title":"Measure a patch under two lights","focus":[4,5],"change":"Change the second sun setting to 0.5. Keep the time fixed."} -->
\`\`\`js {"file":"examples/light.mjs","title":"Measure a patch under two lights","focus":[4,5],"change":"Change the second sun setting to 0.5. Keep the time fixed."}
import { initial, reading } from '../lab/model.mjs';

const wave = initial(4);
for (const sun of [0, 1]) {
  const degrees = reading(4, 0.5, { ...wave, sun });
  console.log(sun, degrees.toFixed(2));
}
\`\`\`
<!-- /code-example -->

Both rows give 14.11 degrees. The light moved and the slope stayed fixed. How can that move the bright streak?

## Tip a small mirror

Hold a hand mirror above a table. Turn it in place. You can see a different part of the room without lifting the mirror. Now hold the mirror still and move a lamp. Its reflection can leave your view while the mirror stays level. You can try both changes on the water. **Sun angle** raises or lowers the light above the horizon.

The orange line below follows a short slice along the wave. The line pointing up from it is at a right angle to the patch. That direction is its **normal**. A flat mirror lying level on a table has a normal pointing straight up. A patch that rises to the right has a normal that leans left.

The drawing uses the actual wave at half a second. It rises about 25 cm per metre right at the probe. Its tilt is 14.11 degrees.

![The surface rises to the right and the line at a right angle to it leans left.](figures/tilt.svg)

In the drawing, an incoming ray of light turns at the surface. Both rays make the same angle with the normal, one on each side. Tip the mirror and you move that dividing line. The reflected ray can now miss your eyes even if the mirror stays at the same height.

Keep the patch and the viewer in place. Trace the orange arrows in these two example paths. In the second drawing the sun is higher. The dashed line still points the same way. Which ray misses the viewer?

![The same patch reflects light towards the eye under a lower sun. After the sun rises the reflected ray goes above the eye.](figures/reflection.svg)

Look for the short white line in the scene. It shows the same slice as the orange line in the drawing. The plot follows the tilt of that slice over time. The picture also uses the tilt across the bay and the direction of the camera. In side view or with 3D turned off, use the drawing to reason about the light.

## Measure the steepness

Put two marks half a metre apart. The left one is at 0.10 m and the right at 0.20 m. The rise is 0.10 m. Divide by the half metre between the marks. The slope is 0.2 metres of rise per metre across.

In \`examples/04.mjs\` change the distance across to 1. Read the result before changing any other line.

<!-- code-example {"file":"examples/04.mjs","language":"js","title":"A small patch rises to the right","focus":[5],"change":"Read this example. Try the change above in your copy."} -->
\`\`\`js {"file":"examples/04.mjs","title":"A small patch rises to the right","focus":[5],"change":"Read this example. Try the change above in your copy."}
const left = 0.1;
const right = 0.2;
const rise = right - left;
const across = 0.5;
console.log(rise / across);
\`\`\`
<!-- /code-example -->

Change the return line in \`slope\` in **Build**. The local version takes \`left\`, \`right\` and the distance \`apart\`. Test an uphill and a downhill case. Swapping the two heights should reverse the sign.

\`\`\`sh
node starter/check.mjs 4 --keep
\`\`\`

In \`lab/model.mjs\` find the lesson 4 branch in \`reading\`. Its marks sit 0.001 m on each side of the probe. The full separation is 0.002 m. At half a second the water reads about \u22120.0002513 m on the left and +0.0002513 m on the right. That\u2019s a rise of 0.0005026 m. Divide by 0.002 to get the slope of 0.2513.

A wide pair could straddle a crest. Two marks at the same height would hide the steep face between them. A close pair measures just the patch under the probe.

\`Math.atan\` turns slope into an angle in radians. Half a turn is \u03C0 radians, or 180 degrees. Try \`Math.atan(0.2) * 180 / Math.PI\` in JavaScript. The example gives 11.31 degrees. The steeper patch in the drawing has slope 0.2513 and gives 14.11 degrees.

## Check the repair

Keep time at 0.5 seconds and leave crest spacing at 4 m. In **Orbit**, move **Sun angle**. The plot should hold at about 14.1 degrees. Double the spacing and predict how the tilt should change. Then read the plot.

At 2 m/s the crest has travelled 1 m in half a second. The probe sits 1 m behind the crest in both runs. At a spacing of 4 m this is a quarter of a wave. At 8 m it is only an eighth, closer to the top of a broader crest. The tilt is now about 5.1 degrees.

In **Apply**, imagine two patches at the same height. Draw one leaning towards you and one leaning away. Sketch their normals. Decide whether equal height is enough to give both patches the same reflection.
`,"lessons/05.md":`# 5 \xB7 Let the board follow the sea

A wave rolls under a board. Its centre bobs up and down, but the front end, or **nose**, stays level and cuts into the water. You will use two water readings to decide which end of the board should lift.

Open [Float a board](../index.html#lesson-5-predict) and choose **Side**. The nose points right. Compare the two marks in the water. Which end should rise? **Follow water** controls how much the board turns to match those marks. Leave it at 0% while you record your prediction.

## Give the board two supports

Think of a straight **plank** resting on two **posts**. Lift one post while you lower the other by the same amount. The plank tilts while its centre stays at the same height. The two water marks play the part of those posts.

At 0.5 seconds the water at the nose is 16 cm above calm. At the back, the **tail**, it is 16 cm below calm. Going from tail to nose, the surface rises 32 cm over two metres.

![The two water marks are 2 m apart. The one at the nose is 32 cm higher. Vertical distances are enlarged.](figures/supports.svg)

Turn **Follow water** from 0 to 100%. The board takes the angle of the line joining the readings. That angle from back to front is its **pitch**. A rise of 0.32 m over 2 m gives a slope of 0.16.

Run \`node examples/05.mjs\`. The new pair of marks gives a rise of 5 cm. Try lifting both marks by 3 cm. Does the rise change?

<!-- code-example {"file":"examples/05.mjs","language":"js","title":"Compare two supports","focus":[3],"change":"Read this example. Try the change above in your copy."} -->
\`\`\`js {"file":"examples/05.mjs","title":"Compare two supports","focus":[3],"change":"Read this example. Try the change above in your copy."}
const front = 12;
const back = 7;
const rise = front - back;
console.log(rise);
\`\`\`
<!-- /code-example -->

Back in the bay, a rise of 0.32 m over 2 m gives a slope of 0.16. Try \`Math.atan(0.16) * 180 / Math.PI\`. The pitch is about 9.1 degrees. This board turns to that angle immediately. A heavy board would take time to respond.

## Keep the units straight

In **Build**, change the line in \`riseMetres\`. The inputs are in centimetres. The scene uses metres. If the nose reads 12 and the tail reads 7, the rise is 5 cm, or 0.05 m. If the tail reads \u22127 instead, the rise is 19 cm.

\`\`\`sh
node starter/check.mjs 5 --keep
\`\`\`

In \`lab/model.mjs\` find \`pitchAt\`. It samples \`surface\` at \u22121 m and +1 m along the same line. Both calls receive the same time. In \`sampleAt\` the two readings also set the height of the centre. The model adds 10.5 cm to their average. We picked that much space to lift the board clear of the two supports, even when the whole line tilts. It is a setting for this game. It does not come from the slope calculation. Each short orange line in the drawing spans those 10.5 cm. The centre sits just as far above the dotted line. The actual water there can be higher or lower.

## Find a case the rule misses

Move the cursor from 0.5 to 1.5 seconds. The high end should switch. If it stays put, check the sign of your difference and the setting of **Follow water**.

Move to 0 seconds. The ends now read 0 cm. The underside at the centre sits at 10.5 cm. The crest there reaches 16 cm. How far above the underside does the water come?

![At zero seconds the two supports are level. The crest at the centre is above the underside.](figures/middle.svg)

Earlier, one time sample lost the motion. Here, two samples in space can still miss a peak. In **Apply**, choose where you would put a third mark and say what you expect to find.
`,"lessons/06.md":`# 6 \xB7 Clear the edge and land on the bank

A rider aims for a flat bank across a channel. The rider can see over the **lip**, a raised edge of water. Will the board make it too? You will build a test for that crossing, then find a launch that reaches the bank without going past it.

In [Land the jump](../index.html#lesson-6-predict), the underside of the board is 29.6 cm up at the crossing. The lip is 32 cm high. Does the board clear it? Choose an answer before changing the controls.

## Move the ruler

After you check your prediction, try again or choose **Show the measurement** if the page offers a question. Press **Go to crossing**. Time stops at 0.40 seconds. Set **Measure from** to **Eyes**. The eyes are 1.35 m above the board. The reading changes by 135 cm. Watch the orange dot as you switch back. The dot moves down. The board and the wave stay put.

The gap above the lip is the **clearance**. In this game the judge checks the underside at the centre of the board. A reading below zero there means the board catches the lip. The game calls that a clip. A gap of exactly zero passes this test. A reading at the eyes tells you whether the rider can see over the edge.

## Change the flight

The board starts 0.10 m up. It moves across the channel at 4 m/s. The lip is 1.60 m away, so it takes 0.40 seconds to get there.

Use \`node examples/06.mjs\` to check the crossing time. What if you only change the speed going up? Look at which speed the program reads.

<!-- code-example {"file":"examples/06.mjs","language":"js","title":"Time to reach the lip","focus":[3],"change":"Read this example. Try the change above in your copy."} -->
\`\`\`js {"file":"examples/06.mjs","title":"Time to reach the lip","focus":[3],"change":"Read this example. Try the change above in your copy."}
const speed = 4;
const distance = 1.6;
const seconds = distance / speed;
console.log(seconds);
\`\`\`
<!-- /code-example -->

**Gravity** takes 9.8 m/s off the upward speed each second.

Open \`lab/model.mjs\` and find \`altitude\`. Read its three parts as the starting height, the lift from launch and the distance lost to gravity. The gravity term multiplies time by itself. The distance lost to gravity changes from step to step, so repeating the last height change as in lesson 1 gives the wrong prediction here.

At launch, the board is 0.10 m above calm water. Its starting upward speed is 2.45 m/s. At 0.40 s it has gained \`2.45 \xD7 0.40\` metres from launch speed. By then gravity has taken \`9.8 \xD7 0.40\`, or 3.92 m/s, off that speed. The loss grows evenly from zero, so its average is half of 3.92, or 1.96 m/s. Over 0.40 seconds that costs \`1.96 \xD7 0.40\`, or 0.784 m. The height is \`0.10 + 0.98 \u2212 0.784\`, or 0.296 m.

Set upward speed to 2.80 m/s. There is now room over the lip. The board returns to its starting height after travelling about 2.29 m. The bank begins at 2.48 m. Where does the board come down?

Try 3.80 m/s. That flight carries the board 3.10 m. The bank ends at 2.84 m. Find a setting between those speeds that passes both tests. Save the replay. The line always shows the planned flight, even when a clip would stop a real ride.

Compare the original 2.45 m/s launch with a 3.20 m/s launch. Both speeds in this drawing measure the upward part of the launch. The board moves forward at 4 m/s in both. Read the centre of each dot at the lip. The close view below the two arcs enlarges the last few centimetres of the slower crossing.

![The two launch speeds produce different arcs. The faster one passes above the lip and returns to the height of the bank.](figures/flight.svg)

## Check the landing distance

On the way up, the rider loses 9.8 m/s of upward speed every second. Divide the launch speed by 9.8 to find the seconds to the top. Gravity changes speed at the same rate in both directions. On the way down the board gains the speed it lost on the way up. With no air resistance and a bank at the starting height, both halves take the same time. For that level bank, double the time to the top. Multiply the result by the forward speed of 4 m/s to find the distance.

At 3.80 m/s up, the flight lasts about 0.7755 seconds. The screen rounds that to 0.78 s. Use the unrounded time to get the distance. The centre of the board lands about 3.10 m from launch, even though the tail may still overlap the bank.

Now imagine a higher bank at 0.20 m and a 3.20 m/s launch. The board reaches that height on the way down before it returns to its starting height. Follow the descending curve. It reads about 0.26 m at 0.60 seconds and 0.17 m at 0.63 seconds. The crossing is between those times. For a closer check, the board reaches the near end of the strip at \`2.48 / 4\`, or 0.62 seconds. Try \`0.10 + 3.20 * 0.62 - 4.9 * 0.62 * 0.62\`. At 0.20044 m, the board is still just above that higher bank.

## Write the crossing check

In **Build**, repair \`clearance\`. The three inputs \`board\`, \`eyes\` and \`lip\` all measure heights above calm water in metres. On the original jump they are 0.296, 1.646 and 0.320. The second number already includes the board height. Return a signed gap in centimetres. A board at 0.33 m above calm clears a 0.30 m lip by 3 cm. Raising the eyes alone should change nothing in your answer.

\`\`\`sh
node starter/check.mjs 6 --keep
\`\`\`

In **Apply**, the rider is already well above the lip. Choose a change that shortens the flight. What measurement could tell you that your repair went too far?
`,"lessons/07.md":`# 7 \xB7 Spend fewer pixels on the same ride

A friend watches a replay on a small laptop. The picture jumps just as the nose dips. You will measure the time between pictures and test a way to draw fewer pixels without changing how the board moves.

Open [Keep it smooth](../index.html#lesson-7-predict). A **pixel** is one coloured spot in the picture. If you halve the number of spots along each edge, what fraction of the work of filling those spots remains? Make your prediction.

## Count rows and columns

Draw a rectangle twelve squares across and eight down. A full picture has 96 squares. A picture half as wide and half as tall has six columns and four rows. Stretch it over the same space on the screen.

Run \`node examples/07.mjs\`. Change both counts to the smaller values and run it again. How many spots did you save?

<!-- code-example {"file":"examples/07.mjs","language":"js","title":"The price of one drawing","focus":[3],"change":"Read this example. Try the change above in your copy."} -->
\`\`\`js {"file":"examples/07.mjs","title":"The price of one drawing","focus":[3],"change":"Read this example. Try the change above in your copy."}
const columns = 12;
const rows = 8;
console.log(columns * rows);
\`\`\`
<!-- /code-example -->

![The same area filled with 96 small pixels or 24 larger ones.](figures/pixels.svg)

The smaller drawing has one quarter as many pixels. A line of light can now fall between two of them. Imagine a thin streak between the centres of two neighbouring squares. If you only check the light at those centres, you can miss the streak completely. The water underneath has the same shape.

In **Build**, repair \`pixels\`. The inputs are the width and height of the full drawing and the fraction to keep along each edge. At three quarters of each edge, a 400 by 200 picture needs 300 columns and 150 rows.

\`\`\`sh
node starter/check.mjs 7 --keep
\`\`\`

## Measure a fair pair

Keep the window the same size. Leave the camera still. With **Drawing scale** at 100%, choose **Time all four seconds** once to let the browser load the scene. Time the same ride again. Each bar shows the wait between two calls to draw a picture. One millisecond, written **ms**, is one thousandth of a second.

**Mean** divides the total wait by the number of intervals. **Peak** is the longest wait. The nose points down most steeply at 1.50 s. **Dip** measures the interval that contains that moment. Choose **Inspect dip**. It calculates the tilt at exactly 1.50 s even when no picture arrived at that instant. Read the tilt.

Change only the scale to 50%. Time the same ride twice more. The table keeps the latest run at each of the two scales for the same camera and window. Choose **Save times** for the individual waits. Did the delay around the dip change? Did the board tilt change? Return to 100%, run the timer again and save that pair too. How far apart are the two waits at full size? A smaller difference between scales could be ordinary variation.

In \`scene/index.mjs\` find \`setPixelScale\`. It calls \`resize\`, which changes the number of pixels to fill. The **renderer** is the part of the program that turns the scene into those coloured spots. The function \`surface\` takes position, time and wave settings. It gets no drawing size. Step to 0.50 seconds at both scales. Does the tilt still agree?

A friend sends you the two sets of waits below. Would you notice a pause if you looked only at the mean? Read the numbers first. Then run \`node examples/frame-gaps.mjs\` to compare each mean with its peak.

<!-- code-example {"file":"examples/frame-gaps.mjs","language":"js","title":"Compare two sets of waits in milliseconds","focus":[3,4],"change":"Move the long wait to the first gap. Which numbers stay the same?"} -->
\`\`\`js {"file":"examples/frame-gaps.mjs","title":"Compare two sets of waits in milliseconds","focus":[3,4],"change":"Move the long wait to the first gap. Which numbers stay the same?"}
const smooth = [20, 20, 20];
const uneven = [10, 40, 10];
for (const [a, b, c] of [smooth, uneven]) {
  console.log((a + b + c) / 3, Math.max(a, b, c));
}
\`\`\`
<!-- /code-example -->

Both means are 20 ms. One peak is 40 ms. Moving that pause to a different part of the ride leaves both numbers unchanged. To tell whether the pause hid the dip, you need the individual waits and their order.

## Decide what the numbers support

A shorter wait can mean that colouring pixels was costly. Two similar waits can mean that another part of the work takes longer. Some screens also limit how fast pictures can appear. At 60 pictures per second you get about 16.7 ms between pictures. A cluster there is a clue. It cannot tell you how long the computer spent colouring the water. These intervals also include other work and time spent waiting for the browser to request another picture.

Read the second table. **Board** times the call to \`sampleAt\` that finds the board\u2019s height and tilt. **Scene** times \`simulation.render\`, which asks for the picture. Both figures are averages. The clock can miss a very short call. The computer\u2019s graphics chip can keep drawing after the request has returned. Adding these two times leaves out that work, the graph, the labels and any wait for the next frame.

**Frame before the dip** reports the two calls from the start of the highlighted interval. The replay clock rounds the pose to a twentieth of a second. The timer uses the browser\u2019s actual frame times. Compare the call times with that one wait. Use the means to ask whether that frame was typical.

Suppose the browser asks for pictures at 1.49 and 1.53 seconds. That is a 40 ms wait across the dip. Rounding each time to the nearest 0.05 s gives poses at 1.50 and 1.55 s. The earlier request already used the dip pose. A long wait alone cannot tell you which picture reached the display.

For example, imagine a 30 ms wait with a 24 ms board calculation at its start. That single call uses most of the interval. If both calls take less than 1 ms, what else might you measure before simplifying the wave?

In **Apply**, both runs take 30 ms per frame. Decide what to time next. Keep your measurements with the machine, window size and two settings. A friend should be able to repeat the comparison even if their laptop runs at a different speed.
`,"lessons/08.md":`# 8 \xB7 Repair a stranger\u2019s run

A friend copies your launch and misses the same bank. You will find out whether the board changed its path, the lip changed height, or the replay measured the wrong point. Leave a working run and one piece of evidence that could prove your explanation wrong.

Open [The far bank](../index.html#lesson-8-predict). One board crosses on the far left, the other on the far right. At the crossing, the underside of each board is 59.6 cm above calm water. The raised edge, or **lip**, stands 32 cm above calm water on the left and 68 cm on the right. Which board can clear it? Make a prediction.

## Keep the flight fixed

A **lane** tells you where across the channel you cross the lip. The left edge is 0%, the right is 100%. The **return distance** is how far forward the centre travels before coming back down to the starting height. The centre has to return between 2.48 and 2.84 m from launch. Both ends count.

At 3.20 m/s upward speed, press **Go to crossing**. Pick **Board**. At lane 0%, write down the height, gap and return distance for **Board** before you try **Eyes**. Switch back to **Board**. Move the lane to 100%. Keep an eye on the board height and the return distance as well as the gap. Which values change?

Run \`node examples/lanes.mjs\`. It prints each lane and the gap under the board in centimetres. The lane runs from 0 to 1 in the code and from 0% to 100% on the screen.

<!-- code-example {"file":"examples/lanes.mjs","language":"js","title":"Use the same launch on both sides","focus":[3,4],"change":"Keep the speed at 3.2. Add 0.5 between 0 and 1 to try the middle lane."} -->
\`\`\`js {"file":"examples/lanes.mjs","title":"Use the same launch on both sides","focus":[3,4],"change":"Keep the speed at 3.2. Add 0.5 between 0 and 1 to try the middle lane."}
import { crossing } from '../lab/model.mjs';

for (const lane of [0, 1]) {
  const jump = crossing({ lane, launch: 3.2 });
  console.log(lane, (100 * jump.gap).toFixed(1));
}
\`\`\`
<!-- /code-example -->

The end readings are +27.6 cm and \u22128.4 cm. Before trying the middle, draw the edge from 32 to 68 cm. Which side of that edge will the underside be on?

![The edge rises across the channel. The same 59.6 cm board height lies above the left end and below the right.](figures/lanes.svg)

The plot in the player shows height over time. In the drawing above, left to right means lane position. Each orange dot marks a different lane at the same instant. A straight edge rises by the same amount for each equal step to the right. In this game a gap of exactly zero passes the crossing test. You still have to land.

## Find the height between two known ends

Suppose a different lip rises from 20 cm to 60 cm. Halfway across it has gained half of 40 cm. The height there is 40 cm. One quarter across, it has gained only 10 cm. The height is 30 cm.

Run \`node examples/08.mjs\`. Exchange the two ends. The point one quarter of the way across now lies closer to the high end.

<!-- code-example {"file":"examples/08.mjs","language":"js","title":"A quarter of the way across another lip","focus":[4],"change":"Read this example. Try the change above in your copy."} -->
\`\`\`js {"file":"examples/08.mjs","title":"A quarter of the way across another lip","focus":[4],"change":"Read this example. Try the change above in your copy."}
const left = 20;
const right = 60;
const rise = right - left;
console.log(left + rise / 4);
\`\`\`
<!-- /code-example -->

In **Build**, change the return line in \`edgeCm\`. Use a lane of 0 at the left edge and 1 at the right. The checks include an edge that slopes down. Test both ends before you try the middle.

\`\`\`sh
node starter/check.mjs 8 --keep
node starter/check.mjs --all
\`\`\`

The second command checks all eight functions before using them on one run. If an earlier rule fails, return to its **Build** page. The browser and the local file keep separate copies. In \`starter/rules.mjs\` find the function with the same name. Copy the expression that passed into its return line, keep the argument names and save the file. Run \`node starter/check.mjs --all\` again. Your saved copies stay in \`starter/saves\`.

## Hand over the repair

Keep the lane at 100%. Change only the upward speed until you clear the lip and land on the bank. Save the replay. Lower the speed by one notch and save again. Open the notebook. Can you tell the two runs apart from the numbers alone?

A step changes upward speed by 0.05 m/s. At the crossing 0.40 s later it changes height by 0.02 m, or 2 cm. Return to the working launch. Take one step up and save a third record. At this far edge, one neighbour of the working setting misses the lip and the other goes too far. Which measurement tells the two failures apart?

Give your friend four readings for each of the three runs. Include the board height at the line, the local edge height, the signed gap and the return distance. Tell them which one you would check first if their replay disagreed.

In **Apply**, the slope changes and part of the recording is missing. Decide what you can verify about the crossing and the landing. Then ask someone to step through your repaired run without your notes. If moving the ruler from the eyes to the board changes the path itself, the instrument has changed the thing it was meant to observe.
`},nt=new URL("lab/app.mjs",document.baseURI).href,jr=new Map(Object.entries(gf).map(([i,e])=>[new URL(i,document.baseURI).href,e])),uh=location.protocol==="file:"||document.documentElement.hasAttribute("data-bundled-readings");uh&&document.addEventListener("click",i=>{let e=i.target.closest?.("a[download][href]");if(!e||i.defaultPrevented||!jr.has(e.href))return;i.preventDefault();let t=document.createElement("a");t.download=e.download||e.pathname.split("/").at(-1);let n=URL.createObjectURL(new Blob([jr.get(e.href)],{type:"application/octet-stream"}));t.href=n,document.body.append(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(n),3e4)});async function et(i,e){if(!uh)return globalThis.fetch(i,e);let t=new URL(i,document.baseURI).href;if(e?.method&&e.method!=="GET")throw Error("Open the Studio player to connect a terminal.");return jr.has(t)?new Response(jr.get(t)):new Response("Missing reading",{status:404})}var Tn="#7fedd3",dn="#ff985e",ii="#f7f7e9";function wt(i,e=Tn,t=3,n=""){return`<path d="${i}" stroke="${e}" stroke-width="${t}" stroke-dasharray="${n}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}var yt=(i,e,t,n=ii,s="middle")=>`<text x="${i}" y="${e}" fill="${n}" text-anchor="${s}">${t}</text>`,ul=(i,e)=>wt(`M${i-40},${e} q40,4 80,0 l6,-5`,dn,6),is=(i,e,t=dn)=>`<circle cx="${i}" cy="${e}" r="5" fill="${t}"/>`,ni=(i,e,t,n)=>({title:i,data:e,alt:t,picture:n}),vf=[null,ni("The water moves too",[["Board","17 \u2192 19 cm"],["Water","2 \u2192 10 cm"]],"First picture, board at 17 and water at 2. Second picture, board at 19 and water at 10. The bottom line stays fixed.",[0,1].map(i=>{let e=94+i*170,t=187;return ul(e,t-7*(17+2*i))+yt(e,t-7*(17+2*i)-16,17+2*i+" cm",dn)+wt(`M${e-59},${t-7*(2+8*i)}h118`)+yt(e,t-7*(2+8*i)-12,2+8*i+" cm",Tn)+yt(e,213,i?"Later":"Earlier")}).join("")+wt("M25 187H335",ii,1,"4 5")),ni("A moving observer",[["Peak spacing","6 m"],["Boat","1 m/s"],["Crests","3 m/s"]],"The boat and two evenly spaced wave crests travel to the right.",wt("M8 144 Q24 95 60 95 C115 95 121 165 180 165 S245 95 300 95 Q332 95 352 144")+wt("M60 87V60H300V87",ii,1.4)+yt(180,48,"6 m")+wt("M299 104H342l-6 -5M342 104l-6 5",Tn,2)+yt(289,131,"3 m/s",Tn)+ul(159,158)+wt("M147 133H185l-6 -5M185 133l-6 5",dn,2)+yt(163,117,"1 m/s",dn)),ni("One point on the surface",[["Total at probe","0 cm"],["First wave","?"],["Second wave","?"]],"One total at the water line. The two separate heights are unavailable.",wt("M26 141H334",ii,1.5,"4 5")+wt("M180 67V147",dn)+is(180,141)+yt(180,50,"Probe")+yt(180,168,"0 cm",Tn)+yt(77,111,"?")+yt(283,111,"?")),ni("Same height, two faces",[["Water level","Equal"],["Surface tilt","Opposite"]],"The two marked pieces of water sit at the same height and tilt in opposite directions.",wt("M22 125H338",ii,1,"5 4")+wt("M33 172L147 78 M213 78L327 172")+is(90,125)+is(270,125)+yt(90,196,"Near face")+yt(270,196,"Far face")),ni("The wet deck",[["End readings","Equal"],["Middle","Wet"]],"A crest reaches above a level board at its centre. The two ends are equally high.",wt("M9 158 Q55 159 78 143 C125 113 153 32 180 32 S232 113 282 143 Q307 159 351 158")+wt("M63 113Q180 118 297 113l10 -8",dn,7)+is(78,143)+is(282,143)+yt(79,174,"Tail")+yt(282,174,"Nose")),ni("The far edge of the bank",[["Gap at lip","+51.6 cm"],["End of bank","2.84 m"],["Return","3.10 m"]],"The recorded path ends at 3.10 metres. The strip ends at 2.84 metres. The plot is a sketch.",wt("M27 158Q170 -52 323 158",dn,2.4,"3 5")+wt("M264 158H298",Tn,8)+is(323,158)+yt(330,131,"3.10 m",dn,"end")+yt(300,192,"2.84 m",Tn,"end")+yt(180,35,"+51.6 cm",dn)+wt("M27 158H254",ii,1.2)),ni("Two timings",[["Original","30 ms"],["Half width & height","30 ms"]],"A large and a small drawing are paired with time bars of equal length.",wt("M27 32H130V98H27Z M52 136H103.5V169H52Z",Tn,2)+wt("M162 70H316M162 155H316",dn,8)+yt(240,52,"30 ms")+yt(240,137,"30 ms")),ni("A different channel",[["Left \u2192 right","80 \u2192 20 cm"],["Lane","75%"],["Board","55 cm"],["Landing","No record"]],"Seen from above the start, the lip slopes down from 80 to 20 centimetres. The rider crosses three quarters of the way along it. No landing is shown.",wt("M42 191H318",ii,1.4)+wt("M42 47L318 155")+yt(47,32,"80 cm",Tn)+yt(319,142,"20 cm",Tn)+wt("M249 100V191",ii,1.4,"4 4")+ul(249,92)+yt(249,71,"55 cm",dn)+yt(249,213,"75%"))];function dh(i){let{title:e,data:t,alt:n,picture:s}=vf[i];return`<h2>${e}</h2><svg role="img" aria-label="${n}" viewBox="0 0 360 230">${s}</svg>
  <dl>${t.map(([r,a])=>`<div><dt>${r}</dt><dd>${a}</dd></div>`).join("")}</dl>
  <p>Apply uses this recording. Build opens the editable scene. To restore a specific run, choose Reopen replay in the notebook.</p>`}var zn=Object.freeze({time:0,wave:.1,wavelength:4.6,speed:1.4,cross:.32,phase:0,phase2:0});function Mt(i,e,{time:t=zn.time,wave:n=zn.wave,wavelength:s=zn.wavelength,speed:r=zn.speed,cross:a=zn.cross,phase:o=zn.phase,phase2:l=zn.phase2}={}){if(!Number.isFinite(s)||s<=0)throw new RangeError("Wavelength must be positive");let c=2*Math.PI/s,h=r*t,u=Math.sin(c*(i-h)+o),d=Math.sin(c*(.86*i+1.32*e-1.24*h)+l);return n*(u+a*d)}var Jr=.7;function dl(i=.04){let e=(2+70*i)*Math.PI/180;return[Math.cos(e)*Math.sin(Jr),Math.sin(e),-Math.cos(e)*Math.cos(Jr)]}var rs=(i,e,t)=>Math.max(e,Math.min(t,i)),Te=(i,e=2)=>Number(i.toFixed(e)),fh=i=>i*180/Math.PI,yf=i=>i*Math.PI/180,fl={wave:0,pitch:0,cross:0,time:0,wind:.28,sun:.04},Ti=Object.freeze({A:[18,10],B:[2,10]});function ss([i,e],t){return e+t*(e-i)}function Xt(i){return i===1?{min:-1,max:2,start:0,tick:1,seconds:.8}:i===6||i===8?{min:0,max:.8,start:.4,tick:.025,seconds:2.6}:{min:0,max:4,start:i===4||i===5?.5:0,tick:.05,seconds:4}}function Vn(i){let e={wave:.16,wavelength:4,speed:2,sun:.04};return{1:{track:"A",rides:Ti,ghost:!1,ruler:!0,wire:!1},2:e,3:{...e,cross:1,offset:180},4:{...e,sun:.4},5:{...e,response:0},6:{launch:2.45,lane:0,point:"base"},7:{...e,scale:1},8:{launch:3.2,lane:1,point:"base"}}[i]}function pl(i,e,t){return i===1?t.rides===Ti&&e===0&&!t.ghost:e!==Xt(i).start?!1:Object.entries(Vn(i)).every(([n,s])=>t[n]===s)}function fn({launch:i,lane:e=0,point:t="base"}){let r=.32+.36*e,a=Qr(i,.4),o=a-r,l=o+(t==="eye"?1.35:0),c=4*i/4.9,h=o<-1e-9?"clip":c<2.48-1e-9?"short":c>2.84+1e-9?"long":"land";return{lip:r,atLine:a,gap:o,readout:l,landing:c,status:h,lineTime:.4,speed:4}}function Qr(i,e){return .1+i*e-4.9*e*e}function Kr(i,e){return{...fl,...e,time:i,phase:Math.PI/2,phase2:Math.PI/2+yf(e.offset??0),hideBoard:!0,previousTime:i-.05,height:0,previousHeight:0}}function ea(i){let e=Mt(-1,0,i),t=Mt(1,0,i);return{nose:t,tail:e,angle:Math.atan2(t-e,2)}}function ml(i,e,t){if(i===1){let s=t.rides[t.track];return{...fl,time:e*.1,height:ss(s,e)/100,previousHeight:ss(s,Math.max(-1,e-1))/100,ghost:t.ghost&&e>-1,wire:t.wire}}if(i===6||i===8){let{launch:s,lane:r}=t,a=o=>o>=s/4.9?.1:Qr(s,o);return{...fl,time:e,height:a(e),previousHeight:a(Math.max(0,e-.025)),span:4.25,focusY:.86,jump:{distance:Math.min(4*e,4*s/4.9),lane:r,sloping:i===8},lane:r,wire:!!t.wire}}let n=Kr(e,t);if(i===5||i===7){let s=Kr(e-.05,t),r=o=>{let{nose:l,tail:c,angle:h}=ea(o);return{pitch:h*(t.response??1),height:(l+c)/2+.105-Mt(0,0,o)}},a=r(s);return{...n,...r(n),previousHeight:a.height,previousPitch:a.pitch,hideBoard:!1}}return{...n,span:3.9,focusY:.03}}var Vs={1:["Board gap","cm"],2:["Water height","cm"],3:["Combined height","cm"],4:["Surface tilt","\xB0"],5:["Board tilt","\xB0"],6:["Board height","cm"],7:["Board tilt","\xB0"],8:["Board height","cm"]};function Nt(i,e,t){let n=ml(i,e,t);if(i===2||i===3)return Mt(0,0,n)*100;if(i===4){let s=(Mt(.001,0,n)-Mt(-.001,0,n))/.002;return fh(Math.atan(s))}return i===5||i===7?fh(n.pitch):n.height*100}function gl(i){let e=t=>Array.isArray(t)&&t.length===2&&t.every(n=>Number.isFinite(n)&&n>=0&&n<=35)&&ss(t,2)>=-12&&ss(t,2)<=46;if(!i||Object.keys(i).sort().join()!=="A,B"||!e(i.A)||!e(i.B))throw new Error("Use A and B pairs in centimetres from 0 to 35. Keep step +2 between \u221212 and 46 cm.");return{A:i.A.slice(),B:i.B.slice()}}function ph(i){if(!i||!Object.hasOwn(i,"launch"))return{unit:1,rides:gl(i)};let e=(t,n,s)=>Number.isFinite(t)&&t>=n&&t<=s&&Math.abs(t*20-Math.round(t*20))<1e-7;if(Object.keys(i).sort().join()!=="lane,launch,point"||!e(i.launch,2.1,3.8)||!e(i.lane,0,1)||!["base","eye"].includes(i.point))throw Error('Use launch from 2.1 to 3.8 and lane from 0 to 1, both in steps of 0.05. Set point to "base" or "eye".');return{unit:8,jump:{launch:i.launch,lane:i.lane,point:i.point}}}function mh(i,e,t,n){switch(i){case 1:{if(e<0)return{note:"There is no earlier frame. Move to step 0 to compare two heights."};let s=t.rides[t.track];return{values:{now:ss(s,e),before:ss(s,e-1)},note:`Ride ${t.track} \xB7 Step ${Te(e,2)} and one step earlier`}}case 2:return{values:{spacing:t.wavelength,speed:t.speed},note:"One crest interval \xB7 Change spacing or speed"};case 3:{let s=Nt(3,e,{...t,cross:0});return{values:{swell:s,ripple:Nt(3,e,t)-s},note:`At the probe \xB7 ${e.toFixed(2)} s`}}case 4:{let s=Kr(e,t);return{values:{left:Mt(-.001,0,s),right:Mt(.001,0,s),apart:.002},note:`Two probes, 2 mm apart \xB7 ${e.toFixed(2)} s`}}case 5:{let{nose:s,tail:r}=ea(Kr(e,t));return{values:{nose:s*100,tail:r*100},note:`Under the two ends \xB7 ${e.toFixed(2)} s`}}case 6:{let{atLine:s,lip:r}=fn(t);return{values:{board:s,eyes:s+1.35,lip:r},note:"At the lip \xB7 0.40 s on every jump"}}case 7:{let{width:s,height:r,drawnWidth:a,drawnHeight:o}=n;return{values:{width:s,height:r,scale:t.scale},note:`Your rule uses ${Te(s*t.scale,3)} \xD7 ${Te(r*t.scale,3)} before rounding. The canvas rounds each side down and draws ${a} \xD7 ${o} = ${a*o} pixels.`}}case 8:return{values:{left:32,right:68,lane:t.lane},note:"Across the lip \xB7 Change Lane from left"}}}var vh="ocean-replay-1",ta=(i,e,t)=>Number.isFinite(i)&&i>=e&&i<=t,yh=(i,e,t,n)=>ta(i,e,t)&&Math.abs((i-e)/n-Math.round((i-e)/n))<1e-7,vl=(i,...e)=>e.includes(i),gh={wave:[.04,.28,.01],speed:[.25,3,.25],wavelength:[2,8,.25],offset:[0,360,15],cross:[0,1,.05],sun:[0,1,.05],response:[0,1,.05],launch:[2.1,3.8,.05],lane:[0,1,.05],scale:[.5,1,.25]},xf=[[],["track","ghost","ruler","rides"],["wave","speed","wavelength"],["offset","cross"],["sun","wavelength"],["response","wave"],["point","launch"],["scale"],["point","launch","lane"]];function _f(i,e){let t=()=>{throw Error("The controls in this replay are outside the lesson.")};(!e||Array.isArray(e))&&t();let n=Vn(i),s=xf[i].concat("wire");Object.keys(e).some(r=>!s.includes(r)&&!Object.hasOwn(n,r))&&t();for(let r of Object.keys(n))!s.includes(r)&&n[r]!==e[r]&&t();for(let r of s){let a=e[r];if(r==="rides")n.rides=gl(a);else{if(r==="wire"&&a==null)continue;(Object.hasOwn(gh,r)?yh(a,...gh[r]):r==="point"?vl(a,"eye","base"):r==="track"?vl(a,"A","B"):typeof a=="boolean")||t(),n[r]=a}}return n}function xh(i,e,t){let n=Xt(i),s=Array.from({length:Math.round((n.max-n.min)/n.tick)+1},(o,l)=>Te(Nt(i,n.min+l*n.tick,t),4)),r={time:e,controls:t,values:s};(i===6||i===8)&&(r.crossing=fn(t));let a=2166136261;for(let o of JSON.stringify(r,(l,c)=>typeof c=="number"?Te(c,6):c))a=Math.imul(a^o.charCodeAt(0),16777619);return(a>>>0).toString(16).padStart(8,"0")}function Hs(i){let{unit:e,time:t,view:n,camera:s}=i??{};if(!Number.isInteger(e)||e<1||e>8)throw Error("Choose an Ocean Lab replay.");let{min:r,max:a,tick:o}=Xt(e);if(!yh(t,r,a,o)||!vl(n,"perspective","side","top"))throw Error("The recorded frame or camera is unavailable.");if(s&&(!ta(s.yaw,-Math.PI,Math.PI)||!ta(s.elevation,.135,1.5)||!ta(s.zoom,.55,2.3)))throw Error("Camera position outside the replay.");let l=_f(e,i.settings),c=Te(Nt(e,t,l),3);if(i.value!==c)throw Error("The recorded reading and the current model disagree. Keep these runs separate.");return{unit:e,time:t,view:n,settings:l,value:c,metric:Vs[e],open:!0,camera:s&&{yaw:s.yaw,elevation:s.elevation,zoom:s.zoom}}}function _h(i){let e=Hs(i),{unit:t,time:n,settings:s}=e;return JSON.stringify({format:vh,trace:xh(t,n,s),replay:e},null,2)}function bh(i){if(typeof i!="string"||i.length>8192)throw Error("Choose a single Ocean Lab replay under 8 KB.");let e;try{e=JSON.parse(i)}catch{throw Error("The replay is incomplete or unreadable.")}if(e?.format!==vh)throw Error("Choose an Ocean Lab replay saved by this edition.");let t=Hs(e.replay);if(e.trace!==xh(t.unit,t.time,t.settings))throw Error("This trace belongs to a different run. Your current replay is still here.");return t}function yl(i){let{unit:e,settings:t,time:n,metric:s,value:r}=i;if(e===6||e===8){let a=fn(t);return`${t.launch.toFixed(2)} m/s up \xB7 lane ${Te(t.lane*100)}% \xB7 board ${Te(a.atLine*100,1)} cm \xB7 lip ${Te(a.lip*100,1)} cm \xB7 gap ${Te(a.gap*100,1)} cm \xB7 return ${Te(a.landing)} m`}return`${e===1?"Ride "+t.track+" \xB7 Step "+n:n.toFixed(2)+" s"} \xB7 ${s[0]} ${r} ${s[1]}`}var An=i=>String(i).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),bf=new Set("async await const let var function return throw new if else for of in try catch finally import from export class true false null undefined def return raise if else elif for in try except finally import from as True False None and or not is with".split(" "));function wf(i,e){if(!["js","javascript","python","py"].includes(e))return An(i);let t=e==="python"||e==="py"?/#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?)\b|\b[A-Za-z_]\w*\b/g:/\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?)\b|\b[A-Za-z_$][\w$]*\b/g,n="",s=0;for(let r of i.matchAll(t)){n+=An(i.slice(s,r.index));let a=r[0],o=/^(#|\/\/)/.test(a)?"comment":/^["'`]/.test(a)?"string":/^\d/.test(a)?"number":bf.has(a)?"keyword":null;n+=o?`<span class="cex-${o}">${An(a)}</span>`:An(a),s=r.index+a.length}return n+An(i.slice(s))}function wh(i,e=""){let t=e.trim().match(/^(\S+)?(?:\s+(\{.*\}))?$/);if(!t)throw Error("Invalid code fence metadata");let n=t[1]||"text",s=t[2]?JSON.parse(t[2]):{};if(!s||Array.isArray(s)||typeof s!="object")throw Error("Code metadata must be an object");for(let d of["file","region","title","change"])if(s[d]!==void 0&&typeof s[d]!="string")throw Error(`Invalid code ${d}`);let r=i.split(`
`),a=s.focus||[];if(!Array.isArray(a)||a.some(d=>!Number.isInteger(d)||d<1||d>r.length))throw Error("Code emphasis must name existing lines");let o=s.title||{sh:"Terminal command",text:"Observed output",js:"JavaScript",python:"Python"}[n]||n,l=s.file?`<span class="cex-location">${An(s.file)}${s.region?` \xB7 ${An(s.region)}`:""}</span>`:"",c=s.change?`<p class="cex-change">${An(s.change)}</p>`:"",h=a.length?`<span class="cex-emphasis">Emphasized lines: ${a.join(", ")}.</span>`:"",u=r.map((d,p)=>`<span class="cex-line${a.includes(p+1)?" cex-focus":""}">${wf(d,n)}</span>`).join(`
`);return`<figure class="code-example"><figcaption><strong>${An(o)}</strong>${l}</figcaption>${c}<pre tabindex="0" aria-label="${An(o)}; code scrolls horizontally when needed"><code>${u}</code></pre><div class="cex-foot">${h} Select code to copy. Scroll horizontally if needed.</div></figure>`}var Mh="ftl.ocean.1.",xl="ocean-lab/1.0";function Sh(i){return Object.keys(i).filter(e=>e.startsWith(Mh)).map(e=>{let t=JSON.parse(i.getItem(e));if(!t||!Number.isInteger(t.unit)||!t.at)throw Error("Unreadable entry");return t}).sort((e,t)=>e.at.localeCompare(t.at))}function Th(i,e){let t=Mh+crypto.randomUUID(),n={...e,revision:xl,at:new Date().toISOString()},s=JSON.stringify(n);if(i.setItem(t,s),i.getItem(t)!==s)throw Error("Your browser could not confirm the save.");return n}function Ai(i,e,t="application/json"){let n=URL.createObjectURL(new Blob([e],{type:t})),s=document.createElement("a");s.href=n,s.download=i,s.click(),setTimeout(()=>URL.revokeObjectURL(n),3e4)}function Jt(i){return String(i).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function Ah(i){return Jt(i).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\[([^\]]+?)\]\(\.\.\/([a-zA-Z0-9/._#-]+)\)/g,(e,t,n)=>n.includes("..")?t:'<a href="'+n+'">'+t+"</a>")}function Mf(i){let e=i.split(/\r?\n/),t="",n=[];function s(){n.length&&(t+="<p>"+Ah(n.join(" "))+"</p>"),n=[]}for(let r=0;r<e.length;r++){let a=e[r];if(!a.trim()||/^<!-- /.test(a)){s();continue}if(a.startsWith("```")){s();let o=[],l=a.slice(3);for(;++r<e.length&&e[r]!=="```";)o.push(e[r]);if(r===e.length)throw Error("Cut-off code listing");t+=wh(o.join(`
`),l)}else if(/^##? /.test(a))s(),t+="<h3>"+Ah(a.replace(/^##? /,""))+"</h3>";else{let o=/^!\[([^\]]*)\]\((figures\/[\w-]+\.svg)\)$/.exec(a);o?(s(),t+='<figure class="plate"><details><summary><span>Enlarge diagram</span><span>Fit diagram to page</span></summary>Scroll sideways or focus the drawing and use the arrow keys.</details><div role="region" aria-label="Lesson diagram" tabindex="0"><img src="lessons/'+o[2]+'" alt="'+Jt(o[1])+'"></div></figure>'):n.push(a)}}return s(),t}async function Eh(i,e){try{let t=await et("lessons/"+i+".md");if(!t.ok)throw Error("Missing field guide");let n=Mf(await t.text());e.innerHTML=n+`<div class="actions"><button class="primary" data-action="read-end">Back to the replay</button><a href="lessons/${i}.md" download>Keep the chapter</a></div>`}catch{e.innerHTML=`<p>Could not open the field guide. Use <code>lessons/${i}.md</code> in the project or reopen the local player.</p>`}}var kt=(i,e,t,n)=>({question:i,choices:e,answer:t,hint:n}),si=(i,e,t,n,s)=>({target:i,intro:e,start:t,cases:n,help:s}),Gs=[null,{name:"Reading motion",title:"Which board will touch down?",intro:"You\u2019re editing a surf replay. Cut away too soon and you\u2019ll miss the splash. Both boards are paused with their centres 10 cm above the water. One is rising. The other will touch down within two replay steps.",predict:kt("Can the two 10 cm readings alone tell you which board will land first?",[["Ride A","A does touch down first. But A and B both read 10 cm. You needed another observation to pick A."],["Ride B","B is still climbing. The height of a single point says nothing about its direction."],["I need another frame","Both gaps measure 10 cm. A second height will tell you whether each gap is growing or shrinking."]],2,"Switch between A and B. Look for a difference you could measure in this frame."),reveal:"Step back once. A went from 18 to 10 cm. B went from 2 to 10 cm. Keep the changes steady. At +1, A has 2 cm left. That takes a quarter of an 8 cm step. B goes from 18 to 20 cm in that time.",tryIt:"Turn on the outline to keep the last position in sight. Switch rides and watch the plot. The ruler measures to the underside at the centre, ignoring the fins.",build:si("changeCm","Put a sign on the motion. Return the change in the gap over one step. A smaller gap should give a negative result.","now + before",[[{now:10,before:18},-8],[{now:10,before:2},8],[{now:4,before:4},0],[{now:3,before:12},-9]],"When the board and water both stay still, the two gaps match and the change is zero. Start at the new height and subtract the old one."),fresh:kt("A swell lifts the water from 2 to 10 cm above a fixed mark. The board rises from 17 to 19 cm above that mark. What happens to the gap?",[["It grows by 2 cm","That tracks only the board. The water rose faster. Compare the two gaps."],["It shrinks by 6 cm","The gap goes from 15 to 9 cm. The board can climb and still get closer to the water."],["It shrinks by 8 cm","That counts only the water. The board moved up 2 cm too."]],1,"At each instant, subtract the water reading from the board reading.")},{name:"Make a wave",title:"When will the crest return?",intro:"A fixed buoy, labelled Probe, marks one spot in the bay. The highest part of a wave, its crest, is there now. The next crest is 4 m behind it. Both move at 2 m/s.",predict:kt("How long until the next crest reaches the buoy?",[["1 second","In one second the pattern moves 2 m. The low point is at the buoy."],["2 seconds","The pattern covers the full 4 m gap in two seconds. The buoy reaches its high point again."],["8 seconds","At 2 m/s the pattern travels 16 m in eight seconds. Four crests have passed."]],1,"How far can the wave travel in one second?"),reveal:"With the starting settings, follow one place on the graph. At 0 s it reads +16 cm. At 1 s it reads \u221216 cm. At 2 s it reads +16 cm again.",tryIt:"Set height to 24 cm. Watch two crests pass. Now increase the speed. Which change brings the peaks closer together on the time axis?",build:si("period","Find the seconds between crests. The spacing is in metres. Speed is in metres per second.","spacing * speed",[[{spacing:4,speed:2},2],[{spacing:6,speed:3},2],[{spacing:3,speed:1},3],[{spacing:8,speed:2},4]],"A faster wave has a shorter wait. Divide the distance by the speed."),fresh:kt("The peaks are 6 m apart. A boat heads the same way at 1 m/s. The crests move at 3 m/s. How long between crests on the boat?",[["1.5 seconds","That uses the speed for two things moving toward each other. This boat moves away from the next crest."],["2 seconds","A fixed marker would wait two seconds. The boat moves ahead while it waits."],["3 seconds","Each second the crest gains 2 m on the boat. Closing 6 m takes three seconds."]],2,"How much of the 6 m gap disappears each second?")},{name:"Crossing waves",title:"Can two waves give a flat reading?",intro:"Two sets of waves cross at the marker. One raises the water 16 cm. The other lowers it 16 cm at the same instant. Measure both from the calm level.",predict:kt("Where is the surface at that instant?",[["16 cm below calm","That leaves out the upward push. Combine both signed heights."],["At the calm level","The two heights add to zero here. That can happen even while both waves keep moving."],["32 cm above calm","That requires two crests. Here one contribution is below the calm level."]],1,"Treat a dip as a negative height."),reveal:"A crest to the next crest makes one full turn, or 360\xB0. A 180\xB0 shift puts a low point under a crest, so they cancel at first. We set wave two to run faster. It makes 1.24 turns for every turn of wave one. After 0.5 s the first reads zero and the second has climbed to +5.89 cm.",tryIt:"Shift wave two changes when a crest arrives. Set it to 360\xB0 for two crests at 0 s. Then lower the second wave to 50%. Step from 3.35 to 3.40 s. Between which two readings must the sum cross zero?",build:si("height","Combine wave one (swell) and wave two (ripple) in centimetres. Height above calm is positive. Height below calm is negative.","swell - ripple",[[{swell:16,ripple:-16},0],[{swell:16,ripple:16},32],[{swell:-8,ripple:4},-4],[{swell:-4,ripple:-6},-10]],"Subtracting a negative turns a trough into a crest. Add both signed readings."),fresh:kt("Only two waves can reach this marker. Their sum is zero. Which reading would prove that two nonzero heights cancel here?",[["One wave alone reads +6 cm","The other wave must give \u22126 cm. If both were passing through zero, their separate readings would be zero too."],["The same total in metres","A change of units preserves zero. You still lack a separate reading."],["The depth of the seabed","Either surface is possible above the same bottom. Inspect a wave on its own."]],0,"What can you measure before the two values are added?")},{name:"Light and slope",title:"Why does the glint move?",intro:"Freeze the sea at a bright patch. A tilted patch can reflect the sky toward you. You want to move the bright streak without changing the wave.",predict:kt("Which control leaves every water height alone?",[["Angle of the sun","Light changes which surfaces look bright. The wave equation uses no sun angle."],["Spacing of the crests","Spacing changes where crests and troughs fall along the surface."],["Wave height","Height changes the surface itself, including how steep each face is."]],0,"Look for a control outside the water."),reveal:"The plot uses two water readings 2 mm apart. At the starting instant the surface rises about 0.50 mm between them. Dividing rise by spacing gives a slope near 0.25. The angle with that slope is about 14.11\xB0. Drag the sun. The reflection changes while the plot stays put.",tryIt:"Keep time still. Move the sun up, then double the crest spacing. Only the second change alters the slope.",build:si("slope","Two probes measure the water. Return the rise from left to right per metre across. All lengths are in metres. Picture a right triangle. The rise and the distance across are its short sides. Math.atan(slope) gives the angle at the left in radians. A half-turn is \u03C0 radians or 180\xB0, so multiply by 180 \xF7 \u03C0 to get degrees.","(left - right) / apart",[[{left:0,right:.2,apart:2},.1],[{left:.3,right:.1,apart:.5},-.4],[{left:-.1,right:.1,apart:1},.2],[{left:.1,right:.1,apart:.1},0]],"A rising line has a positive slope. Subtract left from right, then divide by the spacing."),fresh:kt("Two patches have equal height. One slopes toward you, the other slopes away. Can the camera see different reflections?",[["No, the heights match","Height gives a position. The direction of the reflected light depends on tilt."],["Yes, their tilts differ","Tilting a mirror changes the part of the sky you see in it. A water patch behaves much the same way."]],1,"Imagine turning a hand mirror in place.")},{name:"Float a board",title:"Which end should lift?",intro:"You\u2019re animating a surfboard. With Follow water at 0% it stays level, so the nose cuts through the wave. Choose Side to see the nose on the right. The water there is 16 cm above calm. At the tail, 2 m away, it\u2019s 16 cm below.",predict:kt("How should the board tilt to follow those supports?",[["Nose down","The nose support is higher. A downward tilt would put that end under the surface."],["Stay level","A middle sample can tell you height. It cannot show the difference between the ends."],["Nose up","Going from tail to nose gives a rise of 32 cm over 2 m. The target angle is about 9\xB0."]],2,"Read the two water samples in order from tail to nose."),reveal:"At 0.5 s, turn Follow water from 0 to 100%. The board takes the angle of the line between the samples. This fit ignores drag and the time a real board takes to turn.",tryIt:"Switch to Side. Move forward by one second. Watch the tilt change sign as the water under the tail rises.",build:si("riseMetres","Turn the two end readings in centimetres into a signed rise in metres, going from tail to nose.","nose / 100",[[{nose:16,tail:-16},.32],[{nose:4,tail:4},0],[{nose:-8,tail:12},-.2],[{nose:30,tail:4},.26]],"Find the difference between the two ends before converting centimetres to metres."),fresh:kt("A narrow crest sits between two level supports. The board is level but its middle is wet. What should you check next?",[["A third sample at the centre","The two ends can miss the whole crest. A centre reading tests that explanation."],["More digits at the ends","More precision at the same two places still misses the crest."],["A brighter sun","Lighting can reveal a crest to you. The board still has only two measurements."]],0,"Which part of the board did the two supports leave out?")},{name:"Land the jump",title:"Did the board clear the lip?",intro:"A rider jumps a low wall of water. The rider\u2019s eyes are above the edge. At 0.40 s the centre of the board\u2019s underside passes at 29.6 cm. The edge is 32 cm high.",predict:kt("The board has to pass over the wall of water. How should the game score this attempt?",[["Clear, because the rider can see over it","The eyes clear it, but the board can still catch the edge. Measure the underside."],["Clip, by 2.4 cm","The underside passes 2.4 cm below the edge. Moving the ruler up would hide this miss."],["Clear, by 2.4 cm","The difference is negative. The edge is higher than the board."]],1,"Compare the underside of the board with the top of the lip at the same instant."),reveal:"The dashed line marks a check at 0.4 s. Change the measuring point to the eyes. The reading changes, but the flight stays the same.",tryIt:"Tap the dot on the board or choose Board. Tune the upward speed. Press Ride it again. Clear the edge and return to the starting height between 2.48 m and 2.84 m. The curve shows where the board would go even if it clips.",build:si("clearance","Find the board\u2019s clearance in centimetres. The inputs use metres. A negative answer means the underside is below the lip.","(eyes - lip) * 100",[[{board:.296,eyes:1.646,lip:.32},-2.4],[{board:.596,eyes:1.946,lip:.32},27.6],[{board:.28,eyes:1.63,lip:.28},0],[{board:.62,eyes:1.97,lip:.68},-6]],"Use the board to judge a crossing. Subtract the lip and multiply by 100."),fresh:kt("A new run clears the edge by 51.6 cm and comes down 3.10 m from takeoff. The bank ends at 2.84 m. What would you try first?",[["Add lift","More time in the air takes the board farther past the bank."],["Raise the measuring point","Changing the reading leaves the landing untouched."],["Reduce lift and recheck both limits","There is spare height. A shorter flight can land earlier, but it still has to clear the edge."]],2,"The horizontal speed stays fixed at 4 m/s. How can you shorten the flight?")},{name:"Keep it smooth",title:"Which pixels can you spare?",intro:"The sea looks sharp, but one late picture can hide the dip of the board\u2019s nose. Try drawing fewer pixels inside the same window.",predict:kt("Halve both dimensions of the drawing. How many pixels remain?",[["One half","That halves one dimension. The other dimension also shrinks."],["One quarter","The drawing has half as many rows and half as many pixels in each row."],["Three quarters","Three quarters disappear. One quarter remains."]],1,"Imagine cutting a sheet in half along both directions."),reveal:"The display size stays fixed. The canvas stretches a smaller drawing to fit it. The board still uses the same wave and time.",tryIt:"Choose Time all four seconds. Keep the view still. Compare the wait at the dip with the average. Lower Drawing scale and repeat. Does the delay shrink?",build:si("pixels","Return the number of drawn pixels after scaling width and height. The four fixed tests give whole pixel dimensions. Your replay can have a fraction left over on each side. Keep it in your rule and compare with the drawing.","width * height * scale",[[{width:1200,height:800,scale:.5},24e4],[{width:800,height:600,scale:1},48e4],[{width:800,height:400,scale:.75},18e4],[{width:400,height:400,scale:.5},4e4]],"Multiply the scaled width by the scaled height."),fresh:kt("A frame still takes 30 ms after you halve both dimensions. Which test would teach you most?",[["Time the simulation and drawing separately","A long simulation can hold up the frame even when drawing is cheap. Measure both before changing more."],["Assume a fourfold speedup","Drawing one quarter as many pixels tells you nothing about how long the other work takes. The clock still reads 30 ms."],["Remove every second wave update","That changes the simulated ride. Measure first so the replay stays comparable."]],0,"What work stays the same when the pixel count changes?")},{name:"The far bank",title:"Why did the same jump fail?",intro:"Another rider uses the same launch on the other side of the channel. The water lip slopes up from 32 cm on the left to 68 cm on the right. The board passes the line at 59.6 cm.",predict:kt("The first rider clears on the left. What happens on the far right?",[["The board clips by 8.4 cm","The right edge stands 8.4 cm above the board. Using only the left reading would miss that."],["The board still clears by 27.6 cm","That is the spare height on the left. The right edge is higher."],["The flight must have changed","The path can stay identical while the edge rises beneath it. Compare both at the same crossing."]],0,"Hold launch speed fixed and move only the crossing point."),reveal:"The bank is still 2.48 to 2.84 m away. Repair the far-right jump with the speed control. A landing beyond the bank is still a miss.",tryIt:"Keep the lane at 100%. Find a speed that clears and lands, then lower it by one notch. Save the two replays in your notes.",build:si("edgeCm","Find the height of the lip at any lane. A lane of 0 means the left edge and 1 means the right edge. Use centimetres.","(left + right) / 2",[[{left:32,right:68,lane:1},68],[{left:32,right:68,lane:0},32],[{left:40,right:80,lane:.25},50],[{left:76,right:36,lane:.4},60]],"Start at the left value. Add the lane fraction of the rise from left to right."),fresh:kt("On a new channel the lip drops from 80 cm to 20 cm. Your board passes at 55 cm, three quarters of the way across. You have no landing record. How much room does the board have above the lip, and what does that prove?",[["It clears by 20 cm and lands safely","The lip height tells you about the crossing only. You still need the return distance."],["It clips by 10 cm","That uses the slope in the other direction. The edge here is 35 cm. The board is 20 cm above it."],["It clears by 20 cm. The landing is unknown","The edge is 35 cm. The board clears by 20 cm. Check the return distance before calling it a landing."]],2,"Use a negative rise when the lip goes downhill. Then ask which measurement is missing.")}];function _l(i){if(typeof i!="string"||i.length>160)throw Error("Use at most 160 characters.");return i.trim().replace(/;$/,"").trim().replaceAll("\u2212","-").replaceAll("\xD7","*").replaceAll("\xF7","/")}function ri(i,e){if(i=_l(i),i.includes("**")||i.includes("^"))throw Error("To square a value here, multiply it by itself. For example, x * x.");let t=i.match(/(?:\d*\.\d+|\d+\.?\d*)|[a-zA-Z_]\w*|[^\s]/g)??[],n=0;function s(){let l=t[n++];if(l==="("){let c=a();if(t[n++]!==")")throw Error("Close the parentheses with ).");return c}if(l==="-"||l==="+")return(l==="-"?-1:1)*s();if(Object.hasOwn(e,l))return e[l];if(/^0\d/.test(l))throw Error("Write ordinary decimal numbers without leading zeros.");if(/^[\d.]/.test(l)&&Number.isFinite(Number(l)))return Number(l);throw Error(l?"Unknown term \u201C"+l+"\u201D. Use "+Object.keys(e).join(", ")+" or numbers.":"Add a number or one of the measurements.")}function r(){let l=s();for(;t[n]==="*"||t[n]==="/";){let c=t[n++],h=s();if(c==="/"&&h===0)throw Error("The divisor is zero. Check which value belongs underneath.");l=c==="*"?l*h:l/h}return l}function a(){let l=r();for(;t[n]==="+"||t[n]==="-";)l+=t[n++]==="+"?r():-r();return l}if(/\+\+|--|\/\/|\/\*/.test(i))throw Error("Separate each sign with a space. Use a single arithmetic operator.");let o=a();if(n<t.length)throw Error("Check the operator near \u201C"+t[n]+"\u201D.");if(!Number.isFinite(o))throw Error("Use smaller values.");return o}var Sf={down:"m6 9 6 6 6-6",left:"m15 5-7 7 7 7",right:"m9 5 7 7-7 7",arrow:"M3 12h17m-6-6 6 6-6 6",play:"M7 4v16l13-8Z",pause:"M7 5h3v14H7zm7 0h3v14h-3z",forward:"M18 5v14M6 6l8 6-8 6Z",previous:"M6 5v14M18 6l-8 6 8 6Z",book:"M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 1 1 0-4h13M4 5v14m4-12h7m-7 4h5",help:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.83c-1 .4-1 1.2-1 2.17m0 3v.1",expand:"M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5",collapse:"M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5",reset:"M4 11a8 8 0 1 1 2 7M4 5v6h6",move:"M3 12h18m-3-3 3 3-3 3M6 9l-3 3 3 3m6-12v18M9 6l3-3 3 3M9 18l3 3 3-3",cube:"m12 2 9 5v10l-9 5-9-5V7Zm0 20V12M3 7l9 5 9-5m-13-3 9 5",ruler:"m3 15 12-12 6 6-12 12Zm3-3 3 3m0-6 2 2m1-5 3 3",ghost:"M4 18V9a7 7 0 0 1 14 0v9l-3-2-4 3-4-3zM8 9h.2M14 9h.2M22 11v10l-3-1",close:"M6 6l12 12M6 18 18 6",plus:"M4 12h16M12 4v16",hint:"M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8Zm1 4h4",code:"m7 7-5 5 5 5m10-10 5 5-5 5m-4-13-3 16",check:"m4 12 5 5L20 6",watch:"M12 3a9 9 0 1 0 .01 0M12 7v5l4 3",download:"M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",wire:"m3 5 18 1-1 13-18-1Z M3 5l17 14M2 18 21 6M12 5l-1 14M3 11l17 1"};function Tt(i){return'<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="'+(["play","pause"].includes(i)?"currentColor":"none")+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+Sf[i]+'"/></svg>'}var Tf=[["eyes-clear","At 0.40 s, which point is your ruler following, and which part has to pass the edge?"],null,["positive-gap","At 0.40 s, which is higher, the 29.6 cm mark or the 32 cm edge?"]];function bl(i){if(i!==0&&i!==2)return null;let[e,t]=Tf[i];return{request:{event:"ocean-6-crossing",attempt:e},question:t}}var Ch=[{slug:"pin-a-label",title:"Keep the line on the board",story:"A rider needs to know how close the board came to the water. Drag the camera. The orange dot slips off the underside. Make it meet the green dot from every angle.",aim:"The camera gives y = 1 at the top and \u22121 at the bottom. The overlay draws the orange dot over the picture and counts pixels down from zero at the top. How far down should the orange dot go?",line:"const down =",start:"(1 + y) * height / 2",hint:"Try the top edge first. At y = 1 the answer should be zero. Keep the height in displayed pixels.",example:"The scene supplies a point after the camera moves. A picture 300 pixels high can use 600 rows of coloured dots internally. A label halfway down still sits 150 displayed pixels from the top. Use the displayed height when positioning the label.",examples:[[{y:1,height:400},0],[{y:0,height:400},200],[{y:-1,height:380},380],[{y:.5,height:300},75],[{y:-.25,height:320},200]]},{slug:"link-replay-time",title:"Match the plot to the ride",story:"The board rises fast, then hangs near the top. The replay saves extra frames near takeoff. Step one frame at a time. The orange line can fall on either side of the green point. The slider moves by frame. The plot measures time.",aim:"Place the cursor from 0 at the start to 1 at the end. Times on this clock are seconds from the start of a longer recording. The gaps between frames can vary.",line:"const fraction =",start:"index / last",hint:"How many seconds have passed since the first sample? Compare that with the whole span of time.",example:"Frame 2 is one sample, a reading taken at 3.1 seconds. The ride started at 3 seconds, so 0.1 seconds have elapsed. The gap is 28 cm. The function select finds that reading and the one before it. Its cursor tells the plot how much time has passed as a fraction of the ride.",examples:[[{index:1,last:4,time:3.1,start:3,end:4},.1],[{index:0,last:4,time:5,start:5,end:9},0],[{index:2,last:3,time:15,start:0,end:30},.5],[{index:3,last:3,time:12,start:8,end:12},1],[{index:2,last:6,time:17,start:11,end:20},2/3]]},{slug:"place-callouts",title:"Leave room to land",story:"A distance label covers the spot where the rider will land. Keep the label\u2019s top edge fixed. Set its left edge so the right edge stops just before the striped landing area. Check whether the label still fits on a narrow screen.",aim:"The landing area starts at edge. Leave a gap of gap pixels between the text box and the stripes. The box has width size.",line:"const left =",start:"edge - gap",hint:"The left edge can fit while the right edge still covers the landing. Work backwards from the right edge of the label.",example:"In this exercise there is always room on the left. If controls or a second rider can block that space, try the other sides and move the label into a separate row when none fit.",examples:[[{edge:185,size:98,gap:10},77],[{edge:160,size:96,gap:9},55],[{edge:202,size:154,gap:8},40],[{edge:146,size:128,gap:10},8],[{edge:300,size:116,gap:12},172]]}];function Rh(i,e){for(let[t,n]of i.examples)try{let s=ri(e,t);if(Math.abs(s-n)>1e-6){let r=Object.entries(t).map(([o,l])=>o+" = "+l).join(", "),a=i.slug==="link-replay-time"?`The end of this clip is ${t.end} s on the clock. What fraction should the cursor show there?`:i.slug==="pin-a-label"?"Compare the top and bottom edges of the picture.":"Check where the right edge of the label falls.";return{ok:!1,comment:`At ${r}, you got ${Te(s,4)}. The target is ${Te(n,4)}. ${a}`}}}catch(s){return{ok:!1,comment:s.message}}return{ok:!0,comment:`All ${i.examples.length} example inputs match. ${i.slug==="link-replay-time"?"Step back. The gap between frames changes, but both marks should still agree.":"Try a different camera angle or a narrower screen to see what changes."}`}}var Af="ftl.inspector.1.",wl=["Pin","Sync","Fit"];function Ef(i){return Ch.map(e=>{let t=i.findLast(n=>n.id===e.slug&&n.kind==="test"&&n.ok)?.code;return t&&Rh(e,t).ok?t:null})}function Ih(){try{let i=Object.keys(localStorage).filter(e=>e.startsWith(Af)).map(e=>JSON.parse(localStorage.getItem(e))).sort((e,t)=>e.at.localeCompare(t.at));return Ef(i)}catch{return[null,null,null]}}function na(i,e,t,n){if(!i)return t;try{let s=ri(i,e);if(Math.abs(s-t)<1e-6)return s}catch{}return n(),t}var Ei=i=>i===6||i===8,Ml={clip:"Clips the lip",short:"Falls short",long:"Overshoots the bank",land:"Lands on the bank"},Cf=i=>Math.abs(i)<1e-8?"level":Te(100*Math.abs(i),1)+" cm "+(i<0?"below":"above"),Ph=i=>{let e=fn(i);return`<div class="result"><b>${Ml[e.status]}</b><span>${i.point==="eye"?"Eyes":"Board"} \xB7 ${Cf(e.readout)} the lip</span><span>Return \xB7 ${Te(e.landing)} m</span></div>
    <div class="runline"><button id="launch" class="primary">Ride it again</button><button id="gate" class="guide">Go to crossing</button><span>Target 2.48\u20132.84 m</span></div>`};function Lh({scene:i,pts:e,s:t,unit:n,p:s,t:r,open:a,w:o,h:l,tools:c}){let{dot:h,path:u,point:d,tickRuler:p,callout:g,stroke:y,ink:m,mint:f,light:S}=c,_=o<500,v=fn(s),C=i.project(0,t.height+1.35,0),T=s.point==="eye"?C:e.board,A=v.speed*v.lineTime-t.jump.distance,I=i.project(A,v.lip,0),w=Math.abs(r-v.lineTime)<.001,x="";if(i.renderer==="profile"){let R=i.project(2.48-t.jump.distance,.1,0),L=i.project(2.84-t.jump.distance,.1,0),U=i.project(A,0,0);x+=u("M"+d(R)+"L"+d(L),m,7)+u("M"+d(R)+"L"+d(L),f,4)+u("M"+d(U)+"L"+d(I),y,6),x+=u("M"+d(e.board)+"L"+d(C),m,2,"4 4")}if(a){let R=Array.from({length:31},(N,O)=>{let z=O/30*s.launch/4.9;return d(i.project(z*v.speed-t.jump.distance,Qr(s.launch,z),0))});x+=u("M"+R.join(" L"),m,3,"2 6")+u("M"+R.join(" L"),S,1.5,"2 6");let L=i.project(2.48-t.jump.distance,.1,0),U=i.project(2.84-t.jump.distance,.1,0);x+=u("M"+d(L)+"L"+d(U),m,6)+u("M"+d(L)+"L"+d(U),f,3)}if(w&&a){x+=p(T,I);let R=i.project(0,v.lip-.025,0);x+=g(o,l,R,"Lip  "+Te(v.lip*100,1)+" cm",_?-55:-87,_?42:74);let L=(s.point==="eye"?"Eyes ":"Board ")+(v.readout>0?"+":"")+Te(100*v.readout,1)+" cm";x+=g(o,l,T,L,_?66:117,s.point==="eye"?6:_?-42:-67,v.readout<0?"#ffb28b":f)}else if(a&&r>.46){let R=i.project(v.landing-t.jump.distance,.1,0);x+=g(o,l,R,"Return  "+Te(v.landing)+" m",_?-46:-105,58,v.status==="land"?f:S)}else x+=g(o,l,I,"Lip  "+Te(v.lip*100,1)+" cm",-60,48);if(a)for(let[R,L]of[["base",e.board],["eye",C]]){if(L[0]<0||L[1]<0||L[0]>o||L[1]>l)continue;let U=s.point===R;x+=`<g data-probe="${R}" style="pointer-events:all;cursor:pointer"><title>Set ruler to ${R==="eye"?"eyes":"board"}</title><circle cx="${L[0]}" cy="${L[1]}" r="19" fill="transparent"/>${h(L,U?6:4,U?y:S)}</g>`}return x}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var ru=0,lc=1,au=2;var cc=1,ou=2,Rn=3,Yn=0,Ot=1,Lt=2,Kn=0,Ui=1,hc=2,uc=3,dc=4,lu=5,pi=100,cu=101,hu=102,uu=103,du=104,fu=200,pu=201,mu=202,gu=203,Ea=204,Ca=205,vu=206,yu=207,xu=208,_u=209,bu=210,wu=211,Mu=212,Su=213,Tu=214,to=0,no=1,io=2,Ni=3,so=4,ro=5,ao=6,oo=7,fc=0,Au=1,Eu=2,Qn=0,Cu=1,Ru=2,Iu=3,Pu=4,Lu=5,Du=6,lo=7;var pc=300,Gi=301,Wi=302,co=303,ho=304,Er=306,_s=1e3,fi=1001,Ra=1002,Kt=1003,Uu=1004;var Cr=1005;var an=1006,uo=1007;var In=1008;var Mn=1009,mc=1010,gc=1011,Ps=1012,fo=1013,bi=1014,Pn=1015,Ls=1016,po=1017,mo=1018,Ds=1020,vc=35902,yc=35899,xc=1021,_c=1022,mn=1023,bs=1026,Us=1027,bc=1028,go=1029,wc=1030,vo=1031;var yo=1033,Rr=33776,Ir=33777,Pr=33778,Lr=33779,xo=35840,_o=35841,bo=35842,wo=35843,Mo=36196,So=37492,To=37496,Ao=37808,Eo=37809,Co=37810,Ro=37811,Io=37812,Po=37813,Lo=37814,Do=37815,Uo=37816,No=37817,Fo=37818,Oo=37819,ko=37820,Bo=37821,zo=36492,Vo=36494,Ho=36495,Go=36283,Wo=36284,Xo=36285,qo=36286;var Qs=2300,Ia=2301,Aa=2302,Zl=2400,jl=2401,Jl=2402;var Nu=3200,Fu=3201;var Mc=0,Ou=1,ei="",It="srgb",Fi="srgb-linear",er="linear",at="srgb";var Li=7680;var Kl=519,ku=512,Bu=513,zu=514,Sc=515,Vu=516,Hu=517,Gu=518,Wu=519,Ql=35044;var Tc="300 es",bn=2e3,tr=2001;var Zn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Dh=1234567,Zs=Math.PI/180,ws=180/Math.PI;function Xi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Bt[i&255]+Bt[i>>8&255]+Bt[i>>16&255]+Bt[i>>24&255]+"-"+Bt[e&255]+Bt[e>>8&255]+"-"+Bt[e>>16&15|64]+Bt[e>>24&255]+"-"+Bt[t&63|128]+Bt[t>>8&255]+"-"+Bt[t>>16&255]+Bt[t>>24&255]+Bt[n&255]+Bt[n>>8&255]+Bt[n>>16&255]+Bt[n>>24&255]).toLowerCase()}function Je(i,e,t){return Math.max(e,Math.min(t,i))}function Ac(i,e){return(i%e+e)%e}function Rf(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function If(i,e,t){return i!==e?(t-i)/(e-i):0}function js(i,e,t){return(1-t)*i+t*e}function Pf(i,e,t,n){return js(i,e,1-Math.exp(-t*n))}function Lf(i,e=1){return e-Math.abs(Ac(i,e*2)-e)}function Df(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Uf(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Nf(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Ff(i,e){return i+Math.random()*(e-i)}function Of(i){return i*(.5-Math.random())}function kf(i){i!==void 0&&(Dh=i);let e=Dh+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Bf(i){return i*Zs}function zf(i){return i*ws}function Vf(i){return(i&i-1)===0&&i!==0}function Hf(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Gf(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Wf(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),u=r((e-n)/2),d=a((e-n)/2),p=r((n-e)/2),g=a((n-e)/2);switch(s){case"XYX":i.set(o*h,l*u,l*d,o*c);break;case"YZY":i.set(l*d,o*h,l*u,o*c);break;case"ZXZ":i.set(l*u,l*d,o*h,o*c);break;case"XZX":i.set(o*h,l*g,l*p,o*c);break;case"YXY":i.set(l*p,o*h,l*g,o*c);break;case"ZYZ":i.set(l*g,l*p,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ys(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function qt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var gn={DEG2RAD:Zs,RAD2DEG:ws,generateUUID:Xi,clamp:Je,euclideanModulo:Ac,mapLinear:Rf,inverseLerp:If,lerp:js,damp:Pf,pingpong:Lf,smoothstep:Df,smootherstep:Uf,randInt:Nf,randFloat:Ff,randFloatSpread:Of,seededRandom:kf,degToRad:Bf,radToDeg:zf,isPowerOfTwo:Vf,ceilPowerOfTwo:Hf,floorPowerOfTwo:Gf,setQuaternionFromProperEuler:Wf,normalize:qt,denormalize:ys},ve=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},jn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],p=r[a+1],g=r[a+2],y=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=p,e[t+2]=g,e[t+3]=y;return}if(u!==y||l!==d||c!==p||h!==g){let m=1-o,f=l*d+c*p+h*g+u*y,S=f>=0?1:-1,_=1-f*f;if(_>Number.EPSILON){let C=Math.sqrt(_),T=Math.atan2(C,f*S);m=Math.sin(m*T)/C,o=Math.sin(o*T)/C}let v=o*S;if(l=l*m+d*v,c=c*m+p*v,h=h*m+g*v,u=u*m+y*v,m===1-o){let C=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=C,c*=C,h*=C,u*=C}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],p=r[a+2],g=r[a+3];return e[t]=o*g+h*u+l*p-c*d,e[t+1]=l*g+h*d+c*u-o*p,e[t+2]=c*g+h*p+o*d-l*u,e[t+3]=h*g-o*u-l*d-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),p=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u-d*p*g;break;case"YXZ":this._x=d*h*u+c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u+d*p*g;break;case"ZXY":this._x=d*h*u-c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u-d*p*g;break;case"ZYX":this._x=d*h*u-c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u+d*p*g;break;case"YZX":this._x=d*h*u+c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u-d*p*g;break;case"XZY":this._x=d*h*u-c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u+d*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(n>o&&n>u){let p=2*Math.sqrt(1+n-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>u){let p=2*Math.sqrt(1+o-n-u);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+u-n-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Je(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,d=Math.sin(t*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},F=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Uh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Uh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Sl.copy(this).projectOnVector(e),this.sub(Sl)}reflect(e){return this.sub(Sl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Sl=new F,Uh=new jn,Ye=class i{constructor(e,t,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],p=n[5],g=n[8],y=s[0],m=s[3],f=s[6],S=s[1],_=s[4],v=s[7],C=s[2],T=s[5],A=s[8];return r[0]=a*y+o*S+l*C,r[3]=a*m+o*_+l*T,r[6]=a*f+o*v+l*A,r[1]=c*y+h*S+u*C,r[4]=c*m+h*_+u*T,r[7]=c*f+h*v+u*A,r[2]=d*y+p*S+g*C,r[5]=d*m+p*_+g*T,r[8]=d*f+p*v+g*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,p=c*r-a*l,g=t*u+n*d+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/g;return e[0]=u*y,e[1]=(s*c-h*n)*y,e[2]=(o*n-s*a)*y,e[3]=d*y,e[4]=(h*t-s*l)*y,e[5]=(s*r-o*t)*y,e[6]=p*y,e[7]=(n*l-c*t)*y,e[8]=(a*t-n*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Tl.makeScale(e,t)),this}rotate(e){return this.premultiply(Tl.makeRotation(-e)),this}translate(e,t){return this.premultiply(Tl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Tl=new Ye;function Ec(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function nr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Xu(){let i=nr("canvas");return i.style.display="block",i}var Nh={};function Ms(i){i in Nh||(Nh[i]=!0,console.warn(i))}function qu(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Fh=new Ye().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Oh=new Ye().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Xf(){let i={enabled:!0,workingColorSpace:Fi,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===at&&(s.r=$n(s.r),s.g=$n(s.g),s.b=$n(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===at&&(s.r=xs(s.r),s.g=xs(s.g),s.b=xs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ei?er:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Ms("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Ms("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Fi]:{primaries:e,whitePoint:n,transfer:er,toXYZ:Fh,fromXYZ:Oh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:It},outputColorSpaceConfig:{drawingBufferColorSpace:It}},[It]:{primaries:e,whitePoint:n,transfer:at,toXYZ:Fh,fromXYZ:Oh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:It}}}),i}var it=Xf();function $n(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function xs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var as,Pa=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{as===void 0&&(as=nr("canvas")),as.width=e.width,as.height=e.height;let s=as.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=as}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=nr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=$n(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor($n(t[n]/255)*255):t[n]=$n(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},qf=0,Ss=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:qf++}),this.uuid=Xi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Al(s[a].image)):r.push(Al(s[a]))}else r=Al(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Al(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Pa.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var $f=0,El=new F,$t=class i extends Zn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=fi,s=fi,r=an,a=In,o=mn,l=Mn,c=i.DEFAULT_ANISOTROPY,h=ei){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:$f++}),this.uuid=Xi(),this.name="",this.source=new Ss(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ve(0,0),this.repeat=new ve(1,1),this.center=new ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ye,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(El).x}get height(){return this.source.getSize(El).y}get depth(){return this.source.getSize(El).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==pc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case _s:e.x=e.x-Math.floor(e.x);break;case fi:e.x=e.x<0?0:1;break;case Ra:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case _s:e.y=e.y-Math.floor(e.y);break;case fi:e.y=e.y<0?0:1;break;case Ra:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};$t.DEFAULT_IMAGE=null;$t.DEFAULT_MAPPING=pc;$t.DEFAULT_ANISOTROPY=1;var pt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],p=l[5],g=l[9],y=l[2],m=l[6],f=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let _=(c+1)/2,v=(p+1)/2,C=(f+1)/2,T=(h+d)/4,A=(u+y)/4,I=(g+m)/4;return _>v&&_>C?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=T/n,r=A/n):v>C?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=T/s,r=I/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=A/r,s=I/r),this.set(n,s,r,t),this}let S=Math.sqrt((m-g)*(m-g)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(S)<.001&&(S=1),this.x=(m-g)/S,this.y=(u-y)/S,this.z=(d-h)/S,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this.w=Je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this.w=Je(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},La=class extends Zn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:an,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new pt(0,0,e,t),this.scissorTest=!1,this.viewport=new pt(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new $t(s);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:an,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ss(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Yt=class extends La{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ir=class extends $t{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Kt,this.minFilter=Kt,this.wrapR=fi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Da=class extends $t{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Kt,this.minFilter=Kt,this.wrapR=fi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var mi=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(yn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(yn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=yn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,yn):yn.fromBufferAttribute(r,a),yn.applyMatrix4(e.matrixWorld),this.expandByPoint(yn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ia.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ia.copy(n.boundingBox)),ia.applyMatrix4(e.matrixWorld),this.union(ia)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,yn),yn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ws),sa.subVectors(this.max,Ws),os.subVectors(e.a,Ws),ls.subVectors(e.b,Ws),cs.subVectors(e.c,Ws),ai.subVectors(ls,os),oi.subVectors(cs,ls),Ci.subVectors(os,cs);let t=[0,-ai.z,ai.y,0,-oi.z,oi.y,0,-Ci.z,Ci.y,ai.z,0,-ai.x,oi.z,0,-oi.x,Ci.z,0,-Ci.x,-ai.y,ai.x,0,-oi.y,oi.x,0,-Ci.y,Ci.x,0];return!Cl(t,os,ls,cs,sa)||(t=[1,0,0,0,1,0,0,0,1],!Cl(t,os,ls,cs,sa))?!1:(ra.crossVectors(ai,oi),t=[ra.x,ra.y,ra.z],Cl(t,os,ls,cs,sa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,yn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(yn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Hn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Hn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Hn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Hn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Hn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Hn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Hn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Hn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Hn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Hn=[new F,new F,new F,new F,new F,new F,new F,new F],yn=new F,ia=new mi,os=new F,ls=new F,cs=new F,ai=new F,oi=new F,Ci=new F,Ws=new F,sa=new F,ra=new F,Ri=new F;function Cl(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ri.fromArray(i,r);let o=s.x*Math.abs(Ri.x)+s.y*Math.abs(Ri.y)+s.z*Math.abs(Ri.z),l=e.dot(Ri),c=t.dot(Ri),h=n.dot(Ri);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Yf=new mi,Xs=new F,Rl=new F,Oi=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Yf.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Xs.subVectors(e,this.center);let t=Xs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Xs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Rl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Xs.copy(e.center).add(Rl)),this.expandByPoint(Xs.copy(e.center).sub(Rl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Gn=new F,Il=new F,aa=new F,li=new F,Pl=new F,oa=new F,Ll=new F,sr=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Gn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Gn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Gn.copy(this.origin).addScaledVector(this.direction,t),Gn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Il.copy(e).add(t).multiplyScalar(.5),aa.copy(t).sub(e).normalize(),li.copy(this.origin).sub(Il);let r=e.distanceTo(t)*.5,a=-this.direction.dot(aa),o=li.dot(this.direction),l=-li.dot(aa),c=li.lengthSq(),h=Math.abs(1-a*a),u,d,p,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){let y=1/h;u*=y,d*=y,p=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),p=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Il).addScaledVector(aa,d),p}intersectSphere(e,t){Gn.subVectors(e.center,this.origin);let n=Gn.dot(this.direction),s=Gn.dot(Gn)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Gn)!==null}intersectTriangle(e,t,n,s,r){Pl.subVectors(t,e),oa.subVectors(n,e),Ll.crossVectors(Pl,oa);let a=this.direction.dot(Ll),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;li.subVectors(this.origin,e);let l=o*this.direction.dot(oa.crossVectors(li,oa));if(l<0)return null;let c=o*this.direction.dot(Pl.cross(li));if(c<0||l+c>a)return null;let h=-o*li.dot(Ll);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ft=class i{constructor(e,t,n,s,r,a,o,l,c,h,u,d,p,g,y,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,u,d,p,g,y,m)}set(e,t,n,s,r,a,o,l,c,h,u,d,p,g,y,m){let f=this.elements;return f[0]=e,f[4]=t,f[8]=n,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=l,f[2]=c,f[6]=h,f[10]=u,f[14]=d,f[3]=p,f[7]=g,f[11]=y,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/hs.setFromMatrixColumn(e,0).length(),r=1/hs.setFromMatrixColumn(e,1).length(),a=1/hs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,p=a*u,g=o*h,y=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=p+g*c,t[5]=d-y*c,t[9]=-o*l,t[2]=y-d*c,t[6]=g+p*c,t[10]=a*l}else if(e.order==="YXZ"){let d=l*h,p=l*u,g=c*h,y=c*u;t[0]=d+y*o,t[4]=g*o-p,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=p*o-g,t[6]=y+d*o,t[10]=a*l}else if(e.order==="ZXY"){let d=l*h,p=l*u,g=c*h,y=c*u;t[0]=d-y*o,t[4]=-a*u,t[8]=g+p*o,t[1]=p+g*o,t[5]=a*h,t[9]=y-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let d=a*h,p=a*u,g=o*h,y=o*u;t[0]=l*h,t[4]=g*c-p,t[8]=d*c+y,t[1]=l*u,t[5]=y*c+d,t[9]=p*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let d=a*l,p=a*c,g=o*l,y=o*c;t[0]=l*h,t[4]=y-d*u,t[8]=g*u+p,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=p*u+g,t[10]=d-y*u}else if(e.order==="XZY"){let d=a*l,p=a*c,g=o*l,y=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+y,t[5]=a*h,t[9]=p*u-g,t[2]=g*u-p,t[6]=o*h,t[10]=y*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Zf,e,jf)}lookAt(e,t,n){let s=this.elements;return nn.subVectors(e,t),nn.lengthSq()===0&&(nn.z=1),nn.normalize(),ci.crossVectors(n,nn),ci.lengthSq()===0&&(Math.abs(n.z)===1?nn.x+=1e-4:nn.z+=1e-4,nn.normalize(),ci.crossVectors(n,nn)),ci.normalize(),la.crossVectors(nn,ci),s[0]=ci.x,s[4]=la.x,s[8]=nn.x,s[1]=ci.y,s[5]=la.y,s[9]=nn.y,s[2]=ci.z,s[6]=la.z,s[10]=nn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],p=n[13],g=n[2],y=n[6],m=n[10],f=n[14],S=n[3],_=n[7],v=n[11],C=n[15],T=s[0],A=s[4],I=s[8],w=s[12],x=s[1],R=s[5],L=s[9],U=s[13],N=s[2],O=s[6],z=s[10],J=s[14],H=s[3],ne=s[7],he=s[11],ye=s[15];return r[0]=a*T+o*x+l*N+c*H,r[4]=a*A+o*R+l*O+c*ne,r[8]=a*I+o*L+l*z+c*he,r[12]=a*w+o*U+l*J+c*ye,r[1]=h*T+u*x+d*N+p*H,r[5]=h*A+u*R+d*O+p*ne,r[9]=h*I+u*L+d*z+p*he,r[13]=h*w+u*U+d*J+p*ye,r[2]=g*T+y*x+m*N+f*H,r[6]=g*A+y*R+m*O+f*ne,r[10]=g*I+y*L+m*z+f*he,r[14]=g*w+y*U+m*J+f*ye,r[3]=S*T+_*x+v*N+C*H,r[7]=S*A+_*R+v*O+C*ne,r[11]=S*I+_*L+v*z+C*he,r[15]=S*w+_*U+v*J+C*ye,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],p=e[14],g=e[3],y=e[7],m=e[11],f=e[15];return g*(+r*l*u-s*c*u-r*o*d+n*c*d+s*o*p-n*l*p)+y*(+t*l*p-t*c*d+r*a*d-s*a*p+s*c*h-r*l*h)+m*(+t*c*u-t*o*p-r*a*u+n*a*p+r*o*h-n*c*h)+f*(-s*o*h-t*l*u+t*o*d+s*a*u-n*a*d+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],p=e[11],g=e[12],y=e[13],m=e[14],f=e[15],S=u*m*c-y*d*c+y*l*p-o*m*p-u*l*f+o*d*f,_=g*d*c-h*m*c-g*l*p+a*m*p+h*l*f-a*d*f,v=h*y*c-g*u*c+g*o*p-a*y*p-h*o*f+a*u*f,C=g*u*l-h*y*l-g*o*d+a*y*d+h*o*m-a*u*m,T=t*S+n*_+s*v+r*C;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/T;return e[0]=S*A,e[1]=(y*d*r-u*m*r-y*s*p+n*m*p+u*s*f-n*d*f)*A,e[2]=(o*m*r-y*l*r+y*s*c-n*m*c-o*s*f+n*l*f)*A,e[3]=(u*l*r-o*d*r-u*s*c+n*d*c+o*s*p-n*l*p)*A,e[4]=_*A,e[5]=(h*m*r-g*d*r+g*s*p-t*m*p-h*s*f+t*d*f)*A,e[6]=(g*l*r-a*m*r-g*s*c+t*m*c+a*s*f-t*l*f)*A,e[7]=(a*d*r-h*l*r+h*s*c-t*d*c-a*s*p+t*l*p)*A,e[8]=v*A,e[9]=(g*u*r-h*y*r-g*n*p+t*y*p+h*n*f-t*u*f)*A,e[10]=(a*y*r-g*o*r+g*n*c-t*y*c-a*n*f+t*o*f)*A,e[11]=(h*o*r-a*u*r-h*n*c+t*u*c+a*n*p-t*o*p)*A,e[12]=C*A,e[13]=(h*y*s-g*u*s+g*n*d-t*y*d-h*n*m+t*u*m)*A,e[14]=(g*o*s-a*y*s-g*n*l+t*y*l+a*n*m-t*o*m)*A,e[15]=(a*u*s-h*o*s+h*n*l-t*u*l-a*n*d+t*o*d)*A,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,d=r*c,p=r*h,g=r*u,y=a*h,m=a*u,f=o*u,S=l*c,_=l*h,v=l*u,C=n.x,T=n.y,A=n.z;return s[0]=(1-(y+f))*C,s[1]=(p+v)*C,s[2]=(g-_)*C,s[3]=0,s[4]=(p-v)*T,s[5]=(1-(d+f))*T,s[6]=(m+S)*T,s[7]=0,s[8]=(g+_)*A,s[9]=(m-S)*A,s[10]=(1-(d+y))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=hs.set(s[0],s[1],s[2]).length(),a=hs.set(s[4],s[5],s[6]).length(),o=hs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],xn.copy(this);let c=1/r,h=1/a,u=1/o;return xn.elements[0]*=c,xn.elements[1]*=c,xn.elements[2]*=c,xn.elements[4]*=h,xn.elements[5]*=h,xn.elements[6]*=h,xn.elements[8]*=u,xn.elements[9]*=u,xn.elements[10]*=u,t.setFromRotationMatrix(xn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=bn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-s),d=(t+e)/(t-e),p=(n+s)/(n-s),g,y;if(l)g=r/(a-r),y=a*r/(a-r);else if(o===bn)g=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===tr)g=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=bn,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-s),d=-(t+e)/(t-e),p=-(n+s)/(n-s),g,y;if(l)g=1/(a-r),y=a/(a-r);else if(o===bn)g=-2/(a-r),y=-(a+r)/(a-r);else if(o===tr)g=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},hs=new F,xn=new ft,Zf=new F(0,0,0),jf=new F(1,1,1),ci=new F,la=new F,nn=new F,kh=new ft,Bh=new jn,wn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(Je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Je(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Je(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Je(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return kh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(kh,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Bh.setFromEuler(this),this.setFromQuaternion(Bh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};wn.DEFAULT_ORDER="XYZ";var rr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Jf=0,zh=new F,us=new jn,Wn=new ft,ca=new F,qs=new F,Kf=new F,Qf=new jn,Vh=new F(1,0,0),Hh=new F(0,1,0),Gh=new F(0,0,1),Wh={type:"added"},ep={type:"removed"},ds={type:"childadded",child:null},Dl={type:"childremoved",child:null},Ft=class i extends Zn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Jf++}),this.uuid=Xi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new F,t=new wn,n=new jn,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ft},normalMatrix:{value:new Ye}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new rr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return us.setFromAxisAngle(e,t),this.quaternion.multiply(us),this}rotateOnWorldAxis(e,t){return us.setFromAxisAngle(e,t),this.quaternion.premultiply(us),this}rotateX(e){return this.rotateOnAxis(Vh,e)}rotateY(e){return this.rotateOnAxis(Hh,e)}rotateZ(e){return this.rotateOnAxis(Gh,e)}translateOnAxis(e,t){return zh.copy(e).applyQuaternion(this.quaternion),this.position.add(zh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Vh,e)}translateY(e){return this.translateOnAxis(Hh,e)}translateZ(e){return this.translateOnAxis(Gh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Wn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ca.copy(e):ca.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),qs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Wn.lookAt(qs,ca,this.up):Wn.lookAt(ca,qs,this.up),this.quaternion.setFromRotationMatrix(Wn),s&&(Wn.extractRotation(s.matrixWorld),us.setFromRotationMatrix(Wn),this.quaternion.premultiply(us.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Wh),ds.child=e,this.dispatchEvent(ds),ds.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ep),Dl.child=e,this.dispatchEvent(Dl),Dl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Wn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Wn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Wn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Wh),ds.child=e,this.dispatchEvent(ds),ds.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qs,e,Kf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qs,Qf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Ft.DEFAULT_UP=new F(0,1,0);Ft.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ft.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var _n=new F,Xn=new F,Ul=new F,qn=new F,fs=new F,ps=new F,Xh=new F,Nl=new F,Fl=new F,Ol=new F,kl=new pt,Bl=new pt,zl=new pt,di=class i{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),_n.subVectors(e,t),s.cross(_n);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){_n.subVectors(s,t),Xn.subVectors(n,t),Ul.subVectors(e,t);let a=_n.dot(_n),o=_n.dot(Xn),l=_n.dot(Ul),c=Xn.dot(Xn),h=Xn.dot(Ul),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,p=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-p-g,g,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,qn)===null?!1:qn.x>=0&&qn.y>=0&&qn.x+qn.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,qn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,qn.x),l.addScaledVector(a,qn.y),l.addScaledVector(o,qn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return kl.setScalar(0),Bl.setScalar(0),zl.setScalar(0),kl.fromBufferAttribute(e,t),Bl.fromBufferAttribute(e,n),zl.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(kl,r.x),a.addScaledVector(Bl,r.y),a.addScaledVector(zl,r.z),a}static isFrontFacing(e,t,n,s){return _n.subVectors(n,t),Xn.subVectors(e,t),_n.cross(Xn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _n.subVectors(this.c,this.b),Xn.subVectors(this.a,this.b),_n.cross(Xn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;fs.subVectors(s,n),ps.subVectors(r,n),Nl.subVectors(e,n);let l=fs.dot(Nl),c=ps.dot(Nl);if(l<=0&&c<=0)return t.copy(n);Fl.subVectors(e,s);let h=fs.dot(Fl),u=ps.dot(Fl);if(h>=0&&u<=h)return t.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(n).addScaledVector(fs,a);Ol.subVectors(e,r);let p=fs.dot(Ol),g=ps.dot(Ol);if(g>=0&&p<=g)return t.copy(r);let y=p*c-l*g;if(y<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(ps,o);let m=h*g-p*u;if(m<=0&&u-h>=0&&p-g>=0)return Xh.subVectors(r,s),o=(u-h)/(u-h+(p-g)),t.copy(s).addScaledVector(Xh,o);let f=1/(m+y+d);return a=y*f,o=d*f,t.copy(n).addScaledVector(fs,a).addScaledVector(ps,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},$u={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},hi={h:0,s:0,l:0},ha={h:0,s:0,l:0};function Vl(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ke=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=It){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,it.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=it.workingColorSpace){return this.r=e,this.g=t,this.b=n,it.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=it.workingColorSpace){if(e=Ac(e,1),t=Je(t,0,1),n=Je(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Vl(a,r,e+1/3),this.g=Vl(a,r,e),this.b=Vl(a,r,e-1/3)}return it.colorSpaceToWorking(this,s),this}setStyle(e,t=It){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=It){let n=$u[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=$n(e.r),this.g=$n(e.g),this.b=$n(e.b),this}copyLinearToSRGB(e){return this.r=xs(e.r),this.g=xs(e.g),this.b=xs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=It){return it.workingToColorSpace(zt.copy(this),e),Math.round(Je(zt.r*255,0,255))*65536+Math.round(Je(zt.g*255,0,255))*256+Math.round(Je(zt.b*255,0,255))}getHexString(e=It){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=it.workingColorSpace){it.workingToColorSpace(zt.copy(this),t);let n=zt.r,s=zt.g,r=zt.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=it.workingColorSpace){return it.workingToColorSpace(zt.copy(this),t),e.r=zt.r,e.g=zt.g,e.b=zt.b,e}getStyle(e=It){it.workingToColorSpace(zt.copy(this),e);let t=zt.r,n=zt.g,s=zt.b;return e!==It?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(hi),this.setHSL(hi.h+e,hi.s+t,hi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(hi),e.getHSL(ha);let n=js(hi.h,ha.h,t),s=js(hi.s,ha.s,t),r=js(hi.l,ha.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},zt=new Ke;Ke.NAMES=$u;var tp=0,Jn=class extends Zn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:tp++}),this.uuid=Xi(),this.name="",this.type="Material",this.blending=Ui,this.side=Yn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ea,this.blendDst=Ca,this.blendEquation=pi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ke(0,0,0),this.blendAlpha=0,this.depthFunc=Ni,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Kl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Li,this.stencilZFail=Li,this.stencilZPass=Li,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ui&&(n.blending=this.blending),this.side!==Yn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ea&&(n.blendSrc=this.blendSrc),this.blendDst!==Ca&&(n.blendDst=this.blendDst),this.blendEquation!==pi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ni&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Kl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Li&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Li&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Li&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},ki=class extends Jn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ke(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=fc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var St=new F,ua=new ve,np=0,rn=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:np++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ql,this.updateRanges=[],this.gpuType=Pn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ua.fromBufferAttribute(this,t),ua.applyMatrix3(e),this.setXY(t,ua.x,ua.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.applyMatrix3(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.applyMatrix4(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.applyNormalMatrix(e),this.setXYZ(t,St.x,St.y,St.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.transformDirection(e),this.setXYZ(t,St.x,St.y,St.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ys(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=qt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ys(t,this.array)),t}setX(e,t){return this.normalized&&(t=qt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ys(t,this.array)),t}setY(e,t){return this.normalized&&(t=qt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ys(t,this.array)),t}setZ(e,t){return this.normalized&&(t=qt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ys(t,this.array)),t}setW(e,t){return this.normalized&&(t=qt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=qt(t,this.array),n=qt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=qt(t,this.array),n=qt(n,this.array),s=qt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=qt(t,this.array),n=qt(n,this.array),s=qt(s,this.array),r=qt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ql&&(e.usage=this.usage),e}};var ar=class extends rn{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var or=class extends rn{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var mt=class extends rn{constructor(e,t,n){super(new Float32Array(e),t,n)}},ip=0,pn=new ft,Hl=new Ft,ms=new F,sn=new mi,$s=new mi,Rt=new F,Pt=class i extends Zn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ip++}),this.uuid=Xi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ec(e)?or:ar)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ye().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return pn.makeRotationFromQuaternion(e),this.applyMatrix4(pn),this}rotateX(e){return pn.makeRotationX(e),this.applyMatrix4(pn),this}rotateY(e){return pn.makeRotationY(e),this.applyMatrix4(pn),this}rotateZ(e){return pn.makeRotationZ(e),this.applyMatrix4(pn),this}translate(e,t,n){return pn.makeTranslation(e,t,n),this.applyMatrix4(pn),this}scale(e,t,n){return pn.makeScale(e,t,n),this.applyMatrix4(pn),this}lookAt(e){return Hl.lookAt(e),Hl.updateMatrix(),this.applyMatrix4(Hl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ms).negate(),this.translate(ms.x,ms.y,ms.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new mt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new mi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];sn.setFromBufferAttribute(r),this.morphTargetsRelative?(Rt.addVectors(this.boundingBox.min,sn.min),this.boundingBox.expandByPoint(Rt),Rt.addVectors(this.boundingBox.max,sn.max),this.boundingBox.expandByPoint(Rt)):(this.boundingBox.expandByPoint(sn.min),this.boundingBox.expandByPoint(sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let n=this.boundingSphere.center;if(sn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];$s.setFromBufferAttribute(o),this.morphTargetsRelative?(Rt.addVectors(sn.min,$s.min),sn.expandByPoint(Rt),Rt.addVectors(sn.max,$s.max),sn.expandByPoint(Rt)):(sn.expandByPoint($s.min),sn.expandByPoint($s.max))}sn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Rt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Rt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Rt.fromBufferAttribute(o,c),l&&(ms.fromBufferAttribute(e,c),Rt.add(ms)),s=Math.max(s,n.distanceToSquared(Rt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new rn(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let I=0;I<n.count;I++)o[I]=new F,l[I]=new F;let c=new F,h=new F,u=new F,d=new ve,p=new ve,g=new ve,y=new F,m=new F;function f(I,w,x){c.fromBufferAttribute(n,I),h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,x),d.fromBufferAttribute(r,I),p.fromBufferAttribute(r,w),g.fromBufferAttribute(r,x),h.sub(c),u.sub(c),p.sub(d),g.sub(d);let R=1/(p.x*g.y-g.x*p.y);isFinite(R)&&(y.copy(h).multiplyScalar(g.y).addScaledVector(u,-p.y).multiplyScalar(R),m.copy(u).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(R),o[I].add(y),o[w].add(y),o[x].add(y),l[I].add(m),l[w].add(m),l[x].add(m))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let I=0,w=S.length;I<w;++I){let x=S[I],R=x.start,L=x.count;for(let U=R,N=R+L;U<N;U+=3)f(e.getX(U+0),e.getX(U+1),e.getX(U+2))}let _=new F,v=new F,C=new F,T=new F;function A(I){C.fromBufferAttribute(s,I),T.copy(C);let w=o[I];_.copy(w),_.sub(C.multiplyScalar(C.dot(w))).normalize(),v.crossVectors(T,w);let R=v.dot(l[I])<0?-1:1;a.setXYZW(I,_.x,_.y,_.z,R)}for(let I=0,w=S.length;I<w;++I){let x=S[I],R=x.start,L=x.count;for(let U=R,N=R+L;U<N;U+=3)A(e.getX(U+0)),A(e.getX(U+1)),A(e.getX(U+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new rn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);let s=new F,r=new F,a=new F,o=new F,l=new F,c=new F,h=new F,u=new F;if(e)for(let d=0,p=e.count;d<p;d+=3){let g=e.getX(d+0),y=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,y),a.fromBufferAttribute(t,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,p=t.count;d<p;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Rt.fromBufferAttribute(e,t),Rt.normalize(),e.setXYZ(t,Rt.x,Rt.y,Rt.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),p=0,g=0;for(let y=0,m=l.length;y<m;y++){o.isInterleavedBufferAttribute?p=l[y]*o.data.stride+o.offset:p=l[y]*h;for(let f=0;f<h;f++)d[g++]=c[p++]}return new rn(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],p=e(d,n);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let p=c[u];h.push(p.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},qh=new ft,Ii=new sr,da=new Oi,$h=new F,fa=new F,pa=new F,ma=new F,Gl=new F,ga=new F,Yh=new F,va=new F,lt=class extends Ft{constructor(e=new Pt,t=new ki){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){ga.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Gl.fromBufferAttribute(u,e),a?ga.addScaledVector(Gl,h):ga.addScaledVector(Gl.sub(t),h))}t.add(ga)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),da.copy(n.boundingSphere),da.applyMatrix4(r),Ii.copy(e.ray).recast(e.near),!(da.containsPoint(Ii.origin)===!1&&(Ii.intersectSphere(da,$h)===null||Ii.origin.distanceToSquared($h)>(e.far-e.near)**2))&&(qh.copy(r).invert(),Ii.copy(e.ray).applyMatrix4(qh),!(n.boundingBox!==null&&Ii.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ii)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,y=d.length;g<y;g++){let m=d[g],f=a[m.materialIndex],S=Math.max(m.start,p.start),_=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let v=S,C=_;v<C;v+=3){let T=o.getX(v),A=o.getX(v+1),I=o.getX(v+2);s=ya(this,f,e,n,c,h,u,T,A,I),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),y=Math.min(o.count,p.start+p.count);for(let m=g,f=y;m<f;m+=3){let S=o.getX(m),_=o.getX(m+1),v=o.getX(m+2);s=ya(this,a,e,n,c,h,u,S,_,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,y=d.length;g<y;g++){let m=d[g],f=a[m.materialIndex],S=Math.max(m.start,p.start),_=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let v=S,C=_;v<C;v+=3){let T=v,A=v+1,I=v+2;s=ya(this,f,e,n,c,h,u,T,A,I),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),y=Math.min(l.count,p.start+p.count);for(let m=g,f=y;m<f;m+=3){let S=m,_=m+1,v=m+2;s=ya(this,a,e,n,c,h,u,S,_,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function sp(i,e,t,n,s,r,a,o){let l;if(e.side===Ot?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Yn,o),l===null)return null;va.copy(o),va.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(va);return c<t.near||c>t.far?null:{distance:c,point:va.clone(),object:i}}function ya(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,fa),i.getVertexPosition(l,pa),i.getVertexPosition(c,ma);let h=sp(i,e,t,n,fa,pa,ma,Yh);if(h){let u=new F;di.getBarycoord(Yh,fa,pa,ma,u),s&&(h.uv=di.getInterpolatedAttribute(s,o,l,c,u,new ve)),r&&(h.uv1=di.getInterpolatedAttribute(r,o,l,c,u,new ve)),a&&(h.normal=di.getInterpolatedAttribute(a,o,l,c,u,new F),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new F,materialIndex:0};di.getNormal(fa,pa,ma,d.normal),h.face=d,h.barycoord=u}return h}var gi=class i extends Pt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,p=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new mt(c,3)),this.setAttribute("normal",new mt(h,3)),this.setAttribute("uv",new mt(u,2));function g(y,m,f,S,_,v,C,T,A,I,w){let x=v/A,R=C/I,L=v/2,U=C/2,N=T/2,O=A+1,z=I+1,J=0,H=0,ne=new F;for(let he=0;he<z;he++){let ye=he*R-U;for(let Oe=0;Oe<O;Oe++){let j=Oe*x-L;ne[y]=j*S,ne[m]=ye*_,ne[f]=N,c.push(ne.x,ne.y,ne.z),ne[y]=0,ne[m]=0,ne[f]=T>0?1:-1,h.push(ne.x,ne.y,ne.z),u.push(Oe/A),u.push(1-he/I),J+=1}}for(let he=0;he<I;he++)for(let ye=0;ye<A;ye++){let Oe=d+ye+O*he,j=d+ye+O*(he+1),pe=d+(ye+1)+O*(he+1),Ve=d+(ye+1)+O*he;l.push(Oe,j,Ve),l.push(j,pe,Ve),H+=6}o.addGroup(p,H,w),p+=H,d+=J}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function qi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Gt(i){let e={};for(let t=0;t<i.length;t++){let n=qi(i[t]);for(let s in n)e[s]=n[s]}return e}function rp(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Cc(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:it.workingColorSpace}var Yu={clone:qi,merge:Gt},ap=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,op=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,bt=class extends Jn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ap,this.fragmentShader=op,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=qi(e.uniforms),this.uniformsGroups=rp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},lr=class extends Ft{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ui=new F,Zh=new ve,jh=new ve,Vt=class extends lr{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ws*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Zs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ws*2*Math.atan(Math.tan(Zs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ui.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ui.x,ui.y).multiplyScalar(-e/ui.z),ui.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ui.x,ui.y).multiplyScalar(-e/ui.z)}getViewSize(e,t){return this.getViewBounds(e,Zh,jh),t.subVectors(jh,Zh)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Zs*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},gs=-90,vs=1,Ua=class extends Ft{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Vt(gs,vs,e,t);s.layers=this.layers,this.add(s);let r=new Vt(gs,vs,e,t);r.layers=this.layers,this.add(r);let a=new Vt(gs,vs,e,t);a.layers=this.layers,this.add(a);let o=new Vt(gs,vs,e,t);o.layers=this.layers,this.add(o);let l=new Vt(gs,vs,e,t);l.layers=this.layers,this.add(l);let c=new Vt(gs,vs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===bn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===tr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=y,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,d,p),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},cr=class extends $t{constructor(e=[],t=Gi,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Na=class extends Yt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new cr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new gi(5,5,5),r=new bt({name:"CubemapFromEquirect",uniforms:qi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ot,blending:Kn});r.uniforms.tEquirect.value=t;let a=new lt(s,r),o=t.minFilter;return t.minFilter===In&&(t.minFilter=an),new Ua(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},Ht=class extends Ft{constructor(){super(),this.isGroup=!0,this.type="Group"}},lp={type:"move"},Ts=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ht,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ht,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ht,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let y of e.hand.values()){let m=t.getJointPose(y,n),f=this._getHandJoint(c,y);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,g=.005;c.inputState.pinching&&d>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(lp)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ht;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}};var vi=class extends Ft{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new wn,this.environmentIntensity=1,this.environmentRotation=new wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var hr=class extends $t{constructor(e=null,t=1,n=1,s,r,a,o,l,c=Kt,h=Kt,u,d){super(null,a,o,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Wl=new F,cp=new F,hp=new Ye,En=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Wl.subVectors(n,t).cross(cp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Wl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||hp.getNormalMatrix(e),s=this.coplanarPoint(Wl).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Pi=new Oi,up=new ve(.5,.5),xa=new F,As=class{constructor(e=new En,t=new En,n=new En,s=new En,r=new En,a=new En){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=bn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],p=r[7],g=r[8],y=r[9],m=r[10],f=r[11],S=r[12],_=r[13],v=r[14],C=r[15];if(s[0].setComponents(c-a,p-h,f-g,C-S).normalize(),s[1].setComponents(c+a,p+h,f+g,C+S).normalize(),s[2].setComponents(c+o,p+u,f+y,C+_).normalize(),s[3].setComponents(c-o,p-u,f-y,C-_).normalize(),n)s[4].setComponents(l,d,m,v).normalize(),s[5].setComponents(c-l,p-d,f-m,C-v).normalize();else if(s[4].setComponents(c-l,p-d,f-m,C-v).normalize(),t===bn)s[5].setComponents(c+l,p+d,f+m,C+v).normalize();else if(t===tr)s[5].setComponents(l,d,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Pi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Pi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Pi)}intersectsSprite(e){Pi.center.set(0,0,0);let t=up.distanceTo(e.center);return Pi.radius=.7071067811865476+t,Pi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Pi)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(xa.x=s.normal.x>0?e.max.x:e.min.x,xa.y=s.normal.y>0?e.max.y:e.min.y,xa.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(xa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Fa=class extends Jn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ke(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Jh=new ft,ec=new sr,_a=new Oi,ba=new F,ur=class extends Ft{constructor(e=new Pt,t=new Fa){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),_a.copy(n.boundingSphere),_a.applyMatrix4(s),_a.radius+=r,e.ray.intersectsSphere(_a)===!1)return;Jh.copy(s).invert(),ec.copy(e.ray).applyMatrix4(Jh);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let g=d,y=p;g<y;g++){let m=c.getX(g);ba.fromBufferAttribute(u,m),Kh(ba,m,l,s,e,t,this)}}else{let d=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let g=d,y=p;g<y;g++)ba.fromBufferAttribute(u,g),Kh(ba,g,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Kh(i,e,t,n,s,r,a){let o=ec.distanceSqToPoint(i);if(o<t){let l=new F;ec.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var dr=class extends $t{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},fr=class extends $t{constructor(e,t,n=bi,s,r,a,o=Kt,l=Kt,c,h=bs,u=1){if(h!==bs&&h!==Us)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ss(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},pr=class extends $t{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var yi=class i extends Pt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],p=[],g=0,y=[],m=n/2,f=0;S(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new mt(u,3)),this.setAttribute("normal",new mt(d,3)),this.setAttribute("uv",new mt(p,2));function S(){let v=new F,C=new F,T=0,A=(t-e)/n;for(let I=0;I<=r;I++){let w=[],x=I/r,R=x*(t-e)+e;for(let L=0;L<=s;L++){let U=L/s,N=U*l+o,O=Math.sin(N),z=Math.cos(N);C.x=R*O,C.y=-x*n+m,C.z=R*z,u.push(C.x,C.y,C.z),v.set(O,A,z).normalize(),d.push(v.x,v.y,v.z),p.push(U,1-x),w.push(g++)}y.push(w)}for(let I=0;I<s;I++)for(let w=0;w<r;w++){let x=y[w][I],R=y[w+1][I],L=y[w+1][I+1],U=y[w][I+1];(e>0||w!==0)&&(h.push(x,R,U),T+=3),(t>0||w!==r-1)&&(h.push(R,L,U),T+=3)}c.addGroup(f,T,0),f+=T}function _(v){let C=g,T=new ve,A=new F,I=0,w=v===!0?e:t,x=v===!0?1:-1;for(let L=1;L<=s;L++)u.push(0,m*x,0),d.push(0,x,0),p.push(.5,.5),g++;let R=g;for(let L=0;L<=s;L++){let N=L/s*l+o,O=Math.cos(N),z=Math.sin(N);A.x=w*z,A.y=m*x,A.z=w*O,u.push(A.x,A.y,A.z),d.push(0,x,0),T.x=O*.5+.5,T.y=z*.5*x+.5,p.push(T.x,T.y),g++}for(let L=0;L<s;L++){let U=C+L,N=R+L;v===!0?h.push(N,N+1,U):h.push(N+1,N,U),I+=3}c.addGroup(f,I,v===!0?1:2),f+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var on=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,p=(a-h)/d;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new ve:new F);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new F,s=[],r=[],a=[],o=new F,l=new ft;for(let p=0;p<=e;p++){let g=p/e;s[p]=this.getTangentAt(g,new F)}r[0]=new F,a[0]=new F;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(Je(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,g))}a[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(Je(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(p=-p);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],p*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Es=class extends on{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new ve){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,p=c-this.aY;l=d*h-p*u+this.aX,c=d*u+p*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Oa=class extends Es{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Rc(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,p*=h,s(a,o,d,p)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var wa=new F,Xl=new Rc,ql=new Rc,$l=new Rc,ka=class extends on{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new F){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(wa.subVectors(s[0],s[1]).add(s[0]),c=wa);let u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(wa.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=wa),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),p),y=Math.pow(u.distanceToSquared(d),p),m=Math.pow(d.distanceToSquared(h),p);y<1e-4&&(y=1),g<1e-4&&(g=y),m<1e-4&&(m=y),Xl.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,y,m),ql.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,y,m),$l.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,y,m)}else this.curveType==="catmullrom"&&(Xl.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),ql.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),$l.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Xl.calc(l),ql.calc(l),$l.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new F().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Qh(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function dp(i,e){let t=1-i;return t*t*e}function fp(i,e){return 2*(1-i)*i*e}function pp(i,e){return i*i*e}function Js(i,e,t,n){return dp(i,e)+fp(i,t)+pp(i,n)}function mp(i,e){let t=1-i;return t*t*t*e}function gp(i,e){let t=1-i;return 3*t*t*i*e}function vp(i,e){return 3*(1-i)*i*i*e}function yp(i,e){return i*i*i*e}function Ks(i,e,t,n,s){return mp(i,e)+gp(i,t)+vp(i,n)+yp(i,s)}var mr=class extends on{constructor(e=new ve,t=new ve,n=new ve,s=new ve){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new ve){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ks(e,s.x,r.x,a.x,o.x),Ks(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ba=class extends on{constructor(e=new F,t=new F,n=new F,s=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ks(e,s.x,r.x,a.x,o.x),Ks(e,s.y,r.y,a.y,o.y),Ks(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},gr=class extends on{constructor(e=new ve,t=new ve){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ve){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ve){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},za=class extends on{constructor(e=new F,t=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new F){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new F){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},vr=class extends on{constructor(e=new ve,t=new ve,n=new ve){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ve){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Js(e,s.x,r.x,a.x),Js(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Va=class extends on{constructor(e=new F,t=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Js(e,s.x,r.x,a.x),Js(e,s.y,r.y,a.y),Js(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},yr=class extends on{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ve){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(Qh(o,l.x,c.x,h.x,u.x),Qh(o,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new ve().fromArray(s))}return this}},tc=Object.freeze({__proto__:null,ArcCurve:Oa,CatmullRomCurve3:ka,CubicBezierCurve:mr,CubicBezierCurve3:Ba,EllipseCurve:Es,LineCurve:gr,LineCurve3:za,QuadraticBezierCurve:vr,QuadraticBezierCurve3:Va,SplineCurve:yr}),Ha=class extends on{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new tc[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new tc[s.type]().fromJSON(s))}return this}},xr=class extends Ha{constructor(e){super(),this.type="Path",this.currentPoint=new ve,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new gr(this.currentPoint.clone(),new ve(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new vr(this.currentPoint.clone(),new ve(e,t),new ve(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){let o=new mr(this.currentPoint.clone(),new ve(e,t),new ve(n,s),new ve(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new yr(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,s,r,a,o,l),this}absellipse(e,t,n,s,r,a,o,l){let c=new Es(e,t,n,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Cs=class extends xr{constructor(e){super(e),this.uuid=Xi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new xr().fromJSON(s))}return this}};function xp(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=Zu(i,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=Sp(i,e,r,t)),i.length>80*t){o=1/0,l=1/0;let h=-1/0,u=-1/0;for(let d=t;d<s;d+=t){let p=i[d],g=i[d+1];p<o&&(o=p),g<l&&(l=g),p>h&&(h=p),g>u&&(u=g)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return _r(r,a,t,o,l,c,0),a}function Zu(i,e,t,n,s){let r;if(s===Np(i,e,t,n)>0)for(let a=e;a<t;a+=n)r=eu(a/n|0,i[a],i[a+1],r);else for(let a=t-n;a>=e;a-=n)r=eu(a/n|0,i[a],i[a+1],r);return r&&Rs(r,r.next)&&(wr(r),r=r.next),r}function Bi(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Rs(t,t.next)||xt(t.prev,t,t.next)===0)){if(wr(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function _r(i,e,t,n,s,r,a){if(!i)return;!a&&r&&Rp(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?bp(i,n,s,r):_p(i)){e.push(l.i,i.i,c.i),wr(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=wp(Bi(i),e),_r(i,e,t,n,s,r,2)):a===2&&Mp(i,e,t,n,s,r):_r(Bi(i),e,t,n,s,r,1);break}}}function _p(i){let e=i.prev,t=i,n=i.next;if(xt(e,t,n)>=0)return!1;let s=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=Math.min(s,r,a),u=Math.min(o,l,c),d=Math.max(s,r,a),p=Math.max(o,l,c),g=n.next;for(;g!==e;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=p&&Ys(s,o,r,l,a,c,g.x,g.y)&&xt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function bp(i,e,t,n){let s=i.prev,r=i,a=i.next;if(xt(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,d=a.y,p=Math.min(o,l,c),g=Math.min(h,u,d),y=Math.max(o,l,c),m=Math.max(h,u,d),f=nc(p,g,e,t,n),S=nc(y,m,e,t,n),_=i.prevZ,v=i.nextZ;for(;_&&_.z>=f&&v&&v.z<=S;){if(_.x>=p&&_.x<=y&&_.y>=g&&_.y<=m&&_!==s&&_!==a&&Ys(o,h,l,u,c,d,_.x,_.y)&&xt(_.prev,_,_.next)>=0||(_=_.prevZ,v.x>=p&&v.x<=y&&v.y>=g&&v.y<=m&&v!==s&&v!==a&&Ys(o,h,l,u,c,d,v.x,v.y)&&xt(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;_&&_.z>=f;){if(_.x>=p&&_.x<=y&&_.y>=g&&_.y<=m&&_!==s&&_!==a&&Ys(o,h,l,u,c,d,_.x,_.y)&&xt(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;v&&v.z<=S;){if(v.x>=p&&v.x<=y&&v.y>=g&&v.y<=m&&v!==s&&v!==a&&Ys(o,h,l,u,c,d,v.x,v.y)&&xt(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function wp(i,e){let t=i;do{let n=t.prev,s=t.next.next;!Rs(n,s)&&Ju(n,t,t.next,s)&&br(n,s)&&br(s,n)&&(e.push(n.i,t.i,s.i),wr(t),wr(t.next),t=i=s),t=t.next}while(t!==i);return Bi(t)}function Mp(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Lp(a,o)){let l=Ku(a,o);a=Bi(a,a.next),l=Bi(l,l.next),_r(a,e,t,n,s,r,0),_r(l,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function Sp(i,e,t,n){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*n,l=r<a-1?e[r+1]*n:i.length,c=Zu(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(Pp(c))}s.sort(Tp);for(let r=0;r<s.length;r++)t=Ap(s[r],t);return t}function Tp(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function Ap(i,e){let t=Ep(i,e);if(!t)return e;let n=Ku(t,i);return Bi(n,n.next),Bi(t,t.next)}function Ep(i,e){let t=e,n=i.x,s=i.y,r=-1/0,a;if(Rs(i,t))return t;do{if(Rs(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,a=t.x<t.next.x?t:t.next,u===n))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;t=a;do{if(n>=t.x&&t.x>=l&&n!==t.x&&ju(s<c?n:r,s,l,c,s<c?r:n,s,t.x,t.y)){let u=Math.abs(s-t.y)/(n-t.x);br(t,i)&&(u<h||u===h&&(t.x>a.x||t.x===a.x&&Cp(a,t)))&&(a=t,h=u)}t=t.next}while(t!==o);return a}function Cp(i,e){return xt(i.prev,i,e.prev)<0&&xt(e.next,i,i.next)<0}function Rp(i,e,t,n){let s=i;do s.z===0&&(s.z=nc(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Ip(s)}function Ip(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let a=n,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,t*=2}while(e>1);return i}function nc(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function Pp(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function ju(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function Ys(i,e,t,n,s,r,a,o){return!(i===a&&e===o)&&ju(i,e,t,n,s,r,a,o)}function Lp(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!Dp(i,e)&&(br(i,e)&&br(e,i)&&Up(i,e)&&(xt(i.prev,i,e.prev)||xt(i,e.prev,e))||Rs(i,e)&&xt(i.prev,i,i.next)>0&&xt(e.prev,e,e.next)>0)}function xt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Rs(i,e){return i.x===e.x&&i.y===e.y}function Ju(i,e,t,n){let s=Sa(xt(i,e,t)),r=Sa(xt(i,e,n)),a=Sa(xt(t,n,i)),o=Sa(xt(t,n,e));return!!(s!==r&&a!==o||s===0&&Ma(i,t,e)||r===0&&Ma(i,n,e)||a===0&&Ma(t,i,n)||o===0&&Ma(t,e,n))}function Ma(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Sa(i){return i>0?1:i<0?-1:0}function Dp(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Ju(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function br(i,e){return xt(i.prev,i,i.next)<0?xt(i,e,i.next)>=0&&xt(i,i.prev,e)>=0:xt(i,e,i.prev)<0||xt(i,i.next,e)<0}function Up(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Ku(i,e){let t=ic(i.i,i.x,i.y),n=ic(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function eu(i,e,t,n){let s=ic(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function wr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function ic(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Np(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var sc=class{static triangulate(e,t,n=2){return xp(e,t,n)}},Di=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];tu(e),nu(n,e);let a=e.length;t.forEach(tu);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,nu(n,t[l]);let o=sc.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function tu(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function nu(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Mr=class i extends Pt{constructor(e=new Cs([new ve(.5,.5),new ve(-.5,.5),new ve(-.5,-.5),new ve(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new mt(s,3)),this.setAttribute("uv",new mt(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:p-.1,y=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3,f=t.extrudePath,S=t.UVGenerator!==void 0?t.UVGenerator:Fp,_,v=!1,C,T,A,I;f&&(_=f.getSpacedPoints(h),v=!0,d=!1,C=f.computeFrenetFrames(h,!1),T=new F,A=new F,I=new F),d||(m=0,p=0,g=0,y=0);let w=o.extractPoints(c),x=w.shape,R=w.holes;if(!Di.isClockWise(x)){x=x.reverse();for(let ee=0,K=R.length;ee<K;ee++){let Z=R[ee];Di.isClockWise(Z)&&(R[ee]=Z.reverse())}}function U(ee){let Z=10000000000000001e-36,Y=ee[0];for(let de=1;de<=ee.length;de++){let re=de%ee.length,fe=ee[re],We=fe.x-Y.x,Se=fe.y-Y.y,E=We*We+Se*Se,b=Math.max(Math.abs(fe.x),Math.abs(fe.y),Math.abs(Y.x),Math.abs(Y.y)),V=Z*b*b;if(E<=V){ee.splice(re,1),de--;continue}Y=fe}}U(x),R.forEach(U);let N=R.length,O=x;for(let ee=0;ee<N;ee++){let K=R[ee];x=x.concat(K)}function z(ee,K,Z){return K||console.error("THREE.ExtrudeGeometry: vec does not exist"),ee.clone().addScaledVector(K,Z)}let J=x.length;function H(ee,K,Z){let Y,de,re,fe=ee.x-K.x,We=ee.y-K.y,Se=Z.x-ee.x,E=Z.y-ee.y,b=fe*fe+We*We,V=fe*E-We*Se;if(Math.abs(V)>Number.EPSILON){let X=Math.sqrt(b),ie=Math.sqrt(Se*Se+E*E),$=K.x-We/X,De=K.y+fe/X,ue=Z.x-E/ie,Ie=Z.y+Se/ie,Pe=((ue-$)*E-(Ie-De)*Se)/(fe*E-We*Se);Y=$+fe*Pe-ee.x,de=De+We*Pe-ee.y;let ae=Y*Y+de*de;if(ae<=2)return new ve(Y,de);re=Math.sqrt(ae/2)}else{let X=!1;fe>Number.EPSILON?Se>Number.EPSILON&&(X=!0):fe<-Number.EPSILON?Se<-Number.EPSILON&&(X=!0):Math.sign(We)===Math.sign(E)&&(X=!0),X?(Y=-We,de=fe,re=Math.sqrt(b)):(Y=fe,de=We,re=Math.sqrt(b/2))}return new ve(Y/re,de/re)}let ne=[];for(let ee=0,K=O.length,Z=K-1,Y=ee+1;ee<K;ee++,Z++,Y++)Z===K&&(Z=0),Y===K&&(Y=0),ne[ee]=H(O[ee],O[Z],O[Y]);let he=[],ye,Oe=ne.concat();for(let ee=0,K=N;ee<K;ee++){let Z=R[ee];ye=[];for(let Y=0,de=Z.length,re=de-1,fe=Y+1;Y<de;Y++,re++,fe++)re===de&&(re=0),fe===de&&(fe=0),ye[Y]=H(Z[Y],Z[re],Z[fe]);he.push(ye),Oe=Oe.concat(ye)}let j;if(m===0)j=Di.triangulateShape(O,R);else{let ee=[],K=[];for(let Z=0;Z<m;Z++){let Y=Z/m,de=p*Math.cos(Y*Math.PI/2),re=g*Math.sin(Y*Math.PI/2)+y;for(let fe=0,We=O.length;fe<We;fe++){let Se=z(O[fe],ne[fe],re);Ee(Se.x,Se.y,-de),Y===0&&ee.push(Se)}for(let fe=0,We=N;fe<We;fe++){let Se=R[fe];ye=he[fe];let E=[];for(let b=0,V=Se.length;b<V;b++){let X=z(Se[b],ye[b],re);Ee(X.x,X.y,-de),Y===0&&E.push(X)}Y===0&&K.push(E)}}j=Di.triangulateShape(ee,K)}let pe=j.length,Ve=g+y;for(let ee=0;ee<J;ee++){let K=d?z(x[ee],Oe[ee],Ve):x[ee];v?(A.copy(C.normals[0]).multiplyScalar(K.x),T.copy(C.binormals[0]).multiplyScalar(K.y),I.copy(_[0]).add(A).add(T),Ee(I.x,I.y,I.z)):Ee(K.x,K.y,0)}for(let ee=1;ee<=h;ee++)for(let K=0;K<J;K++){let Z=d?z(x[K],Oe[K],Ve):x[K];v?(A.copy(C.normals[ee]).multiplyScalar(Z.x),T.copy(C.binormals[ee]).multiplyScalar(Z.y),I.copy(_[ee]).add(A).add(T),Ee(I.x,I.y,I.z)):Ee(Z.x,Z.y,u/h*ee)}for(let ee=m-1;ee>=0;ee--){let K=ee/m,Z=p*Math.cos(K*Math.PI/2),Y=g*Math.sin(K*Math.PI/2)+y;for(let de=0,re=O.length;de<re;de++){let fe=z(O[de],ne[de],Y);Ee(fe.x,fe.y,u+Z)}for(let de=0,re=R.length;de<re;de++){let fe=R[de];ye=he[de];for(let We=0,Se=fe.length;We<Se;We++){let E=z(fe[We],ye[We],Y);v?Ee(E.x,E.y+_[h-1].y,_[h-1].x+Z):Ee(E.x,E.y,u+Z)}}}q(),Q();function q(){let ee=s.length/3;if(d){let K=0,Z=J*K;for(let Y=0;Y<pe;Y++){let de=j[Y];we(de[2]+Z,de[1]+Z,de[0]+Z)}K=h+m*2,Z=J*K;for(let Y=0;Y<pe;Y++){let de=j[Y];we(de[0]+Z,de[1]+Z,de[2]+Z)}}else{for(let K=0;K<pe;K++){let Z=j[K];we(Z[2],Z[1],Z[0])}for(let K=0;K<pe;K++){let Z=j[K];we(Z[0]+J*h,Z[1]+J*h,Z[2]+J*h)}}n.addGroup(ee,s.length/3-ee,0)}function Q(){let ee=s.length/3,K=0;ge(O,K),K+=O.length;for(let Z=0,Y=R.length;Z<Y;Z++){let de=R[Z];ge(de,K),K+=de.length}n.addGroup(ee,s.length/3-ee,1)}function ge(ee,K){let Z=ee.length;for(;--Z>=0;){let Y=Z,de=Z-1;de<0&&(de=ee.length-1);for(let re=0,fe=h+m*2;re<fe;re++){let We=J*re,Se=J*(re+1),E=K+Y+We,b=K+de+We,V=K+de+Se,X=K+Y+Se;$e(E,b,V,X)}}}function Ee(ee,K,Z){l.push(ee),l.push(K),l.push(Z)}function we(ee,K,Z){tt(ee),tt(K),tt(Z);let Y=s.length/3,de=S.generateTopUV(n,s,Y-3,Y-2,Y-1);P(de[0]),P(de[1]),P(de[2])}function $e(ee,K,Z,Y){tt(ee),tt(K),tt(Y),tt(K),tt(Z),tt(Y);let de=s.length/3,re=S.generateSideWallUV(n,s,de-6,de-3,de-2,de-1);P(re[0]),P(re[1]),P(re[3]),P(re[1]),P(re[2]),P(re[3])}function tt(ee){s.push(l[ee*3+0]),s.push(l[ee*3+1]),s.push(l[ee*3+2])}function P(ee){r.push(ee.x),r.push(ee.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Op(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];n.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new tc[s.type]().fromJSON(s)),new i(n,e.options)}},Fp={generateTopUV:function(i,e,t,n,s){let r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[s*3],h=e[s*3+1];return[new ve(r,a),new ve(o,l),new ve(c,h)]},generateSideWallUV:function(i,e,t,n,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],u=e[n*3+2],d=e[s*3],p=e[s*3+1],g=e[s*3+2],y=e[r*3],m=e[r*3+1],f=e[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new ve(a,1-l),new ve(c,1-u),new ve(d,1-g),new ve(y,1-f)]:[new ve(o,1-l),new ve(h,1-u),new ve(p,1-g),new ve(m,1-f)]}};function Op(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var Qt=class i extends Pt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=e/o,d=t/l,p=[],g=[],y=[],m=[];for(let f=0;f<h;f++){let S=f*d-a;for(let _=0;_<c;_++){let v=_*u-r;g.push(v,-S,0),y.push(0,0,1),m.push(_/o),m.push(1-f/l)}}for(let f=0;f<l;f++)for(let S=0;S<o;S++){let _=S+c*f,v=S+c*(f+1),C=S+1+c*(f+1),T=S+1+c*f;p.push(_,v,T),p.push(v,C,T)}this.setIndex(p),this.setAttribute("position",new mt(g,3)),this.setAttribute("normal",new mt(y,3)),this.setAttribute("uv",new mt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var zi=class i extends Pt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new F,d=new F,p=[],g=[],y=[],m=[];for(let f=0;f<=n;f++){let S=[],_=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&l===Math.PI&&(v=-.5/t);for(let C=0;C<=t;C++){let T=C/t;u.x=-e*Math.cos(s+T*r)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(s+T*r)*Math.sin(a+_*o),g.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),m.push(T+v,1-_),S.push(c++)}h.push(S)}for(let f=0;f<n;f++)for(let S=0;S<t;S++){let _=h[f][S+1],v=h[f][S],C=h[f+1][S],T=h[f+1][S+1];(f!==0||a>0)&&p.push(_,v,T),(f!==n-1||l<Math.PI)&&p.push(v,C,T)}this.setIndex(p),this.setAttribute("position",new mt(g,3)),this.setAttribute("normal",new mt(y,3)),this.setAttribute("uv",new mt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Cn=class extends Jn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ke(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ke(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Mc,this.normalScale=new ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Ga=class extends Jn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Nu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Wa=class extends Jn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ta(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function kp(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Vi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Xa=class extends Vi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Zl,endingEnd:Zl}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case jl:r=e,o=2*t-n;break;case Jl:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case jl:a=e,l=2*n-t;break;case Jl:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,g=(n-t)/(s-t),y=g*g,m=y*g,f=-d*m+2*d*y-d*g,S=(1+d)*m+(-1.5-2*d)*y+(-.5+d)*g+1,_=(-1-p)*m+(1.5+p)*y+.5*g,v=p*m-p*y;for(let C=0;C!==o;++C)r[C]=f*a[h+C]+S*a[c+C]+_*a[l+C]+v*a[u+C];return r}},qa=class extends Vi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(s-t),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},$a=class extends Vi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},ln=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ta(t,this.TimeBufferType),this.values=Ta(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ta(e.times,Array),values:Ta(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new $a(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new qa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Xa(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Qs:t=this.InterpolantFactoryMethodDiscrete;break;case Ia:t=this.InterpolantFactoryMethodLinear;break;case Aa:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Qs;case this.InterpolantFactoryMethodLinear:return Ia;case this.InterpolantFactoryMethodSmooth:return Aa}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&kp(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Aa,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*n,d=u-n,p=u+n;for(let g=0;g!==n;++g){let y=t[u+g];if(y!==t[d+g]||y!==t[p+g]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*n,d=a*n;for(let p=0;p!==n;++p)t[d+p]=t[u+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};ln.prototype.ValueTypeName="";ln.prototype.TimeBufferType=Float32Array;ln.prototype.ValueBufferType=Float32Array;ln.prototype.DefaultInterpolation=Ia;var xi=class extends ln{constructor(e,t,n){super(e,t,n)}};xi.prototype.ValueTypeName="bool";xi.prototype.ValueBufferType=Array;xi.prototype.DefaultInterpolation=Qs;xi.prototype.InterpolantFactoryMethodLinear=void 0;xi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ya=class extends ln{constructor(e,t,n,s){super(e,t,n,s)}};Ya.prototype.ValueTypeName="color";var Za=class extends ln{constructor(e,t,n,s){super(e,t,n,s)}};Za.prototype.ValueTypeName="number";var ja=class extends Vi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)jn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Sr=class extends ln{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new ja(this.times,this.values,this.getValueSize(),e)}};Sr.prototype.ValueTypeName="quaternion";Sr.prototype.InterpolantFactoryMethodSmooth=void 0;var _i=class extends ln{constructor(e,t,n){super(e,t,n)}};_i.prototype.ValueTypeName="string";_i.prototype.ValueBufferType=Array;_i.prototype.DefaultInterpolation=Qs;_i.prototype.InterpolantFactoryMethodLinear=void 0;_i.prototype.InterpolantFactoryMethodSmooth=void 0;var Ja=class extends ln{constructor(e,t,n,s){super(e,t,n,s)}};Ja.prototype.ValueTypeName="vector";var Ka=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let p=c[u],g=c[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Qu=new Ka,Qa=class{constructor(e){this.manager=e!==void 0?e:Qu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Qa.DEFAULT_MATERIAL_NAME="__DEFAULT";var Tr=class extends Ft{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ke(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Ar=class extends Tr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ft.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ke(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Yl=new ft,iu=new F,su=new F,rc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ve(512,512),this.mapType=Mn,this.map=null,this.mapPass=null,this.matrix=new ft,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new As,this._frameExtents=new ve(1,1),this._viewportCount=1,this._viewports=[new pt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;iu.setFromMatrixPosition(e.matrixWorld),t.position.copy(iu),su.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(su),t.updateMatrixWorld(),Yl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Yl,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Yl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Hi=class extends lr{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ac=class extends rc{constructor(){super(new Hi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Is=class extends Tr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ft.DEFAULT_UP),this.updateMatrix(),this.target=new Ft,this.shadow=new ac}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var eo=class extends Vt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Ic="\\[\\]\\.:\\/",Bp=new RegExp("["+Ic+"]","g"),Pc="[^"+Ic+"]",zp="[^"+Ic.replace("\\.","")+"]",Vp=/((?:WC+[\/:])*)/.source.replace("WC",Pc),Hp=/(WCOD+)?/.source.replace("WCOD",zp),Gp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Pc),Wp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Pc),Xp=new RegExp("^"+Vp+Hp+Gp+Wp+"$"),qp=["material","materials","bones","map"],oc=class{constructor(e,t,n){let s=n||dt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},dt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Bp,"")}static parseTrackName(e){let t=Xp.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);qp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};dt.Composite=oc;dt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};dt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};dt.prototype.GetterByBindingType=[dt.prototype._getValue_direct,dt.prototype._getValue_array,dt.prototype._getValue_arrayElement,dt.prototype._getValue_toArray];dt.prototype.SetterByBindingTypeAndVersioning=[[dt.prototype._setValue_direct,dt.prototype._setValue_direct_setNeedsUpdate,dt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[dt.prototype._setValue_array,dt.prototype._setValue_array_setNeedsUpdate,dt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[dt.prototype._setValue_arrayElement,dt.prototype._setValue_arrayElement_setNeedsUpdate,dt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[dt.prototype._setValue_fromArray,dt.prototype._setValue_fromArray_setNeedsUpdate,dt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Px=new Float32Array(1);function Lc(i,e,t,n){let s=$p(n);switch(t){case xc:return i*e;case bc:return i*e/s.components*s.byteLength;case go:return i*e/s.components*s.byteLength;case wc:return i*e*2/s.components*s.byteLength;case vo:return i*e*2/s.components*s.byteLength;case _c:return i*e*3/s.components*s.byteLength;case mn:return i*e*4/s.components*s.byteLength;case yo:return i*e*4/s.components*s.byteLength;case Rr:case Ir:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Pr:case Lr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case _o:case wo:return Math.max(i,16)*Math.max(e,8)/4;case xo:case bo:return Math.max(i,8)*Math.max(e,8)/2;case Mo:case So:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case To:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ao:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Eo:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Co:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Ro:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Io:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Po:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Lo:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Do:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Uo:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case No:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Fo:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Oo:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case ko:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Bo:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case zo:case Vo:case Ho:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Go:case Wo:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Xo:case qo:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function $p(i){switch(i){case Mn:case mc:return{byteLength:1,components:1};case Ps:case gc:case Ls:return{byteLength:2,components:1};case po:case mo:return{byteLength:2,components:4};case bi:case fo:case Pn:return{byteLength:4,components:1};case vc:case yc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Md(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Zp(i){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),o.onUploadCallback();let p;if(c instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=i.SHORT;else if(c instanceof Uint32Array)p=i.UNSIGNED_INT;else if(c instanceof Int32Array)p=i.INT;else if(c instanceof Int8Array)p=i.BYTE;else if(c instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((p,g)=>p.start-g.start);let d=0;for(let p=1;p<u.length;p++){let g=u[d],y=u[p];y.start<=g.start+g.count+1?g.count=Math.max(g.count,y.start+y.count-g.start):(++d,u[d]=y)}u.length=d+1;for(let p=0,g=u.length;p<g;p++){let y=u[p];i.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var jp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Jp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Kp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Qp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,em=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,tm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,nm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,im=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,sm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,rm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,am=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,om=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,lm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,cm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,hm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,um=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,dm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,fm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,pm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,mm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,gm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,vm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,ym=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,xm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,_m=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,bm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,wm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Mm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Sm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Tm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Am="gl_FragColor = linearToOutputTexel( gl_FragColor );",Em=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Cm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Rm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Im=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Pm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Lm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Dm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Um=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Nm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Fm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Om=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,km=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Bm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,zm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Vm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Hm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Gm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Wm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Xm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,qm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,$m=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ym=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Zm=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,jm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Jm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Km=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Qm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,eg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,tg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ng=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ig=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,sg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,rg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ag=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,og=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,lg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,cg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,hg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ug=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,dg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,fg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,pg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,mg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,gg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,vg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,yg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,xg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,_g=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,bg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,wg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Mg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Sg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Tg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ag=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Eg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Cg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Rg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ig=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Pg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Lg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Dg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ug=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Ng=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Fg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Og=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,kg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Bg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,zg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Vg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Hg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Gg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Wg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Xg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,qg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,$g=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Yg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Zg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,jg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Kg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Qg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,e0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,t0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,n0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,i0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,s0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,r0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,a0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,o0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,l0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,c0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,h0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,u0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,d0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,f0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,p0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,m0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,g0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,v0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,y0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,x0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,_0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,b0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,w0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,M0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,S0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,T0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,A0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,E0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,C0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,je={alphahash_fragment:jp,alphahash_pars_fragment:Jp,alphamap_fragment:Kp,alphamap_pars_fragment:Qp,alphatest_fragment:em,alphatest_pars_fragment:tm,aomap_fragment:nm,aomap_pars_fragment:im,batching_pars_vertex:sm,batching_vertex:rm,begin_vertex:am,beginnormal_vertex:om,bsdfs:lm,iridescence_fragment:cm,bumpmap_pars_fragment:hm,clipping_planes_fragment:um,clipping_planes_pars_fragment:dm,clipping_planes_pars_vertex:fm,clipping_planes_vertex:pm,color_fragment:mm,color_pars_fragment:gm,color_pars_vertex:vm,color_vertex:ym,common:xm,cube_uv_reflection_fragment:_m,defaultnormal_vertex:bm,displacementmap_pars_vertex:wm,displacementmap_vertex:Mm,emissivemap_fragment:Sm,emissivemap_pars_fragment:Tm,colorspace_fragment:Am,colorspace_pars_fragment:Em,envmap_fragment:Cm,envmap_common_pars_fragment:Rm,envmap_pars_fragment:Im,envmap_pars_vertex:Pm,envmap_physical_pars_fragment:Hm,envmap_vertex:Lm,fog_vertex:Dm,fog_pars_vertex:Um,fog_fragment:Nm,fog_pars_fragment:Fm,gradientmap_pars_fragment:Om,lightmap_pars_fragment:km,lights_lambert_fragment:Bm,lights_lambert_pars_fragment:zm,lights_pars_begin:Vm,lights_toon_fragment:Gm,lights_toon_pars_fragment:Wm,lights_phong_fragment:Xm,lights_phong_pars_fragment:qm,lights_physical_fragment:$m,lights_physical_pars_fragment:Ym,lights_fragment_begin:Zm,lights_fragment_maps:jm,lights_fragment_end:Jm,logdepthbuf_fragment:Km,logdepthbuf_pars_fragment:Qm,logdepthbuf_pars_vertex:eg,logdepthbuf_vertex:tg,map_fragment:ng,map_pars_fragment:ig,map_particle_fragment:sg,map_particle_pars_fragment:rg,metalnessmap_fragment:ag,metalnessmap_pars_fragment:og,morphinstance_vertex:lg,morphcolor_vertex:cg,morphnormal_vertex:hg,morphtarget_pars_vertex:ug,morphtarget_vertex:dg,normal_fragment_begin:fg,normal_fragment_maps:pg,normal_pars_fragment:mg,normal_pars_vertex:gg,normal_vertex:vg,normalmap_pars_fragment:yg,clearcoat_normal_fragment_begin:xg,clearcoat_normal_fragment_maps:_g,clearcoat_pars_fragment:bg,iridescence_pars_fragment:wg,opaque_fragment:Mg,packing:Sg,premultiplied_alpha_fragment:Tg,project_vertex:Ag,dithering_fragment:Eg,dithering_pars_fragment:Cg,roughnessmap_fragment:Rg,roughnessmap_pars_fragment:Ig,shadowmap_pars_fragment:Pg,shadowmap_pars_vertex:Lg,shadowmap_vertex:Dg,shadowmask_pars_fragment:Ug,skinbase_vertex:Ng,skinning_pars_vertex:Fg,skinning_vertex:Og,skinnormal_vertex:kg,specularmap_fragment:Bg,specularmap_pars_fragment:zg,tonemapping_fragment:Vg,tonemapping_pars_fragment:Hg,transmission_fragment:Gg,transmission_pars_fragment:Wg,uv_pars_fragment:Xg,uv_pars_vertex:qg,uv_vertex:$g,worldpos_vertex:Yg,background_vert:Zg,background_frag:jg,backgroundCube_vert:Jg,backgroundCube_frag:Kg,cube_vert:Qg,cube_frag:e0,depth_vert:t0,depth_frag:n0,distanceRGBA_vert:i0,distanceRGBA_frag:s0,equirect_vert:r0,equirect_frag:a0,linedashed_vert:o0,linedashed_frag:l0,meshbasic_vert:c0,meshbasic_frag:h0,meshlambert_vert:u0,meshlambert_frag:d0,meshmatcap_vert:f0,meshmatcap_frag:p0,meshnormal_vert:m0,meshnormal_frag:g0,meshphong_vert:v0,meshphong_frag:y0,meshphysical_vert:x0,meshphysical_frag:_0,meshtoon_vert:b0,meshtoon_frag:w0,points_vert:M0,points_frag:S0,shadow_vert:T0,shadow_frag:A0,sprite_vert:E0,sprite_frag:C0},xe={common:{diffuse:{value:new Ke(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ye},alphaMap:{value:null},alphaMapTransform:{value:new Ye},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ye}},envmap:{envMap:{value:null},envMapRotation:{value:new Ye},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ye}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ye}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ye},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ye},normalScale:{value:new ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ye},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ye}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ye}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ye}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ke(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ke(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ye},alphaTest:{value:0},uvTransform:{value:new Ye}},sprite:{diffuse:{value:new Ke(16777215)},opacity:{value:1},center:{value:new ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ye},alphaMap:{value:null},alphaMapTransform:{value:new Ye},alphaTest:{value:0}}},Ln={basic:{uniforms:Gt([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:je.meshbasic_vert,fragmentShader:je.meshbasic_frag},lambert:{uniforms:Gt([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Ke(0)}}]),vertexShader:je.meshlambert_vert,fragmentShader:je.meshlambert_frag},phong:{uniforms:Gt([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Ke(0)},specular:{value:new Ke(1118481)},shininess:{value:30}}]),vertexShader:je.meshphong_vert,fragmentShader:je.meshphong_frag},standard:{uniforms:Gt([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new Ke(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:je.meshphysical_vert,fragmentShader:je.meshphysical_frag},toon:{uniforms:Gt([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new Ke(0)}}]),vertexShader:je.meshtoon_vert,fragmentShader:je.meshtoon_frag},matcap:{uniforms:Gt([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:je.meshmatcap_vert,fragmentShader:je.meshmatcap_frag},points:{uniforms:Gt([xe.points,xe.fog]),vertexShader:je.points_vert,fragmentShader:je.points_frag},dashed:{uniforms:Gt([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:je.linedashed_vert,fragmentShader:je.linedashed_frag},depth:{uniforms:Gt([xe.common,xe.displacementmap]),vertexShader:je.depth_vert,fragmentShader:je.depth_frag},normal:{uniforms:Gt([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:je.meshnormal_vert,fragmentShader:je.meshnormal_frag},sprite:{uniforms:Gt([xe.sprite,xe.fog]),vertexShader:je.sprite_vert,fragmentShader:je.sprite_frag},background:{uniforms:{uvTransform:{value:new Ye},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:je.background_vert,fragmentShader:je.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ye}},vertexShader:je.backgroundCube_vert,fragmentShader:je.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:je.cube_vert,fragmentShader:je.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:je.equirect_vert,fragmentShader:je.equirect_frag},distanceRGBA:{uniforms:Gt([xe.common,xe.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:je.distanceRGBA_vert,fragmentShader:je.distanceRGBA_frag},shadow:{uniforms:Gt([xe.lights,xe.fog,{color:{value:new Ke(0)},opacity:{value:1}}]),vertexShader:je.shadow_vert,fragmentShader:je.shadow_frag}};Ln.physical={uniforms:Gt([Ln.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ye},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ye},clearcoatNormalScale:{value:new ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ye},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ye},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ye},sheen:{value:0},sheenColor:{value:new Ke(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ye},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ye},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ye},transmissionSamplerSize:{value:new ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ye},attenuationDistance:{value:0},attenuationColor:{value:new Ke(0)},specularColor:{value:new Ke(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ye},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ye},anisotropyVector:{value:new ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ye}}]),vertexShader:je.meshphysical_vert,fragmentShader:je.meshphysical_frag};var $o={r:0,b:0,g:0},$i=new wn,R0=new ft;function I0(i,e,t,n,s,r,a){let o=new Ke(0),l=r===!0?0:1,c,h,u=null,d=0,p=null;function g(_){let v=_.isScene===!0?_.background:null;return v&&v.isTexture&&(v=(_.backgroundBlurriness>0?t:e).get(v)),v}function y(_){let v=!1,C=g(_);C===null?f(o,l):C&&C.isColor&&(f(C,1),v=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(_,v){let C=g(v);C&&(C.isCubeTexture||C.mapping===Er)?(h===void 0&&(h=new lt(new gi(1,1,1),new bt({name:"BackgroundCubeMaterial",uniforms:qi(Ln.backgroundCube.uniforms),vertexShader:Ln.backgroundCube.vertexShader,fragmentShader:Ln.backgroundCube.fragmentShader,side:Ot,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,A,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),$i.copy(v.backgroundRotation),$i.x*=-1,$i.y*=-1,$i.z*=-1,C.isCubeTexture&&C.isRenderTargetTexture===!1&&($i.y*=-1,$i.z*=-1),h.material.uniforms.envMap.value=C,h.material.uniforms.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(R0.makeRotationFromEuler($i)),h.material.toneMapped=it.getTransfer(C.colorSpace)!==at,(u!==C||d!==C.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,u=C,d=C.version,p=i.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):C&&C.isTexture&&(c===void 0&&(c=new lt(new Qt(2,2),new bt({name:"BackgroundMaterial",uniforms:qi(Ln.background.uniforms),vertexShader:Ln.background.vertexShader,fragmentShader:Ln.background.fragmentShader,side:Yn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=C,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=it.getTransfer(C.colorSpace)!==at,C.matrixAutoUpdate===!0&&C.updateMatrix(),c.material.uniforms.uvTransform.value.copy(C.matrix),(u!==C||d!==C.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,u=C,d=C.version,p=i.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function f(_,v){_.getRGB($o,Cc(i)),n.buffers.color.setClear($o.r,$o.g,$o.b,v,a)}function S(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(_,v=1){o.set(_),l=v,f(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,f(o,l)},render:y,addToRenderList:m,dispose:S}}function P0(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(x,R,L,U,N){let O=!1,z=u(U,L,R);r!==z&&(r=z,c(r.object)),O=p(x,U,L,N),O&&g(x,U,L,N),N!==null&&e.update(N,i.ELEMENT_ARRAY_BUFFER),(O||a)&&(a=!1,v(x,R,L,U),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(N).buffer))}function l(){return i.createVertexArray()}function c(x){return i.bindVertexArray(x)}function h(x){return i.deleteVertexArray(x)}function u(x,R,L){let U=L.wireframe===!0,N=n[x.id];N===void 0&&(N={},n[x.id]=N);let O=N[R.id];O===void 0&&(O={},N[R.id]=O);let z=O[U];return z===void 0&&(z=d(l()),O[U]=z),z}function d(x){let R=[],L=[],U=[];for(let N=0;N<t;N++)R[N]=0,L[N]=0,U[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:L,attributeDivisors:U,object:x,attributes:{},index:null}}function p(x,R,L,U){let N=r.attributes,O=R.attributes,z=0,J=L.getAttributes();for(let H in J)if(J[H].location>=0){let he=N[H],ye=O[H];if(ye===void 0&&(H==="instanceMatrix"&&x.instanceMatrix&&(ye=x.instanceMatrix),H==="instanceColor"&&x.instanceColor&&(ye=x.instanceColor)),he===void 0||he.attribute!==ye||ye&&he.data!==ye.data)return!0;z++}return r.attributesNum!==z||r.index!==U}function g(x,R,L,U){let N={},O=R.attributes,z=0,J=L.getAttributes();for(let H in J)if(J[H].location>=0){let he=O[H];he===void 0&&(H==="instanceMatrix"&&x.instanceMatrix&&(he=x.instanceMatrix),H==="instanceColor"&&x.instanceColor&&(he=x.instanceColor));let ye={};ye.attribute=he,he&&he.data&&(ye.data=he.data),N[H]=ye,z++}r.attributes=N,r.attributesNum=z,r.index=U}function y(){let x=r.newAttributes;for(let R=0,L=x.length;R<L;R++)x[R]=0}function m(x){f(x,0)}function f(x,R){let L=r.newAttributes,U=r.enabledAttributes,N=r.attributeDivisors;L[x]=1,U[x]===0&&(i.enableVertexAttribArray(x),U[x]=1),N[x]!==R&&(i.vertexAttribDivisor(x,R),N[x]=R)}function S(){let x=r.newAttributes,R=r.enabledAttributes;for(let L=0,U=R.length;L<U;L++)R[L]!==x[L]&&(i.disableVertexAttribArray(L),R[L]=0)}function _(x,R,L,U,N,O,z){z===!0?i.vertexAttribIPointer(x,R,L,N,O):i.vertexAttribPointer(x,R,L,U,N,O)}function v(x,R,L,U){y();let N=U.attributes,O=L.getAttributes(),z=R.defaultAttributeValues;for(let J in O){let H=O[J];if(H.location>=0){let ne=N[J];if(ne===void 0&&(J==="instanceMatrix"&&x.instanceMatrix&&(ne=x.instanceMatrix),J==="instanceColor"&&x.instanceColor&&(ne=x.instanceColor)),ne!==void 0){let he=ne.normalized,ye=ne.itemSize,Oe=e.get(ne);if(Oe===void 0)continue;let j=Oe.buffer,pe=Oe.type,Ve=Oe.bytesPerElement,q=pe===i.INT||pe===i.UNSIGNED_INT||ne.gpuType===fo;if(ne.isInterleavedBufferAttribute){let Q=ne.data,ge=Q.stride,Ee=ne.offset;if(Q.isInstancedInterleavedBuffer){for(let we=0;we<H.locationSize;we++)f(H.location+we,Q.meshPerAttribute);x.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let we=0;we<H.locationSize;we++)m(H.location+we);i.bindBuffer(i.ARRAY_BUFFER,j);for(let we=0;we<H.locationSize;we++)_(H.location+we,ye/H.locationSize,pe,he,ge*Ve,(Ee+ye/H.locationSize*we)*Ve,q)}else{if(ne.isInstancedBufferAttribute){for(let Q=0;Q<H.locationSize;Q++)f(H.location+Q,ne.meshPerAttribute);x.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ne.meshPerAttribute*ne.count)}else for(let Q=0;Q<H.locationSize;Q++)m(H.location+Q);i.bindBuffer(i.ARRAY_BUFFER,j);for(let Q=0;Q<H.locationSize;Q++)_(H.location+Q,ye/H.locationSize,pe,he,ye*Ve,ye/H.locationSize*Q*Ve,q)}}else if(z!==void 0){let he=z[J];if(he!==void 0)switch(he.length){case 2:i.vertexAttrib2fv(H.location,he);break;case 3:i.vertexAttrib3fv(H.location,he);break;case 4:i.vertexAttrib4fv(H.location,he);break;default:i.vertexAttrib1fv(H.location,he)}}}}S()}function C(){I();for(let x in n){let R=n[x];for(let L in R){let U=R[L];for(let N in U)h(U[N].object),delete U[N];delete R[L]}delete n[x]}}function T(x){if(n[x.id]===void 0)return;let R=n[x.id];for(let L in R){let U=R[L];for(let N in U)h(U[N].object),delete U[N];delete R[L]}delete n[x.id]}function A(x){for(let R in n){let L=n[R];if(L[x.id]===void 0)continue;let U=L[x.id];for(let N in U)h(U[N].object),delete U[N];delete L[x.id]}}function I(){w(),a=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:w,dispose:C,releaseStatesOfGeometry:T,releaseStatesOfProgram:A,initAttributes:y,enableAttribute:m,disableUnusedAttributes:S}}function L0(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function a(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),t.update(h,n,u))}function o(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let p=0;for(let g=0;g<u;g++)p+=h[g];t.update(p,n,1)}function l(c,h,u,d){if(u===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)a(c[g],h[g],d[g]);else{p.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let g=0;for(let y=0;y<u;y++)g+=h[y]*d[y];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function D0(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(A){return!(A!==mn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){let I=A===Ls&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==Mn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Pn&&!I)}function l(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),_=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),C=g>0,T=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:g,maxTextureSize:y,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:S,maxVaryings:_,maxFragmentUniforms:v,vertexTextures:C,maxSamples:T}}function U0(i){let e=this,t=null,n=0,s=!1,r=!1,a=new En,o=new Ye,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let p=u.length!==0||d||n!==0||s;return s=d,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,p){let g=u.clippingPlanes,y=u.clipIntersection,m=u.clipShadows,f=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let S=r?0:n,_=S*4,v=f.clippingState||null;l.value=v,v=h(g,d,_,p);for(let C=0;C!==_;++C)v[C]=t[C];f.clippingState=v,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,p,g){let y=u!==null?u.length:0,m=null;if(y!==0){if(m=l.value,g!==!0||m===null){let f=p+y*4,S=d.matrixWorldInverse;o.getNormalMatrix(S),(m===null||m.length<f)&&(m=new Float32Array(f));for(let _=0,v=p;_!==y;++_,v+=4)a.copy(u[_]).applyMatrix4(S,o),a.normal.toArray(m,v),m[v+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,m}}function N0(i){let e=new WeakMap;function t(a,o){return o===co?a.mapping=Gi:o===ho&&(a.mapping=Wi),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===co||o===ho)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Na(l.height);return c.fromEquirectangularTexture(i,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var Fs=4,ed=[.125,.215,.35,.446,.526,.582],ji=20,Dc=new Hi,td=new Ke,Uc=null,Nc=0,Fc=0,Oc=!1,Zi=(1+Math.sqrt(5))/2,Ns=1/Zi,nd=[new F(-Zi,Ns,0),new F(Zi,Ns,0),new F(-Ns,0,Zi),new F(Ns,0,Zi),new F(0,Zi,-Ns),new F(0,Zi,Ns),new F(-1,1,-1),new F(1,1,-1),new F(-1,1,1),new F(1,1,1)],F0=new F,jo=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=F0}=r;Uc=this._renderer.getRenderTarget(),Nc=this._renderer.getActiveCubeFace(),Fc=this._renderer.getActiveMipmapLevel(),Oc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Uc,Nc,Fc),this._renderer.xr.enabled=Oc,e.scissorTest=!1,Yo(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Gi||e.mapping===Wi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Uc=this._renderer.getRenderTarget(),Nc=this._renderer.getActiveCubeFace(),Fc=this._renderer.getActiveMipmapLevel(),Oc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:an,minFilter:an,generateMipmaps:!1,type:Ls,format:mn,colorSpace:Fi,depthBuffer:!1},s=id(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=id(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=O0(r)),this._blurMaterial=k0(r,e,t)}return s}_compileMaterial(e){let t=new lt(this._lodPlanes[0],e);this._renderer.compile(t,Dc)}_sceneToCubeUV(e,t,n,s,r){let l=new Vt(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,p=u.toneMapping;u.getClearColor(td),u.toneMapping=Qn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let y=new ki({name:"PMREM.Background",side:Ot,depthWrite:!1,depthTest:!1}),m=new lt(new gi,y),f=!1,S=e.background;S?S.isColor&&(y.color.copy(S),e.background=null,f=!0):(y.color.copy(td),f=!0);for(let _=0;_<6;_++){let v=_%3;v===0?(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[_],r.y,r.z)):v===1?(l.up.set(0,0,c[_]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[_],r.z)):(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[_]));let C=this._cubeSize;Yo(s,v*C,_>2?C:0,C,C),u.setRenderTarget(s),f&&u.render(m,l),u.render(e,l)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=p,u.autoClear=d,e.background=S}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Gi||e.mapping===Wi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=rd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=sd());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new lt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;Yo(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,Dc)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=nd[(s-r-1)%nd.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new lt(this._lodPlanes[s],c),d=c.uniforms,p=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*ji-1),y=r/g,m=isFinite(r)?1+Math.floor(h*y):ji;m>ji&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ji}`);let f=[],S=0;for(let A=0;A<ji;++A){let I=A/y,w=Math.exp(-I*I/2);f.push(w),A===0?S+=w:A<m&&(S+=2*w)}for(let A=0;A<f.length;A++)f[A]=f[A]/S;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=f,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:_}=this;d.dTheta.value=g,d.mipInt.value=_-n;let v=this._sizeLods[s],C=3*v*(s>_-Fs?s-_+Fs:0),T=4*(this._cubeSize-v);Yo(t,C,T,3*v,2*v),l.setRenderTarget(t),l.render(u,Dc)}};function O0(i){let e=[],t=[],n=[],s=i,r=i-Fs+1+ed.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let l=1/o;a>i-Fs?l=ed[a-i+Fs-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,g=6,y=3,m=2,f=1,S=new Float32Array(y*g*p),_=new Float32Array(m*g*p),v=new Float32Array(f*g*p);for(let T=0;T<p;T++){let A=T%3*2/3-1,I=T>2?0:-1,w=[A,I,0,A+2/3,I,0,A+2/3,I+1,0,A,I,0,A+2/3,I+1,0,A,I+1,0];S.set(w,y*g*T),_.set(d,m*g*T);let x=[T,T,T,T,T,T];v.set(x,f*g*T)}let C=new Pt;C.setAttribute("position",new rn(S,y)),C.setAttribute("uv",new rn(_,m)),C.setAttribute("faceIndex",new rn(v,f)),e.push(C),s>Fs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function id(i,e,t){let n=new Yt(i,e,t);return n.texture.mapping=Er,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Yo(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function k0(i,e,t){let n=new Float32Array(ji),s=new F(0,1,0);return new bt({name:"SphericalGaussianBlur",defines:{n:ji,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:$c(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Kn,depthTest:!1,depthWrite:!1})}function sd(){return new bt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:$c(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Kn,depthTest:!1,depthWrite:!1})}function rd(){return new bt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:$c(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Kn,depthTest:!1,depthWrite:!1})}function $c(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function B0(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===co||l===ho,h=l===Gi||l===Wi;if(c||h){let u=e.get(o),d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new jo(i)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{let p=o.image;return c&&p&&p.height>0||h&&p&&s(p)?(t===null&&(t=new jo(i)),u=c?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function z0(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Ms("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function V0(i,e,t,n){let s={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let g in d.attributes)e.remove(d.attributes[g]);d.removeEventListener("dispose",a),delete s[d.id];let p=r.get(d);p&&(e.remove(p),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function l(u){let d=u.attributes;for(let p in d)e.update(d[p],i.ARRAY_BUFFER)}function c(u){let d=[],p=u.index,g=u.attributes.position,y=0;if(p!==null){let S=p.array;y=p.version;for(let _=0,v=S.length;_<v;_+=3){let C=S[_+0],T=S[_+1],A=S[_+2];d.push(C,T,T,A,A,C)}}else if(g!==void 0){let S=g.array;y=g.version;for(let _=0,v=S.length/3-1;_<v;_+=3){let C=_+0,T=_+1,A=_+2;d.push(C,T,T,A,A,C)}}else return;let m=new(Ec(d)?or:ar)(d,1);m.version=y;let f=r.get(u);f&&e.remove(f),r.set(u,m)}function h(u){let d=r.get(u);if(d){let p=u.index;p!==null&&d.version<p.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function H0(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,p){i.drawElements(n,p,r,d*a),t.update(p,n,1)}function c(d,p,g){g!==0&&(i.drawElementsInstanced(n,p,r,d*a,g),t.update(p,n,g))}function h(d,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,d,0,g);let m=0;for(let f=0;f<g;f++)m+=p[f];t.update(m,n,1)}function u(d,p,g,y){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<d.length;f++)c(d[f]/a,p[f],y[f]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,r,d,0,y,0,g);let f=0;for(let S=0;S<g;S++)f+=p[S]*y[S];t.update(f,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function G0(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function W0(i,e,t){let n=new WeakMap,s=new pt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let w=function(){A.dispose(),n.delete(o),o.removeEventListener("dispose",w)};d!==void 0&&d.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],S=o.morphAttributes.color||[],_=0;p===!0&&(_=1),g===!0&&(_=2),y===!0&&(_=3);let v=o.attributes.position.count*_,C=1;v>e.maxTextureSize&&(C=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let T=new Float32Array(v*C*4*u),A=new ir(T,v,C,u);A.type=Pn,A.needsUpdate=!0;let I=_*4;for(let x=0;x<u;x++){let R=m[x],L=f[x],U=S[x],N=v*C*4*x;for(let O=0;O<R.count;O++){let z=O*I;p===!0&&(s.fromBufferAttribute(R,O),T[N+z+0]=s.x,T[N+z+1]=s.y,T[N+z+2]=s.z,T[N+z+3]=0),g===!0&&(s.fromBufferAttribute(L,O),T[N+z+4]=s.x,T[N+z+5]=s.y,T[N+z+6]=s.z,T[N+z+7]=0),y===!0&&(s.fromBufferAttribute(U,O),T[N+z+8]=s.x,T[N+z+9]=s.y,T[N+z+10]=s.z,T[N+z+11]=U.itemSize===4?s.w:1)}}d={count:u,texture:A,size:new ve(v,C)},n.set(o,d),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let p=0;for(let y=0;y<c.length;y++)p+=c[y];let g=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function X0(i,e,t,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var Sd=new $t,ad=new fr(1,1),Td=new ir,Ad=new Da,Ed=new cr,od=[],ld=[],cd=new Float32Array(16),hd=new Float32Array(9),ud=new Float32Array(4);function ks(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=od[s];if(r===void 0&&(r=new Float32Array(s),od[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function At(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Et(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Ko(i,e){let t=ld[e];t===void 0&&(t=new Int32Array(e),ld[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function q0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function $0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(At(t,e))return;i.uniform2fv(this.addr,e),Et(t,e)}}function Y0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(At(t,e))return;i.uniform3fv(this.addr,e),Et(t,e)}}function Z0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(At(t,e))return;i.uniform4fv(this.addr,e),Et(t,e)}}function j0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(At(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Et(t,e)}else{if(At(t,n))return;ud.set(n),i.uniformMatrix2fv(this.addr,!1,ud),Et(t,n)}}function J0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(At(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Et(t,e)}else{if(At(t,n))return;hd.set(n),i.uniformMatrix3fv(this.addr,!1,hd),Et(t,n)}}function K0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(At(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Et(t,e)}else{if(At(t,n))return;cd.set(n),i.uniformMatrix4fv(this.addr,!1,cd),Et(t,n)}}function Q0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function ev(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(At(t,e))return;i.uniform2iv(this.addr,e),Et(t,e)}}function tv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(At(t,e))return;i.uniform3iv(this.addr,e),Et(t,e)}}function nv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(At(t,e))return;i.uniform4iv(this.addr,e),Et(t,e)}}function iv(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function sv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(At(t,e))return;i.uniform2uiv(this.addr,e),Et(t,e)}}function rv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(At(t,e))return;i.uniform3uiv(this.addr,e),Et(t,e)}}function av(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(At(t,e))return;i.uniform4uiv(this.addr,e),Et(t,e)}}function ov(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(ad.compareFunction=Sc,r=ad):r=Sd,t.setTexture2D(e||r,s)}function lv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Ad,s)}function cv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Ed,s)}function hv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Td,s)}function uv(i){switch(i){case 5126:return q0;case 35664:return $0;case 35665:return Y0;case 35666:return Z0;case 35674:return j0;case 35675:return J0;case 35676:return K0;case 5124:case 35670:return Q0;case 35667:case 35671:return ev;case 35668:case 35672:return tv;case 35669:case 35673:return nv;case 5125:return iv;case 36294:return sv;case 36295:return rv;case 36296:return av;case 35678:case 36198:case 36298:case 36306:case 35682:return ov;case 35679:case 36299:case 36307:return lv;case 35680:case 36300:case 36308:case 36293:return cv;case 36289:case 36303:case 36311:case 36292:return hv}}function dv(i,e){i.uniform1fv(this.addr,e)}function fv(i,e){let t=ks(e,this.size,2);i.uniform2fv(this.addr,t)}function pv(i,e){let t=ks(e,this.size,3);i.uniform3fv(this.addr,t)}function mv(i,e){let t=ks(e,this.size,4);i.uniform4fv(this.addr,t)}function gv(i,e){let t=ks(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function vv(i,e){let t=ks(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function yv(i,e){let t=ks(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function xv(i,e){i.uniform1iv(this.addr,e)}function _v(i,e){i.uniform2iv(this.addr,e)}function bv(i,e){i.uniform3iv(this.addr,e)}function wv(i,e){i.uniform4iv(this.addr,e)}function Mv(i,e){i.uniform1uiv(this.addr,e)}function Sv(i,e){i.uniform2uiv(this.addr,e)}function Tv(i,e){i.uniform3uiv(this.addr,e)}function Av(i,e){i.uniform4uiv(this.addr,e)}function Ev(i,e,t){let n=this.cache,s=e.length,r=Ko(t,s);At(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||Sd,r[a])}function Cv(i,e,t){let n=this.cache,s=e.length,r=Ko(t,s);At(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Ad,r[a])}function Rv(i,e,t){let n=this.cache,s=e.length,r=Ko(t,s);At(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Ed,r[a])}function Iv(i,e,t){let n=this.cache,s=e.length,r=Ko(t,s);At(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Td,r[a])}function Pv(i){switch(i){case 5126:return dv;case 35664:return fv;case 35665:return pv;case 35666:return mv;case 35674:return gv;case 35675:return vv;case 35676:return yv;case 5124:case 35670:return xv;case 35667:case 35671:return _v;case 35668:case 35672:return bv;case 35669:case 35673:return wv;case 5125:return Mv;case 36294:return Sv;case 36295:return Tv;case 36296:return Av;case 35678:case 36198:case 36298:case 36306:case 35682:return Ev;case 35679:case 36299:case 36307:return Cv;case 35680:case 36300:case 36308:case 36293:return Rv;case 36289:case 36303:case 36311:case 36292:return Iv}}var Bc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=uv(t.type)}},zc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Pv(t.type)}},Vc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},kc=/(\w+)(\])?(\[|\.)?/g;function dd(i,e){i.seq.push(e),i.map[e.id]=e}function Lv(i,e,t){let n=i.name,s=n.length;for(kc.lastIndex=0;;){let r=kc.exec(n),a=kc.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){dd(t,c===void 0?new Bc(o,i,e):new zc(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new Vc(o),dd(t,u)),t=u}}}var Os=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);Lv(r,a,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function fd(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Dv=37297,Uv=0;function Nv(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var pd=new Ye;function Fv(i){it._getMatrix(pd,it.workingColorSpace,i);let e=`mat3( ${pd.elements.map(t=>t.toFixed(4))} )`;switch(it.getTransfer(i)){case er:return[e,"LinearTransferOETF"];case at:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function md(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Nv(i.getShaderSource(e),o)}else return r}function Ov(i,e){let t=Fv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function kv(i,e){let t;switch(e){case Cu:t="Linear";break;case Ru:t="Reinhard";break;case Iu:t="Cineon";break;case Pu:t="ACESFilmic";break;case Du:t="AgX";break;case lo:t="Neutral";break;case Lu:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Zo=new F;function Bv(){it.getLuminanceCoefficients(Zo);let i=Zo.x.toFixed(4),e=Zo.y.toFixed(4),t=Zo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function zv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Dr).join(`
`)}function Vv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Hv(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Dr(i){return i!==""}function gd(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function vd(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Gv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Hc(i){return i.replace(Gv,Xv)}var Wv=new Map;function Xv(i,e){let t=je[e];if(t===void 0){let n=Wv.get(e);if(n!==void 0)t=je[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Hc(t)}var qv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function yd(i){return i.replace(qv,$v)}function $v(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function xd(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Yv(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===cc?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===ou?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Rn&&(e="SHADOWMAP_TYPE_VSM"),e}function Zv(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Gi:case Wi:e="ENVMAP_TYPE_CUBE";break;case Er:e="ENVMAP_TYPE_CUBE_UV";break}return e}function jv(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Wi&&(e="ENVMAP_MODE_REFRACTION"),e}function Jv(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case fc:e="ENVMAP_BLENDING_MULTIPLY";break;case Au:e="ENVMAP_BLENDING_MIX";break;case Eu:e="ENVMAP_BLENDING_ADD";break}return e}function Kv(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Qv(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=Yv(t),c=Zv(t),h=jv(t),u=Jv(t),d=Kv(t),p=zv(t),g=Vv(r),y=s.createProgram(),m,f,S=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Dr).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Dr).join(`
`),f.length>0&&(f+=`
`)):(m=[xd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Dr).join(`
`),f=[xd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Qn?"#define TONE_MAPPING":"",t.toneMapping!==Qn?je.tonemapping_pars_fragment:"",t.toneMapping!==Qn?kv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",je.colorspace_pars_fragment,Ov("linearToOutputTexel",t.outputColorSpace),Bv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Dr).join(`
`)),a=Hc(a),a=gd(a,t),a=vd(a,t),o=Hc(o),o=gd(o,t),o=vd(o,t),a=yd(a),o=yd(o),t.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",t.glslVersion===Tc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Tc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let _=S+m+a,v=S+f+o,C=fd(s,s.VERTEX_SHADER,_),T=fd(s,s.FRAGMENT_SHADER,v);s.attachShader(y,C),s.attachShader(y,T),t.index0AttributeName!==void 0?s.bindAttribLocation(y,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function A(R){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(y)||"",U=s.getShaderInfoLog(C)||"",N=s.getShaderInfoLog(T)||"",O=L.trim(),z=U.trim(),J=N.trim(),H=!0,ne=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,y,C,T);else{let he=md(s,C,"vertex"),ye=md(s,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+O+`
`+he+`
`+ye)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):(z===""||J==="")&&(ne=!1);ne&&(R.diagnostics={runnable:H,programLog:O,vertexShader:{log:z,prefix:m},fragmentShader:{log:J,prefix:f}})}s.deleteShader(C),s.deleteShader(T),I=new Os(s,y),w=Hv(s,y)}let I;this.getUniforms=function(){return I===void 0&&A(this),I};let w;this.getAttributes=function(){return w===void 0&&A(this),w};let x=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=s.getProgramParameter(y,Dv)),x},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Uv++,this.cacheKey=e,this.usedTimes=1,this.program=y,this.vertexShader=C,this.fragmentShader=T,this}var ey=0,Gc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Wc(e),t.set(e,n)),n}},Wc=class{constructor(e){this.id=ey++,this.code=e,this.usedTimes=0}};function ty(i,e,t,n,s,r,a){let o=new rr,l=new Gc,c=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(w){return c.add(w),w===0?"uv":`uv${w}`}function m(w,x,R,L,U){let N=L.fog,O=U.geometry,z=w.isMeshStandardMaterial?L.environment:null,J=(w.isMeshStandardMaterial?t:e).get(w.envMap||z),H=J&&J.mapping===Er?J.image.height:null,ne=g[w.type];w.precision!==null&&(p=s.getMaxPrecision(w.precision),p!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",p,"instead."));let he=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,ye=he!==void 0?he.length:0,Oe=0;O.morphAttributes.position!==void 0&&(Oe=1),O.morphAttributes.normal!==void 0&&(Oe=2),O.morphAttributes.color!==void 0&&(Oe=3);let j,pe,Ve,q;if(ne){let rt=Ln[ne];j=rt.vertexShader,pe=rt.fragmentShader}else j=w.vertexShader,pe=w.fragmentShader,l.update(w),Ve=l.getVertexShaderID(w),q=l.getFragmentShaderID(w);let Q=i.getRenderTarget(),ge=i.state.buffers.depth.getReversed(),Ee=U.isInstancedMesh===!0,we=U.isBatchedMesh===!0,$e=!!w.map,tt=!!w.matcap,P=!!J,ee=!!w.aoMap,K=!!w.lightMap,Z=!!w.bumpMap,Y=!!w.normalMap,de=!!w.displacementMap,re=!!w.emissiveMap,fe=!!w.metalnessMap,We=!!w.roughnessMap,Se=w.anisotropy>0,E=w.clearcoat>0,b=w.dispersion>0,V=w.iridescence>0,X=w.sheen>0,ie=w.transmission>0,$=Se&&!!w.anisotropyMap,De=E&&!!w.clearcoatMap,ue=E&&!!w.clearcoatNormalMap,Ie=E&&!!w.clearcoatRoughnessMap,Pe=V&&!!w.iridescenceMap,ae=V&&!!w.iridescenceThicknessMap,Me=X&&!!w.sheenColorMap,He=X&&!!w.sheenRoughnessMap,Ue=!!w.specularMap,_e=!!w.specularColorMap,Ze=!!w.specularIntensityMap,D=ie&&!!w.transmissionMap,ce=ie&&!!w.thicknessMap,me=!!w.gradientMap,Ce=!!w.alphaMap,oe=w.alphaTest>0,te=!!w.alphaHash,Le=!!w.extensions,qe=Qn;w.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(qe=i.toneMapping);let ht={shaderID:ne,shaderType:w.type,shaderName:w.name,vertexShader:j,fragmentShader:pe,defines:w.defines,customVertexShaderID:Ve,customFragmentShaderID:q,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:p,batching:we,batchingColor:we&&U._colorsTexture!==null,instancing:Ee,instancingColor:Ee&&U.instanceColor!==null,instancingMorph:Ee&&U.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:Q===null?i.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:Fi,alphaToCoverage:!!w.alphaToCoverage,map:$e,matcap:tt,envMap:P,envMapMode:P&&J.mapping,envMapCubeUVHeight:H,aoMap:ee,lightMap:K,bumpMap:Z,normalMap:Y,displacementMap:d&&de,emissiveMap:re,normalMapObjectSpace:Y&&w.normalMapType===Ou,normalMapTangentSpace:Y&&w.normalMapType===Mc,metalnessMap:fe,roughnessMap:We,anisotropy:Se,anisotropyMap:$,clearcoat:E,clearcoatMap:De,clearcoatNormalMap:ue,clearcoatRoughnessMap:Ie,dispersion:b,iridescence:V,iridescenceMap:Pe,iridescenceThicknessMap:ae,sheen:X,sheenColorMap:Me,sheenRoughnessMap:He,specularMap:Ue,specularColorMap:_e,specularIntensityMap:Ze,transmission:ie,transmissionMap:D,thicknessMap:ce,gradientMap:me,opaque:w.transparent===!1&&w.blending===Ui&&w.alphaToCoverage===!1,alphaMap:Ce,alphaTest:oe,alphaHash:te,combine:w.combine,mapUv:$e&&y(w.map.channel),aoMapUv:ee&&y(w.aoMap.channel),lightMapUv:K&&y(w.lightMap.channel),bumpMapUv:Z&&y(w.bumpMap.channel),normalMapUv:Y&&y(w.normalMap.channel),displacementMapUv:de&&y(w.displacementMap.channel),emissiveMapUv:re&&y(w.emissiveMap.channel),metalnessMapUv:fe&&y(w.metalnessMap.channel),roughnessMapUv:We&&y(w.roughnessMap.channel),anisotropyMapUv:$&&y(w.anisotropyMap.channel),clearcoatMapUv:De&&y(w.clearcoatMap.channel),clearcoatNormalMapUv:ue&&y(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ie&&y(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Pe&&y(w.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&y(w.iridescenceThicknessMap.channel),sheenColorMapUv:Me&&y(w.sheenColorMap.channel),sheenRoughnessMapUv:He&&y(w.sheenRoughnessMap.channel),specularMapUv:Ue&&y(w.specularMap.channel),specularColorMapUv:_e&&y(w.specularColorMap.channel),specularIntensityMapUv:Ze&&y(w.specularIntensityMap.channel),transmissionMapUv:D&&y(w.transmissionMap.channel),thicknessMapUv:ce&&y(w.thicknessMap.channel),alphaMapUv:Ce&&y(w.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(Y||Se),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!O.attributes.uv&&($e||Ce),fog:!!N,useFog:w.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:w.flatShading===!0&&w.wireframe===!1,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ge,skinning:U.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:ye,morphTextureStride:Oe,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:qe,decodeVideoTexture:$e&&w.map.isVideoTexture===!0&&it.getTransfer(w.map.colorSpace)===at,decodeVideoTextureEmissive:re&&w.emissiveMap.isVideoTexture===!0&&it.getTransfer(w.emissiveMap.colorSpace)===at,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===Lt,flipSided:w.side===Ot,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:Le&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Le&&w.extensions.multiDraw===!0||we)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return ht.vertexUv1s=c.has(1),ht.vertexUv2s=c.has(2),ht.vertexUv3s=c.has(3),c.clear(),ht}function f(w){let x=[];if(w.shaderID?x.push(w.shaderID):(x.push(w.customVertexShaderID),x.push(w.customFragmentShaderID)),w.defines!==void 0)for(let R in w.defines)x.push(R),x.push(w.defines[R]);return w.isRawShaderMaterial===!1&&(S(x,w),_(x,w),x.push(i.outputColorSpace)),x.push(w.customProgramCacheKey),x.join()}function S(w,x){w.push(x.precision),w.push(x.outputColorSpace),w.push(x.envMapMode),w.push(x.envMapCubeUVHeight),w.push(x.mapUv),w.push(x.alphaMapUv),w.push(x.lightMapUv),w.push(x.aoMapUv),w.push(x.bumpMapUv),w.push(x.normalMapUv),w.push(x.displacementMapUv),w.push(x.emissiveMapUv),w.push(x.metalnessMapUv),w.push(x.roughnessMapUv),w.push(x.anisotropyMapUv),w.push(x.clearcoatMapUv),w.push(x.clearcoatNormalMapUv),w.push(x.clearcoatRoughnessMapUv),w.push(x.iridescenceMapUv),w.push(x.iridescenceThicknessMapUv),w.push(x.sheenColorMapUv),w.push(x.sheenRoughnessMapUv),w.push(x.specularMapUv),w.push(x.specularColorMapUv),w.push(x.specularIntensityMapUv),w.push(x.transmissionMapUv),w.push(x.thicknessMapUv),w.push(x.combine),w.push(x.fogExp2),w.push(x.sizeAttenuation),w.push(x.morphTargetsCount),w.push(x.morphAttributeCount),w.push(x.numDirLights),w.push(x.numPointLights),w.push(x.numSpotLights),w.push(x.numSpotLightMaps),w.push(x.numHemiLights),w.push(x.numRectAreaLights),w.push(x.numDirLightShadows),w.push(x.numPointLightShadows),w.push(x.numSpotLightShadows),w.push(x.numSpotLightShadowsWithMaps),w.push(x.numLightProbes),w.push(x.shadowMapType),w.push(x.toneMapping),w.push(x.numClippingPlanes),w.push(x.numClipIntersection),w.push(x.depthPacking)}function _(w,x){o.disableAll(),x.supportsVertexTextures&&o.enable(0),x.instancing&&o.enable(1),x.instancingColor&&o.enable(2),x.instancingMorph&&o.enable(3),x.matcap&&o.enable(4),x.envMap&&o.enable(5),x.normalMapObjectSpace&&o.enable(6),x.normalMapTangentSpace&&o.enable(7),x.clearcoat&&o.enable(8),x.iridescence&&o.enable(9),x.alphaTest&&o.enable(10),x.vertexColors&&o.enable(11),x.vertexAlphas&&o.enable(12),x.vertexUv1s&&o.enable(13),x.vertexUv2s&&o.enable(14),x.vertexUv3s&&o.enable(15),x.vertexTangents&&o.enable(16),x.anisotropy&&o.enable(17),x.alphaHash&&o.enable(18),x.batching&&o.enable(19),x.dispersion&&o.enable(20),x.batchingColor&&o.enable(21),x.gradientMap&&o.enable(22),w.push(o.mask),o.disableAll(),x.fog&&o.enable(0),x.useFog&&o.enable(1),x.flatShading&&o.enable(2),x.logarithmicDepthBuffer&&o.enable(3),x.reversedDepthBuffer&&o.enable(4),x.skinning&&o.enable(5),x.morphTargets&&o.enable(6),x.morphNormals&&o.enable(7),x.morphColors&&o.enable(8),x.premultipliedAlpha&&o.enable(9),x.shadowMapEnabled&&o.enable(10),x.doubleSided&&o.enable(11),x.flipSided&&o.enable(12),x.useDepthPacking&&o.enable(13),x.dithering&&o.enable(14),x.transmission&&o.enable(15),x.sheen&&o.enable(16),x.opaque&&o.enable(17),x.pointsUvs&&o.enable(18),x.decodeVideoTexture&&o.enable(19),x.decodeVideoTextureEmissive&&o.enable(20),x.alphaToCoverage&&o.enable(21),w.push(o.mask)}function v(w){let x=g[w.type],R;if(x){let L=Ln[x];R=Yu.clone(L.uniforms)}else R=w.uniforms;return R}function C(w,x){let R;for(let L=0,U=h.length;L<U;L++){let N=h[L];if(N.cacheKey===x){R=N,++R.usedTimes;break}}return R===void 0&&(R=new Qv(i,x,w,r),h.push(R)),R}function T(w){if(--w.usedTimes===0){let x=h.indexOf(w);h[x]=h[h.length-1],h.pop(),w.destroy()}}function A(w){l.remove(w)}function I(){l.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:v,acquireProgram:C,releaseProgram:T,releaseShaderCache:A,programs:h,dispose:I}}function ny(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function iy(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function _d(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function bd(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u,d,p,g,y,m){let f=i[e];return f===void 0?(f={id:u.id,object:u,geometry:d,material:p,groupOrder:g,renderOrder:u.renderOrder,z:y,group:m},i[e]=f):(f.id=u.id,f.object=u,f.geometry=d,f.material=p,f.groupOrder=g,f.renderOrder=u.renderOrder,f.z=y,f.group=m),e++,f}function o(u,d,p,g,y,m){let f=a(u,d,p,g,y,m);p.transmission>0?n.push(f):p.transparent===!0?s.push(f):t.push(f)}function l(u,d,p,g,y,m){let f=a(u,d,p,g,y,m);p.transmission>0?n.unshift(f):p.transparent===!0?s.unshift(f):t.unshift(f)}function c(u,d){t.length>1&&t.sort(u||iy),n.length>1&&n.sort(d||_d),s.length>1&&s.sort(d||_d)}function h(){for(let u=e,d=i.length;u<d;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function sy(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new bd,i.set(n,[a])):s>=r.length?(a=new bd,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function ry(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new F,color:new Ke};break;case"SpotLight":t={position:new F,direction:new F,color:new Ke,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new Ke,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new Ke,groundColor:new Ke};break;case"RectAreaLight":t={color:new Ke,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function ay(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var oy=0;function ly(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function cy(i){let e=new ry,t=ay(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new F);let s=new F,r=new ft,a=new ft;function o(c){let h=0,u=0,d=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let p=0,g=0,y=0,m=0,f=0,S=0,_=0,v=0,C=0,T=0,A=0;c.sort(ly);for(let w=0,x=c.length;w<x;w++){let R=c[w],L=R.color,U=R.intensity,N=R.distance,O=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)h+=L.r*U,u+=L.g*U,d+=L.b*U;else if(R.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(R.sh.coefficients[z],U);A++}else if(R.isDirectionalLight){let z=e.get(R);if(z.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let J=R.shadow,H=t.get(R);H.shadowIntensity=J.intensity,H.shadowBias=J.bias,H.shadowNormalBias=J.normalBias,H.shadowRadius=J.radius,H.shadowMapSize=J.mapSize,n.directionalShadow[p]=H,n.directionalShadowMap[p]=O,n.directionalShadowMatrix[p]=R.shadow.matrix,S++}n.directional[p]=z,p++}else if(R.isSpotLight){let z=e.get(R);z.position.setFromMatrixPosition(R.matrixWorld),z.color.copy(L).multiplyScalar(U),z.distance=N,z.coneCos=Math.cos(R.angle),z.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),z.decay=R.decay,n.spot[y]=z;let J=R.shadow;if(R.map&&(n.spotLightMap[C]=R.map,C++,J.updateMatrices(R),R.castShadow&&T++),n.spotLightMatrix[y]=J.matrix,R.castShadow){let H=t.get(R);H.shadowIntensity=J.intensity,H.shadowBias=J.bias,H.shadowNormalBias=J.normalBias,H.shadowRadius=J.radius,H.shadowMapSize=J.mapSize,n.spotShadow[y]=H,n.spotShadowMap[y]=O,v++}y++}else if(R.isRectAreaLight){let z=e.get(R);z.color.copy(L).multiplyScalar(U),z.halfWidth.set(R.width*.5,0,0),z.halfHeight.set(0,R.height*.5,0),n.rectArea[m]=z,m++}else if(R.isPointLight){let z=e.get(R);if(z.color.copy(R.color).multiplyScalar(R.intensity),z.distance=R.distance,z.decay=R.decay,R.castShadow){let J=R.shadow,H=t.get(R);H.shadowIntensity=J.intensity,H.shadowBias=J.bias,H.shadowNormalBias=J.normalBias,H.shadowRadius=J.radius,H.shadowMapSize=J.mapSize,H.shadowCameraNear=J.camera.near,H.shadowCameraFar=J.camera.far,n.pointShadow[g]=H,n.pointShadowMap[g]=O,n.pointShadowMatrix[g]=R.shadow.matrix,_++}n.point[g]=z,g++}else if(R.isHemisphereLight){let z=e.get(R);z.skyColor.copy(R.color).multiplyScalar(U),z.groundColor.copy(R.groundColor).multiplyScalar(U),n.hemi[f]=z,f++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=xe.LTC_FLOAT_1,n.rectAreaLTC2=xe.LTC_FLOAT_2):(n.rectAreaLTC1=xe.LTC_HALF_1,n.rectAreaLTC2=xe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let I=n.hash;(I.directionalLength!==p||I.pointLength!==g||I.spotLength!==y||I.rectAreaLength!==m||I.hemiLength!==f||I.numDirectionalShadows!==S||I.numPointShadows!==_||I.numSpotShadows!==v||I.numSpotMaps!==C||I.numLightProbes!==A)&&(n.directional.length=p,n.spot.length=y,n.rectArea.length=m,n.point.length=g,n.hemi.length=f,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=S,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=v+C-T,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=A,I.directionalLength=p,I.pointLength=g,I.spotLength=y,I.rectAreaLength=m,I.hemiLength=f,I.numDirectionalShadows=S,I.numPointShadows=_,I.numSpotShadows=v,I.numSpotMaps=C,I.numLightProbes=A,n.version=oy++)}function l(c,h){let u=0,d=0,p=0,g=0,y=0,m=h.matrixWorldInverse;for(let f=0,S=c.length;f<S;f++){let _=c[f];if(_.isDirectionalLight){let v=n.directional[u];v.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),u++}else if(_.isSpotLight){let v=n.spot[p];v.position.setFromMatrixPosition(_.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),p++}else if(_.isRectAreaLight){let v=n.rectArea[g];v.position.setFromMatrixPosition(_.matrixWorld),v.position.applyMatrix4(m),a.identity(),r.copy(_.matrixWorld),r.premultiply(m),a.extractRotation(r),v.halfWidth.set(_.width*.5,0,0),v.halfHeight.set(0,_.height*.5,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),g++}else if(_.isPointLight){let v=n.point[d];v.position.setFromMatrixPosition(_.matrixWorld),v.position.applyMatrix4(m),d++}else if(_.isHemisphereLight){let v=n.hemi[y];v.direction.setFromMatrixPosition(_.matrixWorld),v.direction.transformDirection(m),y++}}}return{setup:o,setupView:l,state:n}}function wd(i){let e=new cy(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function a(h){n.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function hy(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new wd(i),e.set(s,[o])):r>=a.length?(o=new wd(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var uy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,dy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function fy(i,e,t){let n=new As,s=new ve,r=new ve,a=new pt,o=new Ga({depthPacking:Fu}),l=new Wa,c={},h=t.maxTextureSize,u={[Yn]:Ot,[Ot]:Yn,[Lt]:Lt},d=new bt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ve},radius:{value:4}},vertexShader:uy,fragmentShader:dy}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let g=new Pt;g.setAttribute("position",new rn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new lt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=cc;let f=this.type;this.render=function(T,A,I){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;let w=i.getRenderTarget(),x=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),L=i.state;L.setBlending(Kn),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let U=f!==Rn&&this.type===Rn,N=f===Rn&&this.type!==Rn;for(let O=0,z=T.length;O<z;O++){let J=T[O],H=J.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",J,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let ne=H.getFrameExtents();if(s.multiply(ne),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ne.x),s.x=r.x*ne.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ne.y),s.y=r.y*ne.y,H.mapSize.y=r.y)),H.map===null||U===!0||N===!0){let ye=this.type!==Rn?{minFilter:Kt,magFilter:Kt}:{};H.map!==null&&H.map.dispose(),H.map=new Yt(s.x,s.y,ye),H.map.texture.name=J.name+".shadowMap",H.camera.updateProjectionMatrix()}i.setRenderTarget(H.map),i.clear();let he=H.getViewportCount();for(let ye=0;ye<he;ye++){let Oe=H.getViewport(ye);a.set(r.x*Oe.x,r.y*Oe.y,r.x*Oe.z,r.y*Oe.w),L.viewport(a),H.updateMatrices(J,ye),n=H.getFrustum(),v(A,I,H.camera,J,this.type)}H.isPointLightShadow!==!0&&this.type===Rn&&S(H,I),H.needsUpdate=!1}f=this.type,m.needsUpdate=!1,i.setRenderTarget(w,x,R)};function S(T,A){let I=e.update(y);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new Yt(s.x,s.y)),d.uniforms.shadow_pass.value=T.map.texture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(A,null,I,d,y,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value=T.mapSize,p.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(A,null,I,p,y,null)}function _(T,A,I,w){let x=null,R=I.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(R!==void 0)x=R;else if(x=I.isPointLight===!0?l:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let L=x.uuid,U=A.uuid,N=c[L];N===void 0&&(N={},c[L]=N);let O=N[U];O===void 0&&(O=x.clone(),N[U]=O,A.addEventListener("dispose",C)),x=O}if(x.visible=A.visible,x.wireframe=A.wireframe,w===Rn?x.side=A.shadowSide!==null?A.shadowSide:A.side:x.side=A.shadowSide!==null?A.shadowSide:u[A.side],x.alphaMap=A.alphaMap,x.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,x.map=A.map,x.clipShadows=A.clipShadows,x.clippingPlanes=A.clippingPlanes,x.clipIntersection=A.clipIntersection,x.displacementMap=A.displacementMap,x.displacementScale=A.displacementScale,x.displacementBias=A.displacementBias,x.wireframeLinewidth=A.wireframeLinewidth,x.linewidth=A.linewidth,I.isPointLight===!0&&x.isMeshDistanceMaterial===!0){let L=i.properties.get(x);L.light=I}return x}function v(T,A,I,w,x){if(T.visible===!1)return;if(T.layers.test(A.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&x===Rn)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,T.matrixWorld);let U=e.update(T),N=T.material;if(Array.isArray(N)){let O=U.groups;for(let z=0,J=O.length;z<J;z++){let H=O[z],ne=N[H.materialIndex];if(ne&&ne.visible){let he=_(T,ne,w,x);T.onBeforeShadow(i,T,A,I,U,he,H),i.renderBufferDirect(I,null,U,he,T,H),T.onAfterShadow(i,T,A,I,U,he,H)}}}else if(N.visible){let O=_(T,N,w,x);T.onBeforeShadow(i,T,A,I,U,O,null),i.renderBufferDirect(I,null,U,O,T,null),T.onAfterShadow(i,T,A,I,U,O,null)}}let L=T.children;for(let U=0,N=L.length;U<N;U++)v(L[U],A,I,w,x)}function C(T){T.target.removeEventListener("dispose",C);for(let I in c){let w=c[I],x=T.target.uuid;x in w&&(w[x].dispose(),delete w[x])}}}var py={[to]:no,[io]:ao,[so]:oo,[Ni]:ro,[no]:to,[ao]:io,[oo]:so,[ro]:Ni};function my(i,e){function t(){let D=!1,ce=new pt,me=null,Ce=new pt(0,0,0,0);return{setMask:function(oe){me!==oe&&!D&&(i.colorMask(oe,oe,oe,oe),me=oe)},setLocked:function(oe){D=oe},setClear:function(oe,te,Le,qe,ht){ht===!0&&(oe*=qe,te*=qe,Le*=qe),ce.set(oe,te,Le,qe),Ce.equals(ce)===!1&&(i.clearColor(oe,te,Le,qe),Ce.copy(ce))},reset:function(){D=!1,me=null,Ce.set(-1,0,0,0)}}}function n(){let D=!1,ce=!1,me=null,Ce=null,oe=null;return{setReversed:function(te){if(ce!==te){let Le=e.get("EXT_clip_control");te?Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.ZERO_TO_ONE_EXT):Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.NEGATIVE_ONE_TO_ONE_EXT),ce=te;let qe=oe;oe=null,this.setClear(qe)}},getReversed:function(){return ce},setTest:function(te){te?Q(i.DEPTH_TEST):ge(i.DEPTH_TEST)},setMask:function(te){me!==te&&!D&&(i.depthMask(te),me=te)},setFunc:function(te){if(ce&&(te=py[te]),Ce!==te){switch(te){case to:i.depthFunc(i.NEVER);break;case no:i.depthFunc(i.ALWAYS);break;case io:i.depthFunc(i.LESS);break;case Ni:i.depthFunc(i.LEQUAL);break;case so:i.depthFunc(i.EQUAL);break;case ro:i.depthFunc(i.GEQUAL);break;case ao:i.depthFunc(i.GREATER);break;case oo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Ce=te}},setLocked:function(te){D=te},setClear:function(te){oe!==te&&(ce&&(te=1-te),i.clearDepth(te),oe=te)},reset:function(){D=!1,me=null,Ce=null,oe=null,ce=!1}}}function s(){let D=!1,ce=null,me=null,Ce=null,oe=null,te=null,Le=null,qe=null,ht=null;return{setTest:function(rt){D||(rt?Q(i.STENCIL_TEST):ge(i.STENCIL_TEST))},setMask:function(rt){ce!==rt&&!D&&(i.stencilMask(rt),ce=rt)},setFunc:function(rt,Bn,Sn){(me!==rt||Ce!==Bn||oe!==Sn)&&(i.stencilFunc(rt,Bn,Sn),me=rt,Ce=Bn,oe=Sn)},setOp:function(rt,Bn,Sn){(te!==rt||Le!==Bn||qe!==Sn)&&(i.stencilOp(rt,Bn,Sn),te=rt,Le=Bn,qe=Sn)},setLocked:function(rt){D=rt},setClear:function(rt){ht!==rt&&(i.clearStencil(rt),ht=rt)},reset:function(){D=!1,ce=null,me=null,Ce=null,oe=null,te=null,Le=null,qe=null,ht=null}}}let r=new t,a=new n,o=new s,l=new WeakMap,c=new WeakMap,h={},u={},d=new WeakMap,p=[],g=null,y=!1,m=null,f=null,S=null,_=null,v=null,C=null,T=null,A=new Ke(0,0,0),I=0,w=!1,x=null,R=null,L=null,U=null,N=null,O=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,J=0,H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(H)[1]),z=J>=1):H.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),z=J>=2);let ne=null,he={},ye=i.getParameter(i.SCISSOR_BOX),Oe=i.getParameter(i.VIEWPORT),j=new pt().fromArray(ye),pe=new pt().fromArray(Oe);function Ve(D,ce,me,Ce){let oe=new Uint8Array(4),te=i.createTexture();i.bindTexture(D,te),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Le=0;Le<me;Le++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(ce,0,i.RGBA,1,1,Ce,0,i.RGBA,i.UNSIGNED_BYTE,oe):i.texImage2D(ce+Le,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,oe);return te}let q={};q[i.TEXTURE_2D]=Ve(i.TEXTURE_2D,i.TEXTURE_2D,1),q[i.TEXTURE_CUBE_MAP]=Ve(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),q[i.TEXTURE_2D_ARRAY]=Ve(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),q[i.TEXTURE_3D]=Ve(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Q(i.DEPTH_TEST),a.setFunc(Ni),Z(!1),Y(lc),Q(i.CULL_FACE),ee(Kn);function Q(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function ge(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function Ee(D,ce){return u[D]!==ce?(i.bindFramebuffer(D,ce),u[D]=ce,D===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=ce),D===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=ce),!0):!1}function we(D,ce){let me=p,Ce=!1;if(D){me=d.get(ce),me===void 0&&(me=[],d.set(ce,me));let oe=D.textures;if(me.length!==oe.length||me[0]!==i.COLOR_ATTACHMENT0){for(let te=0,Le=oe.length;te<Le;te++)me[te]=i.COLOR_ATTACHMENT0+te;me.length=oe.length,Ce=!0}}else me[0]!==i.BACK&&(me[0]=i.BACK,Ce=!0);Ce&&i.drawBuffers(me)}function $e(D){return g!==D?(i.useProgram(D),g=D,!0):!1}let tt={[pi]:i.FUNC_ADD,[cu]:i.FUNC_SUBTRACT,[hu]:i.FUNC_REVERSE_SUBTRACT};tt[uu]=i.MIN,tt[du]=i.MAX;let P={[fu]:i.ZERO,[pu]:i.ONE,[mu]:i.SRC_COLOR,[Ea]:i.SRC_ALPHA,[bu]:i.SRC_ALPHA_SATURATE,[xu]:i.DST_COLOR,[vu]:i.DST_ALPHA,[gu]:i.ONE_MINUS_SRC_COLOR,[Ca]:i.ONE_MINUS_SRC_ALPHA,[_u]:i.ONE_MINUS_DST_COLOR,[yu]:i.ONE_MINUS_DST_ALPHA,[wu]:i.CONSTANT_COLOR,[Mu]:i.ONE_MINUS_CONSTANT_COLOR,[Su]:i.CONSTANT_ALPHA,[Tu]:i.ONE_MINUS_CONSTANT_ALPHA};function ee(D,ce,me,Ce,oe,te,Le,qe,ht,rt){if(D===Kn){y===!0&&(ge(i.BLEND),y=!1);return}if(y===!1&&(Q(i.BLEND),y=!0),D!==lu){if(D!==m||rt!==w){if((f!==pi||v!==pi)&&(i.blendEquation(i.FUNC_ADD),f=pi,v=pi),rt)switch(D){case Ui:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case hc:i.blendFunc(i.ONE,i.ONE);break;case uc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case dc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case Ui:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case hc:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case uc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case dc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}S=null,_=null,C=null,T=null,A.set(0,0,0),I=0,m=D,w=rt}return}oe=oe||ce,te=te||me,Le=Le||Ce,(ce!==f||oe!==v)&&(i.blendEquationSeparate(tt[ce],tt[oe]),f=ce,v=oe),(me!==S||Ce!==_||te!==C||Le!==T)&&(i.blendFuncSeparate(P[me],P[Ce],P[te],P[Le]),S=me,_=Ce,C=te,T=Le),(qe.equals(A)===!1||ht!==I)&&(i.blendColor(qe.r,qe.g,qe.b,ht),A.copy(qe),I=ht),m=D,w=!1}function K(D,ce){D.side===Lt?ge(i.CULL_FACE):Q(i.CULL_FACE);let me=D.side===Ot;ce&&(me=!me),Z(me),D.blending===Ui&&D.transparent===!1?ee(Kn):ee(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let Ce=D.stencilWrite;o.setTest(Ce),Ce&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),re(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?Q(i.SAMPLE_ALPHA_TO_COVERAGE):ge(i.SAMPLE_ALPHA_TO_COVERAGE)}function Z(D){x!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),x=D)}function Y(D){D!==ru?(Q(i.CULL_FACE),D!==R&&(D===lc?i.cullFace(i.BACK):D===au?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ge(i.CULL_FACE),R=D}function de(D){D!==L&&(z&&i.lineWidth(D),L=D)}function re(D,ce,me){D?(Q(i.POLYGON_OFFSET_FILL),(U!==ce||N!==me)&&(i.polygonOffset(ce,me),U=ce,N=me)):ge(i.POLYGON_OFFSET_FILL)}function fe(D){D?Q(i.SCISSOR_TEST):ge(i.SCISSOR_TEST)}function We(D){D===void 0&&(D=i.TEXTURE0+O-1),ne!==D&&(i.activeTexture(D),ne=D)}function Se(D,ce,me){me===void 0&&(ne===null?me=i.TEXTURE0+O-1:me=ne);let Ce=he[me];Ce===void 0&&(Ce={type:void 0,texture:void 0},he[me]=Ce),(Ce.type!==D||Ce.texture!==ce)&&(ne!==me&&(i.activeTexture(me),ne=me),i.bindTexture(D,ce||q[D]),Ce.type=D,Ce.texture=ce)}function E(){let D=he[ne];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function b(){try{i.compressedTexImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function V(){try{i.compressedTexImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function X(){try{i.texSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ie(){try{i.texSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function $(){try{i.compressedTexSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function De(){try{i.compressedTexSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ue(){try{i.texStorage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ie(){try{i.texStorage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Pe(){try{i.texImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ae(){try{i.texImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Me(D){j.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),j.copy(D))}function He(D){pe.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),pe.copy(D))}function Ue(D,ce){let me=c.get(ce);me===void 0&&(me=new WeakMap,c.set(ce,me));let Ce=me.get(D);Ce===void 0&&(Ce=i.getUniformBlockIndex(ce,D.name),me.set(D,Ce))}function _e(D,ce){let Ce=c.get(ce).get(D);l.get(ce)!==Ce&&(i.uniformBlockBinding(ce,Ce,D.__bindingPointIndex),l.set(ce,Ce))}function Ze(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ne=null,he={},u={},d=new WeakMap,p=[],g=null,y=!1,m=null,f=null,S=null,_=null,v=null,C=null,T=null,A=new Ke(0,0,0),I=0,w=!1,x=null,R=null,L=null,U=null,N=null,j.set(0,0,i.canvas.width,i.canvas.height),pe.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Q,disable:ge,bindFramebuffer:Ee,drawBuffers:we,useProgram:$e,setBlending:ee,setMaterial:K,setFlipSided:Z,setCullFace:Y,setLineWidth:de,setPolygonOffset:re,setScissorTest:fe,activeTexture:We,bindTexture:Se,unbindTexture:E,compressedTexImage2D:b,compressedTexImage3D:V,texImage2D:Pe,texImage3D:ae,updateUBOMapping:Ue,uniformBlockBinding:_e,texStorage2D:ue,texStorage3D:Ie,texSubImage2D:X,texSubImage3D:ie,compressedTexSubImage2D:$,compressedTexSubImage3D:De,scissor:Me,viewport:He,reset:Ze}}function gy(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ve,h=new WeakMap,u,d=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(E,b){return p?new OffscreenCanvas(E,b):nr("canvas")}function y(E,b,V){let X=1,ie=Se(E);if((ie.width>V||ie.height>V)&&(X=V/Math.max(ie.width,ie.height)),X<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let $=Math.floor(X*ie.width),De=Math.floor(X*ie.height);u===void 0&&(u=g($,De));let ue=b?g($,De):u;return ue.width=$,ue.height=De,ue.getContext("2d").drawImage(E,0,0,$,De),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+$+"x"+De+")."),ue}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),E;return E}function m(E){return E.generateMipmaps}function f(E){i.generateMipmap(E)}function S(E){return E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?i.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function _(E,b,V,X,ie=!1){if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let $=b;if(b===i.RED&&(V===i.FLOAT&&($=i.R32F),V===i.HALF_FLOAT&&($=i.R16F),V===i.UNSIGNED_BYTE&&($=i.R8)),b===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.R8UI),V===i.UNSIGNED_SHORT&&($=i.R16UI),V===i.UNSIGNED_INT&&($=i.R32UI),V===i.BYTE&&($=i.R8I),V===i.SHORT&&($=i.R16I),V===i.INT&&($=i.R32I)),b===i.RG&&(V===i.FLOAT&&($=i.RG32F),V===i.HALF_FLOAT&&($=i.RG16F),V===i.UNSIGNED_BYTE&&($=i.RG8)),b===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.RG8UI),V===i.UNSIGNED_SHORT&&($=i.RG16UI),V===i.UNSIGNED_INT&&($=i.RG32UI),V===i.BYTE&&($=i.RG8I),V===i.SHORT&&($=i.RG16I),V===i.INT&&($=i.RG32I)),b===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.RGB8UI),V===i.UNSIGNED_SHORT&&($=i.RGB16UI),V===i.UNSIGNED_INT&&($=i.RGB32UI),V===i.BYTE&&($=i.RGB8I),V===i.SHORT&&($=i.RGB16I),V===i.INT&&($=i.RGB32I)),b===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.RGBA8UI),V===i.UNSIGNED_SHORT&&($=i.RGBA16UI),V===i.UNSIGNED_INT&&($=i.RGBA32UI),V===i.BYTE&&($=i.RGBA8I),V===i.SHORT&&($=i.RGBA16I),V===i.INT&&($=i.RGBA32I)),b===i.RGB&&(V===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),V===i.UNSIGNED_INT_10F_11F_11F_REV&&($=i.R11F_G11F_B10F)),b===i.RGBA){let De=ie?er:it.getTransfer(X);V===i.FLOAT&&($=i.RGBA32F),V===i.HALF_FLOAT&&($=i.RGBA16F),V===i.UNSIGNED_BYTE&&($=De===at?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function v(E,b){let V;return E?b===null||b===bi||b===Ds?V=i.DEPTH24_STENCIL8:b===Pn?V=i.DEPTH32F_STENCIL8:b===Ps&&(V=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===bi||b===Ds?V=i.DEPTH_COMPONENT24:b===Pn?V=i.DEPTH_COMPONENT32F:b===Ps&&(V=i.DEPTH_COMPONENT16),V}function C(E,b){return m(E)===!0||E.isFramebufferTexture&&E.minFilter!==Kt&&E.minFilter!==an?Math.log2(Math.max(b.width,b.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?b.mipmaps.length:1}function T(E){let b=E.target;b.removeEventListener("dispose",T),I(b),b.isVideoTexture&&h.delete(b)}function A(E){let b=E.target;b.removeEventListener("dispose",A),x(b)}function I(E){let b=n.get(E);if(b.__webglInit===void 0)return;let V=E.source,X=d.get(V);if(X){let ie=X[b.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&w(E),Object.keys(X).length===0&&d.delete(V)}n.remove(E)}function w(E){let b=n.get(E);i.deleteTexture(b.__webglTexture);let V=E.source,X=d.get(V);delete X[b.__cacheKey],a.memory.textures--}function x(E){let b=n.get(E);if(E.depthTexture&&(E.depthTexture.dispose(),n.remove(E.depthTexture)),E.isWebGLCubeRenderTarget)for(let X=0;X<6;X++){if(Array.isArray(b.__webglFramebuffer[X]))for(let ie=0;ie<b.__webglFramebuffer[X].length;ie++)i.deleteFramebuffer(b.__webglFramebuffer[X][ie]);else i.deleteFramebuffer(b.__webglFramebuffer[X]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[X])}else{if(Array.isArray(b.__webglFramebuffer))for(let X=0;X<b.__webglFramebuffer.length;X++)i.deleteFramebuffer(b.__webglFramebuffer[X]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let X=0;X<b.__webglColorRenderbuffer.length;X++)b.__webglColorRenderbuffer[X]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[X]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let V=E.textures;for(let X=0,ie=V.length;X<ie;X++){let $=n.get(V[X]);$.__webglTexture&&(i.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(V[X])}n.remove(E)}let R=0;function L(){R=0}function U(){let E=R;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),R+=1,E}function N(E){let b=[];return b.push(E.wrapS),b.push(E.wrapT),b.push(E.wrapR||0),b.push(E.magFilter),b.push(E.minFilter),b.push(E.anisotropy),b.push(E.internalFormat),b.push(E.format),b.push(E.type),b.push(E.generateMipmaps),b.push(E.premultiplyAlpha),b.push(E.flipY),b.push(E.unpackAlignment),b.push(E.colorSpace),b.join()}function O(E,b){let V=n.get(E);if(E.isVideoTexture&&fe(E),E.isRenderTargetTexture===!1&&E.isExternalTexture!==!0&&E.version>0&&V.__version!==E.version){let X=E.image;if(X===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(X.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(V,E,b);return}}else E.isExternalTexture&&(V.__webglTexture=E.sourceTexture?E.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+b)}function z(E,b){let V=n.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&V.__version!==E.version){q(V,E,b);return}t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+b)}function J(E,b){let V=n.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&V.__version!==E.version){q(V,E,b);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+b)}function H(E,b){let V=n.get(E);if(E.version>0&&V.__version!==E.version){Q(V,E,b);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+b)}let ne={[_s]:i.REPEAT,[fi]:i.CLAMP_TO_EDGE,[Ra]:i.MIRRORED_REPEAT},he={[Kt]:i.NEAREST,[Uu]:i.NEAREST_MIPMAP_NEAREST,[Cr]:i.NEAREST_MIPMAP_LINEAR,[an]:i.LINEAR,[uo]:i.LINEAR_MIPMAP_NEAREST,[In]:i.LINEAR_MIPMAP_LINEAR},ye={[ku]:i.NEVER,[Wu]:i.ALWAYS,[Bu]:i.LESS,[Sc]:i.LEQUAL,[zu]:i.EQUAL,[Gu]:i.GEQUAL,[Vu]:i.GREATER,[Hu]:i.NOTEQUAL};function Oe(E,b){if(b.type===Pn&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===an||b.magFilter===uo||b.magFilter===Cr||b.magFilter===In||b.minFilter===an||b.minFilter===uo||b.minFilter===Cr||b.minFilter===In)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(E,i.TEXTURE_WRAP_S,ne[b.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,ne[b.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,ne[b.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,he[b.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,he[b.minFilter]),b.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,ye[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Kt||b.minFilter!==Cr&&b.minFilter!==In||b.type===Pn&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){let V=e.get("EXT_texture_filter_anisotropic");i.texParameterf(E,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function j(E,b){let V=!1;E.__webglInit===void 0&&(E.__webglInit=!0,b.addEventListener("dispose",T));let X=b.source,ie=d.get(X);ie===void 0&&(ie={},d.set(X,ie));let $=N(b);if($!==E.__cacheKey){ie[$]===void 0&&(ie[$]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),ie[$].usedTimes++;let De=ie[E.__cacheKey];De!==void 0&&(ie[E.__cacheKey].usedTimes--,De.usedTimes===0&&w(b)),E.__cacheKey=$,E.__webglTexture=ie[$].texture}return V}function pe(E,b,V){return Math.floor(Math.floor(E/V)/b)}function Ve(E,b,V,X){let $=E.updateRanges;if($.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,b.width,b.height,V,X,b.data);else{$.sort((ae,Me)=>ae.start-Me.start);let De=0;for(let ae=1;ae<$.length;ae++){let Me=$[De],He=$[ae],Ue=Me.start+Me.count,_e=pe(He.start,b.width,4),Ze=pe(Me.start,b.width,4);He.start<=Ue+1&&_e===Ze&&pe(He.start+He.count-1,b.width,4)===_e?Me.count=Math.max(Me.count,He.start+He.count-Me.start):(++De,$[De]=He)}$.length=De+1;let ue=i.getParameter(i.UNPACK_ROW_LENGTH),Ie=i.getParameter(i.UNPACK_SKIP_PIXELS),Pe=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,b.width);for(let ae=0,Me=$.length;ae<Me;ae++){let He=$[ae],Ue=Math.floor(He.start/4),_e=Math.ceil(He.count/4),Ze=Ue%b.width,D=Math.floor(Ue/b.width),ce=_e,me=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ze),i.pixelStorei(i.UNPACK_SKIP_ROWS,D),t.texSubImage2D(i.TEXTURE_2D,0,Ze,D,ce,me,V,X,b.data)}E.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,ue),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ie),i.pixelStorei(i.UNPACK_SKIP_ROWS,Pe)}}function q(E,b,V){let X=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(X=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(X=i.TEXTURE_3D);let ie=j(E,b),$=b.source;t.bindTexture(X,E.__webglTexture,i.TEXTURE0+V);let De=n.get($);if($.version!==De.__version||ie===!0){t.activeTexture(i.TEXTURE0+V);let ue=it.getPrimaries(it.workingColorSpace),Ie=b.colorSpace===ei?null:it.getPrimaries(b.colorSpace),Pe=b.colorSpace===ei||ue===Ie?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pe);let ae=y(b.image,!1,s.maxTextureSize);ae=We(b,ae);let Me=r.convert(b.format,b.colorSpace),He=r.convert(b.type),Ue=_(b.internalFormat,Me,He,b.colorSpace,b.isVideoTexture);Oe(X,b);let _e,Ze=b.mipmaps,D=b.isVideoTexture!==!0,ce=De.__version===void 0||ie===!0,me=$.dataReady,Ce=C(b,ae);if(b.isDepthTexture)Ue=v(b.format===Us,b.type),ce&&(D?t.texStorage2D(i.TEXTURE_2D,1,Ue,ae.width,ae.height):t.texImage2D(i.TEXTURE_2D,0,Ue,ae.width,ae.height,0,Me,He,null));else if(b.isDataTexture)if(Ze.length>0){D&&ce&&t.texStorage2D(i.TEXTURE_2D,Ce,Ue,Ze[0].width,Ze[0].height);for(let oe=0,te=Ze.length;oe<te;oe++)_e=Ze[oe],D?me&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,_e.width,_e.height,Me,He,_e.data):t.texImage2D(i.TEXTURE_2D,oe,Ue,_e.width,_e.height,0,Me,He,_e.data);b.generateMipmaps=!1}else D?(ce&&t.texStorage2D(i.TEXTURE_2D,Ce,Ue,ae.width,ae.height),me&&Ve(b,ae,Me,He)):t.texImage2D(i.TEXTURE_2D,0,Ue,ae.width,ae.height,0,Me,He,ae.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){D&&ce&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ce,Ue,Ze[0].width,Ze[0].height,ae.depth);for(let oe=0,te=Ze.length;oe<te;oe++)if(_e=Ze[oe],b.format!==mn)if(Me!==null)if(D){if(me)if(b.layerUpdates.size>0){let Le=Lc(_e.width,_e.height,b.format,b.type);for(let qe of b.layerUpdates){let ht=_e.data.subarray(qe*Le/_e.data.BYTES_PER_ELEMENT,(qe+1)*Le/_e.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,qe,_e.width,_e.height,1,Me,ht)}b.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,0,_e.width,_e.height,ae.depth,Me,_e.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,oe,Ue,_e.width,_e.height,ae.depth,0,_e.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else D?me&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,0,_e.width,_e.height,ae.depth,Me,He,_e.data):t.texImage3D(i.TEXTURE_2D_ARRAY,oe,Ue,_e.width,_e.height,ae.depth,0,Me,He,_e.data)}else{D&&ce&&t.texStorage2D(i.TEXTURE_2D,Ce,Ue,Ze[0].width,Ze[0].height);for(let oe=0,te=Ze.length;oe<te;oe++)_e=Ze[oe],b.format!==mn?Me!==null?D?me&&t.compressedTexSubImage2D(i.TEXTURE_2D,oe,0,0,_e.width,_e.height,Me,_e.data):t.compressedTexImage2D(i.TEXTURE_2D,oe,Ue,_e.width,_e.height,0,_e.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):D?me&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,_e.width,_e.height,Me,He,_e.data):t.texImage2D(i.TEXTURE_2D,oe,Ue,_e.width,_e.height,0,Me,He,_e.data)}else if(b.isDataArrayTexture)if(D){if(ce&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ce,Ue,ae.width,ae.height,ae.depth),me)if(b.layerUpdates.size>0){let oe=Lc(ae.width,ae.height,b.format,b.type);for(let te of b.layerUpdates){let Le=ae.data.subarray(te*oe/ae.data.BYTES_PER_ELEMENT,(te+1)*oe/ae.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,te,ae.width,ae.height,1,Me,He,Le)}b.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ae.width,ae.height,ae.depth,Me,He,ae.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ue,ae.width,ae.height,ae.depth,0,Me,He,ae.data);else if(b.isData3DTexture)D?(ce&&t.texStorage3D(i.TEXTURE_3D,Ce,Ue,ae.width,ae.height,ae.depth),me&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ae.width,ae.height,ae.depth,Me,He,ae.data)):t.texImage3D(i.TEXTURE_3D,0,Ue,ae.width,ae.height,ae.depth,0,Me,He,ae.data);else if(b.isFramebufferTexture){if(ce)if(D)t.texStorage2D(i.TEXTURE_2D,Ce,Ue,ae.width,ae.height);else{let oe=ae.width,te=ae.height;for(let Le=0;Le<Ce;Le++)t.texImage2D(i.TEXTURE_2D,Le,Ue,oe,te,0,Me,He,null),oe>>=1,te>>=1}}else if(Ze.length>0){if(D&&ce){let oe=Se(Ze[0]);t.texStorage2D(i.TEXTURE_2D,Ce,Ue,oe.width,oe.height)}for(let oe=0,te=Ze.length;oe<te;oe++)_e=Ze[oe],D?me&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,Me,He,_e):t.texImage2D(i.TEXTURE_2D,oe,Ue,Me,He,_e);b.generateMipmaps=!1}else if(D){if(ce){let oe=Se(ae);t.texStorage2D(i.TEXTURE_2D,Ce,Ue,oe.width,oe.height)}me&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Me,He,ae)}else t.texImage2D(i.TEXTURE_2D,0,Ue,Me,He,ae);m(b)&&f(X),De.__version=$.version,b.onUpdate&&b.onUpdate(b)}E.__version=b.version}function Q(E,b,V){if(b.image.length!==6)return;let X=j(E,b),ie=b.source;t.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+V);let $=n.get(ie);if(ie.version!==$.__version||X===!0){t.activeTexture(i.TEXTURE0+V);let De=it.getPrimaries(it.workingColorSpace),ue=b.colorSpace===ei?null:it.getPrimaries(b.colorSpace),Ie=b.colorSpace===ei||De===ue?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ie);let Pe=b.isCompressedTexture||b.image[0].isCompressedTexture,ae=b.image[0]&&b.image[0].isDataTexture,Me=[];for(let te=0;te<6;te++)!Pe&&!ae?Me[te]=y(b.image[te],!0,s.maxCubemapSize):Me[te]=ae?b.image[te].image:b.image[te],Me[te]=We(b,Me[te]);let He=Me[0],Ue=r.convert(b.format,b.colorSpace),_e=r.convert(b.type),Ze=_(b.internalFormat,Ue,_e,b.colorSpace),D=b.isVideoTexture!==!0,ce=$.__version===void 0||X===!0,me=ie.dataReady,Ce=C(b,He);Oe(i.TEXTURE_CUBE_MAP,b);let oe;if(Pe){D&&ce&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ce,Ze,He.width,He.height);for(let te=0;te<6;te++){oe=Me[te].mipmaps;for(let Le=0;Le<oe.length;Le++){let qe=oe[Le];b.format!==mn?Ue!==null?D?me&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Le,0,0,qe.width,qe.height,Ue,qe.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Le,Ze,qe.width,qe.height,0,qe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):D?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Le,0,0,qe.width,qe.height,Ue,_e,qe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Le,Ze,qe.width,qe.height,0,Ue,_e,qe.data)}}}else{if(oe=b.mipmaps,D&&ce){oe.length>0&&Ce++;let te=Se(Me[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ce,Ze,te.width,te.height)}for(let te=0;te<6;te++)if(ae){D?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,0,0,Me[te].width,Me[te].height,Ue,_e,Me[te].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,Ze,Me[te].width,Me[te].height,0,Ue,_e,Me[te].data);for(let Le=0;Le<oe.length;Le++){let ht=oe[Le].image[te].image;D?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Le+1,0,0,ht.width,ht.height,Ue,_e,ht.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Le+1,Ze,ht.width,ht.height,0,Ue,_e,ht.data)}}else{D?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,0,0,Ue,_e,Me[te]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,Ze,Ue,_e,Me[te]);for(let Le=0;Le<oe.length;Le++){let qe=oe[Le];D?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Le+1,0,0,Ue,_e,qe.image[te]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+te,Le+1,Ze,Ue,_e,qe.image[te])}}}m(b)&&f(i.TEXTURE_CUBE_MAP),$.__version=ie.version,b.onUpdate&&b.onUpdate(b)}E.__version=b.version}function ge(E,b,V,X,ie,$){let De=r.convert(V.format,V.colorSpace),ue=r.convert(V.type),Ie=_(V.internalFormat,De,ue,V.colorSpace),Pe=n.get(b),ae=n.get(V);if(ae.__renderTarget=b,!Pe.__hasExternalTextures){let Me=Math.max(1,b.width>>$),He=Math.max(1,b.height>>$);ie===i.TEXTURE_3D||ie===i.TEXTURE_2D_ARRAY?t.texImage3D(ie,$,Ie,Me,He,b.depth,0,De,ue,null):t.texImage2D(ie,$,Ie,Me,He,0,De,ue,null)}t.bindFramebuffer(i.FRAMEBUFFER,E),re(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,X,ie,ae.__webglTexture,0,de(b)):(ie===i.TEXTURE_2D||ie>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,X,ie,ae.__webglTexture,$),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ee(E,b,V){if(i.bindRenderbuffer(i.RENDERBUFFER,E),b.depthBuffer){let X=b.depthTexture,ie=X&&X.isDepthTexture?X.type:null,$=v(b.stencilBuffer,ie),De=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ue=de(b);re(b)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ue,$,b.width,b.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,ue,$,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,$,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,De,i.RENDERBUFFER,E)}else{let X=b.textures;for(let ie=0;ie<X.length;ie++){let $=X[ie],De=r.convert($.format,$.colorSpace),ue=r.convert($.type),Ie=_($.internalFormat,De,ue,$.colorSpace),Pe=de(b);V&&re(b)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe,Ie,b.width,b.height):re(b)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Pe,Ie,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,Ie,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function we(E,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,E),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let X=n.get(b.depthTexture);X.__renderTarget=b,(!X.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),O(b.depthTexture,0);let ie=X.__webglTexture,$=de(b);if(b.depthTexture.format===bs)re(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0);else if(b.depthTexture.format===Us)re(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0);else throw new Error("Unknown depthTexture format")}function $e(E){let b=n.get(E),V=E.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==E.depthTexture){let X=E.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),X){let ie=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,X.removeEventListener("dispose",ie)};X.addEventListener("dispose",ie),b.__depthDisposeCallback=ie}b.__boundDepthTexture=X}if(E.depthTexture&&!b.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");let X=E.texture.mipmaps;X&&X.length>0?we(b.__webglFramebuffer[0],E):we(b.__webglFramebuffer,E)}else if(V){b.__webglDepthbuffer=[];for(let X=0;X<6;X++)if(t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[X]),b.__webglDepthbuffer[X]===void 0)b.__webglDepthbuffer[X]=i.createRenderbuffer(),Ee(b.__webglDepthbuffer[X],E,!1);else{let ie=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=b.__webglDepthbuffer[X];i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,$)}}else{let X=E.texture.mipmaps;if(X&&X.length>0?t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),Ee(b.__webglDepthbuffer,E,!1);else{let ie=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,$)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function tt(E,b,V){let X=n.get(E);b!==void 0&&ge(X.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&$e(E)}function P(E){let b=E.texture,V=n.get(E),X=n.get(b);E.addEventListener("dispose",A);let ie=E.textures,$=E.isWebGLCubeRenderTarget===!0,De=ie.length>1;if(De||(X.__webglTexture===void 0&&(X.__webglTexture=i.createTexture()),X.__version=b.version,a.memory.textures++),$){V.__webglFramebuffer=[];for(let ue=0;ue<6;ue++)if(b.mipmaps&&b.mipmaps.length>0){V.__webglFramebuffer[ue]=[];for(let Ie=0;Ie<b.mipmaps.length;Ie++)V.__webglFramebuffer[ue][Ie]=i.createFramebuffer()}else V.__webglFramebuffer[ue]=i.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){V.__webglFramebuffer=[];for(let ue=0;ue<b.mipmaps.length;ue++)V.__webglFramebuffer[ue]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(De)for(let ue=0,Ie=ie.length;ue<Ie;ue++){let Pe=n.get(ie[ue]);Pe.__webglTexture===void 0&&(Pe.__webglTexture=i.createTexture(),a.memory.textures++)}if(E.samples>0&&re(E)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let ue=0;ue<ie.length;ue++){let Ie=ie[ue];V.__webglColorRenderbuffer[ue]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[ue]);let Pe=r.convert(Ie.format,Ie.colorSpace),ae=r.convert(Ie.type),Me=_(Ie.internalFormat,Pe,ae,Ie.colorSpace,E.isXRRenderTarget===!0),He=de(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,He,Me,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ue,i.RENDERBUFFER,V.__webglColorRenderbuffer[ue])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),Ee(V.__webglDepthRenderbuffer,E,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if($){t.bindTexture(i.TEXTURE_CUBE_MAP,X.__webglTexture),Oe(i.TEXTURE_CUBE_MAP,b);for(let ue=0;ue<6;ue++)if(b.mipmaps&&b.mipmaps.length>0)for(let Ie=0;Ie<b.mipmaps.length;Ie++)ge(V.__webglFramebuffer[ue][Ie],E,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ue,Ie);else ge(V.__webglFramebuffer[ue],E,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0);m(b)&&f(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(De){for(let ue=0,Ie=ie.length;ue<Ie;ue++){let Pe=ie[ue],ae=n.get(Pe),Me=i.TEXTURE_2D;(E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(Me=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Me,ae.__webglTexture),Oe(Me,Pe),ge(V.__webglFramebuffer,E,Pe,i.COLOR_ATTACHMENT0+ue,Me,0),m(Pe)&&f(Me)}t.unbindTexture()}else{let ue=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(ue=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ue,X.__webglTexture),Oe(ue,b),b.mipmaps&&b.mipmaps.length>0)for(let Ie=0;Ie<b.mipmaps.length;Ie++)ge(V.__webglFramebuffer[Ie],E,b,i.COLOR_ATTACHMENT0,ue,Ie);else ge(V.__webglFramebuffer,E,b,i.COLOR_ATTACHMENT0,ue,0);m(b)&&f(ue),t.unbindTexture()}E.depthBuffer&&$e(E)}function ee(E){let b=E.textures;for(let V=0,X=b.length;V<X;V++){let ie=b[V];if(m(ie)){let $=S(E),De=n.get(ie).__webglTexture;t.bindTexture($,De),f($),t.unbindTexture()}}}let K=[],Z=[];function Y(E){if(E.samples>0){if(re(E)===!1){let b=E.textures,V=E.width,X=E.height,ie=i.COLOR_BUFFER_BIT,$=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,De=n.get(E),ue=b.length>1;if(ue)for(let Pe=0;Pe<b.length;Pe++)t.bindFramebuffer(i.FRAMEBUFFER,De.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,De.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,De.__webglMultisampledFramebuffer);let Ie=E.texture.mipmaps;Ie&&Ie.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,De.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,De.__webglFramebuffer);for(let Pe=0;Pe<b.length;Pe++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(ie|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(ie|=i.STENCIL_BUFFER_BIT)),ue){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,De.__webglColorRenderbuffer[Pe]);let ae=n.get(b[Pe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ae,0)}i.blitFramebuffer(0,0,V,X,0,0,V,X,ie,i.NEAREST),l===!0&&(K.length=0,Z.length=0,K.push(i.COLOR_ATTACHMENT0+Pe),E.depthBuffer&&E.resolveDepthBuffer===!1&&(K.push($),Z.push($),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Z)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,K))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ue)for(let Pe=0;Pe<b.length;Pe++){t.bindFramebuffer(i.FRAMEBUFFER,De.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.RENDERBUFFER,De.__webglColorRenderbuffer[Pe]);let ae=n.get(b[Pe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,De.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.TEXTURE_2D,ae,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,De.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.resolveDepthBuffer===!1&&l){let b=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function de(E){return Math.min(s.maxSamples,E.samples)}function re(E){let b=n.get(E);return E.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function fe(E){let b=a.render.frame;h.get(E)!==b&&(h.set(E,b),E.update())}function We(E,b){let V=E.colorSpace,X=E.format,ie=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||V!==Fi&&V!==ei&&(it.getTransfer(V)===at?(X!==mn||ie!==Mn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),b}function Se(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=U,this.resetTextureUnits=L,this.setTexture2D=O,this.setTexture2DArray=z,this.setTexture3D=J,this.setTextureCube=H,this.rebindTextures=tt,this.setupRenderTarget=P,this.updateRenderTargetMipmap=ee,this.updateMultisampleRenderTarget=Y,this.setupDepthRenderbuffer=$e,this.setupFrameBufferTexture=ge,this.useMultisampledRTT=re}function vy(i,e){function t(n,s=ei){let r,a=it.getTransfer(s);if(n===Mn)return i.UNSIGNED_BYTE;if(n===po)return i.UNSIGNED_SHORT_4_4_4_4;if(n===mo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===vc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===yc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===mc)return i.BYTE;if(n===gc)return i.SHORT;if(n===Ps)return i.UNSIGNED_SHORT;if(n===fo)return i.INT;if(n===bi)return i.UNSIGNED_INT;if(n===Pn)return i.FLOAT;if(n===Ls)return i.HALF_FLOAT;if(n===xc)return i.ALPHA;if(n===_c)return i.RGB;if(n===mn)return i.RGBA;if(n===bs)return i.DEPTH_COMPONENT;if(n===Us)return i.DEPTH_STENCIL;if(n===bc)return i.RED;if(n===go)return i.RED_INTEGER;if(n===wc)return i.RG;if(n===vo)return i.RG_INTEGER;if(n===yo)return i.RGBA_INTEGER;if(n===Rr||n===Ir||n===Pr||n===Lr)if(a===at)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Rr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ir)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Pr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Lr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Rr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ir)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Pr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Lr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===xo||n===_o||n===bo||n===wo)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===xo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===_o)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===bo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===wo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Mo||n===So||n===To)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Mo||n===So)return a===at?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===To)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ao||n===Eo||n===Co||n===Ro||n===Io||n===Po||n===Lo||n===Do||n===Uo||n===No||n===Fo||n===Oo||n===ko||n===Bo)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ao)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Eo)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Co)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ro)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Io)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Po)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Lo)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Do)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Uo)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===No)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Fo)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Oo)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ko)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Bo)return a===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===zo||n===Vo||n===Ho)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===zo)return a===at?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Vo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ho)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Go||n===Wo||n===Xo||n===qo)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Go)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Wo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Xo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===qo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ds?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var yy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,xy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Xc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new pr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new bt({vertexShader:yy,fragmentShader:xy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new lt(new Qt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},qc=class extends Zn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,p=null,g=null,y=typeof XRWebGLBinding<"u",m=new Xc,f={},S=t.getContextAttributes(),_=null,v=null,C=[],T=[],A=new ve,I=null,w=new Vt;w.viewport=new pt;let x=new Vt;x.viewport=new pt;let R=[w,x],L=new eo,U=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let Q=C[q];return Q===void 0&&(Q=new Ts,C[q]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(q){let Q=C[q];return Q===void 0&&(Q=new Ts,C[q]=Q),Q.getGripSpace()},this.getHand=function(q){let Q=C[q];return Q===void 0&&(Q=new Ts,C[q]=Q),Q.getHandSpace()};function O(q){let Q=T.indexOf(q.inputSource);if(Q===-1)return;let ge=C[Q];ge!==void 0&&(ge.update(q.inputSource,q.frame,c||a),ge.dispatchEvent({type:q.type,data:q.inputSource}))}function z(){s.removeEventListener("select",O),s.removeEventListener("selectstart",O),s.removeEventListener("selectend",O),s.removeEventListener("squeeze",O),s.removeEventListener("squeezestart",O),s.removeEventListener("squeezeend",O),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",J);for(let q=0;q<C.length;q++){let Q=T[q];Q!==null&&(T[q]=null,C[q].disconnect(Q))}U=null,N=null,m.reset();for(let q in f)delete f[q];e.setRenderTarget(_),p=null,d=null,u=null,s=null,v=null,Ve.stop(),n.isPresenting=!1,e.setPixelRatio(I),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(_=e.getRenderTarget(),s.addEventListener("select",O),s.addEventListener("selectstart",O),s.addEventListener("selectend",O),s.addEventListener("squeeze",O),s.addEventListener("squeezestart",O),s.addEventListener("squeezeend",O),s.addEventListener("end",z),s.addEventListener("inputsourceschange",J),S.xrCompatible!==!0&&await t.makeXRCompatible(),I=e.getPixelRatio(),e.getSize(A),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let ge=null,Ee=null,we=null;S.depth&&(we=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ge=S.stencil?Us:bs,Ee=S.stencil?Ds:bi);let $e={colorFormat:t.RGBA8,depthFormat:we,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer($e),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),v=new Yt(d.textureWidth,d.textureHeight,{format:mn,type:Mn,depthTexture:new fr(d.textureWidth,d.textureHeight,Ee,void 0,void 0,void 0,void 0,void 0,void 0,ge),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let ge={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,ge),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),v=new Yt(p.framebufferWidth,p.framebufferHeight,{format:mn,type:Mn,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ve.setContext(s),Ve.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function J(q){for(let Q=0;Q<q.removed.length;Q++){let ge=q.removed[Q],Ee=T.indexOf(ge);Ee>=0&&(T[Ee]=null,C[Ee].disconnect(ge))}for(let Q=0;Q<q.added.length;Q++){let ge=q.added[Q],Ee=T.indexOf(ge);if(Ee===-1){for(let $e=0;$e<C.length;$e++)if($e>=T.length){T.push(ge),Ee=$e;break}else if(T[$e]===null){T[$e]=ge,Ee=$e;break}if(Ee===-1)break}let we=C[Ee];we&&we.connect(ge)}}let H=new F,ne=new F;function he(q,Q,ge){H.setFromMatrixPosition(Q.matrixWorld),ne.setFromMatrixPosition(ge.matrixWorld);let Ee=H.distanceTo(ne),we=Q.projectionMatrix.elements,$e=ge.projectionMatrix.elements,tt=we[14]/(we[10]-1),P=we[14]/(we[10]+1),ee=(we[9]+1)/we[5],K=(we[9]-1)/we[5],Z=(we[8]-1)/we[0],Y=($e[8]+1)/$e[0],de=tt*Z,re=tt*Y,fe=Ee/(-Z+Y),We=fe*-Z;if(Q.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(We),q.translateZ(fe),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),we[10]===-1)q.projectionMatrix.copy(Q.projectionMatrix),q.projectionMatrixInverse.copy(Q.projectionMatrixInverse);else{let Se=tt+fe,E=P+fe,b=de-We,V=re+(Ee-We),X=ee*P/E*Se,ie=K*P/E*Se;q.projectionMatrix.makePerspective(b,V,X,ie,Se,E),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function ye(q,Q){Q===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(Q.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let Q=q.near,ge=q.far;m.texture!==null&&(m.depthNear>0&&(Q=m.depthNear),m.depthFar>0&&(ge=m.depthFar)),L.near=x.near=w.near=Q,L.far=x.far=w.far=ge,(U!==L.near||N!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),U=L.near,N=L.far),L.layers.mask=q.layers.mask|6,w.layers.mask=L.layers.mask&3,x.layers.mask=L.layers.mask&5;let Ee=q.parent,we=L.cameras;ye(L,Ee);for(let $e=0;$e<we.length;$e++)ye(we[$e],Ee);we.length===2?he(L,w,x):L.projectionMatrix.copy(w.projectionMatrix),Oe(q,L,Ee)};function Oe(q,Q,ge){ge===null?q.matrix.copy(Q.matrixWorld):(q.matrix.copy(ge.matrixWorld),q.matrix.invert(),q.matrix.multiply(Q.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(Q.projectionMatrix),q.projectionMatrixInverse.copy(Q.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=ws*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(d===null&&p===null))return l},this.setFoveation=function(q){l=q,d!==null&&(d.fixedFoveation=q),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(L)},this.getCameraTexture=function(q){return f[q]};let j=null;function pe(q,Q){if(h=Q.getViewerPose(c||a),g=Q,h!==null){let ge=h.views;p!==null&&(e.setRenderTargetFramebuffer(v,p.framebuffer),e.setRenderTarget(v));let Ee=!1;ge.length!==L.cameras.length&&(L.cameras.length=0,Ee=!0);for(let P=0;P<ge.length;P++){let ee=ge[P],K=null;if(p!==null)K=p.getViewport(ee);else{let Y=u.getViewSubImage(d,ee);K=Y.viewport,P===0&&(e.setRenderTargetTextures(v,Y.colorTexture,Y.depthStencilTexture),e.setRenderTarget(v))}let Z=R[P];Z===void 0&&(Z=new Vt,Z.layers.enable(P),Z.viewport=new pt,R[P]=Z),Z.matrix.fromArray(ee.transform.matrix),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.projectionMatrix.fromArray(ee.projectionMatrix),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert(),Z.viewport.set(K.x,K.y,K.width,K.height),P===0&&(L.matrix.copy(Z.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Ee===!0&&L.cameras.push(Z)}let we=s.enabledFeatures;if(we&&we.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=n.getBinding();let P=u.getDepthInformation(ge[0]);P&&P.isValid&&P.texture&&m.init(P,s.renderState)}if(we&&we.includes("camera-access")&&y){e.state.unbindTexture(),u=n.getBinding();for(let P=0;P<ge.length;P++){let ee=ge[P].camera;if(ee){let K=f[ee];K||(K=new pr,f[ee]=K);let Z=u.getCameraImage(ee);K.sourceTexture=Z}}}}for(let ge=0;ge<C.length;ge++){let Ee=T[ge],we=C[ge];Ee!==null&&we!==void 0&&we.update(Ee,Q,c||a)}j&&j(q,Q),Q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Q}),g=null}let Ve=new Md;Ve.setAnimationLoop(pe),this.setAnimationLoop=function(q){j=q},this.dispose=function(){}}},Yi=new wn,_y=new ft;function by(i,e){function t(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function n(m,f){f.color.getRGB(m.fogColor.value,Cc(i)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,S,_,v){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(m,f):f.isMeshToonMaterial?(r(m,f),u(m,f)):f.isMeshPhongMaterial?(r(m,f),h(m,f)):f.isMeshStandardMaterial?(r(m,f),d(m,f),f.isMeshPhysicalMaterial&&p(m,f,v)):f.isMeshMatcapMaterial?(r(m,f),g(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),y(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(a(m,f),f.isLineDashedMaterial&&o(m,f)):f.isPointsMaterial?l(m,f,S,_):f.isSpriteMaterial?c(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,t(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===Ot&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,t(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===Ot&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,t(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,t(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let S=e.get(f),_=S.envMap,v=S.envMapRotation;_&&(m.envMap.value=_,Yi.copy(v),Yi.x*=-1,Yi.y*=-1,Yi.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Yi.y*=-1,Yi.z*=-1),m.envMapRotation.value.setFromMatrix4(_y.makeRotationFromEuler(Yi)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,m.aoMapTransform))}function a(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform))}function o(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function l(m,f,S,_){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*S,m.scale.value=_*.5,f.map&&(m.map.value=f.map,t(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function c(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function h(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function u(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function d(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,S){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Ot&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=S.texture,m.transmissionSamplerSize.value.set(S.width,S.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function y(m,f){let S=e.get(f).light;m.referencePosition.value.setFromMatrixPosition(S.matrixWorld),m.nearDistance.value=S.shadow.camera.near,m.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function wy(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(S,_){let v=_.program;n.uniformBlockBinding(S,v)}function c(S,_){let v=s[S.id];v===void 0&&(g(S),v=h(S),s[S.id]=v,S.addEventListener("dispose",m));let C=_.program;n.updateUBOMapping(S,C);let T=e.render.frame;r[S.id]!==T&&(d(S),r[S.id]=T)}function h(S){let _=u();S.__bindingPointIndex=_;let v=i.createBuffer(),C=S.__size,T=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,C,T),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,v),v}function u(){for(let S=0;S<o;S++)if(a.indexOf(S)===-1)return a.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(S){let _=s[S.id],v=S.uniforms,C=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let T=0,A=v.length;T<A;T++){let I=Array.isArray(v[T])?v[T]:[v[T]];for(let w=0,x=I.length;w<x;w++){let R=I[w];if(p(R,T,w,C)===!0){let L=R.__offset,U=Array.isArray(R.value)?R.value:[R.value],N=0;for(let O=0;O<U.length;O++){let z=U[O],J=y(z);typeof z=="number"||typeof z=="boolean"?(R.__data[0]=z,i.bufferSubData(i.UNIFORM_BUFFER,L+N,R.__data)):z.isMatrix3?(R.__data[0]=z.elements[0],R.__data[1]=z.elements[1],R.__data[2]=z.elements[2],R.__data[3]=0,R.__data[4]=z.elements[3],R.__data[5]=z.elements[4],R.__data[6]=z.elements[5],R.__data[7]=0,R.__data[8]=z.elements[6],R.__data[9]=z.elements[7],R.__data[10]=z.elements[8],R.__data[11]=0):(z.toArray(R.__data,N),N+=J.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,R.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(S,_,v,C){let T=S.value,A=_+"_"+v;if(C[A]===void 0)return typeof T=="number"||typeof T=="boolean"?C[A]=T:C[A]=T.clone(),!0;{let I=C[A];if(typeof T=="number"||typeof T=="boolean"){if(I!==T)return C[A]=T,!0}else if(I.equals(T)===!1)return I.copy(T),!0}return!1}function g(S){let _=S.uniforms,v=0,C=16;for(let A=0,I=_.length;A<I;A++){let w=Array.isArray(_[A])?_[A]:[_[A]];for(let x=0,R=w.length;x<R;x++){let L=w[x],U=Array.isArray(L.value)?L.value:[L.value];for(let N=0,O=U.length;N<O;N++){let z=U[N],J=y(z),H=v%C,ne=H%J.boundary,he=H+ne;v+=ne,he!==0&&C-he<J.storage&&(v+=C-he),L.__data=new Float32Array(J.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=v,v+=J.storage}}}let T=v%C;return T>0&&(v+=C-T),S.__size=v,S.__cache={},this}function y(S){let _={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(_.boundary=4,_.storage=4):S.isVector2?(_.boundary=8,_.storage=8):S.isVector3||S.isColor?(_.boundary=16,_.storage=12):S.isVector4?(_.boundary=16,_.storage=16):S.isMatrix3?(_.boundary=48,_.storage=48):S.isMatrix4?(_.boundary=64,_.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),_}function m(S){let _=S.target;_.removeEventListener("dispose",m);let v=a.indexOf(_.__bindingPointIndex);a.splice(v,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function f(){for(let S in s)i.deleteBuffer(s[S]);a=[],s={},r={}}return{bind:l,update:c,dispose:f}}var Jo=class{constructor(e={}){let{canvas:t=Xu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let g=new Uint32Array(4),y=new Int32Array(4),m=null,f=null,S=[],_=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Qn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let v=this,C=!1;this._outputColorSpace=It;let T=0,A=0,I=null,w=-1,x=null,R=new pt,L=new pt,U=null,N=new Ke(0),O=0,z=t.width,J=t.height,H=1,ne=null,he=null,ye=new pt(0,0,z,J),Oe=new pt(0,0,z,J),j=!1,pe=new As,Ve=!1,q=!1,Q=new ft,ge=new F,Ee=new pt,we={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},$e=!1;function tt(){return I===null?H:1}let P=n;function ee(M,k){return t.getContext(M,k)}try{let M={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",me,!1),t.addEventListener("webglcontextrestored",Ce,!1),t.addEventListener("webglcontextcreationerror",oe,!1),P===null){let k="webgl2";if(P=ee(k,M),P===null)throw ee(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(M){throw console.error("THREE.WebGLRenderer: "+M.message),M}let K,Z,Y,de,re,fe,We,Se,E,b,V,X,ie,$,De,ue,Ie,Pe,ae,Me,He,Ue,_e,Ze;function D(){K=new z0(P),K.init(),Ue=new vy(P,K),Z=new D0(P,K,e,Ue),Y=new my(P,K),Z.reversedDepthBuffer&&d&&Y.buffers.depth.setReversed(!0),de=new G0(P),re=new ny,fe=new gy(P,K,Y,re,Z,Ue,de),We=new N0(v),Se=new B0(v),E=new Zp(P),_e=new P0(P,E),b=new V0(P,E,de,_e),V=new X0(P,b,E,de),ae=new W0(P,Z,fe),ue=new U0(re),X=new ty(v,We,Se,K,Z,_e,ue),ie=new by(v,re),$=new sy,De=new hy(K),Pe=new I0(v,We,Se,Y,V,p,l),Ie=new fy(v,V,Z),Ze=new wy(P,de,Z,Y),Me=new L0(P,K,de),He=new H0(P,K,de),de.programs=X.programs,v.capabilities=Z,v.extensions=K,v.properties=re,v.renderLists=$,v.shadowMap=Ie,v.state=Y,v.info=de}D();let ce=new qc(v,P);this.xr=ce,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let M=K.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=K.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(M){M!==void 0&&(H=M,this.setSize(z,J,!1))},this.getSize=function(M){return M.set(z,J)},this.setSize=function(M,k,G=!0){if(ce.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}z=M,J=k,t.width=Math.floor(M*H),t.height=Math.floor(k*H),G===!0&&(t.style.width=M+"px",t.style.height=k+"px"),this.setViewport(0,0,M,k)},this.getDrawingBufferSize=function(M){return M.set(z*H,J*H).floor()},this.setDrawingBufferSize=function(M,k,G){z=M,J=k,H=G,t.width=Math.floor(M*G),t.height=Math.floor(k*G),this.setViewport(0,0,M,k)},this.getCurrentViewport=function(M){return M.copy(R)},this.getViewport=function(M){return M.copy(ye)},this.setViewport=function(M,k,G,W){M.isVector4?ye.set(M.x,M.y,M.z,M.w):ye.set(M,k,G,W),Y.viewport(R.copy(ye).multiplyScalar(H).round())},this.getScissor=function(M){return M.copy(Oe)},this.setScissor=function(M,k,G,W){M.isVector4?Oe.set(M.x,M.y,M.z,M.w):Oe.set(M,k,G,W),Y.scissor(L.copy(Oe).multiplyScalar(H).round())},this.getScissorTest=function(){return j},this.setScissorTest=function(M){Y.setScissorTest(j=M)},this.setOpaqueSort=function(M){ne=M},this.setTransparentSort=function(M){he=M},this.getClearColor=function(M){return M.copy(Pe.getClearColor())},this.setClearColor=function(){Pe.setClearColor(...arguments)},this.getClearAlpha=function(){return Pe.getClearAlpha()},this.setClearAlpha=function(){Pe.setClearAlpha(...arguments)},this.clear=function(M=!0,k=!0,G=!0){let W=0;if(M){let B=!1;if(I!==null){let le=I.texture.format;B=le===yo||le===vo||le===go}if(B){let le=I.texture.type,be=le===Mn||le===bi||le===Ps||le===Ds||le===po||le===mo,Re=Pe.getClearColor(),Ae=Pe.getClearAlpha(),ze=Re.r,Ge=Re.g,ke=Re.b;be?(g[0]=ze,g[1]=Ge,g[2]=ke,g[3]=Ae,P.clearBufferuiv(P.COLOR,0,g)):(y[0]=ze,y[1]=Ge,y[2]=ke,y[3]=Ae,P.clearBufferiv(P.COLOR,0,y))}else W|=P.COLOR_BUFFER_BIT}k&&(W|=P.DEPTH_BUFFER_BIT),G&&(W|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",me,!1),t.removeEventListener("webglcontextrestored",Ce,!1),t.removeEventListener("webglcontextcreationerror",oe,!1),Pe.dispose(),$.dispose(),De.dispose(),re.dispose(),We.dispose(),Se.dispose(),V.dispose(),_e.dispose(),Ze.dispose(),X.dispose(),ce.dispose(),ce.removeEventListener("sessionstart",Sn),ce.removeEventListener("sessionend",rh),Mi.stop()};function me(M){M.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function Ce(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;let M=de.autoReset,k=Ie.enabled,G=Ie.autoUpdate,W=Ie.needsUpdate,B=Ie.type;D(),de.autoReset=M,Ie.enabled=k,Ie.autoUpdate=G,Ie.needsUpdate=W,Ie.type=B}function oe(M){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function te(M){let k=M.target;k.removeEventListener("dispose",te),Le(k)}function Le(M){qe(M),re.remove(M)}function qe(M){let k=re.get(M).programs;k!==void 0&&(k.forEach(function(G){X.releaseProgram(G)}),M.isShaderMaterial&&X.releaseShaderCache(M))}this.renderBufferDirect=function(M,k,G,W,B,le){k===null&&(k=we);let be=B.isMesh&&B.matrixWorld.determinant()<0,Re=hf(M,k,G,W,B);Y.setMaterial(W,be);let Ae=G.index,ze=1;if(W.wireframe===!0){if(Ae=b.getWireframeAttribute(G),Ae===void 0)return;ze=2}let Ge=G.drawRange,ke=G.attributes.position,Qe=Ge.start*ze,ot=(Ge.start+Ge.count)*ze;le!==null&&(Qe=Math.max(Qe,le.start*ze),ot=Math.min(ot,(le.start+le.count)*ze)),Ae!==null?(Qe=Math.max(Qe,0),ot=Math.min(ot,Ae.count)):ke!=null&&(Qe=Math.max(Qe,0),ot=Math.min(ot,ke.count));let _t=ot-Qe;if(_t<0||_t===1/0)return;_e.setup(B,W,Re,G,Ae);let ut,ct=Me;if(Ae!==null&&(ut=E.get(Ae),ct=He,ct.setIndex(ut)),B.isMesh)W.wireframe===!0?(Y.setLineWidth(W.wireframeLinewidth*tt()),ct.setMode(P.LINES)):ct.setMode(P.TRIANGLES);else if(B.isLine){let Be=W.linewidth;Be===void 0&&(Be=1),Y.setLineWidth(Be*tt()),B.isLineSegments?ct.setMode(P.LINES):B.isLineLoop?ct.setMode(P.LINE_LOOP):ct.setMode(P.LINE_STRIP)}else B.isPoints?ct.setMode(P.POINTS):B.isSprite&&ct.setMode(P.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)Ms("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ct.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(K.get("WEBGL_multi_draw"))ct.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{let Be=B._multiDrawStarts,gt=B._multiDrawCounts,st=B._multiDrawCount,en=Ae?E.get(Ae).bytesPerElement:1,ns=re.get(W).currentProgram.getUniforms();for(let tn=0;tn<st;tn++)ns.setValue(P,"_gl_DrawID",tn),ct.render(Be[tn]/en,gt[tn])}else if(B.isInstancedMesh)ct.renderInstances(Qe,_t,B.count);else if(G.isInstancedBufferGeometry){let Be=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,gt=Math.min(G.instanceCount,Be);ct.renderInstances(Qe,_t,gt)}else ct.render(Qe,_t)};function ht(M,k,G){M.transparent===!0&&M.side===Lt&&M.forceSinglePass===!1?(M.side=Ot,M.needsUpdate=!0,Zr(M,k,G),M.side=Yn,M.needsUpdate=!0,Zr(M,k,G),M.side=Lt):Zr(M,k,G)}this.compile=function(M,k,G=null){G===null&&(G=M),f=De.get(G),f.init(k),_.push(f),G.traverseVisible(function(B){B.isLight&&B.layers.test(k.layers)&&(f.pushLight(B),B.castShadow&&f.pushShadow(B))}),M!==G&&M.traverseVisible(function(B){B.isLight&&B.layers.test(k.layers)&&(f.pushLight(B),B.castShadow&&f.pushShadow(B))}),f.setupLights();let W=new Set;return M.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;let le=B.material;if(le)if(Array.isArray(le))for(let be=0;be<le.length;be++){let Re=le[be];ht(Re,G,B),W.add(Re)}else ht(le,G,B),W.add(le)}),f=_.pop(),W},this.compileAsync=function(M,k,G=null){let W=this.compile(M,k,G);return new Promise(B=>{function le(){if(W.forEach(function(be){re.get(be).currentProgram.isReady()&&W.delete(be)}),W.size===0){B(M);return}setTimeout(le,10)}K.get("KHR_parallel_shader_compile")!==null?le():setTimeout(le,10)})};let rt=null;function Bn(M){rt&&rt(M)}function Sn(){Mi.stop()}function rh(){Mi.start()}let Mi=new Md;Mi.setAnimationLoop(Bn),typeof self<"u"&&Mi.setContext(self),this.setAnimationLoop=function(M){rt=M,ce.setAnimationLoop(M),M===null?Mi.stop():Mi.start()},ce.addEventListener("sessionstart",Sn),ce.addEventListener("sessionend",rh),this.render=function(M,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),ce.enabled===!0&&ce.isPresenting===!0&&(ce.cameraAutoUpdate===!0&&ce.updateCamera(k),k=ce.getCamera()),M.isScene===!0&&M.onBeforeRender(v,M,k,I),f=De.get(M,_.length),f.init(k),_.push(f),Q.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),pe.setFromProjectionMatrix(Q,bn,k.reversedDepth),q=this.localClippingEnabled,Ve=ue.init(this.clippingPlanes,q),m=$.get(M,S.length),m.init(),S.push(m),ce.enabled===!0&&ce.isPresenting===!0){let le=v.xr.getDepthSensingMesh();le!==null&&cl(le,k,-1/0,v.sortObjects)}cl(M,k,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(ne,he),$e=ce.enabled===!1||ce.isPresenting===!1||ce.hasDepthSensing()===!1,$e&&Pe.addToRenderList(m,M),this.info.render.frame++,Ve===!0&&ue.beginShadows();let G=f.state.shadowsArray;Ie.render(G,M,k),Ve===!0&&ue.endShadows(),this.info.autoReset===!0&&this.info.reset();let W=m.opaque,B=m.transmissive;if(f.setupLights(),k.isArrayCamera){let le=k.cameras;if(B.length>0)for(let be=0,Re=le.length;be<Re;be++){let Ae=le[be];oh(W,B,M,Ae)}$e&&Pe.render(M);for(let be=0,Re=le.length;be<Re;be++){let Ae=le[be];ah(m,M,Ae,Ae.viewport)}}else B.length>0&&oh(W,B,M,k),$e&&Pe.render(M),ah(m,M,k);I!==null&&A===0&&(fe.updateMultisampleRenderTarget(I),fe.updateRenderTargetMipmap(I)),M.isScene===!0&&M.onAfterRender(v,M,k),_e.resetDefaultState(),w=-1,x=null,_.pop(),_.length>0?(f=_[_.length-1],Ve===!0&&ue.setGlobalState(v.clippingPlanes,f.state.camera)):f=null,S.pop(),S.length>0?m=S[S.length-1]:m=null};function cl(M,k,G,W){if(M.visible===!1)return;if(M.layers.test(k.layers)){if(M.isGroup)G=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(k);else if(M.isLight)f.pushLight(M),M.castShadow&&f.pushShadow(M);else if(M.isSprite){if(!M.frustumCulled||pe.intersectsSprite(M)){W&&Ee.setFromMatrixPosition(M.matrixWorld).applyMatrix4(Q);let be=V.update(M),Re=M.material;Re.visible&&m.push(M,be,Re,G,Ee.z,null)}}else if((M.isMesh||M.isLine||M.isPoints)&&(!M.frustumCulled||pe.intersectsObject(M))){let be=V.update(M),Re=M.material;if(W&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),Ee.copy(M.boundingSphere.center)):(be.boundingSphere===null&&be.computeBoundingSphere(),Ee.copy(be.boundingSphere.center)),Ee.applyMatrix4(M.matrixWorld).applyMatrix4(Q)),Array.isArray(Re)){let Ae=be.groups;for(let ze=0,Ge=Ae.length;ze<Ge;ze++){let ke=Ae[ze],Qe=Re[ke.materialIndex];Qe&&Qe.visible&&m.push(M,be,Qe,G,Ee.z,ke)}}else Re.visible&&m.push(M,be,Re,G,Ee.z,null)}}let le=M.children;for(let be=0,Re=le.length;be<Re;be++)cl(le[be],k,G,W)}function ah(M,k,G,W){let B=M.opaque,le=M.transmissive,be=M.transparent;f.setupLightsView(G),Ve===!0&&ue.setGlobalState(v.clippingPlanes,G),W&&Y.viewport(R.copy(W)),B.length>0&&Yr(B,k,G),le.length>0&&Yr(le,k,G),be.length>0&&Yr(be,k,G),Y.buffers.depth.setTest(!0),Y.buffers.depth.setMask(!0),Y.buffers.color.setMask(!0),Y.setPolygonOffset(!1)}function oh(M,k,G,W){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[W.id]===void 0&&(f.state.transmissionRenderTarget[W.id]=new Yt(1,1,{generateMipmaps:!0,type:K.has("EXT_color_buffer_half_float")||K.has("EXT_color_buffer_float")?Ls:Mn,minFilter:In,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:it.workingColorSpace}));let le=f.state.transmissionRenderTarget[W.id],be=W.viewport||R;le.setSize(be.z*v.transmissionResolutionScale,be.w*v.transmissionResolutionScale);let Re=v.getRenderTarget(),Ae=v.getActiveCubeFace(),ze=v.getActiveMipmapLevel();v.setRenderTarget(le),v.getClearColor(N),O=v.getClearAlpha(),O<1&&v.setClearColor(16777215,.5),v.clear(),$e&&Pe.render(G);let Ge=v.toneMapping;v.toneMapping=Qn;let ke=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),f.setupLightsView(W),Ve===!0&&ue.setGlobalState(v.clippingPlanes,W),Yr(M,G,W),fe.updateMultisampleRenderTarget(le),fe.updateRenderTargetMipmap(le),K.has("WEBGL_multisampled_render_to_texture")===!1){let Qe=!1;for(let ot=0,_t=k.length;ot<_t;ot++){let ut=k[ot],ct=ut.object,Be=ut.geometry,gt=ut.material,st=ut.group;if(gt.side===Lt&&ct.layers.test(W.layers)){let en=gt.side;gt.side=Ot,gt.needsUpdate=!0,lh(ct,G,W,Be,gt,st),gt.side=en,gt.needsUpdate=!0,Qe=!0}}Qe===!0&&(fe.updateMultisampleRenderTarget(le),fe.updateRenderTargetMipmap(le))}v.setRenderTarget(Re,Ae,ze),v.setClearColor(N,O),ke!==void 0&&(W.viewport=ke),v.toneMapping=Ge}function Yr(M,k,G){let W=k.isScene===!0?k.overrideMaterial:null;for(let B=0,le=M.length;B<le;B++){let be=M[B],Re=be.object,Ae=be.geometry,ze=be.group,Ge=be.material;Ge.allowOverride===!0&&W!==null&&(Ge=W),Re.layers.test(G.layers)&&lh(Re,k,G,Ae,Ge,ze)}}function lh(M,k,G,W,B,le){M.onBeforeRender(v,k,G,W,B,le),M.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),B.onBeforeRender(v,k,G,W,M,le),B.transparent===!0&&B.side===Lt&&B.forceSinglePass===!1?(B.side=Ot,B.needsUpdate=!0,v.renderBufferDirect(G,k,W,B,M,le),B.side=Yn,B.needsUpdate=!0,v.renderBufferDirect(G,k,W,B,M,le),B.side=Lt):v.renderBufferDirect(G,k,W,B,M,le),M.onAfterRender(v,k,G,W,B,le)}function Zr(M,k,G){k.isScene!==!0&&(k=we);let W=re.get(M),B=f.state.lights,le=f.state.shadowsArray,be=B.state.version,Re=X.getParameters(M,B.state,le,k,G),Ae=X.getProgramCacheKey(Re),ze=W.programs;W.environment=M.isMeshStandardMaterial?k.environment:null,W.fog=k.fog,W.envMap=(M.isMeshStandardMaterial?Se:We).get(M.envMap||W.environment),W.envMapRotation=W.environment!==null&&M.envMap===null?k.environmentRotation:M.envMapRotation,ze===void 0&&(M.addEventListener("dispose",te),ze=new Map,W.programs=ze);let Ge=ze.get(Ae);if(Ge!==void 0){if(W.currentProgram===Ge&&W.lightsStateVersion===be)return hh(M,Re),Ge}else Re.uniforms=X.getUniforms(M),M.onBeforeCompile(Re,v),Ge=X.acquireProgram(Re,Ae),ze.set(Ae,Ge),W.uniforms=Re.uniforms;let ke=W.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(ke.clippingPlanes=ue.uniform),hh(M,Re),W.needsLights=df(M),W.lightsStateVersion=be,W.needsLights&&(ke.ambientLightColor.value=B.state.ambient,ke.lightProbe.value=B.state.probe,ke.directionalLights.value=B.state.directional,ke.directionalLightShadows.value=B.state.directionalShadow,ke.spotLights.value=B.state.spot,ke.spotLightShadows.value=B.state.spotShadow,ke.rectAreaLights.value=B.state.rectArea,ke.ltc_1.value=B.state.rectAreaLTC1,ke.ltc_2.value=B.state.rectAreaLTC2,ke.pointLights.value=B.state.point,ke.pointLightShadows.value=B.state.pointShadow,ke.hemisphereLights.value=B.state.hemi,ke.directionalShadowMap.value=B.state.directionalShadowMap,ke.directionalShadowMatrix.value=B.state.directionalShadowMatrix,ke.spotShadowMap.value=B.state.spotShadowMap,ke.spotLightMatrix.value=B.state.spotLightMatrix,ke.spotLightMap.value=B.state.spotLightMap,ke.pointShadowMap.value=B.state.pointShadowMap,ke.pointShadowMatrix.value=B.state.pointShadowMatrix),W.currentProgram=Ge,W.uniformsList=null,Ge}function ch(M){if(M.uniformsList===null){let k=M.currentProgram.getUniforms();M.uniformsList=Os.seqWithValue(k.seq,M.uniforms)}return M.uniformsList}function hh(M,k){let G=re.get(M);G.outputColorSpace=k.outputColorSpace,G.batching=k.batching,G.batchingColor=k.batchingColor,G.instancing=k.instancing,G.instancingColor=k.instancingColor,G.instancingMorph=k.instancingMorph,G.skinning=k.skinning,G.morphTargets=k.morphTargets,G.morphNormals=k.morphNormals,G.morphColors=k.morphColors,G.morphTargetsCount=k.morphTargetsCount,G.numClippingPlanes=k.numClippingPlanes,G.numIntersection=k.numClipIntersection,G.vertexAlphas=k.vertexAlphas,G.vertexTangents=k.vertexTangents,G.toneMapping=k.toneMapping}function hf(M,k,G,W,B){k.isScene!==!0&&(k=we),fe.resetTextureUnits();let le=k.fog,be=W.isMeshStandardMaterial?k.environment:null,Re=I===null?v.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:Fi,Ae=(W.isMeshStandardMaterial?Se:We).get(W.envMap||be),ze=W.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Ge=!!G.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),ke=!!G.morphAttributes.position,Qe=!!G.morphAttributes.normal,ot=!!G.morphAttributes.color,_t=Qn;W.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(_t=v.toneMapping);let ut=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,ct=ut!==void 0?ut.length:0,Be=re.get(W),gt=f.state.lights;if(Ve===!0&&(q===!0||M!==x)){let Wt=M===x&&W.id===w;ue.setState(W,M,Wt)}let st=!1;W.version===Be.__version?(Be.needsLights&&Be.lightsStateVersion!==gt.state.version||Be.outputColorSpace!==Re||B.isBatchedMesh&&Be.batching===!1||!B.isBatchedMesh&&Be.batching===!0||B.isBatchedMesh&&Be.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Be.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Be.instancing===!1||!B.isInstancedMesh&&Be.instancing===!0||B.isSkinnedMesh&&Be.skinning===!1||!B.isSkinnedMesh&&Be.skinning===!0||B.isInstancedMesh&&Be.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Be.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Be.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Be.instancingMorph===!1&&B.morphTexture!==null||Be.envMap!==Ae||W.fog===!0&&Be.fog!==le||Be.numClippingPlanes!==void 0&&(Be.numClippingPlanes!==ue.numPlanes||Be.numIntersection!==ue.numIntersection)||Be.vertexAlphas!==ze||Be.vertexTangents!==Ge||Be.morphTargets!==ke||Be.morphNormals!==Qe||Be.morphColors!==ot||Be.toneMapping!==_t||Be.morphTargetsCount!==ct)&&(st=!0):(st=!0,Be.__version=W.version);let en=Be.currentProgram;st===!0&&(en=Zr(W,k,B));let ns=!1,tn=!1,zs=!1,vt=en.getUniforms(),hn=Be.uniforms;if(Y.useProgram(en.program)&&(ns=!0,tn=!0,zs=!0),W.id!==w&&(w=W.id,tn=!0),ns||x!==M){Y.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),vt.setValue(P,"projectionMatrix",M.projectionMatrix),vt.setValue(P,"viewMatrix",M.matrixWorldInverse);let jt=vt.map.cameraPosition;jt!==void 0&&jt.setValue(P,ge.setFromMatrixPosition(M.matrixWorld)),Z.logarithmicDepthBuffer&&vt.setValue(P,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&vt.setValue(P,"isOrthographic",M.isOrthographicCamera===!0),x!==M&&(x=M,tn=!0,zs=!0)}if(B.isSkinnedMesh){vt.setOptional(P,B,"bindMatrix"),vt.setOptional(P,B,"bindMatrixInverse");let Wt=B.skeleton;Wt&&(Wt.boneTexture===null&&Wt.computeBoneTexture(),vt.setValue(P,"boneTexture",Wt.boneTexture,fe))}B.isBatchedMesh&&(vt.setOptional(P,B,"batchingTexture"),vt.setValue(P,"batchingTexture",B._matricesTexture,fe),vt.setOptional(P,B,"batchingIdTexture"),vt.setValue(P,"batchingIdTexture",B._indirectTexture,fe),vt.setOptional(P,B,"batchingColorTexture"),B._colorsTexture!==null&&vt.setValue(P,"batchingColorTexture",B._colorsTexture,fe));let un=G.morphAttributes;if((un.position!==void 0||un.normal!==void 0||un.color!==void 0)&&ae.update(B,G,en),(tn||Be.receiveShadow!==B.receiveShadow)&&(Be.receiveShadow=B.receiveShadow,vt.setValue(P,"receiveShadow",B.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(hn.envMap.value=Ae,hn.flipEnvMap.value=Ae.isCubeTexture&&Ae.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&k.environment!==null&&(hn.envMapIntensity.value=k.environmentIntensity),tn&&(vt.setValue(P,"toneMappingExposure",v.toneMappingExposure),Be.needsLights&&uf(hn,zs),le&&W.fog===!0&&ie.refreshFogUniforms(hn,le),ie.refreshMaterialUniforms(hn,W,H,J,f.state.transmissionRenderTarget[M.id]),Os.upload(P,ch(Be),hn,fe)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Os.upload(P,ch(Be),hn,fe),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&vt.setValue(P,"center",B.center),vt.setValue(P,"modelViewMatrix",B.modelViewMatrix),vt.setValue(P,"normalMatrix",B.normalMatrix),vt.setValue(P,"modelMatrix",B.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){let Wt=W.uniformsGroups;for(let jt=0,hl=Wt.length;jt<hl;jt++){let Si=Wt[jt];Ze.update(Si,en),Ze.bind(Si,en)}}return en}function uf(M,k){M.ambientLightColor.needsUpdate=k,M.lightProbe.needsUpdate=k,M.directionalLights.needsUpdate=k,M.directionalLightShadows.needsUpdate=k,M.pointLights.needsUpdate=k,M.pointLightShadows.needsUpdate=k,M.spotLights.needsUpdate=k,M.spotLightShadows.needsUpdate=k,M.rectAreaLights.needsUpdate=k,M.hemisphereLights.needsUpdate=k}function df(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(M,k,G){let W=re.get(M);W.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),re.get(M.texture).__webglTexture=k,re.get(M.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:G,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,k){let G=re.get(M);G.__webglFramebuffer=k,G.__useDefaultFramebuffer=k===void 0};let ff=P.createFramebuffer();this.setRenderTarget=function(M,k=0,G=0){I=M,T=k,A=G;let W=!0,B=null,le=!1,be=!1;if(M){let Ae=re.get(M);if(Ae.__useDefaultFramebuffer!==void 0)Y.bindFramebuffer(P.FRAMEBUFFER,null),W=!1;else if(Ae.__webglFramebuffer===void 0)fe.setupRenderTarget(M);else if(Ae.__hasExternalTextures)fe.rebindTextures(M,re.get(M.texture).__webglTexture,re.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let ke=M.depthTexture;if(Ae.__boundDepthTexture!==ke){if(ke!==null&&re.has(ke)&&(M.width!==ke.image.width||M.height!==ke.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");fe.setupDepthRenderbuffer(M)}}let ze=M.texture;(ze.isData3DTexture||ze.isDataArrayTexture||ze.isCompressedArrayTexture)&&(be=!0);let Ge=re.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Ge[k])?B=Ge[k][G]:B=Ge[k],le=!0):M.samples>0&&fe.useMultisampledRTT(M)===!1?B=re.get(M).__webglMultisampledFramebuffer:Array.isArray(Ge)?B=Ge[G]:B=Ge,R.copy(M.viewport),L.copy(M.scissor),U=M.scissorTest}else R.copy(ye).multiplyScalar(H).floor(),L.copy(Oe).multiplyScalar(H).floor(),U=j;if(G!==0&&(B=ff),Y.bindFramebuffer(P.FRAMEBUFFER,B)&&W&&Y.drawBuffers(M,B),Y.viewport(R),Y.scissor(L),Y.setScissorTest(U),le){let Ae=re.get(M.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ae.__webglTexture,G)}else if(be){let Ae=k;for(let ze=0;ze<M.textures.length;ze++){let Ge=re.get(M.textures[ze]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+ze,Ge.__webglTexture,G,Ae)}}else if(M!==null&&G!==0){let Ae=re.get(M.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Ae.__webglTexture,G)}w=-1},this.readRenderTargetPixels=function(M,k,G,W,B,le,be,Re=0){if(!(M&&M.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ae=re.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&be!==void 0&&(Ae=Ae[be]),Ae){Y.bindFramebuffer(P.FRAMEBUFFER,Ae);try{let ze=M.textures[Re],Ge=ze.format,ke=ze.type;if(!Z.textureFormatReadable(Ge)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Z.textureTypeReadable(ke)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=M.width-W&&G>=0&&G<=M.height-B&&(M.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+Re),P.readPixels(k,G,W,B,Ue.convert(Ge),Ue.convert(ke),le))}finally{let ze=I!==null?re.get(I).__webglFramebuffer:null;Y.bindFramebuffer(P.FRAMEBUFFER,ze)}}},this.readRenderTargetPixelsAsync=async function(M,k,G,W,B,le,be,Re=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ae=re.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&be!==void 0&&(Ae=Ae[be]),Ae)if(k>=0&&k<=M.width-W&&G>=0&&G<=M.height-B){Y.bindFramebuffer(P.FRAMEBUFFER,Ae);let ze=M.textures[Re],Ge=ze.format,ke=ze.type;if(!Z.textureFormatReadable(Ge))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Z.textureTypeReadable(ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Qe=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,Qe),P.bufferData(P.PIXEL_PACK_BUFFER,le.byteLength,P.STREAM_READ),M.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+Re),P.readPixels(k,G,W,B,Ue.convert(Ge),Ue.convert(ke),0);let ot=I!==null?re.get(I).__webglFramebuffer:null;Y.bindFramebuffer(P.FRAMEBUFFER,ot);let _t=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await qu(P,_t,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,Qe),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,le),P.deleteBuffer(Qe),P.deleteSync(_t),le}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,k=null,G=0){let W=Math.pow(2,-G),B=Math.floor(M.image.width*W),le=Math.floor(M.image.height*W),be=k!==null?k.x:0,Re=k!==null?k.y:0;fe.setTexture2D(M,0),P.copyTexSubImage2D(P.TEXTURE_2D,G,0,0,be,Re,B,le),Y.unbindTexture()};let pf=P.createFramebuffer(),mf=P.createFramebuffer();this.copyTextureToTexture=function(M,k,G=null,W=null,B=0,le=null){le===null&&(B!==0?(Ms("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),le=B,B=0):le=0);let be,Re,Ae,ze,Ge,ke,Qe,ot,_t,ut=M.isCompressedTexture?M.mipmaps[le]:M.image;if(G!==null)be=G.max.x-G.min.x,Re=G.max.y-G.min.y,Ae=G.isBox3?G.max.z-G.min.z:1,ze=G.min.x,Ge=G.min.y,ke=G.isBox3?G.min.z:0;else{let un=Math.pow(2,-B);be=Math.floor(ut.width*un),Re=Math.floor(ut.height*un),M.isDataArrayTexture?Ae=ut.depth:M.isData3DTexture?Ae=Math.floor(ut.depth*un):Ae=1,ze=0,Ge=0,ke=0}W!==null?(Qe=W.x,ot=W.y,_t=W.z):(Qe=0,ot=0,_t=0);let ct=Ue.convert(k.format),Be=Ue.convert(k.type),gt;k.isData3DTexture?(fe.setTexture3D(k,0),gt=P.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(fe.setTexture2DArray(k,0),gt=P.TEXTURE_2D_ARRAY):(fe.setTexture2D(k,0),gt=P.TEXTURE_2D),P.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,k.flipY),P.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),P.pixelStorei(P.UNPACK_ALIGNMENT,k.unpackAlignment);let st=P.getParameter(P.UNPACK_ROW_LENGTH),en=P.getParameter(P.UNPACK_IMAGE_HEIGHT),ns=P.getParameter(P.UNPACK_SKIP_PIXELS),tn=P.getParameter(P.UNPACK_SKIP_ROWS),zs=P.getParameter(P.UNPACK_SKIP_IMAGES);P.pixelStorei(P.UNPACK_ROW_LENGTH,ut.width),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,ut.height),P.pixelStorei(P.UNPACK_SKIP_PIXELS,ze),P.pixelStorei(P.UNPACK_SKIP_ROWS,Ge),P.pixelStorei(P.UNPACK_SKIP_IMAGES,ke);let vt=M.isDataArrayTexture||M.isData3DTexture,hn=k.isDataArrayTexture||k.isData3DTexture;if(M.isDepthTexture){let un=re.get(M),Wt=re.get(k),jt=re.get(un.__renderTarget),hl=re.get(Wt.__renderTarget);Y.bindFramebuffer(P.READ_FRAMEBUFFER,jt.__webglFramebuffer),Y.bindFramebuffer(P.DRAW_FRAMEBUFFER,hl.__webglFramebuffer);for(let Si=0;Si<Ae;Si++)vt&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,re.get(M).__webglTexture,B,ke+Si),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,re.get(k).__webglTexture,le,_t+Si)),P.blitFramebuffer(ze,Ge,be,Re,Qe,ot,be,Re,P.DEPTH_BUFFER_BIT,P.NEAREST);Y.bindFramebuffer(P.READ_FRAMEBUFFER,null),Y.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(B!==0||M.isRenderTargetTexture||re.has(M)){let un=re.get(M),Wt=re.get(k);Y.bindFramebuffer(P.READ_FRAMEBUFFER,pf),Y.bindFramebuffer(P.DRAW_FRAMEBUFFER,mf);for(let jt=0;jt<Ae;jt++)vt?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,un.__webglTexture,B,ke+jt):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,un.__webglTexture,B),hn?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Wt.__webglTexture,le,_t+jt):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Wt.__webglTexture,le),B!==0?P.blitFramebuffer(ze,Ge,be,Re,Qe,ot,be,Re,P.COLOR_BUFFER_BIT,P.NEAREST):hn?P.copyTexSubImage3D(gt,le,Qe,ot,_t+jt,ze,Ge,be,Re):P.copyTexSubImage2D(gt,le,Qe,ot,ze,Ge,be,Re);Y.bindFramebuffer(P.READ_FRAMEBUFFER,null),Y.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else hn?M.isDataTexture||M.isData3DTexture?P.texSubImage3D(gt,le,Qe,ot,_t,be,Re,Ae,ct,Be,ut.data):k.isCompressedArrayTexture?P.compressedTexSubImage3D(gt,le,Qe,ot,_t,be,Re,Ae,ct,ut.data):P.texSubImage3D(gt,le,Qe,ot,_t,be,Re,Ae,ct,Be,ut):M.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,le,Qe,ot,be,Re,ct,Be,ut.data):M.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,le,Qe,ot,ut.width,ut.height,ct,ut.data):P.texSubImage2D(P.TEXTURE_2D,le,Qe,ot,be,Re,ct,Be,ut);P.pixelStorei(P.UNPACK_ROW_LENGTH,st),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,en),P.pixelStorei(P.UNPACK_SKIP_PIXELS,ns),P.pixelStorei(P.UNPACK_SKIP_ROWS,tn),P.pixelStorei(P.UNPACK_SKIP_IMAGES,zs),le===0&&k.generateMipmaps&&P.generateMipmap(gt),Y.unbindTexture()},this.initRenderTarget=function(M){re.get(M).__webglFramebuffer===void 0&&fe.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?fe.setTextureCube(M,0):M.isData3DTexture?fe.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?fe.setTexture2DArray(M,0):fe.setTexture2D(M,0),Y.unbindTexture()},this.resetState=function(){T=0,A=0,I=null,Y.reset(),_e.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=it._getDrawingBufferColorSpace(e),t.unpackColorSpace=it._getUnpackColorSpace()}};function Cd(i,e,t){let n=document.createElement("canvas");n.width=i,n.height=e;let s=n.getContext("2d");t(s);let r=new dr(n);return r.colorSpace=It,r.anisotropy=4,r}function Qo(i,e,t,n){i.fillStyle=n,i.beginPath();for(let s of[-1,1])for(let r=0;r<=160;r++){let a=s*Math.cos(r*Math.PI/160);i.lineTo(a*(1-t*.88),s*e(a)*(1-t))}i.closePath(),i.fill()}function My(i){i.save(),i.translate(.719,0),i.scale(.087,.087),i.beginPath(),i.arc(0,0,1,0,Math.PI*2),i.fillStyle="#112d3e",i.fill(),i.clip(),i.fillStyle="#fee5a9",i.beginPath(),i.arc(-.22,-.22,.53,0,Math.PI*2),i.fill(),i.fillStyle="#f47635",i.beginPath(),i.arc(-.22,-.22,.42,0,Math.PI*2),i.fill(),i.fillStyle="#112d3e",i.fill(new Path2D("M-1 0 Q-.65 .11 -.22 -.02 T1 -.05 L1 1 L-1 1Z")),i.lineWidth=.08,i.strokeStyle="#ffe5ae";for(let e=0;e<3;e++)i.translate(.04,.2),i.stroke(new Path2D("M-1.2 -.06 Q-.7 .08 -.29 -.06 T.52 -.06 T1.25 -.06"));i.restore()}function Rd(i){return Cd(2048,640,e=>{e.translate(1024,320),e.scale(1024,640/.62),e.fillStyle="#bb4a21",e.fillRect(-1,-.31,2,.62),Qo(e,i,.012,"#ff9f5e"),Qo(e,i,.039,"#ffdfa5"),Qo(e,i,.051,"#19344a"),Qo(e,i,.065,"#fff3d6"),e.clip(),e.save(),e.transform(1,0,-.46,1,-.18,0);let t=[[-.09,.022,"#173446"],[-.055,.008,"#173446"],[-.03,.09,"#e34c25"],[.073,.125,"#ff8746"],[.21,.115,"#ffb865"],[.335,.022,"#ffd497"]];for(let[n,s,r]of t)e.fillStyle=r,e.fillRect(n,-.32,s,.64);e.restore(),e.fillStyle="#945635",e.fillRect(-1,-.005,2,.01),e.fillStyle="#e9ad68",e.fillRect(-1,-.002,2,.004),My(e);for(let n=0;n<77;n++){let s=-.29+n*.0076;e.beginPath(),e.moveTo(-1,s),e.quadraticCurveTo(-.3,s+.009*Math.cos(n),1,s),e.lineWidth=96e-5,e.strokeStyle="rgba(116,68,36,.09)",e.stroke()}})}function Id(){return Cd(512,512,i=>{i.fillStyle="#142532",i.fillRect(0,0,512,512);for(let e=-1;e<=16;e++)for(let t=-1;t<=16;t++){let n=e*32,s=t*32;i.fillStyle="#51626a",i.fill(new Path2D(`M${n} ${s-13}l14 12 -14 11 -14 -11Z`)),i.fillStyle="#223742",i.fill(new Path2D(`M${n} ${s-10}l13 11 -13 11 -13 -11Z`))}})}function wi(i){return i<0?.047*(-i)**3:.16*i**4}function el(i){let e=i<0?3.7:1.95;return .278*Math.sqrt(Math.max(0,1-Math.abs(i)**e))*(1-.12*i)}function Sy(i){return .076*(1-.64*i*i)*Math.max(0,1-i**12)**.35}function tl(i,e){let t=Math.sin(e),n=Math.cos(e),s=el(i)*Math.sign(t)*Math.abs(t)**.78,r=wi(i)+Sy(i)*(1-Math.sign(n)*Math.abs(n)**.68)*.5;return[i,r,s]}function Ty(){let t=[],n=[],s=[];for(let a=0;a<=96;a++){let o=Math.sin(Math.PI*(a/96-.5));for(let l=0;l<44;l++){let[c,h,u]=tl(o,l*2*Math.PI/44);if(t.push(c,h,u),n.push(.5*c+.5,.5-u/.62),a===96)continue;let d=a*44+l,p=a*44+(l+1)%44;s.push(d,d+44,p,p,d+44,p+44)}}let r=new Pt;return r.setAttribute("position",new mt(t,3)),r.setAttribute("uv",new mt(n,2)),r.setIndex(s),r.computeVertexNormals(),r}function Ay(){let i=new Cs;return i.moveTo(0,0),i.bezierCurveTo(-.012,-.043,-.067,-.122,-.138,-.122),i.bezierCurveTo(-.165,-.116,-.096,-.07,-.118,-.002),i.closePath(),new Mr(i,{depth:.005,bevelSize:.002,bevelThickness:.002,bevelSegments:2})}function Pd(i,e){let t=Math.asin(Math.min(1,Math.abs(e/el(i))**1.282051282051282));return tl(i,Math.PI-t)[1]}function Ey(i){let e=new Qt(1,1,38,8),{position:t,uv:n}=e.attributes;for(let s=0;s<t.count;s++){let r=n.getX(s),a=1-n.getY(s),o=Math.abs(a-.5),l=-.892+r*(.565-.05*Math.abs(i))+(.5-r)*o**5*.84,c=Math.min(.197,el(l)-.041),h=i===0?(a-.5)*.12:i*(.068+a*(c-.068)),u=.033*Math.max(0,1-r*6)**1.5,d=i===0?.01*Math.sin(Math.PI*r):0,p=Math.min(1,r*33,(1-r)*33,a*8,(1-a)*8);t.setXYZ(s,l,Pd(l,h)-.001+(u+d+.007)*p,h),n.setXY(s,r,.5+h*2.1)}return e.computeVertexNormals(),e}function Ld(){let i=new Ht,e=new lt(Ty(),new Cn({map:Rd(el),roughness:.33}));i.add(e);let t=new Cn({map:Id(),roughness:.93,side:Lt}),n=Ay(),s=new Cn({color:1523793,roughness:.33});for(let a of[-1,0,1]){let o=new lt(n,s),l=a?-.51:-.73;o.position.set(l,wi(l)+(a?.01:.006),a*.129),o.rotation.set(-a*.12,a*.05,-.08),i.add(o,new lt(Ey(a),t))}let r=new lt(new yi(.018,.018,.005,24),s);return r.position.set(-.923,Pd(-.923,0),0),i.add(r),i}var Yc=Object.freeze({yaw:-.43,elevation:.23,zoom:1,view:"perspective"});function nl(i,e,{yaw:t,elevation:n,zoom:s,view:r},{span:a,focusY:o,jump:l}){let c=i/e,h=(l?Math.max(a,c*3.25):a||Math.max(2.84,c*1.57))/s;if(r!=="perspective"){let y=h/2,m=new Hi(-y,y,y/c,-y/c,.01,300);return r==="top"?(m.up.set(0,0,-1),m.position.set(0,3,0),m.lookAt(0,0,0)):(m.position.set(0,o,3),m.lookAt(0,o,0)),m.updateMatrixWorld(),m}let u=l?4.2:2.02,d=2*Math.atan(h/(2*u*c))*180/Math.PI,p=new Vt(d,c,.03,300),g=u*Math.cos(n);return p.position.set(g*Math.sin(t),o+u*Math.sin(n),g*Math.cos(t)),p.lookAt(0,o,0),p.translateX(.2*Math.sin(t*2)),p.updateMatrixWorld(),p}function Dd(i,{orbit:e,zoom:t,reset:n}){let s=new Map,r=new AbortController,a=i.style.touchAction,o=i.getAttribute("tabindex");o===null&&(i.tabIndex=0),i.style.touchAction="none";let l=(u,d)=>i.addEventListener(u,d,{signal:r.signal,passive:!1});function c(){let[u,d]=s.values();return Math.max(8,Math.hypot(u.clientX-d.clientX,u.clientY-d.clientY))}l("pointerdown",u=>{u.button!==0||s.size>=2||(s.set(u.pointerId,u),i.setPointerCapture(u.pointerId))}),l("pointermove",u=>{let d=s.get(u.pointerId);if(!d)return;let p=s.size===2?c():null;s.set(u.pointerId,u),p?t(c()/p):e((d.clientX-u.clientX)*.006,(u.clientY-d.clientY)*.004)});let h=u=>s.delete(u.pointerId);for(let u of["pointerup","pointercancel","lostpointercapture"])l(u,h);return l("wheel",u=>{document.activeElement!==i||u.ctrlKey||u.metaKey||(u.preventDefault(),t(Math.exp(-gn.clamp(u.deltaY,-100,100)*.002)))}),l("keydown",u=>{if(!(u.metaKey||u.altKey||u.ctrlKey||u.shiftKey&&["ArrowLeft","ArrowRight"].includes(u.key))){switch(u.key){case"ArrowLeft":e(-.1,0);break;case"ArrowRight":e(.1,0);break;case"ArrowUp":e(0,.08);break;case"ArrowDown":e(0,-.08);break;case"+":case"=":t(1.1);break;case"-":t(1/1.1);break;case"Home":n();break;default:return}u.preventDefault(),u.stopPropagation()}}),()=>{r.abort(),s.clear(),i.style.touchAction=a,o===null&&i.removeAttribute("tabindex")}}var Ji=3,Ud=1e-9;function Cy(i,e,t){let{x:n,y:s,z:r}=e,{wave:a,wavelength:o,cross:l}=t,c=2*Math.PI/o,h=Math.abs(a)*c*c*(n*n+Math.abs(l)*(.86*n+1.32*r)**2),u=Math.abs(a)*(1+Math.abs(l)),d=i.length()+Math.hypot(Ji,Ji,u);function p(f){return i.y+f*s-Mt(i.x+f*n,i.z+f*r,t)}function g(f,S,_,v){if(Math.abs(S)<1e-12)return f;let C=h*(_-f)**2/8;if(S>C&&v>C||S<-C&&v<-C)return null;let T=(f+_)/2;if(_-f<=Ud)return T;let A=p(T);return g(f,S,T,A)??g(T,A,_,v)}let y=p(0),m=p(d);return!Number.isFinite(y)||!Number.isFinite(m)?null:g(0,y,d,m)}function Nd(i,e,{camera:t,view:n,width:s,height:r,sample:a}){if(!Number.isFinite(i)||!Number.isFinite(e)||i<0||i>=s||e<0||e>=r)return null;let o=new F(2*i/s-1,1-2*e/r,-1).unproject(t);if(n==="perspective"){let u=o.clone().sub(t.position).normalize(),d=Cy(o,u,a);if(d===null)return null;o.addScaledVector(u,d)}if(n==="side"&&(o.z=0),Math.max(Math.abs(o.x),Math.abs(o.z))>Ji+Ud)return null;let l=gn.clamp(o.x,-Ji,Ji),c=gn.clamp(o.z,-Ji,Ji),h=Mt(l,c,a);return Number.isFinite(h)?{x:l,y:h,z:c}:null}function Fd(){let i=43911;function e(){return i=Math.imul(i,1664525)+1013904223>>>0,i/4294967296}let t=256,n=t*t,s=new Float32Array(n),r=new Float32Array(n),a=g=>g*g*(3-2*g),o=(g,y,m)=>g+(y-g)*m;for(let g=4;g<=128;g*=2){let y=Float32Array.from({length:g*g},()=>e()-.5),m=(S,_)=>y[S%g+_%g*g],f=(S,_)=>{let v=Math.floor(S),C=Math.floor(_),T=a(S-v),A=a(_-C);return o(o(m(v,C),m(v+1,C),T),o(m(v,C+1),m(v+1,C+1),T),A)};for(let S=0;S<n;S++){let _=f(S%t*g/t,Math.floor(S/t)*g/t);r[S]+=_*(3/g)**.76,g>=8&&g<=64&&(s[S]+=_*8/g)}}let l=8,c=Array.from({length:l*l},()=>[.1+.8*e(),.1+.8*e()]);function h(g,y){let m=4,f=4,S=Math.floor(g),_=Math.floor(y);for(let v=S-1;v<=S+1;v++)for(let C=_-1;C<=_+1;C++){let[T,A]=c[(v+l)%l+(C+l)%l*l],I=(v+T-g)**2+(C+A-y)**2;I<m?(f=m,m=I):I<f&&(f=I)}return Math.sqrt(f)-Math.sqrt(m)}let u=new Uint8ClampedArray(n*4),d=(g,y)=>s[(g+t)%t+(y+t)%t*t];for(let g=0;g<n;g++){let y=g%t,m=g/t|0;u[4*g]=127.5+970*(d(y+1,m)-d(y-1,m)),u[4*g+1]=127.5+970*(d(y,m+1)-d(y,m-1)),u[4*g+2]=127.5+240*r[g],u[4*g+3]=255*h(y*l/t,m*l/t)}let p=new hr(new Uint8Array(u.buffer),t,t);return p.wrapS=p.wrapT=_s,p.magFilter=an,p.minFilter=In,p.generateMipmaps=!0,p.needsUpdate=!0,p}var Ur=`
  uniform sampler2D field;
  uniform vec3 lightDir;
  float daylight() {
    return smoothstep(0.03, 0.46, lightDir.y);
  }
  vec3 solarGlow() {
    return mix(vec3(1.,.663,.42),vec3(1.,.978,.822),daylight());
  }
  vec3 horizon() {
    return mix(vec3(1.,.8,.625),vec3(.775,.902,.937),daylight());
  }
  vec3 skyAt(vec3 dir) {
    float day = daylight();
    float s = max(0., dot(dir,lightDir));
    float h = max(0.,dir.y);
    vec3 zenith = mix(vec3(.147,.495,.69),vec3(.058,.51,.78),day);
    vec3 blush = mix(horizon(),vec3(.899,.546,.587),1.-exp(-8.*h));
    vec3 base = mix(mix(blush,horizon(),day),zenith,smoothstep(.065,.56,.84*h+.24*day));
    vec3 disk = solarGlow();
    base = mix(base,disk,.37*pow(s,7.));
    base += disk*(.22*pow(s,16.)+.15*pow(s,210.)+.1*pow(s,1950.));
    return base;
  }
`;function Od(i){let e=new bt({uniforms:i,depthWrite:!1,side:Ot,vertexShader:`
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * viewMatrix * vec4(position+cameraPosition,1.);
      }
    `,fragmentShader:`
      varying vec3 direction;
      ${Ur}
      void main() {
        vec3 dir = normalize(direction);
        // Below the horizon this color appears only through the shadow
        // region where submerged parts of the board can show through.
        if (dir.y < -.01) {
          gl_FragColor = vec4(.0,.136,.187,1.);
          return;
        }
        vec3 base = skyAt(dir);
        vec2 p = dir.xz / (max(dir.y,0.)+.07);
        vec2 cloud = mat2(.68,.73,-.73,.68)*p*vec2(.19,.115);
        float f = texture2D(field,cloud).b*.86+texture2D(field,cloud*2.7).b*.14;
        float cover = smoothstep(.486,.685,f) * smoothstep(.02,.055,dir.y);
        vec3 vapor = mix(vec3(.825,.55,.606),vec3(.89,.954,.98),daylight());
        vec3 cream = mix(vec3(1.,.874,.694),vec3(1.),daylight());
        float shade = texture2D(field,cloud+vec2(.012,.04)).b;
        vec3 tone = mix(vapor,cream,smoothstep(.24,.89,f-.8*(shade-.28)));
        float streak = texture2D(field,p*vec2(.09,.43)).b;
        base = mix(base,tone,cover*.87);
        base += cream*.105*smoothstep(.49,.78,streak)*smoothstep(.02,.12,dir.y);
        float radius = length(dir-lightDir);
        float sun = 1.-smoothstep(.035,.037,radius);
        base = mix(base,vec3(1.,1.,.89),sun);
        gl_FragColor = vec4(base,1.);
      }
    `}),t=new lt(new zi(180,32,16),e);return t.frustumCulled=!1,t.renderOrder=-1,t}function kd(i){let e=12721,t=()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296,n=[],s=[],r=Math.PI*2,a=(S,_)=>S.map(v=>Math.min(1,v*_)),o=([S,_,v],C,T,A)=>[S+A*Math.cos(C),_+T,v+A*Math.sin(C)],l=(S,_)=>[_*Math.sin(S),0,-_*Math.cos(S)];function c(S,_,v,C){n.push(...S,..._,...v),s.push(...C,...C,...C)}function h(S,_,v,C,T){c(S,_,v,T),c(v,C,S,T)}function u(S,_,v,C,T){let I=[];for(let w=0;w<=542;w++){let x=r*w/542,R=Math.min(1,Math.abs(x-Jr)*5),L=.48+.2*Math.sin(x*5+C)+.16*Math.sin(x*11-1.8*C),U=.12*Math.cos(x*17+C)+.062*Math.sin(49*x+C)+.09*t(),N=Math.max(0,_+v*(L+U)*(.17+.83*R)),O=l(x,S*(.96+.02*Math.sin(39*x+C)+.02*t())),z=l(x,S);O[1]=N,z[1]=-.7,I.push([O,z])}I[542]=I[0];for(let w=0;w<542;w++){let[x,R]=I[w],[L,U]=I[w+1];h(x,R,U,L,T)}}function d([S,_,v],C,T,A,I,w=!1){let x=w?6:8,R=t()*r,L=(t()-.5)*.6,U=Array.from({length:x},()=>.82+t()*.38),N=[S+C*L,_+T,v+A*L*.3],O;for(let[z,J]of[[-.35,.9],[.31,1],[.82,w?.61:.72]]){let H=U.map((ne,he)=>{let ye=R+r*he/x+(t()-.5)*.38,Oe=ne*J*(.91+.18*t());return[S+C*(L*z+Oe*Math.cos(ye)),_+T*(z+.24*(t()-.5)),v+A*Oe*Math.sin(ye)]});if(O)for(let ne=0;ne<x;ne++){let he=(ne+1)%x;h(O[ne],H[ne],H[he],O[he],a(I,(.72+.32*z)*(.88+.2*t())))}O=H}for(let z=0;z<x;z++)c(O[z],N,O[(z+1)%x],a(I,.98+.2*t()))}function p(S,_,v){let C=[.33,.237,.186],T=S;for(let I=0;I<5;I++){let w=(I+1)/5,x=o(S,v,_*w,.39*_*w*(1.58-.61*w)),R=(.024-.008*w)*_;for(let L=0;L<4;L++){let U=L*r/4,N=(L+1)*r/4;h(o(T,U,0,R*1.2),o(x,U,0,R),o(x,N,0,R),o(T,N,0,R*1.2),C)}T=x}let A=11;for(let I=0;I<A;I++){let w=I*r/A+.34*t(),x=_*(.34+.31*t()),R=.22+.73*t(),L=.57+.33*t(),U=O=>o(T,w,(R-L*O)*O*x,O*x),N=a([.153,.315,.177],.8+t()*.91);for(let O=0;O<7;O++){let z=O/7,J=Math.sin(z*Math.PI)*x*.15,H=U(z),ne=U((O+1)/7);for(let he of[-1,1]){let ye=w+he*1.08,Oe=o(H,ye,-J*.45,J),j=o(ne,ye,-J*(.62+.36*t()),.72*J);h(H,Oe,j,ne,a(N,he===1?1:.83))}}}}function g(S,_,v,C,T){let A=l(S,_);d(A,v,.18,v*.68,[1,.825,.597]);let I=S-.33;for(let w=0;w<16;w++){let x=w/15,R=(x-.48)*1.56*v,L=o(A,I,.12,R),U=C*(.12+.95*Math.sin(Math.PI*x)**2)*(.73+.4*t()),N=(.09+.19*t())*v,O=a([.32,.315,.32],.87+.38*t());d(L,N,U,N*.91,O);for(let z=0;z<5;z++){let J=o(L,t()*r,U*(.74+.13*t()),N*.58*t()),H=.24+.23*t(),ne=a([.239+.13*t(),.39+.12*t(),.17],.75+.38*t());d(J,N*H,U*.071+.31*H,N*H,ne,!0)}}for(let w=0;w<55;w++){let x=S+Math.PI*.5+2.62*(t()-.5),R=o(A,x,.055,v*(.31+.27*t())),L=v*(.035+.075*t()),U=a([.26+.11*t(),.55,.18],.63+t()*.64);d(R,L,L*(.68+1.16*t()),L,U,!0)}for(let w=0;w<23;w++){let x=r*t(),R=o(A,x,.04,v*(.84+.32*t())),L=v*(.021+.054*t());d(R,L,L*(.61+.66*t()),L*.7,[.38,.37,.34])}for(let w=0;w<T;w++){let x=Math.PI*.5+S+(t()-.5)*2.65,R=o(A,x,.04,v*(.43+.2*t()));p(R,(.19+.18*t())*v,x+t()-.5)}f()}let y=new bt({uniforms:i,side:Lt,vertexShader:`
      attribute vec3 albedo;
      varying vec3 p;
      varying vec3 ink;
      void main() {
        p = position;
        ink = albedo;
        gl_Position = projectionMatrix*viewMatrix*vec4(position,1.);
      }
    `,fragmentShader:`
      varying vec3 p;
      varying vec3 ink;
      ${Ur}
      void main() {
        vec3 normal = normalize(cross(dFdx(p),dFdy(p)));
        float facing = max(0.,dot(normal,lightDir));
        float up = max(0., normal.y);
        vec3 ambient = mix(vec3(.23,.36,.46),vec3(.65,.74,.76),up);
        vec3 land = ink*ambient + ink*solarGlow()*facing*.98;
        float dist = distance(p,cameraPosition);
        float fog = 1.-exp(-.0103*max(dist-13.,0.));
        vec3 haze = mix(vec3(.653,.548,.648),horizon(),smoothstep(65.,178.,dist));
        haze = mix(haze,vec3(.48,.72,.77),daylight()*.62);
        haze += vec3(.15,.075,.02)*max(0.,1.-p.y*.20);
        land = mix(land,haze,fog);
        land += solarGlow()*.11*max(0.,1.-p.y*.58)*fog;
        land += solarGlow()*.19*pow(max(0.,dot(normalize(p-cameraPosition),lightDir)),14.);
        gl_FragColor = vec4(land,1.);
      }
    `}),m=new Ht;function f(){let S=new Pt;S.setAttribute("position",new mt(n,3)),S.setAttribute("albedo",new mt(s,3)),n.length=s.length=0,m.add(new lt(S,y))}return u(142,.5,18,.25,[.325,.335,.46]),u(92,.1,8.1,1.79,[.25,.31,.42]),u(59,0,3.2,.89,[.13,.24,.35]),f(),g(-.181,28,8.2,3.33,9),g(1.12,32,7.1,3.4,6),g(2.49,38,10,6,5),g(-2.74,24,7,3,5),g(-1.34,42,6.7,3.5,4),m}function Ry(){let i=new Qt(2,2,128,128),e=i.attributes.position,t=n=>3.7*n+116*n**9;for(let n=0;n<e.count;n++)e.setXYZ(n,t(e.getX(n)),0,-t(e.getY(n)));return i}var Zc=`
  uniform vec4 swell;
  uniform vec2 phase;
  vec2 angles(vec2 p) {
    vec2 distance = vec2(p.x, dot(vec2(.86,1.32),p));
    return swell.y*(distance - swell.z * vec2(1.,1.24)) + phase;
  }
  float heightAt(vec2 p) {
    vec2 waves = sin(angles(p));
    return swell.x*(waves.x+swell.w*waves.y);
  }
  vec2 slopeAt(vec2 p) {
    vec2 grad = cos(angles(p));
    return swell.x*swell.y*(vec2(grad.x,0.)+swell.w*grad.y*vec2(.86,1.32));
  }
`;function Bd(i){let e=new bt({uniforms:i,transparent:!0,side:Lt,vertexShader:`
      varying vec3 location;
      ${Zc}
      void main() {
        location = vec3(position.x,heightAt(position.xz),position.z);
        gl_Position = projectionMatrix*viewMatrix*vec4(location,1.);
      }
    `,fragmentShader:`
      varying vec3 location;
      uniform float elapsed;
      uniform float wind;
      uniform float boardHeight;
      uniform float boardPitch;
      uniform bool hasBoard;
      uniform bool top;
      uniform bool wire;
      uniform bool relief;
      uniform sampler2D reflection;
      uniform mat4 mirror;
      ${Zc}
      ${Ur}

      // X and Z are horizontal. This is an approximate footprint shadow,
      // softened on high jumps so it never becomes a substitute measurement.
      float footprint(vec2 p) {
        float gap = boardHeight + sin(boardPitch)*p.x - location.y;
        vec2 pos = p + .1*lightDir.xz*max(gap,0.);
        pos.x /= cos(boardPitch);
        float r = length(pos * vec2(1.,3.38));
        float softness = .22+clamp(gap,0.,1.)*1.2;
        float weight = 1.-smoothstep(.94-softness,1.+softness,r);
        return weight*exp(-2.2*max(0.,gap));
      }

      // Slice the curved hull at the surface in board-local space.
      // The mark disappears when the hull is clear of the water.
      float meniscus(float noise) {
        vec3 offset = location-vec3(0.,boardHeight,0.);
        float c = cos(boardPitch), s = sin(boardPitch);
        vec2 q = mat2(c,-s,s,c)*offset.xy;
        float x = abs(q.x);
        if (x >= 1.) return 0.;
        float base = (q.x < 0.) ? .047*x*x*x : .16*x*x*x*x;
        float height = .076 * (1.-.64*x*x) * pow(1.-pow(x,12.),.35);
        if (q.y <= base || q.y >= base+height) return 0.;
        float width = .278*sqrt(1.-pow(x,q.x<0.?3.7:1.95))*(1.-.12*q.x);
        float yy = abs(2.*(q.y-base)/height-1.);
        float radius = width*pow(max(0.,1.-pow(yy,2./.68)),.78/2.);
        float edge = abs(location.z)-radius;
        float inside = 1.-smoothstep(.0,.028,abs(edge));
        return max(inside,(1.-smoothstep(.0,.11,abs(edge)))*smoothstep(.49,.73,noise));
      }

      float grid(vec2 p) {
        vec2 span = fwidth(p);
        vec2 line = abs(fract(p-.5)-.5)/max(span,vec2(.0001));
        float m = min(line.x,line.y);
        return 1.-min(m,1.);
      }

      void main() {
        vec2 p = location.xz;
        vec3 ray = cameraPosition - location;
        float r = length(ray);
        vec3 eye = top ? vec3(0.,1.,0.) : ray/r;
        vec2 t = elapsed * vec2(.027,-.032);
        vec4 longWave = texture2D(field, p*.22+t);
        vec4 ripple = texture2D(field, p*.81-t*1.57 + longWave.rg*.027);
        vec2 fine = texture2D(field,p.yx*2.35+t*3.3).rg - .5;
        float gust = smoothstep(.23,.84,longWave.b);
        vec2 bumps = (longWave.rg-.5)*.72 + (ripple.rg-.5)*.44 + fine*.18;
        bumps *= (.12+.77*wind)*(.53+.59*gust);
        vec2 slope = slopeAt(p);
        vec3 normal = normalize(vec3(-slope.x+bumps.x,1.,-slope.y+bumps.y));
        vec3 reflected = reflect(-eye,normal);
        float facing = clamp(dot(normal,eye),0.,1.);
        float fresnel = .035+.82*pow(1.-facing,4.3);

        vec3 deep = vec3(.012,.168,.282);
        vec3 shallow = vec3(.053,.808,.785);
        float tint = smoothstep(.2,.83,texture2D(field,p*.131+bumps*.23).b);
        float depth = exp(-.24*max(0.,r-1.5));
        vec3 body = mix(deep,shallow,.18+depth*(.42+.29*tint));
        body += .13*vec3(.02,.93,.89)*(gust+longWave.b-.89);
        // Caustics visible beneath the grazing reflections in the shallows.
        vec2 bed = p*.30 + bumps*.34;
        float veins = texture2D(field,bed).a;
        float highlights = (1.-smoothstep(.0,.09,veins))*depth;
        body += vec3(.08,.14,.09)*highlights;

        vec3 clouds = skyAt(reflected);
        float shaft = max(0.,dot(reflected,lightDir));
        float glare = .22*pow(shaft,52.) + .86*pow(shaft,850.) + 1.8*pow(shaft,4600.);
        glare += .5*pow(max(0.,dot(reflected,normalize(lightDir + vec3(.0,.14,.0)))),3500.);
        vec3 sea = mix(body,clouds,fresnel) + glare*solarGlow();
        // Reflect the land and board in a slightly broken mirror.
        if (!top) {
          vec4 ref = mirror * vec4(location,1.);
          vec2 uv = ref.xy/ref.w*.5+.5 + vec2(bumps.x,bumps.y*1.7)*.225;
          vec4 image = texture2D(reflection,clamp(uv,0.,1.));
          float weight = 1.-smoothstep(.47,.53,max(abs(uv.x-.5),abs(uv.y-.5)));
          float reflectionStrength = (.25+.36*fresnel)*image.a*weight;
          sea = mix(sea,image.rgb*vec3(.99,1.08,1.14),reflectionStrength);
          sea += vec3(.0,.066,.053)*reflectionStrength;
        }

        float occlusion = hasBoard ? footprint(p) : 0.;
        sea = mix(sea,vec3(.022,.16,.199),occlusion*.53);
        float crest = smoothstep(.058,.225,location.y);
        float rim = smoothstep(.8,1.,gust)*step(.78,ripple.b);
        sea += vec3(.16,.39,.36)*rim;
        float foam = smoothstep(.47,.55,ripple.b-.62*ripple.a+.045*gust);
        sea = mix(sea,vec3(.87,.97,.925),foam*crest*(.2+.8*wind));
        sea = mix(sea,horizon(),.76*smoothstep(8.,110.,r));
        float contact = hasBoard ? meniscus(ripple.b-ripple.a*.32) : 0.;
        sea = mix(sea,vec3(.89,1.,.99),contact*.93);
        // Optional false-colour survey. Fixed centimetres map to the same
        // colour from every camera. Outline calm level and each 4 cm band.
        if (relief) {
          float cm = location.y * 100.;
          float h = clamp(.5 + cm / 64., 0., 1.);
          vec3 neutral = vec3(.058,.555,.556);
          sea = mix(vec3(.018,.135,.245), neutral, smoothstep(0.,.5,h));
          sea = mix(sea,vec3(.91,1.,.66),smoothstep(.5,1.,h));
          float aa = max(.02,fwidth(cm));
          float line = abs(fract(cm*.25+.5)-.5)*4.;
          float contour = 1.-smoothstep(.0,1.2*aa,line);
          float zero = 1.-smoothstep(.0,1.6*aa,abs(cm));
          sea = mix(sea,vec3(.03,.24,.30),.5*contour*(1.-smoothstep(.45,2.,aa)));
          sea = mix(sea,vec3(1.),zero*(1.-smoothstep(.7,2.,aa)));
          sea = mix(sea,vec3(.67,.83,.84),smoothstep(6.,40.,r));
        }
        if (wire) {
          float fade = 1.-smoothstep(1.,6.,r);
          sea = mix(sea,vec3(.68,1.,.948),grid(p*5.) * fade * .72);
        }
        gl_FragColor = vec4(sea,1.-.53*occlusion*(1.-contact));
      }
    `});return e.forceSinglePass=!0,new lt(Ry(),e)}function zd(i){let e=new bt({uniforms:i,transparent:!0,depthWrite:!1,vertexShader:`
      varying vec2 positionXY;
      void main() {
        positionXY = position.xy;
        gl_Position = projectionMatrix*viewMatrix*vec4(position.xy,1.,1.);
      }
    `,fragmentShader:`
      varying vec2 positionXY;
      uniform sampler2D field;
      uniform bool wire;
      uniform float elapsed;
      ${Zc}
      void main() {
        vec2 p = positionXY;
        float d = heightAt(vec2(p.x,0.)) - p.y;
        float px = fwidth(p.y);
        vec2 scale = abs(fract(p*5.-.5)-.5);
        float lines = (1.-smoothstep(0.,5.*px,min(scale.x,scale.y)));
        vec3 lit = vec3(.94,.97,.95);
        if (d < 0.) {
          vec3 air = mix(vec3(1.,.85,.693),lit,smoothstep(.0,.57,-d));
          gl_FragColor = vec4(mix(air,vec3(.12,.24,.31),wire ? .54*lines : .0),.26);
        } else {
          float dist = 1.-exp(-d*3.);
          vec3 sea = mix(vec3(.078,.735,.741),vec3(.015,.184,.28),dist);
          vec2 shift = vec2(elapsed*.012,0.);
          float rays = texture2D(field,p*vec2(.50,.065)+shift).b;
          sea += vec3(.11,.17,.18)*(rays-.5);
          sea += vec3(.11,.21,.20)*exp(-d*28.);
          if (wire) sea = mix(sea,lit,.46*lines);
          float edge = 1.-smoothstep(px,2.5*px,d);
          sea = mix(sea,vec3(.035,.181,.231),edge);
          gl_FragColor = vec4(sea,.75+.25*edge);
        }
      }
    `});return new lt(new Qt(64,64),e)}function Vd(){let i=new Ht,e=new Ht,t=new Ht,n=new Ht;i.add(e,t,n);let s=(T,A=.74)=>new Cn({color:T,roughness:A}),r=s(16753725),a=s(16773338),o=s(600373),l=s(1277058),c=s(15222550),h=s(10047798),u=s(1068128,.15),d=new zi(1,20,16),p=new gi;function g(T,A,I,w,x,R){let L=new lt(A,I);return L.position.set(w,x,R),T.add(L),L}function y(T,A,I,w,x){let R=g(e,d,T,...A);return R.scale.set(I,w,x),R}function m(T,A,I,w,x){let R=new F(...T),L=new F(...A),U=R.distanceTo(L),N=g(e,new yi(w,I,U,14),x,...R.clone().lerp(L,.5).toArray());return N.quaternion.setFromUnitVectors(new F(0,1,0),L.sub(R).normalize()),N}for(let T of[-1,1]){let A=[T*.355-.045,.127,T*.068],I=[T*.39+.045,.478,T*.13],w=[T*.091-.15,.73,T*.013];y(o,A,.076,.05,.113).rotation.y=T*.43,m(A,I,.052,.085,o),y(l,I,.086,.085,.089),m(I,w,.082,.105,o);let x=[T*.148-.035,1.09,T*.01],R=[T*.375-.085,.917,-T*.17],L=[T*.56-.026,T>0?1.018:.81,-T*.32];y(c,x,.09,.098,.093),m(x,R,.086,.064,c),y(o,R,.063,.064,.062),m(R,L,.061,.038,o),m(R,new F(...R).lerp(new F(...L),.23).toArray(),.064,.059,a),y(h,L,.054,.043,.063)}y(o,[-.142,.735,0],.197,.132,.131).rotation.z=-.14,y(l,[-.097,.893,0],.179,.23,.135).rotation.z=-.28,y(c,[-.054,1.034,0],.213,.165,.142).rotation.z=-.28,y(a,[-.054,1.04,.135],.065,.056,.012).rotation.z=-.28,m([-.024,1.102,0],[-.07,1.27,0],.071,.063,h),y(h,[-.088,1.313,0],.106,.133,.107),y(o,[-.121,1.342,0],.122,.133,.118),y(r,[-.108,1.394,0],.151,.12,.14),y(o,[-.088,1.345,0],.14,.037,.142),y(u,[.006,1.352,0],.05,.054,.113),y(a,[.023,1.37,0],.033,.008,.103);let f=new Cn({color:311759,side:Lt,transparent:!0,opacity:.68,depthWrite:!1}),S=g(t,new Qt(1,1),f,0,0,0),_=g(t,p,a,0,0,0),v=g(i,p,a,0,.028,0);v.scale.set(.048,.05,2.2);for(let T of[-1,1])for(let A of[t,n]){let I=A===n?-.18:0,w=g(A,new yi(.014,.018,.97,10),o,I,.43,T*1.47);g(A,p,A===t?c:l,I+.112,.832,w.position.z).scale.set(.22,.155,.012),g(A,d,a,I,.938,w.position.z).scale.setScalar(.029)}g(n,p,l,0,.04,0).scale.set(.36,.114,2.18);for(let T of[-.17,.17])g(n,p,a,T,.098,0).scale.set(.022,.004,2.18);for(let T=-8;T<=8;T++)g(n,p,r,0,.098,T*.128).scale.set(.095,.004,.036);function C(T,A){if(i.visible=!!T.jump,!i.visible)return;let{distance:I,lane:w,sloping:x}=T.jump;e.position.y=A;let R=x?2*w-1:0;t.position.set(1.6-I,0,R),n.position.set(2.66-I,0,R),v.position.set(-I,.028,R);let L=.32,U=x?.68:.32,N=Math.atan2(U-L,2);_.position.y=(L+U)/2,_.scale.set(.031,.025,2/Math.cos(N)),_.rotation.x=N;let O=S.geometry.attributes.position;O.setXYZ(0,0,L,1),O.setXYZ(1,0,U,-1),O.setXYZ(2,0,0,1),O.setXYZ(3,0,0,-1),O.needsUpdate=!0,S.geometry.computeVertexNormals(),S.geometry.computeBoundingSphere()}return{local:i,update:C}}function Hd(i){let e=new Yt(1,1,{samples:2}),t=new vi,n=i.clone();t.add(n),t.overrideMaterial=new ki({color:16777215});let s=new bt({uniforms:{mask:{value:e.texture},pixel:{value:new ve}},transparent:!0,depthTest:!1,depthWrite:!1,vertexShader:`
      varying vec2 coord;
      void main() {
        coord = uv;
        gl_Position = vec4(position.xy,0.,1.);
      }
    `,fragmentShader:`
      uniform sampler2D mask;
      uniform vec2 pixel;
      varying vec2 coord;
      float outline(float k) {
        vec2 d = k*pixel;
        float lo = 1., hi = 0.;
        vec2 u = vec2(d.x,0.), v = vec2(0.,d.y);
        vec4 samples = vec4(
          texture2D(mask,coord+u).r,
          texture2D(mask,coord-u).r,
          texture2D(mask,coord+v).r,
          texture2D(mask,coord-v).r
        );
        lo = min(min(samples.x,samples.y),min(samples.z,samples.w));
        hi = max(max(samples.x,samples.y),max(samples.z,samples.w));
        return hi-lo;
      }
      void main() {
        float inner = outline(1.2);
        float outer = outline(2.5);
        float st = (coord.x/pixel.x+.7*coord.y/pixel.y)/13.;
        float ink = smoothstep(-.15,.08,sin(st*6.283185)+.4);
        vec3 color = mix(vec3(.03,.158,.22),vec3(.97,1.,.96),inner*ink);
        gl_FragColor=vec4(color,.95*max(inner,.90*outer));
      }
    `}),r=new lt(new Qt(2,2),s);return r.frustumCulled=!1,r.renderOrder=5,{layer:r,resize(a,o,l){e.setSize(a,o),s.uniforms.pixel.value.set(l/a,l/o)},update(a,o,l,c){n.position.y=l,n.rotation.z=c,a.setRenderTarget(e),a.setClearColor(0,0),a.render(t,o),a.setRenderTarget(null)},dispose(){e.dispose(),t.overrideMaterial.dispose()}}}function Iy(i,e){let t=i.clone(),n=i.getWorldDirection(new F).add(i.position);return n.y=2*e-n.y,t.position.y=2*e-i.position.y,t.up.set(0,-1,0),t.lookAt(n),t.updateMatrixWorld(),t}function Gd(i,e){let t=new vi,n=new Is(16768442,1.8),s=new Ar(16776435,9426394,1.75),r=new Is(14611963,1.1);r.position.set(-2,3,1),t.add(n,s,r);let a=Ld(),o=new Jo({canvas:i,context:e,antialias:!0,alpha:!1});o.outputColorSpace=It,o.toneMapping=lo;let l=new Yt(1,1);l.texture.colorSpace=It;let c={lightDir:{value:new F},field:{value:Fd()},elapsed:{value:0},swell:{value:new pt},phase:{value:new ve},wind:{value:.4},wire:{value:!1},relief:{value:!1},top:{value:!1},boardHeight:{value:0},boardPitch:{value:0},hasBoard:{value:!0},mirror:{value:new ft},reflection:{value:l.texture}},h=Od(c),u=Bd(c),d=kd(c),p=zd(c),g=Hd(a),y=Vd();t.add(y.local,a,h,u,d,p,g.layer);function m(C,T,A){o.setDrawingBufferSize(C,T,A),l.setSize(Math.ceil(i.width*.55),Math.ceil(i.height*.55)),g.resize(i.width,i.height,A)}function f({camera:C,view:T,sample:A,waterY:I,boardY:w,previousY:x}){a.position.set(0,w,0),a.rotation.z=A.pitch,y.update(A,w),a.visible=!A.hideBoard;let R=c.lightDir.value;if(R.fromArray(dl(A.sun)),n.position.copy(R),n.intensity=1.85+.7*R.y,c.swell.value.set(A.wave,Math.PI*2/A.wavelength,A.time*A.speed,A.cross),c.phase.value.set(A.phase,A.phase2),c.elapsed.value=A.time,c.wind.value=A.wind,c.boardHeight.value=w,c.boardPitch.value=A.pitch,c.hasBoard.value=a.visible,c.top.value=T==="top",c.wire.value=!!A.wire,c.relief.value=!!A.relief,d.visible=T==="perspective",p.visible=T==="side",d.visible){let L=Iy(C,I);c.mirror.value.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),u.visible=h.visible=g.layer.visible=!1,o.setRenderTarget(l),o.setClearColor(0,0),o.render(t,L),o.setRenderTarget(null)}g.layer.visible=!!(A.ghost&&a.visible),g.layer.visible&&g.update(o,C,x,A.previousPitch??A.pitch),u.visible=!p.visible,h.visible=d.visible,o.setClearColor(T==="top"?276297:15200751,1),o.render(t,C)}let S;function _(C,T){return S??=Py(),S.read(o,C,a,T)}function v(){S?.dispose();let C=new Set([c.field.value,l,g]);t.traverse(T=>{T.isMesh&&(C.add(T.geometry).add(T.material),T.material?.map&&C.add(T.material.map))});for(let T of C)T.dispose();o.dispose()}return{resize:m,render:f,measureBoard:_,destroy:v}}function Py(){let i=new vi;i.background=new Ke(0);let e=new Pt().setFromPoints([new F]),t=new bt({vertexShader:`
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_PointSize = 6.;
      }
    `,fragmentShader:`
      void main() {
        vec2 weight = 1. - abs(2. * gl_PointCoord - 1.);
        gl_FragColor = vec4(vec3(weight.x * weight.y), 1.);
      }
    `}),n=new ur(e,t);i.add(n);let s=new Yt(1,1,{depthBuffer:!1});function r(o,l,c,h){let u=Math.min(1,1024/Math.max(h.width,h.height)),d=Math.round(h.width*u),p=Math.round(h.height*u);if(d<9||p<9)return null;s.setSize(d,p),c.getWorldPosition(n.position);let g=new Uint8Array(4*d*p),y=o.getRenderTarget();try{o.setRenderTarget(s),o.render(i,l),o.readRenderTargetPixels(s,0,0,d,p,g)}catch(m){if(m.name==="SecurityError"||o.getContext().isContextLost())return null;throw m}finally{o.setRenderTarget(y)}return Ly(g,d,p,h)}function a(){e.dispose(),t.dispose(),s.dispose()}return{read:r,dispose:a}}function Ly(i,e,t,n){let s=0,r=0,a=0;for(let h=0;h<i.length;h+=4){let u=i[h];if(!u)continue;let d=h/4%e,p=t-1-Math.floor(h/4/e);if(!d||!p||d===e-1||p===t-1)return null;s+=u,r+=(d+.5)*u,a+=(p+.5)*u}if(Math.abs(s-2295)>36*.5)return null;r/=s,a/=s;let o=gn.clamp(Math.floor(r)-4,0,e-9),l=gn.clamp(Math.floor(a)-4,0,t-9),c=[];for(let h=l;h<l+9;h++){let u=(t-1-h)*e+o;for(let d=u;d<u+9;d++)c.push(i[4*d])}return{seen:{x:r*n.width/e,y:a*n.height/t},targetWidth:e,targetHeight:t,crop:{left:o,top:l,width:9,height:9,values:c}}}function Wd(i){let e=i.getContext("2d"),t,n;function s(a,o,l){t=a,n=o,i.width=Math.max(1,Math.floor(t*l)),i.height=Math.max(1,Math.floor(n*l)),e.setTransform(i.width/t,0,0,i.height/n,0,0)}function r({camera:a,sample:o,boardY:l,previousY:c,project:h}){let u="#083442",d=t/(a.right-a.left);function p(m,f,S){e.save(),e.translate(...h(0,m,0)),e.rotate(-f),e.scale(d,-d),e.lineWidth=1.5/d,e.fillStyle=u,e.strokeStyle=u,e.beginPath();for(let _=0;_<=100;_++){let v=_/50-1;e.lineTo(v,wi(v))}for(let _=100;_>=0;_--){let v=_/50-1;e.lineTo(v,tl(v,Math.PI)[1])}if(e.closePath(),S)e.setLineDash([7/d,5/d]),e.stroke();else{e.fillStyle="#efa45d",e.fill(),e.stroke(),e.fillStyle=u;for(let _ of[-.51,-.73]){let v=wi(_)+.008;e.beginPath(),e.moveTo(_,v),e.bezierCurveTo(_-.01,v-.05,_-.07,v-.122,_-.138,v-.122),e.bezierCurveTo(_-.165,v-.116,_-.096,v-.07,_-.118,v),e.fill()}}e.restore()}let g=e.createLinearGradient(0,0,0,n);g.addColorStop(0,"#e4f0ef"),g.addColorStop(.7,"#ffe8ce"),e.fillStyle=g,e.fillRect(0,0,t,n),o.hideBoard||p(l,o.pitch,!1);let y=e.createLinearGradient(0,n*.38,0,n);y.addColorStop(0,"#46cbd6cb"),y.addColorStop(1,"#053d57db"),e.beginPath();for(let m=0;m<=t;m++){let f=a.left+m/d;e.lineTo(m,h(f,Mt(f,0,o),0)[1])}if(e.lineWidth=2,e.strokeStyle=u,e.stroke(),e.lineTo(t,n),e.lineTo(0,n),e.fillStyle=y,e.fill(),o.wire){e.beginPath();let m=Math.max(1,d/5),[f,S]=h(0,0,0);for(let _=f%m;_<t;_+=m)e.moveTo(_,0),e.lineTo(_,n);for(let _=S%m;_<n;_+=m)e.moveTo(0,_),e.lineTo(t,_);e.strokeStyle="#15455544",e.lineWidth=1,e.stroke()}o.ghost&&!o.hideBoard&&p(c,o.previousPitch??o.pitch,!0)}return{render:r,resize:s,destroy(){}}}var Xd={...zn,height:.1,pitch:0,wind:.4,sun:.04,focusY:.11,hideBoard:!1};function qd(i,{onChange:e}={}){let t=i.getContext("webgl2",{antialias:!0,alpha:!1}),n=t?Gd(i,t):Wd(i),s=t?"webgl2":"profile",r=t?Yc:{...Yc,view:"side"},a,o,l,c,h=1,u={...r},d=Xd,p=new F;function g(N,O,z){return p.set(N,O,z).project(l),[a*.5*(1+p.x),o*.5*(1-p.y)]}function y(){if(!Number.isFinite(c))return null;let{x:N,y:O,z}=p.set(0,c,0).project(l);return Math.abs(N)<=1&&Math.abs(O)<=1&&Math.abs(z)<=1?{x:N,y:O}:null}function m(){if(!t||t.isContextLost()||a!==i.clientWidth||o!==i.clientHeight)return null;let N=y();if(!N)return null;let O={left:0,top:0,width:a,height:o},z=n.measureBoard(l,O);return z&&{point:N,rect:O,...z}}function f(N,O){return Nd(N,O,{camera:l,view:u.view,width:a,height:o,sample:d})}function S(){c=void 0,a=Math.max(i.clientWidth,1),o=Math.max(i.clientHeight,1),l=nl(a,o,u,d),n.resize(a,o,Math.min(window.devicePixelRatio,2)*h)}function _(N={}){c=void 0;let O={...Xd,...N};if(O.span!==void 0&&(!Number.isFinite(O.span)||O.span<=0))throw new RangeError("The frame width must be positive");(O.span!==d.span||O.focusY!==d.focusY)&&(l=nl(a,o,u,O)),d=O;let z=Mt(0,0,d),J=z+d.height,ne=Mt(0,0,{...d,time:d.previousTime??d.time})+(d.previousHeight??d.height);n.render({camera:l,view:u.view,sample:d,waterY:z,boardY:J,previousY:ne,project:g}),d.hideBoard||(c=J);let he=Math.cos(d.pitch),ye=Math.sin(d.pitch),Oe=j=>g(j*he-wi(j)*ye,J+j*ye+wi(j)*he,0);return{board:g(0,J,0),water:g(0,z,0),nose:Oe(1),tail:Oe(-1),previous:g(0,ne,0)}}function v(){c=void 0,l=nl(a,o,u,d),e?e():_(d)}function C(N){if(!["side","top","perspective"].includes(N))throw new RangeError("Unknown view");u={...r,view:t?N:"side"},v()}function T(N){if(!Number.isFinite(N)||N<=0||N>1)throw new RangeError("Expected 0 < scale \u2264 1");h!==N&&(h=N,S(),v())}function A(N,O){u.view==="perspective"&&(u.yaw+=N,u.elevation=gn.clamp(u.elevation+O,.135,1.5),v())}function I(N){u.zoom=gn.clamp(u.zoom*N,.55,2.3),v()}function w(){C("perspective")}function x(){return{yaw:Math.atan2(Math.sin(u.yaw),Math.cos(u.yaw)),elevation:u.elevation,zoom:u.zoom}}function R({yaw:N,elevation:O,zoom:z}){u={...u,yaw:N,elevation:O,zoom:z},v()}let L=Dd(i,{orbit:A,zoom:I,reset:()=>C(u.view)});i.addEventListener("webglcontextrestored",v);function U(){c=void 0,i.removeEventListener("webglcontextrestored",v),L(),n.destroy()}return S(),{renderer:s,project:g,boardPoint:y,measureBoard:m,pickWater:f,render:_,resize:S,setView:C,setPixelScale:T,resetCamera:w,captureCamera:x,restoreCamera:R,destroy:U}}var Ki="#ff8d58",Nn="#fcf9ed",ti="#082e34",Fr="#8bf6da",Un=([i,e])=>Te(i,1)+","+Te(e,1),Dt=(i,e,t=1,n="")=>`<path d="${i}" stroke="${e}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${t}" stroke-dasharray="${n}"/>`,Qi=([i,e],t,n,s=ti)=>`<circle cx="${i}" cy="${e}" r="${t}" fill="${n}" stroke="${s}" stroke-width="1.5"/>`,Or=(i,e,t,n=Nn,s=11,r="middle")=>`<text x="${i}" y="${e}" fill="${n}" text-anchor="${r}" font-family="Plex,monospace" font-size="${s}">${t}</text>`;function Nr(i,e,t,n,s,r,a=Nn){let[o,l]=t;if(o<4||o>i-4||l<4||l>e-4)return"";let c=n.length*7.5+20,h=rs(o+s,c/2+10,i-c/2-10),u=rs(l+r,Math.min(80,e*.32),e-66),d=`M${Un(t)} L${h},${u}`;return Dt(d,ti,3)+Dt(d,a,1.5)+Qi(t,4,a)+`<rect x="${h-c/2}" y="${u-14}" width="${c}" height="28" rx="6" fill="${ti}" stroke="${a}" stroke-opacity=".5"/>`+Or(h,u+4,n,a,12)}function il(i,e){let[t,n]=i,[s,r]=e,a=`M${t-6},${n}h12M${t},${n}L${s},${r}M${s-6},${r}h12`;return Dt(a,ti,4)+Dt(a,Nn,2)}function $d(i,e,t,n,s,r,a,o,l){let c=i.clientWidth,h=i.clientHeight,u=c<500,d="";if(s===1&&r.ruler){let p=Te(n.height*100,1),[g,y]=t.board,m=na(l?.code[0],{y:1-2*y/h,height:h},y,()=>l.failed(0)),f=[g,m],S=p+" cm";if(l?.code[2]&&c>=244&&h>=200){let C=Math.max(120,Math.min(c-28,g-37)),T=na(l.code[2],{edge:C,size:94,gap:10},C-94-10,()=>l.failed(2)),A=rs(t.water[1]+32,76,h-96),I="M"+Un(f)+"L"+(T+94/2)+","+(A+16);d=il(f,t.water)+Dt(I,ti,3)+Dt(I,Nn,1.4)+Qi(f,4,Ki)+`<rect x="${T}" y="${A}" width="94" height="32" fill="${ti}" stroke="${Fr}" rx="6"/>`+Or(T+94/2,A+20,S,Nn,12)}else d=il(f,t.water)+Nr(c,h,f,S,u?52:85,u?42:55)}if(n.ghost&&s===1&&(d+=Nr(c,h,t.previous,"Previous",u?-47:-86,-60,Fr)),s>=2&&s<=4){let p=t.water,g=e.project(0,0,0),y=Nt(s,a,r),m=Te(y,1)+(s===4?"\xB0":" cm");if(s===4){let f=Math.tan(y*Math.PI/180)*.5,S=Mt(0,0,n),_="M"+Un(e.project(-.5,S-f,0))+" L"+Un(e.project(.5,S+f,0));d+=Dt(_,ti,6)+Dt(_,Nn,3)}else d+=il(g,p);d+=Qi(p,9,Ki)+Nr(c,h,p,s===3&&!o?"Probe":"Probe  "+m,56,-55)}if(s===5)for(let p of[-1,1]){let g=Mt(p,0,n),y=e.project(p,g,0),m=p===1?t.nose:t.tail;d+=Dt("M"+Un(y)+" L"+Un(m),ti,3)+Dt("M"+Un(y)+" L"+Un(m),Nn,1.5,"3 3"),d+=Nr(c,h,y,(p===1?"Nose  ":"Tail  ")+Te(g*100,1)+" cm",p*25,57)}Ei(s)&&(d+=Lh({scene:e,pts:t,s:n,unit:s,p:r,t:a,open:o,w:c,h,tools:{dot:Qi,path:Dt,point:Un,tickRuler:il,callout:Nr,stroke:Ki,ink:ti,mint:Fr,light:Nn}})),i.innerHTML=d}function Yd(i,e,t,n,s,r){let a=i.clientWidth,o=i.clientHeight;if(!a||!o)return;let l=a<360,{min:c,max:h}=Xt(e),u=A=>12+(a-24)*(A-c)/(h-c),d=e===1?3:120,p=Array.from({length:d+1},(A,I)=>{let w=c+(h-c)*I/d;return[w,Nt(e,w,t)]}),g=p.map(A=>A[1]),y=e===1?46:e===6||e===8?89:Math.max(...g.map(Math.abs),1),m=e===1?-12:e===6||e===8?0:-y,f=A=>9+(o-36)*(y-A)/(y-m),S=e===1?3:4,_="";for(let A=0;A<=S*5;A++){let I=u(c+(h-c)*A/(S*5));_+=Dt(`M${I},${o-21}v${A%5===0?-9:-4}`,"#ffffff48")}for(let A=0;A<=S;A++){let I=c+(h-c)*A/S,w=u(I),x=e===1?["\u22121","0","+1","+2"][A]:Te(I,2)+(l?"":"s");_+=Dt(`M${w},6V${o-26}`,"#ffffff2a",1,"2 4")+Or(w,o-5,x,"#bbd7d0",l?10:11)}if(e===3&&!s){i.innerHTML=_+Or(a/2,o*.42,"Check your prediction to see the sum",Nn,l?10:12);return}if(_+=Dt(`M${u(c)},${f(0)}H${u(h)}`,"#8bdcc861",1,"4 4"),s){let A=p.map(([I,w])=>Un([u(I),f(w)])).join(" L");if(_+=`<path d="M${u(c)},${f(0)} L${A} L${u(h)},${f(0)} Z" fill="#8bf6da" fill-opacity=".095"/>`,_+=Dt("M"+A,Fr,2.2),e===1)for(let[I,w]of p)_+=Qi([u(I),f(w)],3.8,Fr);if(e===6||e===8){let I=fn(t).lip*100;_+=Dt(`M${u(.4)},${f(0)}V${f(I)}`,Ki,3)+Qi([u(.4),f(I)],4.5,Ki)}}else{let A=e===1?u(0)+14:u(c)+14,I=u(h)-A;_+=Dt(`M${u(c)},${f(Nt(e,n,t))}H${u(h)}`,"#e6e6dd55",1,"2 4"),I>95&&e===1&&(_+=Or(A+I/2,19,l?"Paused":"Frozen frame","#c3d7d2",11))}let v=na(r?.code[1],{time:n,start:c,end:h,index:(n-c)/Xt(e).tick,last:(h-c)/Xt(e).tick},(n-c)/(h-c),()=>r.failed(1)),C=u(c+v*(h-c)),T=f(Nt(e,n,t));_+=Dt(`M${C},5V${o-22}`,Ki,1.5)+Qi([C,T],5.8,Ki,Nn),i.innerHTML=_}function Zd(i,e){if(location.protocol==="file:"||new URLSearchParams(location.search).get("ftl")!=="1")return()=>{};let t,n=!1,s="",r="",a=0,o=async()=>{try{let c=await et("/__ftl/experiment",{cache:"no-store"});if(c.status===204)return;if(!c.ok)throw Error("Check the attached experiment.json file.");let h=await c.text();h!==r&&(i(ph(JSON.parse(h))),r=h),e("file","")}catch(c){e("file","Edit not applied. "+c.message+" Keeping the last valid replay.")}setTimeout(o,1100)};i&&o();function l(){if(n||!t||t===s)return;if(performance.now()<a){n=!0,setTimeout(()=>{n=!1,l()},Math.ceil(a-performance.now()));return}n=!0,a=performance.now()+230;let c=t;et("/__ftl/measure",{method:"POST",headers:{"Content-Type":"application/json"},body:c}).then(h=>{if(!h.ok)throw Error();s=c,e("bridge","")}).catch(()=>e("bridge","The terminal is disconnected. Your browser replay still works.")).finally(()=>{n=!1,t!==c&&l()})}return c=>{t=JSON.stringify(c),l()}}var es=1.5;function jd(i,e){if(i.length<2)return null;let t=[],n,s;for(let a=1;a<i.length;a++){let o=i[a-1]-i[0],l=i[a]-i[0];if(!Number.isFinite(l)||l<=o)throw Error("Expected increasing frame times.");let c={start:o,end:l,ms:l-o};t.push(c),(!n||c.ms>n.ms)&&(n=c),o<es*1e3&&l>=es*1e3&&(s=c)}if(!s)return null;let r;if(e){if(e.length!==t.length)throw Error("Expected one draw per interval.");let a=0,o=0;for(let l of e){for(let c of["sampleMs","sceneMs"])if(!Number.isFinite(l[c])||l[c]<0)throw Error("Invalid call time.");a+=l.sampleMs,o+=l.sceneMs}r={calls:e,atDip:e[t.indexOf(s)],sampleMeanMs:a/e.length,sceneMeanMs:o/e.length}}return{intervals:t,work:r,longest:n,atDip:s,mean:t.at(-1).end/t.length,tilt:Nt(7,es,Vn(7))}}function Jd(i,e){let{intervals:t,longest:n,atDip:s,mean:r,tilt:a,width:o,height:l,scale:c}=i,h=v=>Te(7+626*v/t.at(-1).end),u=v=>Te(95-79*v/n.ms),d=t.map(v=>`M${h(v.end)},95V${u(v.ms)}`).join(""),p=h(1e3*es),g=v=>`<tr><th scope="row">${100*v.scale}%</th><td>${v.width} \xD7 ${v.height}</td>
    <td>${Te(v.mean,1)}</td><td>${Te(v.atDip.ms,1)}</td><td>${Te(v.longest.ms,1)}</td></tr>`,y=e&&e.scale!==c&&e.view===i.view,m=y?[e,i]:[i],f=y?Te(e.mean,1)===Te(r,1)?"Both averages round to the same wait. Both runs might already fit between screen refreshes. Compare the dip and the longest wait, then repeat before claiming a speedup.":"The averages differ. Compare the dip and the longest wait too. Repeat in the opposite order to check whether the change holds.":"Keep this view, change Drawing scale and time another run to compare.",S=v=>v<.01?"&lt;0.01":v.toFixed(2),_=m.every(v=>v.work)?`<table><caption>Time inside each call \xB7 mean in ms</caption>
    <thead><tr><th>Scale</th><th>Board</th><th>Scene</th></tr></thead>
    <tbody>${m.map(v=>`<tr><th scope="row">${100*v.scale}%</th><td>${S(v.work.sampleMeanMs)}</td>
      <td>${S(v.work.sceneMeanMs)}</td></tr>`).join("")}</tbody></table>
    <p>Board calculates height and tilt. Scene asks the browser to draw the picture. The graphics chip can keep working after that call ends.</p>
    <p><b>Frame before the dip</b> \xB7 At ${i.work.atDip.time.toFixed(2)} s on the replay, the board call took ${S(i.work.atDip.sampleMs)} ms and the scene call ${S(i.work.atDip.sceneMs)} ms. The gap to the next frame was ${Te(s.ms,1)} ms. The replay clock rounds to 0.05 s. A very short call can fall between clock ticks.</p>`:"";return`<section class="frame-card">
    <div class="result"><b>Wait between frames</b><span>${t.length} intervals \xB7 ${Te(r,1)} ms on average</span></div>
    <svg viewBox="0 0 640 102" width="100%" aria-hidden="true" focusable="false">
      <path d="${d}" stroke="#08716c" stroke-width="2.4" fill="none"/>
      <path d="M7 ${u(r)}H633" stroke="#073f42" stroke-width="1.5" stroke-dasharray="5 6"/>
      <path d="M${p} 0V98" stroke="#ab4319" stroke-width="3"/>
      <circle cx="${h(s.end)}" cy="${u(s.ms)}" r="7" fill="#f3762a" stroke="#662c0f" stroke-width="2"/>
    </svg>
    <div class="result"><span>Start</span><strong>Dip at 1.50 s</strong><span>End \xB7 4 s</span></div>
    <p>One bar per interval. The dashed line is the mean. The orange dot marks the interval at the dip, from ${Te(s.start,1)} to ${Te(s.end,1)} ms. The longest wait ended at ${Te(n.end/1e3,3)} s.</p>
    <table><caption>Wait in milliseconds \xB7 latest run at ${100*c}%</caption>
      <thead><tr><th>Scale</th><th>Pixels</th><th>Mean</th><th>Dip</th><th>Peak</th></tr></thead>
      <tbody>${m.map(g).join("")}</tbody>
    </table>
    <p>${f}</p>
    ${_}
    <div class="runline"><button class="guide" id="dip">Inspect dip \xB7 ${Te(a,1)}\xB0</button>
    <button class="guide" id="save-timing">Save times</button></div></section>`}var Fe=i=>document.getElementById(i),Dy=(i,e)=>i===1?"Step "+(e>0?"+":"")+Te(e,2):e.toFixed(2)+" s",Fn=(i,e,t,n,s,r="",a=1,o=0)=>({key:i,title:e,min:t,max:n,step:s,suffix:r,factor:a,offset:o}),jc=[Fn("wave","Crest height",.04,.28,.01," cm",100),Fn("wavelength","Crest spacing",2,8,.25," m"),Fn("speed","Speed",.25,3,.25," m/s")],Jc=[Fn("launch","Upward speed",2.1,3.8,.05," m/s"),{key:"point",title:"Measure from",choices:[["base","Board"],["eye","Eyes"]]}],Kc=[[],[],jc,[Fn("offset","Shift wave two",0,360,15,"\xB0"),Fn("cross","Second wave",0,1,.05,"%",100)],[Fn("sun","Sun angle",0,1,.05,"\xB0",70,2),jc[1]],[Fn("response","Follow water",0,1,.05,"%",100),jc[0]],Jc,[Fn("scale","Drawing scale",.5,1,.25,"%",100)],[Jc[0],Fn("lane","Lane from left",0,1,.05,"%",100),Jc[1]]],Uy={"\xB0":"degrees","%":"percent"," cm":"centimetres"," m":"metres"," m/s":"metres per second"};function kr(i,e){Fe("settings").innerHTML=Kc[i].map(n=>{if(n.choices)return`<label class="dial">${n.title}<select data-key="${n.key}">${n.choices.map(([r,a])=>`<option value="${r}" ${e[n.key]===r?"selected":""}>${a}</option>`).join("")}</select></label>`;let s=r=>Te(r*n.factor+n.offset,6);return`<label class="dial"><span class="row">${n.title}<span class="reading" aria-hidden="true" id="out-${n.key}"></span></span><input aria-label="${n.title} in ${Uy[n.suffix]}" type="range" data-key="${n.key}" min="${s(n.min)}" max="${s(n.max)}" step="${Te(n.step*n.factor,6)}" value="${s(e[n.key])}"></label>`}).join("");let t=i===1?[["ruler","Ruler"],["ghost","Outline"]]:[["wire","Mesh"]];Fe("layers").innerHTML=t.map(([n,s])=>`<button data-layer="${n}" aria-pressed="${!!e[n]}">${Tt(n)}${s}</button>`).join("")}function Ny(i,e,t,n,s,r){if(!s)return"";if(i===1&&e.rides!==Ti){let[a,o]=e.rides[e.track];return`<b>Custom ride ${e.track}</b> \xB7 ${a} \u2192 ${o} cm. The practice questions use the original rides. <button id="use-original">Restore original</button>`}if(i===2)return`Crest interval <b>${Te(e.wavelength/e.speed)} s</b> \xB7 Time for one full spacing to pass the probe.`;if(i===3){let a=Nt(3,t,{...e,cross:0}),o=Nt(3,t,e)-a;return`Wave one <b>${Te(a,1)} cm</b> \xB7 Wave two <b>${Te(o,1)} cm</b> \xB7 Sum <b>${Te(a+o,1)} cm</b>`}if(i===4)return"The plot tracks the tilt along the wave. Move the sun with time paused to isolate the reflection.";if(i===5){let a=ea(n);return`Supports 2 m apart \xB7 Rise <b>${Te((a.nose-a.tail)*100,1)} cm</b> \xB7 Target <b>${Te(a.angle*180/Math.PI,1)}\xB0</b>`}if(i===7){let a=Fe("bay");return`<div class="result"><b>${a.width} \xD7 ${a.height} pixels</b>
      <button class="guide" id="time-run">Time all four seconds</button></div>
      ${r||"Keep the camera still. Compare the wait between pictures as the nose dips."}`}return Ei(i)?Ph(e):""}function Kd({reveal:i,warn:e,say:t,visiting:n,opening:s,showPreview:r,answered:a}){let o=1,l=Vn(1),c=0,h=!1,u="perspective",d=!1,p,g,y,m="",f,S=Fe("bay"),_=Fe("seek"),v=Fe("play"),C=Zd(w,e),T,A,I=!1;function w(j){let pe=!I;if(I=!0,T=j.rides,A=j.jump,pe&&o!==j.unit&&n(j.unit),o!==j.unit){e("edit","Saved controls are ready in lesson "+j.unit+".");return}!h&&!ne("Attached experiment")||(N(),T&&(l.rides=T),A&&Object.assign(l,A),kr(o,l),e("edit",A?"Attached jump. The questions refer to the original numbers. Restore the lesson to compare.":""),U(),t("Edit loaded at the same instant."))}let x=Ih(),R=!0,L=new Set;function U(j){if(!f||!S.clientWidth||!S.clientHeight)return;let pe=o===7&&Array.isArray(j),Ve=pe?performance.now():0,q=ml(o,c,l),Q=pe?performance.now():0,ge=f.render(q);pe&&j.push({time:c,sampleMs:Q-Ve,sceneMs:performance.now()-Q}),L.clear();let Ee=pl(o,c,l),we=h&&(!Ee||a()),$e=R&&o===1&&we?{code:x,failed:Se=>L.add(Se)}:null;$d(Fe("projection"),f,ge,q,o,l,c,we,$e);let[tt,P]=Vs[o],ee=Te(Nt(o,c,l),1),K=o===3&&!we,Z=Dy(o,c);Fe("measure").textContent=tt,Fe("value").innerHTML=(K?"?":ee)+"<small>"+P+"</small>",Fe("stamp").textContent=Z;let Y=`${o===1?"Ride "+l.track+". ":""}${Z}. ${tt} ${K?"hidden":ee+" "+P}.`;Fe("scene-text").textContent=Y,Fe("plot").setAttribute("aria-label",tt+" through time. "+Y),Yd(Fe("plot"),o,l,c,we,$e),e("formula",L.size?"Your "+[...L].map(Se=>wl[Se]).join(", ")+" rule missed this frame. Showing the original calculation.":"");let de=wl.filter((Se,E)=>x[E]).join(" \xB7 ");Fe("my-kit").hidden=o!==1||!we||!de,Fe("kit-label").textContent="Your saved rules \xB7 "+de,Fe("kit-toggle").setAttribute("aria-pressed",String(R)),Fe("kit-toggle").textContent=R?"Use original rules":"Use my rules",_.value=c,_.setAttribute("aria-valuetext",Y);let{min:re,max:fe}=Xt(o);Fe("earlier").disabled=c<=re,Fe("later").disabled=c>=fe;for(let Se of document.querySelectorAll("[data-track]"))Se.setAttribute("aria-pressed",String(Se.dataset.track===l.track));for(let Se of document.querySelectorAll("[data-layer]"))Se.setAttribute("aria-pressed",String(!!l[Se.dataset.layer]));for(let Se of document.querySelectorAll("[data-view]"))Se.setAttribute("aria-pressed",String(Se.dataset.view===u));document.querySelector(".drag").style.visibility=u==="perspective"?"visible":"hidden";for(let Se of Kc[o]){if(Se.choices)continue;let E=Te(l[Se.key]*Se.factor+Se.offset)+Se.suffix,b=Fe("out-"+Se.key);b.textContent!==E&&(b.textContent=E,b.closest("label").querySelector("input").setAttribute("aria-valuetext",E))}s(o,Ee),r(o,c,l,S);let We=Ny(o,l,c,q,we,m)+(A&&o===8&&h?'<button class="guide" id="unplug">Restore lesson</button>':"");We!==Fe("detail").innerHTML&&(Fe("detail").innerHTML=We),Ei(o)&&h&&C({track:"jump",timeMs:Math.round(c*1e3),launch:l.launch,lane:l.lane,point:l.point}),o===1&&Number.isInteger(c)&&C({track:l.track,step:c,heightCm:ee,previousCm:we&&c>-1?Te(q.previousHeight*100,1):null})}function N(){let j=d&&o===7;d=!1,cancelAnimationFrame(p),v.innerHTML=Tt("play"),v.setAttribute("aria-label","Play"),v.title="Play",j&&(m="Paused. Choose Time all four seconds to measure a complete ride.",U())}function O(){return JSON.stringify([u,S.clientWidth,S.clientHeight,window.devicePixelRatio,f.captureCamera()])}function z(){if(!ne("Played the replay"))return;let{min:j,max:pe,seconds:Ve,tick:q}=Xt(o);c>=pe-1e-4&&(c=j);let Q=c,ge=performance.now(),Ee=[],we=[],$e=o===7?O():null,tt=!1;d=!0,v.innerHTML=Tt("pause"),v.setAttribute("aria-label","Pause"),v.title="Pause",m=o===7?"Timing this ride\u2026":"";function P(ee){if(!d)return;if(o===7){if(Ee.length||(ge=ee),Ee.length&&ee<=Ee.at(-1)){p=requestAnimationFrame(P);return}Ee.push(ee),O()!==$e&&(tt=!0)}let K=Math.max(0,ee-ge)/1e3,Z=Q+K*(o===1?1/Ve:(pe-j)/Ve);if(c=Math.min(pe,Te(Z/q,0)*q),c=Te(c,3),o===7&&Z<pe&&(c=Math.min(c,pe-q)),o===7&&c>=pe){let Y=Q===0&&!tt?jd(Ee,we):null;Y?(y=g?.scale===l.scale?y:g,g={...Y,view:$e,scale:l.scale,width:S.width,height:S.height},m=Jd(g,y)):m="The camera, window or starting time changed. Keep the view still and choose Time all four seconds."}if((o!==1||Number(_.value)!==c)&&U(o===7&&c<pe?we:void 0),c>=pe){d=!1,N(),t(Ei(o)?Ml[fn(l).status]+". Return at "+Te(fn(l).landing)+" metres.":o===7?Fe("detail").innerText:Fe("scene-text").textContent);return}p=requestAnimationFrame(P)}p=requestAnimationFrame(P)}function J(j){N();let{min:pe,max:Ve}=Xt(o);if(!ne("Moved the replay cursor"))return U();c=rs(Te(j,3),pe,Ve),U()}function H(j){J(c+j*Xt(o).tick),t(Fe("scene-text").textContent)}function ne(j){return h?!0:i(j)?(h=!0,U(),!0):!1}function he(j,pe){N(),o=j,g=y=void 0,l=Vn(j),m="",h=pe,j===1&&T&&pe&&(l.rides=T),j===8&&A&&pe&&Object.assign(l,A),e("edit",j===8&&A&&pe?"Attached jump. The questions refer to the original numbers. Restore the lesson to compare.":"");let{min:Ve,max:q,tick:Q,start:ge}=Xt(j);c=ge,Object.assign(_,{min:Ve,max:q,step:Q,value:ge}),_.setAttribute("aria-label",j===1?"Replay position in steps":"Replay position in seconds"),Fe("takes").hidden=j!==1,kr(o,l),f.setPixelScale(1),ye("perspective"),U()}function ye(j){u=f.renderer==="profile"?"side":j,f.setView(u)}function Oe(){let j=Fe("player").classList.toggle("full");Fe("expand").innerHTML=Tt(j?"collapse":"expand"),Fe("expand").setAttribute("aria-pressed",String(j)),Fe("expand").setAttribute("aria-label",j?"Close full view":"Expand scene"),Fe("expand").title=Fe("expand").getAttribute("aria-label"),document.querySelectorAll(".mast,#lesson,#reader,#settings,#detail").forEach(pe=>pe.inert=j)}return f=qd(S,{onChange:U}),f.renderer==="profile"&&(Fe("camera").hidden=!0,Fe("reset").hidden=!0,S.setAttribute("aria-label","Side view of the ocean. Use arrow keys to step through time."),e("scene","Side view. For orbit and reflections, use a browser with WebGL 2.")),new ResizeObserver(()=>{f.resize(),U()}).observe(Fe("stage")),Fe("settings").addEventListener("focusin",j=>{let pe=j.target;pe.matches("input:focus-visible,select:focus-visible")&&requestAnimationFrame(()=>{if(pe!==document.activeElement)return;let{top:Ve,bottom:q}=pe.closest("label").getBoundingClientRect(),Q=Fe("stage").getBoundingClientRect(),ge=q+12;ge-Q.top<=innerHeight-8&&(Q.top<8||ge>innerHeight)?window.scrollBy({top:Math.min(Q.top-8,ge-innerHeight),behavior:"instant"}):(Ve<0||ge>innerHeight||Q.bottom<0)&&window.scrollBy({top:ge-innerHeight,behavior:"instant"})})}),Fe("settings").addEventListener("input",j=>{let{key:pe}=j.target.dataset;if(!pe)return;if(!ne("Adjusted the simulation"))return kr(o,l);let Ve=Kc[o].find(q=>q.key===pe);l[pe]=Ve.choices?j.target.value:Te((Number(j.target.value)-Ve.offset)/Ve.factor,8),pe==="scale"&&(N(),m="",f.setPixelScale(l.scale)),U()}),Fe("projection").addEventListener("click",j=>{let pe=j.target.closest("[data-probe]")?.dataset.probe;!pe||!Ei(o)||!h||(N(),l.point=pe,Fe("settings").querySelector("select").value=pe,U(),t(Fe("detail").querySelector(".result").innerText))}),Fe("layers").addEventListener("click",j=>{let pe=j.target.closest("[data-layer]")?.dataset.layer;pe&&(pe==="ghost"&&!ne("Revealed the previous board")||(l[pe]=!l[pe],U()))}),Fe("takes").addEventListener("click",j=>{let pe=j.target.closest("[data-track]")?.dataset.track;pe&&(l.track=pe,U(),t(Fe("scene-text").textContent))}),Fe("camera").addEventListener("click",j=>{let pe=j.target.closest("[data-view]")?.dataset.view;pe&&ye(pe)}),Fe("detail").addEventListener("click",j=>{if(j.target.id==="time-run"&&(N(),c=0,U(),z(),v.focus({preventScroll:!0})),j.target.id==="dip"&&(J(es),_.focus({preventScroll:!0}),Fe("player").scrollIntoView({block:"nearest"})),j.target.id==="save-timing"&&g){let pe=y&&y.view===g.view&&y.scale!==g.scale;Ai("ocean-timing.json",JSON.stringify({intervalUnit:"ms",dipSeconds:es,runs:pe?[y,g]:[g]},null,2))}j.target.id==="launch"&&(N(),c=0,U(),z(),S.focus({preventScroll:!0}),Fe("stage").getBoundingClientRect().top<0&&Fe("stage").scrollIntoView({block:"start"})),j.target.id==="unplug"&&(A=null,e("edit",""),he(8,!0)),j.target.id==="gate"&&J(.4),j.target.id==="use-original"&&(l.rides=Ti,T=null,c=0,U())}),Fe("kit-toggle").onclick=()=>{R=!R,U(),t(R?"Your saved rules are active.":"Original rules are active.")},Fe("reset").onclick=()=>ye("perspective"),Fe("expand").onclick=Oe,v.onclick=()=>d?N():z(),Fe("earlier").onclick=()=>H(-1),Fe("later").onclick=()=>H(1),_.oninput=()=>J(Number(_.value)),document.addEventListener("keydown",j=>{if(!document.querySelector("dialog[open]")&&(j.key==="Escape"&&Fe("player").classList.contains("full")&&Oe(),!(j.altKey||j.ctrlKey||j.metaKey||j.target!==S)))switch(j.key){case" ":j.preventDefault(),v.click();break;case"ArrowLeft":j.preventDefault(),H(-1);break;case"ArrowRight":j.preventDefault(),H(1);break}}),document.addEventListener("visibilitychange",()=>{document.hidden&&N()}),{jumpTo:he,pause:N,opening:()=>pl(o,c,l),restoreOpening(){N(),l=Vn(o),c=Xt(o).start,m="",y=g=void 0,kr(o,l),f.setPixelScale(1),(A&&o===8||T&&o===1)&&e("edit","Showing the starting example. Save a change in the attached file to see your version again."),U()},show(){h=!0,U()},current:()=>({unit:o,time:c,view:u,camera:f.captureCamera(),settings:structuredClone(l),open:h,value:Te(Nt(o,c,l),3),metric:Vs[o]}),restore(j){he(j.unit,!0),l=structuredClone(j.settings),o===1&&JSON.stringify(l.rides)===JSON.stringify(Ti)&&(l.rides=Ti),c=j.time,kr(o,l),f.setPixelScale(l.scale??1),ye(j.view),j.camera&&f.renderer!=="profile"&&f.restoreCamera(j.camera),U()}}}var se=i=>document.getElementById(i),ol=i=>String(i).padStart(2,"0"),ef=se("lesson-body"),rl=new URLSearchParams(location.search).get("ftl")==="1"?"?ftl=1":"";if(rl)for(let i of document.querySelectorAll('.ftl-more a[href="probe.html"], .ftl-more a[href="bench.html"]'))i.search=rl;var Zt=se("dialog"),Xr=["predict","build","fresh"],Fy=["Prediction","Build","Application"],sl=new Map,cn=[],Xe=1,Ne=0,Ut=Gs[1],vn="",On=null,al=!1,qr=new Set,th=[],nh=new Map,zr=!1;function Vr(i){se("status").textContent=i}function Bs(i,e){e?sl.set(i,e):sl.delete(i),se("notice").textContent=[...sl.values()].join(" "),se("notice").hidden=!sl.size}function tf(){try{cn=Sh(localStorage).concat(th).sort((i,e)=>i.at.localeCompare(e.at)),Bs("record","")}catch{Bs("record","Storage unavailable. Export your notebook before closing the page.")}se("note-dot").hidden=!cn.length}function Hr(i,e={}){try{let t=Th(localStorage,{unit:Xe,part:Ne,kind:i,...e});return cn.push(t),se("note-dot").hidden=!1,Bs("save",""),!0}catch{let t={unit:Xe,part:Ne,kind:i,...e,revision:xl,at:new Date().toISOString()};return cn.push(t),th.push(t),se("note-dot").hidden=!1,Bs("save","Keeping your new entries in this tab. Export your notebook before closing."),!0}}function $r(i,e=Ne){return cn.findLast(t=>t.unit===Xe&&t.part===e&&t.kind===i)}function Gr(i){return qr.has(i)||cn.some(e=>e.unit===i&&!e.questionOnly&&["answer","look","replay"].includes(e.kind))}function ts(i){return Hr("look",{reason:i})}for(let i of document.querySelectorAll("[data-icon]"))i.innerHTML=Tt(i.dataset.icon);tf();window.addEventListener("storage",tf);function nf(){let i=$r("answer",0);return Ne!==0||!!(i&&(!i.questionOnly||qr.has(Xe)))}function sf(i,e){let t=se("back-to-question");if(!(i!==Xe||Ne!==0||!t)&&(t.hidden!==e&&(t.hidden=e,se("attempt").hidden=!e),!e)){let n=zr?"You opened a saved replay. Use Build to test a rule here, or restore the starting example to answer its prediction.":nf()?"Your prediction is saved. You can keep exploring. The lesson explanation uses the starting example.":"You have more evidence now. Keep exploring, or restore the starting example to answer the original question. The notebook keeps the help you used.",s=t.querySelector("p");s.textContent!==n&&(s.textContent=n)}}var Ct=Kd({reveal:ts,warn:Bs,say:Vr,opening:sf,showPreview:af,answered:nf,visiting:i=>kn(i)});function kn(i,e=0,{scroll:t=!0,update:n=!0}={}){zr=!1,Xe=i,Ne=e,Ut=Gs[i];let s=Gr(Xe);e!==0&&(s||ts("Started in another activity"),qr.add(Xe)),vn=nh.get(Xe)??$r("answer",1)?.code??Ut.build.start,al=!1,On=null,se("counter").textContent=`${ol(i)} / 08`,se("chapter-name").textContent=Ut.name,se("back").disabled=Xe===1,se("next").disabled=Xe===8,document.title=Ut.name+" \xB7 Ocean Lab",ih(),Ct.jumpTo(Xe,s||e!==0),n&&rf(),t&&window.scrollTo({top:0,behavior:"instant"})}function rf(){let i=new URL(location.href);i.hash=`lesson-${Xe}-${Xr[Ne]}`,history.replaceState(null,"",i)}function Qc(i){Ne=i,al=!1,On=null,vn=nh.get(Xe)??$r("answer",1)?.code??Ut.build.start,Ne!==0&&(Gr(Xe)||ts("Opened an activity before predicting"),qr.add(Xe),Ct.show()),ih(),rf(),se("lesson").focus({preventScroll:!0}),se("lesson").getBoundingClientRect().top<0&&se("lesson").scrollIntoView({block:"start"})}function ih(){for(let n of document.querySelectorAll("[data-part]"))Number(n.dataset.part)===Ne?n.setAttribute("aria-current","step"):n.removeAttribute("aria-current");Ne===2&&Ct.pause(),se("new-case").hidden=Ne!==2,se("new-case").innerHTML=Ne===2?dh(Xe):"";for(let n of["player","settings","detail"])se(n).hidden=Ne===2;Ne===2&&(se("my-kit").hidden=!0),Hy();let i=Ut[Xr[Ne]],e=Ne===0?Ut.title:Ne===1?"Write the rule":"A different case",t=Ne===0?Ut.intro:Ne===1?i.intro:i.question;if(ef.innerHTML=`<h1>${e}</h1><p class="lede">${t}</p>
    ${Ne===0?`<div class="box" id="back-to-question" hidden>
      <p></p>
      <button class="secondary" type="button" data-action="return-start">Restore the starting example</button>
    </div>`:""}
    <form id="attempt">
      ${Ne===1?ky(i):Oy(i)}
      <div class="box" id="hint-copy" hidden>${Ne===1?i.help:i.hint}</div>
      <div class="actions">
        <button class="primary" type="submit">${["Check prediction","Run checks","Check answer"][Ne]} ${Tt(Ne===1?"code":"arrow")}</button>
        <button type="button" id="hint" aria-expanded="false" class="hint">${Tt("hint")} Hint</button>
      </div>
    </form>
    <section id="reply" tabindex="-1" aria-live="polite"></section>
    <div id="teaching"></div>`,Ne===1&&(se("edit").addEventListener("keydown",n=>{n.key==="Enter"&&!n.shiftKey&&!n.isComposing&&(n.preventDefault(),se("attempt").requestSubmit())}),se("edit").addEventListener("input",()=>{vn=se("edit").value,nh.set(Xe,vn),Br(),Wr()}),se("preview-case").onchange=Br,Br()),se("hint").onclick=()=>{let n=se("hint-copy").hidden;if(n&&!al){if(!Hr("hint",{question:t,text:se("hint-copy").textContent}))return;al=!0}se("hint-copy").hidden=!n,se("hint").setAttribute("aria-expanded",String(n)),n&&se("hint-copy").scrollIntoView({block:"nearest"})},se("attempt").onchange=n=>{n.target.name==="choice"&&(On=Number(n.target.value),Wr())},se("attempt").onsubmit=Vy,Ne===1&&(se("teaching").innerHTML=`<div class="nextline"><button class="guide" data-action="explain">${Tt("book")} How it works</button>
    <button class="guide" data-action="copy">${Tt("download")} Save function</button></div>`),Xe===1&&Ne===1&&se("teaching").insertAdjacentHTML("afterbegin",'<div class="explain"><a href="craft.html">Build the inspector \u2192</a><p>Repair a moving label, a timeline and a phone layout in three live edits.</p></div>'),Ne===0){sf(Xe,Ct.opening());let n=$r("answer",0);if(Xe===6&&n?.questionOnly&&!Gr(6)){let s=bl(n.choice);s&&lf(s)}else n&&sh()}}function Wr(){let i=se("teaching");i&&se("reply").contains(i)&&se("reply").after(i),se("reply").replaceChildren()}function Oy(i){return`<fieldset><legend ${Ne===2?'class="sr"':""}>${i.question}</legend>${i.choices.map(([e],t)=>`<label class="choice"><input type="radio" name="choice" value="${t}" required><span>${e}</span></label>`).join("")}</fieldset>`}function ky(i){let e=i.cases[0][0];return`<label class="preview-label">Preview with
    <select id="preview-case">
      <option value="0">My replay</option>
      ${i.cases.map((t,n)=>`<option value="${n+1}">Fixed test ${n+1}</option>`).join("")}
    </select></label>
    <div class="readings">${Object.keys(e).map(t=>`<span data-reading="${t}"></span>`).join("")}</div>
    <p class="muted" id="input-note"></p>
    <div class="code"><label for="edit">const ${i.target} =</label><textarea rows="2" autocomplete="off" spellcheck="false" maxlength="160" id="edit" required>${Jt(vn)}</textarea>
    <output id="calc" aria-live="off" for="edit preview-case"></output></div>
    <p class="muted" style="margin-top:10px">Use + \u2212 * / and parentheses. The four checks use fixed examples.</p>`}var By=["","cm","s","cm","m per m","m","cm","pixels","cm"];function af(i,e,t,n){if(Ne!==1||i!==Xe||!se("preview-case")||se("preview-case").value!=="0")return;let s=Math.min(2,window.devicePixelRatio),r=i===7?{width:n.clientWidth*s,height:n.clientHeight*s,drawnWidth:n.width,drawnHeight:n.height}:null;of(mh(Xe,e,t,r))}function Br(){let i=Number(se("preview-case").value);if(i)of({values:Ut.build.cases[i-1][0],note:`Test ${i} of 4 \xB7 These numbers stay fixed as you scrub.`});else{let{unit:e,time:t,settings:n}=Ct.current();af(e,t,n,se("bay"))}}function of({values:i,note:e}){function t(n,s){n.textContent!==s&&(n.textContent=s)}t(se("input-note"),e);for(let n of ef.querySelectorAll("[data-reading]")){let s=n.dataset.reading;n.hidden=!i,i&&t(n,s+" = "+Te(i[s],Xe===4?7:4))}if(!i)return t(se("calc"),"Waiting for two readings");try{let n=ri(vn,i);t(se("calc"),"Your rule \u2192 "+Te(n,5)+" "+By[Xe]+(Xe===7&&se("preview-case").value==="0"?" before rounding":""))}catch(n){t(se("calc"),n.message)}}function zy(i){for(let[e,[t,n]]of i.cases.entries())try{let s=ri(vn,t);if(Math.abs(s-n)>1e-7){let r=Object.entries(t).map(([a,o])=>a+" = "+o).join(", ");return[!1,`Fixed test ${e+1} uses ${r}. Your rule returned ${Te(s,6)}. It should give ${n}. Try that case by hand, then change one operation.`,e+1]}}catch(s){return[!1,"Fixed test "+(e+1)+" \xB7 "+s.message,e+1]}return[!0,`Your rule matches all ${i.cases.length} examples. Save the function to use it outside this lesson.`]}function lf({question:i,request:e}){se("reply").innerHTML=`<div class="feedback" data-pass="false">
    <strong>Check the crossing again</strong><p>${Jt(i)}</p></div>
    <div class="actions"><button class="secondary" data-action="again">Try again</button>
    <button class="guide" data-action="inspect">Show the measurement</button></div>
    <details class="relay"><summary>Use the same question with an assistant</summary>
    <p>Optional. In an assistant connected to the Studio version of ftl, paste the request below. It contains just the crossing and your choice. This page sends nothing.</p>
    <label for="hint-request">Request for the assistant</label>
    <textarea id="hint-request" readonly rows="6">${Jt("Call ftl_ocean_hint with "+JSON.stringify(e)+". Repeat only the returned question and wait for my next try.")}</textarea>
    <button class="guide" data-action="select-request">Select request</button>
    </details>`}function Qd(){se("reply").focus({preventScroll:!0}),se("reply").getBoundingClientRect().bottom>innerHeight&&se("reply").scrollIntoView({block:"nearest"})}function Vy(i){if(i.preventDefault(),Ne!==1&&On==null||Ne===0&&!Ct.opening())return;Wr();let e=Ut[Xr[Ne]],t=cn.filter(c=>c.unit===Xe&&(c.part===Ne&&["look","hint"].includes(c.kind)||c.kind==="look"&&c.reason==="Opened the field guide")),[n,s,r]=Ne===1?zy(e):[On===e.answer,e.choices[On][1]],a=Xe===6&&Ne===0&&!n&&!$r("answer")&&!Gr(Xe)?bl(On):null,o={question:Ne===1?e.intro:e.question,prompt:Ne===0?Ut.intro:void 0,choices:e.choices?.map(c=>c[0]),answer:Ne===1?vn:e.choices[On][0],code:Ne===1?vn:void 0,assistance:[...new Set(t.map(c=>c.text??c.reason))],preview:Ne===1?se("preview-case").value==="0"?"replay":"fixed "+se("preview-case").value:void 0,reviewedBefore:Gr(Xe),ok:n,...a?{questionOnly:!0,choice:On,comment:a.question}:{comment:s},replay:Ne===2?void 0:Ct.current()};if(!Hr("answer",o))return;if(a){Hr("hint",{question:e.question,text:a.question}),lf(a),Qd();return}Ct.show(),Ne===0&&sh();let l=Ne===1?n?"All checks passed":"Check your expression":n?"What the evidence shows":"Look again";se("reply").innerHTML=`<div class="feedback" data-pass="${n}"><strong>${l}</strong><p>${Jt(s)}</p></div>
    <div class="actions">
    ${r?`<button class="secondary" data-action="inspect-test" data-number="${r}">Preview test ${r}</button>`:""}
    ${n?"":'<button class="secondary" data-action="again">Try again</button>'}
    <button class="${n?"primary":"guide"}" data-action="advance">${Ne===0?"Build the rule":Ne===1?"Try a new case":Xe===8?"See my notebook":"Next lesson"} ${Tt("arrow")}</button></div>`,Ne===0&&(se("reply").querySelector("strong").textContent=l+" \xB7 Starting example",se("reply").querySelector(".actions").before(se("teaching"))),Qd()}function sh(){se("teaching").innerHTML=`<div class="explain">${Xe===1?`<p>Rewind one step. Compare the gap for each ride. Come back to zero and turn on Outline.</p><details><summary>Check my reading</summary><p>${Ut.reveal}</p><p>${Ut.tryIt}</p></details>`:`<p>${Ut.reveal}</p><p>${Ut.tryIt}</p>`}</div>`}function Hy(){se("reader").innerHTML=`<div class="row">
    <button class="guide" data-action="explain">${Tt("book")} Read the field guide</button>
    ${[2,3,5].includes(Xe)?`<a class="guide" href="bench.html${rl}#${Xe===5?"board":Xe===3?"crossing":"single"}">Wave bench</a>`:""}
    <a class="guide" href="probe.html${rl}">Pin a wave</a>
    <a class="guide" href="craft.html">Build the inspector</a>
    <button ${Ne===2?"hidden":""} class="guide" id="pin" data-action="pin">${Tt("plus")} Save replay</button>
  </div>`}function ll(i,e){Ct.pause(),se("dialog-title").textContent=i,se("contents").innerHTML=e,Zt.open||Zt.showModal(),Zt.scrollTop=0}function Gy(){let i=Gs.slice(1).map((e,t)=>{let n=t+1,s=cn.filter(r=>r.unit===n&&r.kind==="answer").length;return`<button class="menu" data-unit="${n}" ${Xe===n?'aria-current="page"':""}><span class="muted">${ol(n)}</span>
    <span>${e.name}<small>${Jt(e.title)}</small></span>
    ${s?Tt("book"):Tt("right")}</button>`}).join("");ll("Build a rideable ocean",i)}function eh(){let i=cn.map((e,t)=>({e,i:t})).reverse().filter(({e})=>["answer","replay"].includes(e.kind));ll("Notebook",`<p>${th.length?"Some entries live only in this tab. Export them before closing.":"These attempts and replays stay in this browser."} Each retry gets its own entry.</p>
    <div class="actions"><button class="primary" data-action="export">${Tt("download")} Export JSON</button>
    <button ${Ne===2?"hidden":""} class="secondary" data-action="pin">Save current replay</button>
    <button class="guide" data-action="open">Open replay file</button></div>
    <p id="file-error" role="alert"></p>
    ${i.length?i.map(({e,i:t})=>`<article class="entry">
    <time>${ol(e.unit)} \xB7 ${Jt(new Date(e.at).toLocaleString())}</time>
    <strong>${e.kind==="replay"?"Replay":Fy[e.part]} \xB7 ${Gs[e.unit].name}</strong>
    ${e.kind==="replay"?`<p>${Jt(yl(e.replay))}</p>`:`<p>${Jt(e.question)}</p><p><b>${Jt(e.answer)}</b></p><p>${Jt(e.comment)}</p>
    <p class="muted">${e.assistance.includes("Opened the field guide")?"Field guide opened in this lesson":e.assistance.length?"Used help or replay":"No hint recorded for this activity"}</p>`}
    ${e.part===2&&e.kind==="answer"?`<button class="guide" data-unit="${e.unit}" data-fresh>Reopen case</button>`:`<button class="guide" data-record="${t}">${Tt("play")} Reopen replay</button>${e.part===1&&e.kind==="answer"&&e.code?` <button class="guide" data-edit="${t}">Try this expression</button>`:""} <button class="guide" data-send="${t}">${Tt("download")} Download replay</button>`}</article>`).join(""):'<p class="box">Check a prediction or save a replay to leave your first entry.</p>'}`)}function Wy(){ts("Opened the field guide"),ll(Ut.name,'<div id="book">Opening chapter\u2026</div>'),Eh(ol(Xe),se("book"))}function Xy(){ll("Inside Ocean Lab",`<p>Build an instrument that shows how a surfboard moves over water. Start by comparing two paused rides. Then solve each chapter\u2019s short coding problem and try it in a new setting.</p>
  <h3>Inspect a ride</h3><p>Drag across the board to orbit, or choose Side or Top. Focus the scene and use the arrows to orbit. Hold Shift and press the left or right arrow to take one step. Space plays or pauses. You can also drag the graph.</p>
  <h3>Try a different rule</h3><p>Build accepts a single arithmetic expression. The numbers follow your replay. Use the preview menu to try each of the four fixed tests. Run checks tries all four. You can repeat any task, skip ahead or return through the lesson menu.</p>
  <h3>Try your own replay</h3><p>Download the two pairs of gaps in centimetres. Each pair gives the previous gap and the current one. With the Studio version of ftl, run <code>ftl play ocean --experiment experiment.json</code> in the download folder. Change A to [16, 10] and save the file. Step back once in the browser.</p>
  <button class="guide" data-action="experiment">Download experiment.json</button>
  <h3>Jump from a file</h3><p>Start <code>ftl play ocean --experiment starter/jump/experiment.json</code> from the Ocean folder. It opens lesson 8. Change <code>launch</code> from 2.45 to 3.20 and save. The time and camera stay put. The ruler follows <code>point</code>, either <code>base</code> or <code>eye</code>. Press Ride it again to see the whole flight.</p>
  <h3>Keep your work</h3><p>Save a replay to return to the measured instant. Your notebook keeps choices, hints and code in this browser. Export a copy before changing device, browser or local web address.</p>
  <p>These are teaching examples. The judge measures the centre of the board. It ignores the fins and curved ends.</p>`)}function qy(){let i=Ut.build;try{for(let[n]of i.cases)ri(vn,n)}catch(n){Vr(n.message),se("edit").focus();return}let e=i.target,t=Object.keys(i.cases[0][0]);Ai(e+".mjs",`// Ocean Lab \u2022 ${Ut.name}
export function ${e}(${t.join(", ")}) {
  return ${_l(vn)};
}
`,"text/javascript")}document.addEventListener("click",i=>{let e=i.target.closest("button");if(!e)return;let{action:t,unit:n,part:s,record:r}=e.dataset;if(s!==void 0&&Qc(Number(s)),n&&(Zt.close(),kn(Number(n),e.hasAttribute("data-fresh")?2:0)),r!==void 0){let a=cn[Number(r)];try{let o=Hs(a.replay);Zt.close(),kn(a.unit,a.part),zr=!0,Ct.restore(o),Vr("Saved replay restored.")}catch(o){se("file-error").textContent=o.message}}if(e.dataset.edit!==void 0){let a=cn[Number(e.dataset.edit)],o=a.code;if(typeof o!="string"||o.length>160)return;let l;try{l=Hs(a.replay)}catch(h){se("file-error").textContent=h.message;return}Zt.close(),kn(a.unit,1),Ct.restore(l),se("edit").value=o;let c=/^fixed ([1-4])$/.exec(a.preview);se("preview-case").value=c?.[1]??"0",vn=o,Br(),se("edit").focus(),Vr("Previous expression and replay loaded. The notebook keeps your other attempts.")}if(e.dataset.send!==void 0)try{let a=cn[Number(e.dataset.send)],o=_h(a.replay);Ai("ocean-"+a.unit+"-"+JSON.parse(o).trace+".json",o)}catch(a){se("file-error").textContent=a.message}switch(t){case"return-start":zr=!1,Ct.restoreOpening(),(se("attempt").querySelector("input:checked")??se("attempt").querySelector("input")).focus();break;case"inspect":Xe===6&&Ne===0&&(ts("Opened the crossing after a prediction"),qr.add(Xe),Ct.show(),sh(),Wr(),se("gate").click(),se("detail").scrollIntoView({block:"nearest"}),se("gate").focus({preventScroll:!0}));break;case"select-request":se("hint-request").focus(),se("hint-request").select();break;case"inspect-test":se("preview-case").value=e.dataset.number,Br(),se("preview-case").focus(),se("preview-case").scrollIntoView({block:"start"});break;case"again":if(Ne===1){Wr(),se("edit").focus();break}Ne===0&&!Ct.opening()&&Ct.restoreOpening(),ih(),On=null,se("attempt").querySelector("input").focus();break;case"open":se("import").click();break;case"experiment":Ai("experiment.json",JSON.stringify({A:[18,10],B:[2,10]},null,2));break;case"copy":qy();break;case"advance":Ne<2?Qc(Ne+1):Xe<8?kn(Xe+1):eh();break;case"read-end":Zt.close();break;case"explain":Wy();break;case"pin":Ct.current().open||(ts("Inspected a saved replay"),Ct.show()),Hr("replay",{replay:Ct.current()})&&eh();break;case"export":Ai("ocean-notebook.json",JSON.stringify(cn,null,2));break}});Zt.addEventListener("click",i=>{let e=/^index\.html#lesson-([1-8])(?:-(predict|build|fresh))?$/.exec(i.target.closest("a")?.getAttribute("href")??"");if(!e)return;i.preventDefault(),Zt.close();let t=Number(e[1]),n=Math.max(0,Xr.indexOf(e[2]));t!==Xe?kn(t,n):n!==Ne&&Qc(n)});se("import").onchange=async()=>{let i=se("import").files[0];if(se("import").value="",!!i)try{if(i.size>8192)throw Error("Choose a single replay under 8 KB.");let e=bh(await i.text());Zt.close(),kn(e.unit),ts("Opened a shared replay"),zr=!0,Ct.restore(e),Vr("Open replay. "+yl(e))}catch(e){se("file-error")?se("file-error").textContent=e.message:Bs("open",e.message)}};se("notes").onclick=eh;se("choose").onclick=Gy;se("help").onclick=Xy;se("back").onclick=()=>kn(Xe-1);se("next").onclick=()=>kn(Xe+1);se("close").onclick=()=>Zt.close();Zt.addEventListener("click",i=>{if(i.target===Zt){let e=Zt.getBoundingClientRect();(i.clientX<e.left||i.clientX>e.right||i.clientY<e.top||i.clientY>e.bottom)&&Zt.close()}});function cf(){let i=/^#lesson-([1-8])(?:-(predict|build|fresh))?$/.exec(location.hash);kn(i?Number(i[1]):1,Math.max(0,Xr.indexOf(i?.[2])),{scroll:!1,update:!1})}addEventListener("hashchange",()=>{location.hash.startsWith("#lesson-")&&cf()});cf();})();
