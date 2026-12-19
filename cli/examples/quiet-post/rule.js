"use strict";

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
