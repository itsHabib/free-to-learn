# Prediction items

The lab asks every question for you, so you need not read these files. Each lesson's prediction questions, with their answers, live in `practice/NN.json` (`01.json` for lesson 1).
The lab reads every `practice/*.json` file; an item's id must be unique across all of them.

```sh
node lab.mjs question 1a                 # shows the question and the answer format, never the answer
node lab.mjs predict PROJECT 1a b,c,d    # saves the answer first, then shows verdict, answer and reason
```

A file is one JSON object, item id to item, with these keys:

| Key | Required | Meaning |
| --- | --- | --- |
| `version` | yes | 1; raise it when the question or its answer changes, so saved answers say which version they answered. |
| `lesson` | yes | the lesson number, as a string (`"1"`). |
| `section` | yes | the heading of the lesson section that teaches it, word for word; a miss points there. |
| `question` | yes | the question, with its options on lines of their own (`(a) ...`). |
| `format` | yes | how to write the answer, for example `the letters of the files, such as a,c, or none`. |
| `expected` | yes | the answer. |
| `accept` | no | other spellings of the same answer (`["+52"]`). |
| `reason` | yes | why the answer is right, in terms of the lesson; shown after every commit. |
| `wrong` | no | `[{ "answer", "feedback" }]`: feedback for a likely wrong answer, shown in place of `reason`. |
| `retry` | no | the id of a fresh item on the same concept, offered after a miss. |
| `variantOf` | no | on a retry item: the id of the item it stands in for; a miss on it points to that item's section. |

How answers compare: case and a final full stop are ignored, and a list of single letters is sorted and deduplicated, so
`d, b` equals `b,d`. `none`, `neither` and `no file` all mean `none`. Anything else compares as text with runs of
spaces made one.

Rules for writers, from the Ivy repository's course craft: the lab saves the answer before it shows anything (`feedback-01`);
every answer gets the verdict, the right answer and a reason addressed to what was chosen (`feedback-02`); a miss
points to the section and offers the `retry` item, never "read it again" alone (`practice-10`). Work every key out
from the reference analyser or the captures, never from numbers written down before the captures were made, and
say in the reason where it comes from.

`practice/01.json` holds lesson 1's items: `1a` and its retry `1a2` (what a little-endian, microsecond-only reader
gets wrong), and `1b` with its retry `1b2` (why a time in a Number loses nanoseconds). Their keys were computed from
the harbour captures.
