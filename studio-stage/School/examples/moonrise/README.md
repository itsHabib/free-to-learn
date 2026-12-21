# Catch the moon

Your photo club wants a shot of the moon behind a lookout tower. If you leave at moonrise, you’ll miss it. What time should you set off?

Open `index.html` in a browser. Compare **Equal weight** and **One priority**. Ask someone which number they see first. Check **I’m at the lookout**. Does the page still put the right action first?

**Try a 2-second glance** switches to a different evening. Choose the time you remember, or use **Look again without a timer**. The plan stays on that evening so you can compare layouts. Reload for the original plan.

## See what changed

Moonrise is at 8:16 pm. Take away 10 minutes to set up the camera. You want to be there by 8:06. Subtract the 24-minute walk and you get 7:42 pm.

The whole plan uses minutes after midnight on an invented evening. `rule.js` puts the most useful time first. In `style.css` look for `.priority` to see how it gets more space. The picture comes from `ridge.svg`.

## Try a longer route

Change `const walk = 24;` to `const walk = 36;` in `app.js` and refresh. You now need to leave at **7:30 pm**. At the lookout, setup should still lead with **8:06 pm**. Try it on a narrow screen and a wide one.

### Optional check with Node.js

Node.js can run the time calculations outside the browser. If you have version 22 or later, open this folder in a terminal. On Windows, type `powershell` in File Explorer’s address bar and press Enter. On Mac, type `cd ` with a space in Terminal, drag this folder in and press Return.

Run `node check.mjs`. Look for “Checked departures, setup and reading order at home and at the lookout.” Judge the layout in the browser.

## From a photo trip to a concert

At the lookout the photographer wants the setup time first. At a concert the crew wants the packing time first. Open `workshop.html` to see the same idea on a different page.

## Give an agent one job

Open [workshop.html](workshop.html). Compare **Starter file** with the working version. Choose **Give one job to an agent → Try the worked answer offline**. If you use an AI chat, paste the text in `HANDOFF.md` into a new conversation. Check the reply before putting it in `job.js` in a fresh copy.

The singer sees 9:38 pm first. The crew sees 9:45 pm first. Change the encore to 12 minutes. Only the start moves, to 9:33. Try 320 pixels and double the text size. Check reading order and clipping. Use Small phone · 2× type above the poster. Can you still read every label and time?

You can finish here. For a separate project, give a coding agent the original example folder and the instructions in `NEXT.md`.
