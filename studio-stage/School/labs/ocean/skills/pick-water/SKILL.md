---
name: pick-water
description: Find the first visible surface under a click in a changing scene. Use for selecting and tracking a point through camera motion. Distinguish the displayed pixel, the viewing ray and the selected position.
---

# Which wave did you touch?

A surfer taps a bright patch on a wave. A line from the camera through that pixel can meet several waves. If you use the flat water level to place the pin, it can land behind a crest. Compare the [flat assumption](assets/before.png) with the [first visible surface](assets/after.png).

1. Subtract the canvas rectangle's left and top from the pointer's client coordinates. Use its displayed width and height. A twice-as-dense display still gets the same click coordinates. Ignore drags and touches with a second finger.
2. Use the camera that drew this frame to turn that pixel into a line through the scene. In a perspective view it points away from the eye. A top view sends parallel lines down.
3. Move along that line from near to far. Compare its height with the water at the same position and time. The first zero gap is the visible surface. If there is no hit, preserve the selection and show why.
4. Keep the horizontal location. For each new time, recalculate the water height there. After each camera move, project the result again. Check whether a nearer crest now hides the point.

## Try it in a slice

Run `node scripts/check.mjs` here. Open `scripts/example.mjs`. Each station is a distance in metres along the water, with the two heights in centimetres. Here the water runs straight between stations. At 1 m the line is 16 cm above the surface. At 2 m it is 6 cm below. The crossing is 16/22 of the way from one station to the next. Dividing by the length of the entire tape would put it elsewhere.

Change the third water height from 16 to 10. Now the line touches the crest exactly. Lower it to 9 and check the farther wave. Test a complete miss, a point shared by two segments and uneven station spacing.

For a smooth surface the line can go in and out **between** two stations. The little straight-segment function cannot detect that. In Ocean Lab, `scene/probe.mjs` bounds how far the two waves can bend, subdivides the intervals that might touch the water and checks the nearer half first. The browser draws a grid of triangles, so the smooth formula and its picture can differ slightly under magnification.
