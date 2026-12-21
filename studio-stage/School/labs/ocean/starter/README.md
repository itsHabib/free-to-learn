# A replay instrument you can keep

Your friend has sent a ride that missed the bank. Build eight small rules to say what moved, where the board passed the edge and what you can expect to see on screen.

The browser route needs only the player. Choose a lesson, use **Predict**, then **Build** and **Apply**. Keep your latest edit with **Save function**. This gives you an ordinary JavaScript function. Put its contents in place of the corresponding function in your own copy of `starter/rules.mjs`.

For a local project copy the Ocean Lab folder to a directory you can write to. Keep the original for reference. From your copy of the course directory run these commands with Node 20 or newer.

```sh
node starter/check.mjs 1
node starter/check.mjs 1 --keep
node starter/check.mjs --all
```

Each of the eight starting functions makes a plausible mistake. The first command should fail until you repair the first one. The second command creates a new dated file in `starter/saves` only when the selected rule passes. Each copy contains all eight functions as they stood then. Before resuming from a checkpoint, save a separate copy of your current `rules.mjs`. Copy the functions you want from a checkpoint into `rules.mjs` and run the check again.

The last command tests every rule, then runs your instrument on sample rides, a crest and a jump. The course supplies the rendering code, the recorded inputs and the comparisons in `lab` and `scene`. You write eight lines in a 33-line starter. The browser’s **Build the inspector** page has three more lines to try inside a moving view.

To change the two readings per ride, copy `starter/experiment.json` into a separate working folder. Run `ftl play ocean --experiment experiment.json` there with FTL Studio on your path. If you use the portable version, supply the path to the extracted executable. The measurements are in centimetres, one pair per ride. Edit the first pair from `[18, 10]` to `[16, 10]` and save. Step back once. The lesson’s written questions always refer to the original readings.

## Keep one jump on screen

From this course folder, open the sloping channel with the following command.

```sh
ftl play ocean --experiment starter/jump/experiment.json
```

The JSON file has three controls. The upward speed, `launch`, runs from 2.10 to 3.80 metres per second. The lane runs from 0 at the low side to 1 at the high side. Change either in steps of 0.05. The ruler starts at `base` for the board or `eye` for the rider. Save the file while paused at 0.40 seconds. Compare the signed gap in the browser and terminal. The terminal also shows how far the board would travel before it returns to its starting height. The displayed path after a clip assumes the board could go right through the obstacle.

Try a fresh file for each experiment. Keep the name `experiment.json` in your own project folder and give its path to `--experiment`. An invalid save leaves the last valid reading in place. **Restore lesson** brings back the fixed numbers used in the questions.
