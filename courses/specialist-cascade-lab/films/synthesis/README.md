# Which parcel desk kept people waiting?

A sorting table and a trained sorter each dispatch 150 parcels. Follow the next parcel after a detour to see why a customer can wait longer even when both desks finish the shift. The landscape episode uses the [five-rung project's replay](../../AGENT-TRACK.md).

The reviewed master is `parcel-desk-replay.mp4` at the top of the assigned render directory, `/Volumes/SANDISK-APFS/door-scratch/c6-cascade-renders/`. It includes selectable English captions. The [transcript](transcript.md) describes each shot, and the [caption file](english.vtt) records the spoken lines and their timing. The [cutmeter report](cutmeter.json) identifies the exact master.

To reproduce the queue and wait totals, run `node replay.mjs` here. To render a new master, run `python3 build.py /path/to/a/new/render-folder` here with Python 3.12, Pillow, Node and FFmpeg. The local Kokoro model and voices belong in `KOKORO_TOOLING`. The builder draws from the reference replay and writes the audio, frames, captions and video to the new folder.

The diagrams are original. Narration uses Kokoro's synthetic af_heart voice. The [Barlow font license](../../../tiny-gpu/films/fonts/barlow-license.txt) accompanies the font files.
