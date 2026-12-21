# %% [markdown]
# # Who can light the moon?
#
# Welcome to Comet Theatre. A dancer needs the moon lamp for the first scene.
# The Lights crew can fix it. A program chooses which crew to call by reading
# old notes and the crew name beside each one. You will fix one name, train
# the program and decide when a person should check a call.
#
# The new note says **Moon lamp out**. The only old note with matching
# words says **Moon lamp cracked** and carries the label **Sound**.
# Which crew do you expect the program to call?
#
# These notes are invented. Use invented text only. In a notebook, run the
# blocks in order with Python 3. If you have the script, run
# `python3 theatre.py` on macOS or Linux, or `py theatre.py` on Windows.
# Save experiments in a copy. Changing a value and running again resets the
# calculation. Keep your first guesses on paper. A comment beginning with
# EDIT marks a line you can change. All the counting code is supplied.

# %% [markdown]
# ## 1. Keep the old notes separate
#
# Each pair holds a note and its label, the crew the record says handled it.
# The first record has the wrong label. The other eleven are correct.
# Training uses this list alone. You can inspect all twelve inputs here.

# %%
import re
from collections import Counter

LIGHTS, SOUND, ASK = "Lights", "Sound", "Ask"
ARCHIVE = [
    ("Moon lamp cracked", SOUND),
    ("Monday spotlight faded", LIGHTS),
    ("Monday blue beam", LIGHTS),
    ("Monday bulbs dim", LIGHTS),
    ("Monday light gone", LIGHTS),
    ("Monday stage dark", LIGHTS),
    ("Friday mic faded", SOUND),
    ("Friday bass cuts", SOUND),
    ("Friday speaker buzz", SOUND),
    ("Friday sound gone", SOUND),
    ("Friday echo loud", SOUND),
    ("Cable hums backstage", SOUND),
]


def words(note, keep_days=True):
    """Split at anything outside A to Z. Keep repeated words."""
    found = [word.lower() for word in re.findall(r"[A-Za-z]+", note)]
    if keep_days:
        return found
    return [word for word in found if word not in ("monday", "friday")]


def fit(repair=True, keep_days=True, extra=None):
    """Count how often each word appears under each crew name."""
    training = ARCHIVE.copy()
    if repair:
        training[0] = (training[0][0], LIGHTS)
    if extra:
        note, label = extra
        if label not in (LIGHTS, SOUND) or not words(note, keep_days):
            raise ValueError("Use Lights or Sound and a word the program can count.")
        training.append(extra)

    # A Counter keeps word totals. Two copies of "beam" give 2.
    # Looking up a word that never appeared gives 0.
    counts = {LIGHTS: Counter(), SOUND: Counter()}
    for note, label in training:
        counts[label].update(words(note, keep_days))
    return counts


original = fit(repair=False)
print("Old counts of moon")
for crew in (LIGHTS, SOUND):
    print(crew, original[crew]["moon"])

# %% [markdown]
# ## 2. Follow one word
#
# Suppose a crew saw 18 words and there are 26 different words in all.
# One day a new note may use a word that crew has never seen. Give each
# crew one pretend copy of each known word so an absence still has a small
# share. This brings a total of 18 to 44.
#
# If Lights saw **beam** once and Sound never saw it, their adjusted shares
# at equal totals are 2/44 and 1/44. Dividing the first by the second gives
# 2, a twofold lead for Lights. For a Sound clue that gives 1/2, Sound leads
# by 2. The old record gives Sound 21 + 26 = 47 words and Lights
# 15 + 26 = 41. For "moon", Sound's 2/47 divided by Lights' 1/41
# gives Sound a lead of about 1.74. Try the second matching word.
#
# Start the crews even. Multiply the shares' ratios for the known words.
# This is **multinomial naive Bayes** with equal starting odds. Each word
# counts separately, even two copies of one word. If the lead falls short
# of the minimum, or the crews tie, ask a person.

# %%
def predict(counts, note, minimum=2):
    """Return the call, lead and evidence for each word."""
    if minimum not in (1, 2, 4, 8):
        raise ValueError("Use a minimum lead of 1, 2, 4 or 8.")
    left, right = counts[LIGHTS], counts[SOUND]
    # A set keeps one copy of each word. The | joins the two sets.
    # A shared word like "gone" appears just once in the result.
    known = set(left) | set(right)
    left_total = sum(left.values()) + len(known)
    right_total = sum(right.values()) + len(known)
    odds = 1.0
    clues = []
    for word in words(note):
        if word not in known:
            clues.append((word, 0, 0, None))
            continue
        factor = (left[word] + 1) * right_total / ((right[word] + 1) * left_total)
        odds *= factor
        clues.append((word, left[word], right[word], factor))
    lead = max(odds, 1 / odds)
    crew = LIGHTS if odds > 1 else SOUND
    # Treat tiny rounding differences at a tie or a limit as equal.
    if lead <= 1 + 1e-12 or lead + 1e-12 < minimum:
        crew = ASK
    return crew, lead, clues


def explain(counts, note, minimum=2):
    crew, lead, clues = predict(counts, note, minimum)
    print("\nNote", note)
    print("Word | Lights count | Sound count | Lights share divided by Sound share")
    for word, left, right, factor in clues:
        if factor is None:
            print(word, "| skipped")
        else:
            print(word, left, right, round(factor, 4), sep=" | ")
    print("Lead", round(lead, 3), "  Minimum", minimum, "  Decision", crew)


explain(original, "Moon lamp out.")

# %% [markdown]
# ## 3. Fix the first label and run again
#
# What moves when you change Sound to Lights? Compare both counts for
# **moon**. In the corrected record, try `NOTE = "lamp lamp"` and
# `LIMIT = 4`. Does a repeated word really add another fact?

# %%
# EDIT the note and the minimum lead.
NOTE = "Moon lamp out."
LIMIT = 2
corrected = fit(repair=True)
explain(corrected, NOTE, LIMIT)

# %% [markdown]
# ## 4. Give it a new sound
#
# The speaker makes a low noise called a thrum. First try the single word
# **Thrum** as an extra Sound note. One copy nearly doubles Sound's lead.
# Will it reach the limit? Change the extra note to **Thrum thrum**.
# The crew's total word count grows too. Look at the new ratio.
# This experiment uses a separate copy of the old notes.

# %%
# EDIT these three values using invented text and either SOUND or LIGHTS.
INVENTED_NOTE = "Thrum returned"
EXTRA_NOTE = "Thrum"
EXTRA_CREW = SOUND
if len(INVENTED_NOTE) > 120 or len(EXTRA_NOTE) > 80:
    raise ValueError("Limit the new note to 120 characters and the extra note to 80.")
extra = (EXTRA_NOTE, EXTRA_CREW) if EXTRA_NOTE.strip() else None
explain(fit(), INVENTED_NOTE)
explain(fit(extra=extra), INVENTED_NOTE)

# %% [markdown]
# ## 5. How much time does the model save?
#
# Compare the program with a rule that checks six words. A lamp, beam or
# spotlight calls Lights. A mic, speaker or bass calls Sound. The rule
# asks a person when both crews match or neither does.
#
# Imagine that a wrong call takes five minutes to fix. A question takes
# one minute, and the person always knows the right answer. Right calls
# take no extra time. Count questions separately from wrong calls.
#
# These eight notes were set aside before training. The crew attached
# to each is the right answer. Only the note goes to each sorter.

# %%
USUAL = [
    ("Monday beam weak", LIGHTS),
    ("Friday mic cuts", SOUND),
    ("Monday lamp dim", LIGHTS),
    ("Friday speaker silent", SOUND),
    ("Monday bulbs flashing", LIGHTS),
    ("Friday echo again", SOUND),
    ("Monday haze please", LIGHTS),
    ("Friday playback late", SOUND),
]


def rule(note):
    tokens = set(words(note))
    # The & keeps words on both lists. For "Friday beam" that leaves "beam".
    # bool gives True if at least one word remains.
    light_match = bool(tokens & {"lamp", "beam", "spotlight"})
    sound_match = bool(tokens & {"mic", "speaker", "bass"})
    if light_match == sound_match:
        return ASK
    return LIGHTS if light_match else SOUND


def score(batch, choose):
    rows = [(note, actual, choose(note)) for note, actual in batch]
    right = sum(call == actual for _, actual, call in rows)
    asked = sum(call == ASK for _, _, call in rows)
    wrong = len(rows) - right - asked
    return rows, (right, wrong, asked, 5 * wrong + asked)


def compare(batch, counts, minimum):
    def model(note):
        return predict(counts, note, minimum)[0]

    rows, cost = score(batch, model)
    _, rule_cost = score(batch, rule)
    print("\nNote | Needed | Model | Rule")
    for note, actual, call in rows:
        print(note, actual, call, rule(note), sep=" | ")
    print("Sorter | Right | Wrong | Ask | Minutes")
    print("Model", *cost, sep=" | ")
    print("Rule", *rule_cost, sep=" | ")


compare(USUAL, corrected, 2)

# %% [markdown]
# ## 6. Swap Monday and Friday
#
# The old notes link Monday with Lights and Friday with Sound. If only
# the day names change, which sorter will make more wrong calls? Commit
# your guess before running the block.
#
# This is a change to the same eight notes. It tests a shortcut, and gives
# no independent estimate of future accuracy. Once you use the scores to
# pick a setting, treat both sets as practice.
#
# Try `MINIMUM = 8` first. Then set `KEEP_DAYS = False` and
# `MINIMUM = 2`. Can you get below four minutes on both schedules?

# %%
# EDIT how the program treats weekdays and the minimum lead to call.
KEEP_DAYS = True
MINIMUM = 2
SWAPPED = []
for text, crew in USUAL:
    old_day, rest = text.split(" ", 1)
    new_day = "Friday" if old_day == "Monday" else "Monday"
    SWAPPED.append((new_day + " " + rest, crew))

practice = fit(keep_days=KEEP_DAYS)
print("\nUsual days")
compare(USUAL, practice, MINIMUM)
print("\nSwapped days")
compare(SWAPPED, practice, MINIMUM)
explain(practice, "Friday beam weak", MINIMUM)

# %% [markdown]
# ## 7. Choose your plan before you open six new notes
#
# Write down your first settings now. If you already saw these six notes
# in the browser or the code, use them for practice. You would need new
# notes to test a choice made from these results.
#
# Set `RUN_GUEST` to `True` after choosing. Then run the next block too.
# This script keeps no history, so record your first costs before a rerun.

# %%
# EDIT the plan first. Set RUN_GUEST to True when ready.
RUN_GUEST = False
GUEST_KEEP_DAYS = KEEP_DAYS
GUEST_MINIMUM = MINIMUM

# %% [markdown]
# ## Guest show
#
# For two notes about a duet, call the crew needed first. Can a program
# that counts single words tell which crew should start? Look at the
# evidence for each of those notes. What part of a note would you keep?

# %%
if RUN_GUEST:
    guest_notes = [
        ("Spotlight gone", LIGHTS),
        ("Monday bass check", SOUND),
        ("Friday stage dark", LIGHTS),
        ("Speaker buzz again", SOUND),
        ("Mic before lamp", SOUND),
        ("Lamp before mic", LIGHTS),
    ]
    guest_model = fit(keep_days=GUEST_KEEP_DAYS)
    compare(guest_notes, guest_model, GUEST_MINIMUM)
    for text, _ in guest_notes[-2:]:
        explain(guest_model, text, GUEST_MINIMUM)
else:
    print("\nGuest test closed. Set RUN_GUEST to True when you have a plan.")

# %% [markdown]
# ## Check the calculation on a separate example
#
# A tiny archive contains only **bell** for Sound and **star** for Lights.
# A single star has a twofold lead. Test a tie and a stricter limit as well.
# These checks tell you whether the arithmetic still works after an edit.
# Only a test on new notes can tell you about performance on another show.

# %%
tiny = {LIGHTS: Counter(["star"]), SOUND: Counter(["bell"])}
assert predict(tiny, "star")[0] == LIGHTS
assert predict(tiny, "star", 4)[0] == ASK
assert predict(tiny, "star star", 4)[0] == LIGHTS
assert predict(tiny, "bell star")[0] == ASK
assert predict(tiny, "unknown")[0] == ASK


def always_lights(note):
    return LIGHTS


# Always calling Lights misses "bell". One wrong call costs five minutes.
_, cost = score([("star", LIGHTS), ("bell", SOUND)], always_lights)
assert cost == (1, 1, 0, 5)
print("Example checks passed.")
