# Grove in the two decision courses

A broken windsock gives the same reading on two trips. Can the launcher deliver pollen both times? A learner picks a flyer, repairs the rule, predicts what will happen in other gardens, and tests when to use a new route. At a store, the learner must decide which readings are available in time and when no automatic fix can clear the line.

The playable lesson lives at [index.html](../../../sites/free-to-learn/live/courses/specialist-cascade-lab/grove/index.html). Its two entry points are the Workshop sections of Rule Lab and Specialist Cascade Lab. The lesson leads to M14, Signals. The garden links open the full experiment, including the recorder for flights 274 and 189.

## Run from the Ivy root

```sh
python3 -m http.server 8937 --bind 127.0.0.1 --directory sites/free-to-learn/live
```

[Open Grove](http://127.0.0.1:8937/courses/specialist-cascade-lab/grove/index.html). In another terminal with the repository's Playwright dependency and browsers installed, exercise the local site.

```sh
node courses/specialist-cascade-lab/grove/walk.mjs http://127.0.0.1:8937
GROVE_ENGINE=webkit node courses/specialist-cascade-lab/grove/walk.mjs http://127.0.0.1:8937
node scripts/course-standards.mjs rule-lab-masterclass
node scripts/course-standards.mjs specialist-cascade-lab
```

Set `GROVE_CHROME_CHANNEL=chrome` to use installed Chrome. Set `GROVE_CAPTURE` to a new directory outside the site for Chromium screenshots, a reader transcript and synthetic note exports. The check applies the page policy, compares the served upstream files with their pinned digests, exercises both course links, tests mistakes and revisions, and checks saving across two tabs and a failed write. The wider site checks and the prebuilt stage are described in [Free to Learn](../../../sites/free-to-learn/README.md).

## Updating the flight code

The garden trains four flyers locally. The windsock runs their saved commands through the same simulation as Specialist Workshop. The initial pair is curated. The repeated gardens compare plans on the same trips. The queue table is a separate synthetic example. No learner data or scores go to a server. A note is a local record of a choice. It cannot establish independent learning or prevent the learner from inspecting the programs.

The browser sources and license come from the MIT-licensed [Specialist Workshop](https://github.com/itsHabib/specialist-workshop). The pin is in [upstream.json](upstream.json). Keep changes to the simulator upstream. The import reads committed blobs, rewrites asset paths in the full garden and adds its return link. The lesson page, stylesheet and controller are authored here in Ivy.

```sh
node courses/specialist-cascade-lab/grove/sync.mjs /path/to/specialist-workshop
```

To advance the pin, append the full reviewed commit ID and recheck both browser paths. Notes use a versioned local key and can be downloaded from within the activity. Use a new version for incompatible changes to the questions or scoring.
