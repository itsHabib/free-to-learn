// The chapter data also drives the printable reader and accessible text route.
// Choices carry their own diagnostic. The interface does not show it until submission.
const task = (question, choices, answer, hint) => ({ question, choices, answer, hint });
const patch = (target, intro, start, cases, help) => ({ target, intro, start, cases, help });

export const chapters = [
  null,
  {
    name: 'Reading motion',
    title: 'Which board will touch down?',
    intro:
      'You’re editing a surf replay. Cut away too soon and you’ll miss the splash. Both boards are paused with their centres 10 cm above the water. One is rising. The other will touch down within two replay steps.',
    predict: task(
      'Can the two 10 cm readings alone tell you which board will land first?',
      [
        [
          'Ride A',
          'A does touch down first. But A and B both read 10 cm. You needed another observation to pick A.',
        ],
        ['Ride B', 'B is still climbing. The height of a single point says nothing about its direction.'],
        [
          'I need another frame',
          'Both gaps measure 10 cm. A second height will tell you whether each gap is growing or shrinking.',
        ],
      ],
      2,
      'Switch between A and B. Look for a difference you could measure in this frame.'
    ),
    reveal:
      'Step back once. A went from 18 to 10 cm. B went from 2 to 10 cm. Keep the changes steady. At +1, A has 2 cm left. That takes a quarter of an 8 cm step. B goes from 18 to 20 cm in that time.',
    tryIt:
      'Turn on the outline to keep the last position in sight. Switch rides and watch the plot. The ruler measures to the underside at the centre, ignoring the fins.',
    build: patch(
      'changeCm',
      'Put a sign on the motion. Return the change in the gap over one step. A smaller gap should give a negative result.',
      'now + before',
      [
        [{ now: 10, before: 18 }, -8],
        [{ now: 10, before: 2 }, 8],
        [{ now: 4, before: 4 }, 0],
        [{ now: 3, before: 12 }, -9],
      ],
      'When the board and water both stay still, the two gaps match and the change is zero. Start at the new height and subtract the old one.'
    ),
    fresh: task(
      'A swell lifts the water from 2 to 10 cm above a fixed mark. The board rises from 17 to 19 cm above that mark. What happens to the gap?',
      [
        ['It grows by 2 cm', 'That tracks only the board. The water rose faster. Compare the two gaps.'],
        [
          'It shrinks by 6 cm',
          'The gap goes from 15 to 9 cm. The board can climb and still get closer to the water.',
        ],
        ['It shrinks by 8 cm', 'That counts only the water. The board moved up 2 cm too.'],
      ],
      1,
      'At each instant, subtract the water reading from the board reading.'
    ),
  },
  {
    name: 'Make a wave',
    title: 'When will the crest return?',
    intro:
      'A fixed buoy, labelled Probe, marks one spot in the bay. The highest part of a wave, its crest, is there now. The next crest is 4 m behind it. Both move at 2 m/s.',
    predict: task(
      'How long until the next crest reaches the buoy?',
      [
        ['1 second', 'In one second the pattern moves 2 m. The low point is at the buoy.'],
        [
          '2 seconds',
          'The pattern covers the full 4 m gap in two seconds. The buoy reaches its high point again.',
        ],
        ['8 seconds', 'At 2 m/s the pattern travels 16 m in eight seconds. Four crests have passed.'],
      ],
      1,
      'How far can the wave travel in one second?'
    ),
    reveal:
      'With the starting settings, follow one place on the graph. At 0 s it reads +16 cm. At 1 s it reads −16 cm. At 2 s it reads +16 cm again.',
    tryIt:
      'Set height to 24 cm. Watch two crests pass. Now increase the speed. Which change brings the peaks closer together on the time axis?',
    build: patch(
      'period',
      'Find the seconds between crests. The spacing is in metres. Speed is in metres per second.',
      'spacing * speed',
      [
        [{ spacing: 4, speed: 2 }, 2],
        [{ spacing: 6, speed: 3 }, 2],
        [{ spacing: 3, speed: 1 }, 3],
        [{ spacing: 8, speed: 2 }, 4],
      ],
      'A faster wave has a shorter wait. Divide the distance by the speed.'
    ),
    fresh: task(
      'The peaks are 6 m apart. A boat heads the same way at 1 m/s. The crests move at 3 m/s. How long between crests on the boat?',
      [
        [
          '1.5 seconds',
          'That uses the speed for two things moving toward each other. This boat moves away from the next crest.',
        ],
        ['2 seconds', 'A fixed marker would wait two seconds. The boat moves ahead while it waits.'],
        ['3 seconds', 'Each second the crest gains 2 m on the boat. Closing 6 m takes three seconds.'],
      ],
      2,
      'How much of the 6 m gap disappears each second?'
    ),
  },
  {
    name: 'Crossing waves',
    title: 'Can two waves give a flat reading?',
    intro:
      'Two sets of waves cross at the marker. One raises the water 16 cm. The other lowers it 16 cm at the same instant. Measure both from the calm level.',
    predict: task(
      'Where is the surface at that instant?',
      [
        ['16 cm below calm', 'That leaves out the upward push. Combine both signed heights.'],
        [
          'At the calm level',
          'The two heights add to zero here. That can happen even while both waves keep moving.',
        ],
        ['32 cm above calm', 'That requires two crests. Here one contribution is below the calm level.'],
      ],
      1,
      'Treat a dip as a negative height.'
    ),
    reveal:
      'A crest to the next crest makes one full turn, or 360°. A 180° shift puts a low point under a crest, so they cancel at first. We set wave two to run faster. It makes 1.24 turns for every turn of wave one. After 0.5 s the first reads zero and the second has climbed to +5.89 cm.',
    tryIt:
      'Shift wave two changes when a crest arrives. Set it to 360° for two crests at 0 s. Then lower the second wave to 50%. Step from 3.35 to 3.40 s. Between which two readings must the sum cross zero?',
    build: patch(
      'height',
      'Combine wave one (swell) and wave two (ripple) in centimetres. Height above calm is positive. Height below calm is negative.',
      'swell - ripple',
      [
        [{ swell: 16, ripple: -16 }, 0],
        [{ swell: 16, ripple: 16 }, 32],
        [{ swell: -8, ripple: 4 }, -4],
        [{ swell: -4, ripple: -6 }, -10],
      ],
      'Subtracting a negative turns a trough into a crest. Add both signed readings.'
    ),
    fresh: task(
      'Only two waves can reach this marker. Their sum is zero. Which reading would prove that two nonzero heights cancel here?',
      [
        [
          'One wave alone reads +6 cm',
          'The other wave must give −6 cm. If both were passing through zero, their separate readings would be zero too.',
        ],
        [
          'The same total in metres',
          'A change of units preserves zero. You still lack a separate reading.',
        ],
        [
          'The depth of the seabed',
          'Either surface is possible above the same bottom. Inspect a wave on its own.',
        ],
      ],
      0,
      'What can you measure before the two values are added?'
    ),
  },
  {
    name: 'Light and slope',
    title: 'Why does the glint move?',
    intro:
      'Freeze the sea at a bright patch. A tilted patch can reflect the sky toward you. You want to move the bright streak without changing the wave.',
    predict: task(
      'Which control leaves every water height alone?',
      [
        [
          'Angle of the sun',
          'Light changes which surfaces look bright. The wave equation uses no sun angle.',
        ],
        ['Spacing of the crests', 'Spacing changes where crests and troughs fall along the surface.'],
        ['Wave height', 'Height changes the surface itself, including how steep each face is.'],
      ],
      0,
      'Look for a control outside the water.'
    ),
    reveal:
      'The plot uses two water readings 2 mm apart. At the starting instant the surface rises about 0.50 mm between them. Dividing rise by spacing gives a slope near 0.25. The angle with that slope is about 14.11°. Drag the sun. The reflection changes while the plot stays put.',
    tryIt:
      'Keep time still. Move the sun up, then double the crest spacing. Only the second change alters the slope.',
    build: patch(
      'slope',
      'Two probes measure the water. Return the rise from left to right per metre across. All lengths are in metres. Picture a right triangle. The rise and the distance across are its short sides. Math.atan(slope) gives the angle at the left in radians. A half-turn is π radians or 180°, so multiply by 180 ÷ π to get degrees.',
      '(left - right) / apart',
      [
        [{ left: 0, right: 0.2, apart: 2 }, 0.1],
        [{ left: 0.3, right: 0.1, apart: 0.5 }, -0.4],
        [{ left: -0.1, right: 0.1, apart: 1 }, 0.2],
        [{ left: 0.1, right: 0.1, apart: 0.1 }, 0],
      ],
      'A rising line has a positive slope. Subtract left from right, then divide by the spacing.'
    ),
    fresh: task(
      'Two patches have equal height. One slopes toward you, the other slopes away. Can the camera see different reflections?',
      [
        [
          'No, the heights match',
          'Height gives a position. The direction of the reflected light depends on tilt.',
        ],
        [
          'Yes, their tilts differ',
          'Tilting a mirror changes the part of the sky you see in it. A water patch behaves much the same way.',
        ],
      ],
      1,
      'Imagine turning a hand mirror in place.'
    ),
  },
  {
    name: 'Float a board',
    title: 'Which end should lift?',
    intro:
      'You’re animating a surfboard. With Follow water at 0% it stays level, so the nose cuts through the wave. Choose Side to see the nose on the right. The water there is 16 cm above calm. At the tail, 2 m away, it’s 16 cm below.',
    predict: task(
      'How should the board tilt to follow those supports?',
      [
        ['Nose down', 'The nose support is higher. A downward tilt would put that end under the surface.'],
        [
          'Stay level',
          'A middle sample can tell you height. It cannot show the difference between the ends.',
        ],
        [
          'Nose up',
          'Going from tail to nose gives a rise of 32 cm over 2 m. The target angle is about 9°.',
        ],
      ],
      2,
      'Read the two water samples in order from tail to nose.'
    ),
    reveal:
      'At 0.5 s, turn Follow water from 0 to 100%. The board takes the angle of the line between the samples. This fit ignores drag and the time a real board takes to turn.',
    tryIt:
      'Switch to Side. Move forward by one second. Watch the tilt change sign as the water under the tail rises.',
    build: patch(
      'riseMetres',
      'Turn the two end readings in centimetres into a signed rise in metres, going from tail to nose.',
      'nose / 100',
      [
        [{ nose: 16, tail: -16 }, 0.32],
        [{ nose: 4, tail: 4 }, 0],
        [{ nose: -8, tail: 12 }, -0.2],
        [{ nose: 30, tail: 4 }, 0.26],
      ],
      'Find the difference between the two ends before converting centimetres to metres.'
    ),
    fresh: task(
      'A narrow crest sits between two level supports. The board is level but its middle is wet. What should you check next?',
      [
        [
          'A third sample at the centre',
          'The two ends can miss the whole crest. A centre reading tests that explanation.',
        ],
        ['More digits at the ends', 'More precision at the same two places still misses the crest.'],
        [
          'A brighter sun',
          'Lighting can reveal a crest to you. The board still has only two measurements.',
        ],
      ],
      0,
      'Which part of the board did the two supports leave out?'
    ),
  },
  {
    name: 'Land the jump',
    title: 'Did the board clear the lip?',
    intro:
      'A rider jumps a low wall of water. The rider’s eyes are above the edge. At 0.40 s the centre of the board’s underside passes at 29.6 cm. The edge is 32 cm high.',
    predict: task(
      'The board has to pass over the wall of water. How should the game score this attempt?',
      [
        [
          'Clear, because the rider can see over it',
          'The eyes clear it, but the board can still catch the edge. Measure the underside.',
        ],
        [
          'Clip, by 2.4 cm',
          'The underside passes 2.4 cm below the edge. Moving the ruler up would hide this miss.',
        ],
        ['Clear, by 2.4 cm', 'The difference is negative. The edge is higher than the board.'],
      ],
      1,
      'Compare the underside of the board with the top of the lip at the same instant.'
    ),
    reveal:
      'The dashed line marks a check at 0.4 s. Change the measuring point to the eyes. The reading changes, but the flight stays the same.',
    tryIt:
      'Tap the dot on the board or choose Board. Tune the upward speed. Press Ride it again. Clear the edge and return to the starting height between 2.48 m and 2.84 m. The curve shows where the board would go even if it clips.',
    build: patch(
      'clearance',
      'Find the board’s clearance in centimetres. The inputs use metres. A negative answer means the underside is below the lip.',
      '(eyes - lip) * 100',
      [
        [{ board: 0.296, eyes: 1.646, lip: 0.32 }, -2.4],
        [{ board: 0.596, eyes: 1.946, lip: 0.32 }, 27.6],
        [{ board: 0.28, eyes: 1.63, lip: 0.28 }, 0],
        [{ board: 0.62, eyes: 1.97, lip: 0.68 }, -6],
      ],
      'Use the board to judge a crossing. Subtract the lip and multiply by 100.'
    ),
    fresh: task(
      'A new run clears the edge by 51.6 cm and comes down 3.10 m from takeoff. The bank ends at 2.84 m. What would you try first?',
      [
        ['Add lift', 'More time in the air takes the board farther past the bank.'],
        ['Raise the measuring point', 'Changing the reading leaves the landing untouched.'],
        [
          'Reduce lift and recheck both limits',
          'There is spare height. A shorter flight can land earlier, but it still has to clear the edge.',
        ],
      ],
      2,
      'The horizontal speed stays fixed at 4 m/s. How can you shorten the flight?'
    ),
  },
  {
    name: 'Keep it smooth',
    title: 'Which pixels can you spare?',
    intro:
      'The sea looks sharp, but one late picture can hide the dip of the board’s nose. Try drawing fewer pixels inside the same window.',
    predict: task(
      'Halve both dimensions of the drawing. How many pixels remain?',
      [
        ['One half', 'That halves one dimension. The other dimension also shrinks.'],
        ['One quarter', 'The drawing has half as many rows and half as many pixels in each row.'],
        ['Three quarters', 'Three quarters disappear. One quarter remains.'],
      ],
      1,
      'Imagine cutting a sheet in half along both directions.'
    ),
    reveal:
      'The display size stays fixed. The canvas stretches a smaller drawing to fit it. The board still uses the same wave and time.',
    tryIt:
      'Choose Time all four seconds. Keep the view still. Compare the wait at the dip with the average. Lower Drawing scale and repeat. Does the delay shrink?',
    build: patch(
      'pixels',
      'Return the number of drawn pixels after scaling width and height. The four fixed tests give whole pixel dimensions. Your replay can have a fraction left over on each side. Keep it in your rule and compare with the drawing.',
      'width * height * scale',
      [
        [{ width: 1200, height: 800, scale: 0.5 }, 240000],
        [{ width: 800, height: 600, scale: 1 }, 480000],
        [{ width: 800, height: 400, scale: 0.75 }, 180000],
        [{ width: 400, height: 400, scale: 0.5 }, 40000],
      ],
      'Multiply the scaled width by the scaled height.'
    ),
    fresh: task(
      'A frame still takes 30 ms after you halve both dimensions. Which test would teach you most?',
      [
        [
          'Time the simulation and drawing separately',
          'A long simulation can hold up the frame even when drawing is cheap. Measure both before changing more.',
        ],
        [
          'Assume a fourfold speedup',
          'Drawing one quarter as many pixels tells you nothing about how long the other work takes. The clock still reads 30 ms.',
        ],
        [
          'Remove every second wave update',
          'That changes the simulated ride. Measure first so the replay stays comparable.',
        ],
      ],
      0,
      'What work stays the same when the pixel count changes?'
    ),
  },
  {
    name: 'The far bank',
    title: 'Why did the same jump fail?',
    intro:
      'Another rider uses the same launch on the other side of the channel. The water lip slopes up from 32 cm on the left to 68 cm on the right. The board passes the line at 59.6 cm.',
    predict: task(
      'The first rider clears on the left. What happens on the far right?',
      [
        [
          'The board clips by 8.4 cm',
          'The right edge stands 8.4 cm above the board. Using only the left reading would miss that.',
        ],
        [
          'The board still clears by 27.6 cm',
          'That is the spare height on the left. The right edge is higher.',
        ],
        [
          'The flight must have changed',
          'The path can stay identical while the edge rises beneath it. Compare both at the same crossing.',
        ],
      ],
      0,
      'Hold launch speed fixed and move only the crossing point.'
    ),
    reveal:
      'The bank is still 2.48 to 2.84 m away. Repair the far-right jump with the speed control. A landing beyond the bank is still a miss.',
    tryIt:
      'Keep the lane at 100%. Find a speed that clears and lands, then lower it by one notch. Save the two replays in your notes.',
    build: patch(
      'edgeCm',
      'Find the height of the lip at any lane. A lane of 0 means the left edge and 1 means the right edge. Use centimetres.',
      '(left + right) / 2',
      [
        [{ left: 32, right: 68, lane: 1 }, 68],
        [{ left: 32, right: 68, lane: 0 }, 32],
        [{ left: 40, right: 80, lane: 0.25 }, 50],
        [{ left: 76, right: 36, lane: 0.4 }, 60],
      ],
      'Start at the left value. Add the lane fraction of the rise from left to right.'
    ),
    fresh: task(
      'On a new channel the lip drops from 80 cm to 20 cm. Your board passes at 55 cm, three quarters of the way across. You have no landing record. How much room does the board have above the lip, and what does that prove?',
      [
        [
          'It clears by 20 cm and lands safely',
          'The lip height tells you about the crossing only. You still need the return distance.',
        ],
        [
          'It clips by 10 cm',
          'That uses the slope in the other direction. The edge here is 35 cm. The board is 20 cm above it.',
        ],
        [
          'It clears by 20 cm. The landing is unknown',
          'The edge is 35 cm. The board clears by 20 cm. Check the return distance before calling it a landing.',
        ],
      ],
      2,
      'Use a negative rise when the lip goes downhill. Then ask which measurement is missing.'
    ),
  },
];
