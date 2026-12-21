# The shaking score

Strike a brass gong and try to read your score while the stage shakes. You want the impact to feel strong and the numbers to stay put.

Open **index.html** in a browser. **Show first hit** restores a 75-point strike. Compare **Shake both** with **Pin score** on the first frame. The larger arrow belongs to the screen. The upward arrow moves with the score. **Arrow tips up close** enlarges the same two tips.

## Play another hit

Tap the star at the centre for 100 points. With a keyboard, focus the gong and use an arrow key to move the mallet and strike. Enter repeats the hit. Move **After hit** from 0 to 60 milliseconds (ms). The gong has reversed direction. What happened to the numbers? **Replay** plays the kick slowly. With reduced motion, **Step** advances by 30 ms.

The stage is 800 drawing units wide. A centre hit starts with a 32-unit kick. A 75-point hit gets three quarters of that, so the first shift is 24 units. The score can inherit this movement or stay fixed.

At 180 ms, half of the 360 ms swing remains. Multiply that half by itself to get one quarter. The swing points left at that moment, so the gong shifts 6 units left. Try it on the clock.

## Change the impact

In `rule.js`, change `kick = 32` to `kick = 40`. Reload. The 75-point strike now gives a 30-unit kick. Can you keep the score still at that strength? Test the star and a miss too.

Run `node check.mjs` with Node.js in the original folder to check the rings, the return swing and the still score.
