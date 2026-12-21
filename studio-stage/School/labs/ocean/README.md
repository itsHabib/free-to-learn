# Build an Ocean You Can Ride

A friend sends you two clips for a surfing game. In both, the board hangs ten centimetres above the water. You need to cut to the first splash. Which clip should you keep playing? You can choose a clip or ask for another picture.

You’ll build an inspector that can rewind the ride, pin a ruler to the board and explain a missed jump. Start with two still pictures. Finish by sending a friend a replay they can test for themselves.

## Make a first prediction

In the browser edition, extract the whole ZIP first. On Windows, right-click and choose **Extract All**. On a Mac, double-click the ZIP. Open [index.html](index.html) in the extracted folder. In the full collection, choose **Open the bay**. The smaller Ocean ZIP opens the rides directly. All eight lessons work offline. You can use the on-screen hints without an assistant.

Switch between **Ride A** and **Ride B**. Both opening pictures are **step 0**. Compare the ruler marks before moving the timeline. Look for the gap from the water up to the board. Even if both rise, that gap can shrink. If you can’t tell from this picture, say so. Press **Check prediction**. Select **Ride A**. Press **One step back**, the button to the left of Play. You’re at **step −1**. Write down the reading. Try B at that same step. Return to step 0. Choose **Read the field guide** and follow [Reading motion](lessons/01.md) to put two measurements side by side.

**Watching the optional surfing game episode?** Open [Wave bench](bench.html) in the browser edition. It starts with the same post, clock and crest as the film. Choose **Board** to change the tilt. Change the expression after `return`, the line of JavaScript that calculates how much higher the nose sits than the tail. Choose **Try my rule** to see the result on the board.

**Can you surf a reflection?** In [Pin a wave](probe.html), tap the glare on the water. Predict what moving the sun will do to the height at your pin. Choose **Heights** to see where the peaks actually are. Then fix a meter that ignores one wave. In the Studio terminal, `ftl play ocean` shows each wave and the combined height when you open **Pin a wave**. Try the illustration under **One pixel, three possible hits** to see how the camera finds the water.

**Can your label survive a narrower screen?** [Cabin 7](project.html) lets you inspect the first wrong frame on a cable railway, test for a delay and fix the pin. To bring a local JavaScript function, open **Try my project**. The [recording guide](skills/replay-kit/project/README.md) explains how to keep your inputs fixed and compare two runs.

## Make the instrument yours

Choose a chapter from the menu. In **Predict**, make a first call. In **Build**, change one expression and test it on more than one input. In **Apply**, try a different recording. You can use the lessons in any order. It helps to be able to read a short JavaScript function. The course introduces the graphics and the maths.

1. [Reading motion](lessons/01.md) · Can two identical heights hide opposite movements?
2. [Make a wave](lessons/02.md) · Time the next crest from a fixed post.
3. [Crossing waves](lessons/03.md) · Find a pair that cancel at one place.
4. [Light and slope](lessons/04.md) · Change the reflection without moving the water.
5. [Float a board](lessons/05.md) · Turn two heights into a tilt.
6. [Land the jump](lessons/06.md) · Move the ruler, then change the flight.
7. [Keep it smooth](lessons/07.md) · Time two drawings of the same ride.
8. [The far bank](lessons/08.md) · Find a launch that clears the high side and lands on the strip.

Try [Build the inspector](craft.html) after the first prediction. Keep the ruler attached to the board as the camera turns, bring the graph’s clock in line with the ride and move a label out of the landing area on a phone. Return to the ride to see your last passing expressions in use. A small AI wrote two versions of a different replay. [Compare its attempts](compare.html), then [check which numbers stand for time and height](bindings.html) in another proposed replay. You can do both with the recordings here. You don’t need to run an AI.

## Inspect the ride

Drag to orbit, or turn the camera around the board. On a keyboard, focus the picture and use the arrows to orbit or the plus and minus keys to zoom. Shift with left or right moves the cursor one step. Space plays or pauses. You can also focus the timeline and use the arrow keys. WebGL 2 lets the browser draw the 3D bay. If it is unavailable you get a flat side view with the same measurements.

Try the sixth chapter. The rider must pass a raised water edge and land on a green strip. Move the ruler between the eyes and the board. Play the flight, change the upward speed and play it again. The game checks the centre of the underside. That keeps the test the same for a long or short board. The nose could catch the edge in a real game that checked the whole board. After a miss it shows where the board would have gone if it had continued through the edge.

## Save and compare

Choose **Save replay**. Your notebook keeps each answer, hint, retry and saved measurement in this browser at this address. Download a single replay to share the camera, settings and measurement without your answers. Open it in another copy with **Notebook** and **Open replay file**. Compare the time on the graph, the point under the ruler and the reading. The page calculates the measurement again when it opens a file. If it disagrees with the saved number, the page warns that the readings disagree and leaves the current run on screen. Compare the replay time first, then the measuring point and settings. Ask your friend which copy of the project made the file. Keep your full notebook export private.

## Use a terminal if you want the code beside the ride

The **Studio** download includes `ftl`, the program that starts the player. Extract the package for your computer. Open the folder containing the program. On Windows, type `powershell` in the File Explorer address bar and press Enter. At the prompt, type `.\ftl.exe play ocean`. On a Mac, open Terminal, type `cd ` with a space, drag the extracted folder into Terminal and press Return. Then run `./ftl play ocean`. Keep the window open while you use the player. Stop it with Ctrl+C.

If you have the source files from the repository instead, open a terminal in this course folder. The browser needs a local address to load the separate pieces of JavaScript. With Python 3, run `python3 -m http.server 8089 --bind 127.0.0.1` on macOS or `py -3 -m http.server 8089 --bind 127.0.0.1` on Windows. Open [http://127.0.0.1:8089/](http://127.0.0.1:8089/) and stop it with Ctrl+C when you finish.

The [local project](starter/README.md) gives you eight functions, examples and checkpoints. The four guides in `skills` include working JavaScript that any editor can open. Node.js 20 or later runs the command-line checks. If you installed `ftl` so it works from any folder, change a jump while you watch. Run `ftl play ocean --experiment starter/jump/experiment.json` from the course folder. Save `starter/jump/experiment.json` without moving the replay cursor to keep the camera in place. Try the original jump first so you know what changed.

We made up the rides and prediction questions for this course. [Three.js](scene/vendor/) is the drawing library behind the 3D bay. The [fonts](fonts/) also come with the course. The accompanying notices give their terms.
