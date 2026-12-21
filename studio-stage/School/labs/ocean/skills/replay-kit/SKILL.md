---
name: replay-kit
description: Attach a small replay controller to a new subject. Choose the sample fields for a screen pin, direction and timeline. Use when the host can run JavaScript and the assistant should only set up the four fields.
---

# Set up a new replay

Read the recording description. Ask for any missing fact. The camera reports x increasing rightward and y increasing upward, both from −1 to 1.

1. For `target` choose the moving part the viewer must measure. If an operator rides a lift and the question concerns the platform, choose the platform even if the rider moves too.
2. For `axis` choose `x` for horizontal movement or `y` for vertical. For `positive` choose the direction the viewer should report when that coordinate increases. On a rotated display read the description of the physical direction.
3. For `clock` use when the sample happened. A server can deliver two samples out of order. Ignore display and arrival times for this job.

For an unrotated platform filmed vertically the settings could be:

```json
{"target":"platform","axis":"y","positive":"up","clock":"recorded"}
```

Pass those settings to `inspect(view, settings)` in `host.mjs`. It expects a time-ordered list of `samples`, current `index`, `key`, a picture `rect` with left, top, width and height, the measured `label` size and `avoid` rectangles for the new pose. Supply all sizes in CSS pixels. The result names the index, point, cursor fraction, direction and label position. If `separate` is true, place the reading outside the picture.

Run `node scripts/check.mjs`. Look for a mark on the wrong part, a direction that follows playback instead of the recording, a drift on uneven times, or a label covering the subject. Use `pin-a-label`, `link-replay-time` and `place-callouts` for the reasoning behind each check.
