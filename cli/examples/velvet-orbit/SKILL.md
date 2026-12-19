---
name: velvet-orbit
description: Fix a 3D product or character viewer that drifts sideways or changes size while orbiting an off-center subject.
---

Place the model off center and choose the visual anchor that should stay still. Record the gap from the center in the front view and after a half turn. Repeat with the anchor in the middle of the room. A pass only at the origin points to a misplaced pivot.

Read `Orbit.view` in `rule.js`. Use the anchor in the same coordinate system as the camera. Subtract the pivot before rotating, then add it back. Apply the same turn to the starting aim. In an orbit control that already accepts a target, set that target and preserve the intended distance.

Compare front, side and back after a second placement. In this sample, turn 180° with Room center. Expect 29.0% at +1 and 43.4% at +1.5. With Box axle the horizontal error should be 0.0% for both. Verify the projected point and the camera distance. Check that the controls still work by keyboard and after a resize.
