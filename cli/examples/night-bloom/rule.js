"use strict";

// Use the unwrapped label width, even when the previous layout stacked.
function arrange(available, count, gap, action, allowStack) {
  const required = count + gap + action;
  const missing = Math.max(0, required - available);
  return { required, missing, stack: allowStack && missing > 0 };
}
