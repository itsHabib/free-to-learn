---
name: comet-theatre
description: Help a learner adapt a two-crew word model with invented text, compare it with a six-word rule and check a prediction on unseen notes.
---

# Teach a tiny word model

A theatre needs a lamp repaired before the dance. The crew name beside an old note is wrong. Help the learner find out what that one name teaches a program and when the program should ask a person.

Use this skill when a learner wants a small, readable classification example. The program has one job, sending invented notes to Lights, Sound or the learner. It uses word counts, with no outside data or model service.

## Start with a prediction

1. Open the local `index.html` or read the opening of `theatre.py`. The script and `theatre.ipynb` contain the same experiments. The paper guide is `guide.html`. If a file is missing, name it and use an available route.
2. Ask which crew can repair the lamp, then which crew the program will call. Let the learner commit before explaining. Keep their first choice, any help and later revisions distinct.
3. Have the learner change one label. Compare the two word counts before and after. Ask what would happen if the writer repeated a word. Let the learner try it.
4. Compare the word model with the keyword rule on the same eight notes. Count wrong calls and questions separately. Price them with the times in the experiment.
5. Swap the weekdays. Leave the answers fixed. Ask which word changed a particular call. Test a higher minimum lead and removing the weekday, one change at a time.
6. Have the learner choose settings before opening Last call. Record the first result separately. Once seen, the six guest notes are practice. If the learner already saw those notes, use new invented notes for a fresh check.

## Borrow the experiment

Use synthetic examples only. Avoid personal or work messages. Keep the learner’s scratch text out of files, logs, tool calls and network requests. In the browser use Try words, which runs in the page. Colab runs online. Only the supplied invented examples belong in an uploaded notebook.

Work on a new copy of the Python file. Keep the original and the learner's previous edits. In the copy, replace the archive with short invented notes for two crews. Keep two distinct crew names and a separate Ask action. Keep the intentional bad label in the first pair if you use the repair exercise. Update the two keyword lists and the short examples. The weekday swap expects notes beginning with Monday or Friday.

Ask the learner to label a new test batch before either sorter sees the notes. Keep that batch out of training, including the word list. Add a pair that needs different actions despite having the same counts. Ask which missing fact would let one program tell them apart. Keep changes to the teaching copy separate from any scoring question.

Run `python3 theatre.py` on macOS or Linux, or `py theatre.py` on Windows. For the notebook run the Python 3 cells from top to bottom. The small arithmetic checks at the end can still pass when the examples teach a poor rule. Inspect the calls and the first unexpected disagreement.

## Hand back the evidence

Give the learner the edited teaching copy, settings, counts of right calls, wrong calls and questions, and minutes for each sorter. Explain one disagreement word by word. Identify which examples were unseen at choice time and which became practice. Ask for one new example that might change the learner’s choice. A small invented test cannot establish performance on real messages.
