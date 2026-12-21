# %% [markdown]
# # Specialist Workshop · What should the sender see?
#
# A and B edit three notes. A program called the sender must deliver each
# reply to the last editor. To save space, the app gives the sender only
# the number of edits each person made. Can it get all three replies right?
#
# Read `ABA` from left to right. A edited first, then B, then A. Write
# down who should get the reply for each of `ABA`, `BAA` and `AAB`.
# Then predict whether a rider’s board will touch water and decide what
# a mailroom should pay to avoid mistakes.
#
# Run the blocks of code (cells) in order. At each **Try it**, predict
# the result before you run the cell. Change one value and run it again.
# In the plain Python copy, save each edit and run the whole file again.
# All examples are invented. No extra files, packages or network needed.
# The checks cover the examples. Keep your own predictions separately.

# %% [markdown]
# ## 1 · Which reply goes astray?
#
# A fixed rule makes the same choice each time it sees the same input.
# The sender’s `view` is the input it sees. With counts alone, `ABA` gives
# the pair `(2, 1)` because A edited twice and B once.
#
# We can read the full histories to check a rule. The sender gets only
# its view when it chooses. Group the notes by that view. Each note gives
# one vote to every action that would work for it.
#
# A Python `Counter` keeps the tally for one view. We reuse it whenever
# that view comes up again. A missing count starts at zero. The `set` in
# `tally` makes sure each note votes for an action at most once. Add the
# highest count from each group to find the most replies a fixed rule
# could deliver.
#
# `note_cases` uses `yield` to hand one pair to the loop in `tally`.
# When the loop asks for another pair, Python resumes just after `yield`
# and goes on to the next note.

# %%
from collections import Counter

NOTES = ("ABA", "BAA", "AAB")


def tally(rows):
    """Each row gives a visible description and every action it accepts."""
    votes = {}
    for view, allowed in rows:
        if not allowed:
            raise ValueError("Give each example at least one known action.")
        if view not in votes:
            votes[view] = Counter()
        for action in set(allowed):
            votes[view][action] += 1
    if not votes:
        raise ValueError("Add at least one example.")
    return votes


def inspect(rows):
    votes = tally(rows)
    return len(votes), sum(max(group.values()) for group in votes.values())


def best_action(group):
    """Break a tie by taking the first name in alphabetical order."""
    best = max(group.values())
    return min(action for action in group if group[action] == best)


def note_cases(histories, field, delegate=False):
    for history in histories:
        if not history or set(history) - set("AB"):
            raise ValueError("Use A and B for edits. Give each note at least one.")
        totals = (history.count("A"), history.count("B"))
        views = {"order": history, "last": (totals, history[-1]),
                 "counts": totals, "first": (totals, history[0])}
        allowed = {history[-1]}
        if delegate:
            allowed.add("notify last")
        yield views[field], allowed


def trace(histories, delegate=False):
    return {field: inspect(note_cases(histories, field, delegate))
            for field in ("order", "last", "counts", "first")}


# %% [markdown]
# **Try it.** First keep the edit order. Then try counts with the last
# editor, counts alone and counts with the first editor. Where do two
# histories first look alike? Where does a reply first go wrong?
# If actions tie, the example picks the first name in alphabetical order.
#
# Next change `DELEGATE` to `True`. Now the sender can ask the app to
# deliver the reply using its full history. What can the sender still see?
# Finally set `HISTORIES` to `("AB", "BA")` and `DELEGATE` back to `False`.
# Does keeping the first editor help on that pair?

# %%
HISTORIES = NOTES
DELEGATE = False

print("Best fixed rule for each view")
for field, (groups, solved) in trace(HISTORIES, DELEGATE).items():
    print(f"{field:7}  distinct inputs {groups}, {solved} of {len(HISTORIES)} delivered")

print("What the counts rule does")
cases = list(note_cases(HISTORIES, "counts", DELEGATE))
votes = tally(cases)
for history, (view, allowed) in zip(HISTORIES, cases):
    choice = best_action(votes[view])
    result = "delivered" if choice in allowed else f"miss (needed {history[-1]})"
    print(history, view, "choose", choice, "->", result)

# %% [markdown]
# With the last editor, `ABA` and `BAA` look alike. Both need A, so that
# causes no loss. Counts alone put all three notes in one group. Follow
# the votes for that group before the sender chooses.
#
# | Note added | Votes for A | Votes for B |
# | --- | --- | --- |
# | ABA | 1 | 0 |
# | BAA | 2 | 0 |
# | AAB | 2 | 1 |
#
# A wins. Sending all three replies to A misses `AAB`, whose last editor
# was B. Adding the first editor leaves `ABA` and `AAB` together with one
# vote each for A and B. For the pair `AB` and `BA`, the first editors
# differ, so each gets its own choice.
#
# The sender could ask who edited each note last. That would cost one
# question per note. With `DELEGATE` on, the sender can act on counts
# alone. “Notify last” works because the app can look up the last editor.
#
# What if several actions work for each case? All three cards below look
# amber. Each set lists the bins that accept that card. Find a shared bin
# for each pair, then try the whole group. Do the pair checks suffice?

# %%
amber = [("amber", {"A", "B"}), ("amber", {"B", "C"}), ("amber", {"A", "C"})]
print("Same input, three cases. Most that one action can serve:", inspect(amber)[1])
assert trace(NOTES) == {"order": (3, 3), "last": (2, 3),
                       "counts": (1, 2), "first": (2, 2)}
assert trace(NOTES, True)["counts"] == (1, 3)
assert all(inspect(amber[:i] + amber[i + 1:]) == (1, 2) for i in range(3))
assert inspect(amber) == (1, 2)

# %% [markdown]
# The first pair can use B. The last pair can use C. The first and last
# cards can use A. Every bin still rejects one of the three cards.
#
# ## 2 · Will a rider’s board touch the water?
#
# A warning must say yes or no now. Will the board touch water within
# the next two equal time steps? We measure the gap above water in cm.
# A gap of zero or less means contact (`True`). Staying above water means
# no contact (`False`).
#
# Each pair gives the gap one step ago and the gap now. To build practice
# answers, `observed` repeats the last change twice. From 17 to 10 cm, the
# board fell 7 cm. Two more drops of 7 close the gap. From 13 to 10 cm,
# two more drops of 3 leave 4 cm.
#
# Make two lookup tables. Each stores the most common answer for a clue.
# All six practice runs reach 10 cm. Two touch water and four stay clear,
# so the height table predicts no contact at 10. Two of the three falling
# boards touch water, so the direction table predicts contact for a fall.
# All three rising boards stay clear.
#
# If the vote ties or the clue is new, the table returns `None` (no
# prediction). A wrong answer and a missing answer both count as a miss.
# The rider needs a decision now. A rule that can ask for help would need
# its own test of whether the answer arrives in time.
# A tie hides which answer to prefer. Here we leave that gap visible.
# If a decision is compulsory, try a fallback. Always saying yes would
# get one of two opposite outcomes right. Check that on new examples.
# `isdisjoint` checks that no pair of readings appears in both lists.
#
# `lambda` makes a short function. Read `lambda before, now: now` as
# “given both heights, return the second.” The function returned by
# `train_lookup` remembers its table. Each time you call that function
# it looks up the new clue in the same table.
#
# **Try it.** Keep both tables fixed for four new runs. Compare them with
# `steady`, which adds the last change twice. Which drop fools the
# direction table? Separately, what will the height table say at 11 cm?

# %%
TRAIN = [(h, 10) for h in (17, 16, 13, 8, 6, 3)]
TEST = [(h, 10) for h in (18, 2, 12, 4)]


def observed(height, step):
    """Check the two future heights in sequence."""
    for _ in range(2):
        height += step
        if height <= 0:
            return True
    return False


def train_lookup(key):
    rows = []
    for before, now in TRAIN:
        outcome = observed(now, now - before)
        rows.append((key(before, now), {outcome}))
    table = {}
    for clue, count in tally(rows).items():
        if count[True] != count[False]:
            table[clue] = count[True] > count[False]
    return lambda before, now: table.get(key(before, now))


by_height = train_lookup(lambda before, now: now)
by_direction = train_lookup(lambda before, now: before > now)


def steady(before, now):
    return now + 2 * (now - before) <= 0


forecasts = [("Height", by_height), ("Direction", by_direction), ("Steady", steady)]
for name, method in forecasts:
    misses = [(a, b) for a, b in TEST if method(a, b) != observed(b, b - a)]
    print(name, f"{len(TEST) - len(misses)} of {len(TEST)} match. Misses:", misses)
print("Separate run, 18 to 11 cm. Height predicts:", by_height(18, 11))
print("Actual contact on that steady drop:", observed(11, -7))
assert set(TRAIN).isdisjoint(TEST)
assert steady(15, 10) and not steady(14, 10)

# %% [markdown]
# Height misses the contact after 18 → 10. Direction misses the slower
# drop, 12 → 10. That drop leaves 8 cm, then 6 cm. The calculation gets
# all four right because we gave each test run the same steady motion
# it assumes. At 11 cm the height table has no entry. That separate run
# gets no warning even though two more drops of 7 cm reach the water.
#
# **Try it.** Keep the readings 18 and 10 cm fixed. The forecasts have to
# use those readings before anyone knows the next change. First let the
# board keep falling by 8 cm per step. Then change `NEXT_STEP` to `-2`.
# Do any forecasts change? Which are right after the rider slows down?

# %%
NEXT_STEP = -8

print("Prediction from height:", by_height(18, 10))
print("Prediction from direction:", by_direction(18, 10))
print("Prediction from the two readings:", steady(18, 10), "(steady motion)")
print("Projected gaps in cm:", 10 + NEXT_STEP, 10 + 2 * NEXT_STEP)
print("Actual contact:", observed(10, NEXT_STEP))
assert observed(10, -8) and not observed(10, -2)

# %% [markdown]
# All three forecasts stay fixed. A projected gap of −6 cm means the
# board reached water during the second step. At the slower speed the
# gap stays positive, so only the height table gets it right. The board
# slowed after the reading. None of the forecasts could see that change.
#
# ## 3 · Price a question on the next batch
#
# A mailroom sends eight letters to desk A or B. A wrong delivery costs
# 5 credits. You can read every seal for 1 credit each, read every district
# for 2 each, or skip the check. Each row gives the seal, district and
# right desk for a past letter. Multiplying a list by 4 gives four copies.
#
# Group letters by the answer to the check. If you skip it, all eight go
# in one group called `*`. Pick the desk that gets the most letters right
# in each group. Which desk gets the moons? The right desk is hidden when
# you apply your rule to a new batch.

# %%
LETTERS = [("Sun", "East", "A")] * 4 + [("Moon", "East", "A")] + [
    ("Moon", "West", "B")] * 3
FIELDS = {"none": lambda row: "*", "seal": lambda row: row[0],
          "district": lambda row: row[1]}


def fit(key):
    votes = tally((key(letter), {letter[2]}) for letter in LETTERS)
    return {answer: best_action(group) for answer, group in votes.items()}


DESKS = {name: fit(key) for name, key in FIELDS.items()}


def mistakes(batch):
    counts = {}
    for name, key in FIELDS.items():
        counts[name] = sum(DESKS[name][key(row)] != row[2] for row in batch)
    return counts


def bills(batch, mistake, district_fee):
    if min(mistake, district_fee) < 0:
        raise ValueError("Use nonnegative prices.")
    fees = {"none": 0, "seal": 1, "district": district_fee}
    return {name: misses * mistake + len(batch) * fees[name]
            for name, misses in mistakes(batch).items()}


def show_bill(batch, title, mistake, district_fee):
    costs = bills(batch, mistake, district_fee)
    lowest = min(costs.values())
    print(f"{title}, credits:", costs)
    print("Cheapest:", [plan for plan in costs if costs[plan] == lowest])


print("Frozen desk choices:", DESKS)
print(len(LETTERS), "letters. Mistakes:", mistakes(LETTERS))

# %% [markdown]
# Five letters need A and three need B. All four suns need A. Three
# of the four moons need B, so the seal rule sends every moon to B.
# It misses the one East moon. That’s eight checks plus one mistake.
#
# **Try it.** Add the cost of all eight checks to the cost of the mistakes.
# Keep `DISTRICT_FEE` at 2 and try `MISTAKE_COST` values of 4, 5, 8 and 9.
# Repeat those four trials with the district fee at 3. Which ties for
# **the lowest bill** disappear? Ignore ties if another plan costs less.

# %%
MISTAKE_COST = 5
DISTRICT_FEE = 2

show_bill(LETTERS, "First batch", MISTAKE_COST, DISTRICT_FEE)

# %% [markdown]
# At 2 per district, skipping and seals tie at 12 when a mistake costs 4.
# Seals and districts tie at 16 when it costs 8. Raise the district fee
# to 3 and only the first tie remains at these four prices. At 8 per
# mistake, skipping and districts both cost 24, but seals cost only 16.
#
# **Try it.** Return to 5 per mistake and 2 per district. Keep the desk
# choices fixed. In the next eight letters, four moons need A, one moon
# needs B and three suns need B. The districts still agree with the desk.
# How many letters will the old seal rule miss? If you change a price,
# rerun the price cell and then this cell.

# %%
LATER = [("Moon", "East", "A")] * 4 + [("Moon", "West", "B")] + [
    ("Sun", "West", "B")] * 3
print(len(LATER), "later letters. Mistakes:", mistakes(LATER))
show_bill(LATER, "Later batch", MISTAKE_COST, DISTRICT_FEE)
assert bills(LETTERS, 5, 2) == {"none": 15, "seal": 13, "district": 16}
assert bills(LATER, 5, 2) == {"none": 20, "seal": 43, "district": 16}

# %% [markdown]
# Moons go to B, which misses four. Suns go to A, which misses three.
# Seven mistakes cost 35 credits. Eight seal checks bring the bill to 43.
# Districts cost 16. You could pick better desks for these eight letters
# now, but you’d need a new batch to test those choices. District checks
# cost 8 more credits than seals. How often do they prevent at least two
# mistakes worth 5 credits each? Track both rules on more new batches.
# Collecting both clues on eight new letters costs 8 × (1 + 2) = 24
# credits. The two bills estimate what you’d pay to run each rule alone.
# Set aside a separate budget for the comparison.
# If you want the lowest total spending, add every bill for each rule.
# Three days of seals at 13, 13 and 43 cost 69. Three days of districts
# at 16 cost 48 even though seals won on two days.
#
# ## 4 · Change one decision, update every later state
#
# A has two free slots and B has one. Job 1 can use either desk.
# Jobs 2 and 3 need A. No job finishes during the shift. Yesterday
# B took job 1. Today A takes it. Which row of yesterday’s list of
# free slots goes stale first? Which job is the first to wait?

# %%
def replay(first, finishes_early=False):
    if first not in ("A", "B"):
        raise ValueError("Choose A or B for job 1.")
    free = {"A": 2, "B": 1}
    steps = []
    for job, desk in enumerate((first, "A", "A"), 1):
        if finishes_early and job == 3:
            free[first] += 1
        before = (free["A"], free["B"])
        started = free[desk] > 0
        if started:
            free[desk] -= 1
        steps.append((job, before, desk if started else "wait"))
    return steps


# %% [markdown]
# **Try it.** Read each pair of slot counts as (free at A, free at B).
# Change `FIRST` to `"B"`. Then switch back to `"A"` and set `FINISHES_EARLY`
# to `True`. That releases job 1’s slot just before job 3. If the only
# record showed that job 1 started, could it settle the last decision?

# %%
FIRST = "A"
FINISHES_EARLY = False

for title, path in [("Yesterday", replay("B")), ("Today", replay(FIRST, FINISHES_EARLY))]:
    print(title)
    for job, before, served in path:
        print("Job", job, "free before", before, "->", served)
assert replay("A")[1] == (2, (1, 1), "A")
assert replay("B")[1] == (2, (2, 0), "A")
assert replay("A")[-1][2] == "wait"
assert replay("A", True)[-1][2] == "A"
print("Example checks passed. What would you need to measure before deciding?")

# %% [markdown]
# Job 2 can go to A on either day, although the slots already differ.
# The later wait depends on which job finishes in time. Use the states
# produced by each decision. If the decisions also change future arrivals,
# this replay would need a model of those arrivals too.
#
# Imagine that only desk A sends a follow-up request for job 1. One new
# job for A then arrives after job 2. In `replay`, try replacing
# `(first, "A", "A")` with `[first, "A"] + (["A"] if first == "A" else [])`.
# Keep early finishes off. Compare `replay("B")` with `replay("A")`.
# The first list now ends after job 2. Add this check on a copy.
# `assert len(replay("B")) == 2 and len(replay("A")) == 3`
#
# For your own example, name the observation, the actions and the
# assumption behind a rule. Make two cases that look alike but need
# different actions. Which information was available in time to help?
