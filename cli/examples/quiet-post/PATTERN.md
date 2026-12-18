# Finish the action before playing the effect

If a result waits for an animation-end event, a still view may never see it. The first delivery must change Lake from 4 to 5 even when the device requests less motion.

`presentation` in `rule.js` (lines 3–23)

```js
const route = ["Lake", "Hill", "Pine", "Lake", "Pine", "Hill"];

function startingMail() {
  return { posted: 0, last: null, boxes: { Hill: 3, Lake: 4, Pine: 5 } };
}

// Finish the delivery even if there will be no animation.
function postLetter(mail) {
  const last = route[mail.posted % route.length];
  const boxes = { ...mail.boxes, [last]: mail.boxes[last] + 1 };
  return { posted: mail.posted + 1, last, boxes };
}

function presentation(mail, skipFlight, devicePrefersStill, keepReceipt) {
  const animate = !skipFlight && !devicePrefersStill;
  const flag = keepReceipt ? mail.last : null;
  const receipt = flag
    ? "Letter " + mail.posted + " went to " + flag + ". " + flag + " now holds " + mail.boxes[flag] + "."
    : "";
  return { animate, flag, receipt };
}

const delivered = postLetter(startingMail())
const still = presentation(delivered, false, true, true)
console.log(still.animate, still.flag, delivered.boxes[still.flag]) // false Lake 5
```

For a bookmark button, store the choice and update the pressed state and label on activation. Let motion settings decide whether a star flies to the shelf. Cancel the flight midway and check that the bookmark remains saved.
