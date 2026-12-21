# %% markdown opening
# # The missing reply
#
# The race winner earns 10 points for the team. The cup winner earns another
# 10 after the qualifying jumps. A runner sends each award to the scorer.
# The scorer sends back a numbered receipt. Receipt 1 identifies the first
# award, worth 10 points.
#
# The runner misses the first reply. You’ll find the first wrong decision
# and edit one line so the runner gets the right receipt on a second try.
#
# 1. The runner sends A1 for Ari’s race win.
# 2. With no reply, the runner sends A1 again for that same win.
# 3. The runner sends B1 for Bo’s cup win.
#
# The scorer in this example adds 10 points for every message. Each win
# should count once and keep its first receipt. **Which step first breaks
# that rule?** Choose 1, 2, 3 or none. Write your choice between the quotes
# in `guess`. Add your reason and note any help. Leave `guess` empty to
# see the order of messages before deciding.
#
# Run the blocks from top to bottom with Python 3.9 or newer. The file
# uses only Python’s standard library. No race file is needed.

# %% code choose
replay_code = "OWL1-GDIE2"
guess = ""
why = ""
help_used = "none"

# %% markdown code-guide
# ## Try another replay
#
# A replay code saves five settings. Replace the ten characters inside the
# quotes in `replay_code` with a code from **Play it twice** or a partner.
# You can also keep the example. Run the blocks again for each new guess.
#
# | Mark after OWL1- | Meaning |
# | --- | --- |
# | G or C | Game with 10 points per award or cinema with two open seats |
# | D or S | Different people, Ari then Bo, or the same person, Ari twice |
# | I or L | A1 repeats immediately or later, after the other request |
# | E, P or R | Count every message, once per person or once per request |
# | 0 to 3 | Which step to inspect closely, with 0 for the start |
#
# In the cinema the runner sends bookings. The ticket number is the
# receipt. A second booking by Ari uses A2. The first reply goes missing
# in both worlds. Judge all three steps even if the code selects an earlier
# one for inspection.

# %% code settings
import re
import sys

run_exercise = globals().get("__name__", "__main__") == "__main__"
from_terminal = run_exercise and "__file__" in globals()
if from_terminal:
    if len(sys.argv) > 1:
        replay_code = sys.argv[1]
    if len(sys.argv) > 2:
        guess = sys.argv[2]


def read_code(text):
    code = text.strip().upper() if isinstance(text, str) else ""
    match = re.fullmatch(r"OWL1-([GC])([DS])([IL])([EPR])([0-3])", code)
    if not match:
        raise ValueError("Check the five marks after OWL1- in the table.")
    world, people, order, policy, step = match.groups()
    second = "A2" if people == "S" else "B1"
    requests = ["A1", second, "A1"] if order == "L" else ["A1", "A1", second]
    rule = {"E": "every", "P": "person", "R": "request"}[policy]
    return world == "G", requests, rule, int(step)


# %% markdown engine-guide
# ## Trace the runner and scorer
#
# The supplied `trace` function plays one message at a time. Follow
# `sent` and `received` to see which replies reach the runner. The scorer’s
# `grants` list holds the awards or tickets it issued. The `issued`
# dictionary lets the scorer look up a receipt by a person or request.
#
# The `needed` dictionary checks each decision against the original receipts.
# The check compares the reply as well as the points or seats left.
# The scorer can give the wrong ticket even when the seat count looks right.
# Leave this block unchanged for your first run.

# %% code engine
def total(game, count):
    return count * 10 if game else 2 - count


def trace(game, requests, rule, retry=None, missed=1):
    if not game and len(set(requests)) > 2:
        raise ValueError("This cinema exercise has only two bookings.")
    unit = "award" if game else "ticket"
    grants, sent, received = [], [], []
    issued, needed = {}, {}
    rows = []
    for step, request in enumerate(requests, 1):
        person = "Ari" if request.startswith("A") else "Bo"
        key = person if rule == "person" else request
        prior = issued.get(key) if rule != "every" else None

        if prior is not None:
            number = retry(request, issued, len(grants)) if retry else prior
            result = f"Same {unit} {number}"
        elif not game and len(grants) == 2:
            number, result = None, "Sold out"
        else:
            number = len(grants) + 1
            issued[key] = number
            grants.append((request, number))
            result = f"New {unit} {number}"

        sent.append((request, number, result))
        if step != missed:
            received.append(sent[-1])

        kind = "Same" if request in needed else "New"
        original = needed.setdefault(request, len(needed) + 1)
        expected = f"{kind} {unit} {original}"
        value = total(game, len(grants))
        target = total(game, len(needed))
        rows.append({
            "step": step, "id": request, "receipt": number,
            "result": result, "value": value,
            "expected": {"result": expected, "receipt": original, "value": target},
            "matches": result == expected and value == target,
            "grants": list(grants), "sent": list(sent), "received": list(received),
        })
    return rows


def first_error(rows):
    return next((row for row in rows if not row["matches"]), None)


# %% markdown inspect-guide
# ## Check your call
#
# Each line shows the request, the scorer’s reply and the total after
# that step. Compare the replies that went out with those that arrived at
# the selected step. A missing reply tells the runner to try again.
# Check which request each receipt belongs to before blaming the scorer.
#
# You can revise your answer. The list called `reply_notes` keeps your
# earlier calls in this session. Save a copy of the notes at the end
# before you close or restart Python.

# %% code display
reply_notes = globals().setdefault("reply_notes", [])
question = "Which step first breaks the rule of one grant and its original receipt?"


def display_total(game, value):
    if game:
        return f"{value} points"
    return "1 open seat" if value == 1 else f"{value} open seats"


def pairs(entries):
    parts = []
    for request, number, *_ in entries:
        reply = f"#{number}" if number is not None else "sold out"
        parts.append(f"{request} {reply}")
    return ", ".join(parts) or "none"


def show_step(requests, rows, frame):
    state = rows[frame - 1] if frame else {}
    arrived = state.get("received", [])
    waiting = set(requests[:frame]) - {reply[0] for reply in arrived}
    print("Selected step", frame)
    print("Scorer granted", pairs(state.get("grants", [])))
    print("Scorer sent", pairs(state.get("sent", [])))
    print("Runner received", pairs(arrived))
    waiting_for = ", ".join(sorted(waiting))
    print(f"Runner still waiting for {waiting_for}" if waiting else "No replies pending.")


# %% markdown run-guide
# The supplied block above formats the output. For example, `A1 #1`
# pairs the request A1 with receipt 1. Run the next block to compare
# your prediction with the first wrong decision.

# %% code inspect
def inspect_run(code, prediction):
    try:
        game, requests, rule, frame = read_code(code)
    except ValueError as problem:
        print(problem)
        return
    print("Game" if game else "Cinema", "|", rule, "|", " -> ".join(requests))
    if prediction not in ("1", "2", "3", "none"):
        print(question)
        print("Set guess to 1, 2, 3 or none and run again.")
        return

    rows = trace(game, requests, rule)
    fault = first_error(rows)
    first = str(fault["step"]) if fault else "none"
    reply_notes.append(dict(
        question=question, code=code, prediction=prediction, reason=why,
        help=help_used, result=first, history=rows,
    ))
    print("Your call", prediction, "| First wrong decision", first)
    print("0 | Start |", display_total(game, total(game, 0)))
    for row in rows:
        lost = " | reply lost" if row["step"] == 1 else ""
        amount = display_total(game, row["value"])
        print(row["step"], row["id"], "|", row["result"], "|", amount + lost)
    show_step(requests, rows, frame)

    if prediction == "1":
        print("The scorer made a valid grant before receipt 1 went missing.")
    elif prediction != "none" and prediction != first:
        if rows[int(prediction) - 1]["matches"]:
            print("Your step still gave the right total and receipt.")
        else:
            print("Your step inherited a mistake from an earlier message.")
    if not fault:
        print("Each new request got its own receipt. A1 kept receipt 1.")
        return
    need = fault["expected"]
    print("Step", first, "needed", need["result"], "|", display_total(game, need["value"]))
    if rule == "person":
        print("A2 belongs to Ari too. A second request needs its own receipt.")
    elif fault["receipt"] is None:
        print("A1 has ticket 1. A full cinema still owes that reply.")
    else:
        print("A1 already counted. Its second delivery repeats one action.")


if run_exercise:
    inspect_run(replay_code, guess)


# %% markdown experiment
# ## Change the reply
#
# Now keep one award per request. When a request repeats, the supplied
# `retry_receipt` function returns the most recent receipt. Will that rule
# also work if Bo gets a new award before Ari tries again?
#
# Enter `yes` or `no` for `works_late`. Run both blocks below. Then
# change the return line to use a receipt from `issued`. The dictionary
# pairs each request with its original receipt number. Use `request` to
# tell which one the runner asked for. Keep the points unchanged.
#
# In the third test, Bo misses the reply to B1 instead. Ari earns a third
# award, A2, before Bo tries again. This case goes beyond what an OWL1
# code can carry. Use it to check an edit that always returns a fixed number.

# %% code edit
works_late = ""
edit_reason = ""
edit_help = "none"
if from_terminal and len(sys.argv) > 3:
    works_late = sys.argv[3]


def retry_receipt(request, issued, latest):
    return latest


# %% code experiment-check
def check_edit(predict):
    prompt = "Does my reply work after Bo gets a new award?"
    if predict not in ("yes", "no"):
        print(prompt, "Set works_late to yes or no and run again.")
        return
    # Each row ends with the step whose reply goes missing.
    trials = [
        ("Immediate", True, ["A1", "A1", "B1"], 1),
        ("After Bo", True, ["A1", "B1", "A1"], 1),
        ("Bo retries", True, ["A1", "B1", "A2", "B1"], 2),
        ("Two bookings by Ari", False, ["A1", "A2", "A1"], 1),
    ]
    print("Your call for After Bo", predict)
    history = {}
    for label, game, requests, missed in trials:
        rows = trace(game, requests, "request", retry_receipt, missed)
        history[label] = rows
        fault = first_error(rows)
        result = "no" if fault else "yes"
        print(label, "|", " -> ".join(requests), "| works", result)
        if fault:
            print("Grants", pairs(fault["grants"]), "|", display_total(game, fault["value"]))
            print("Step", fault["step"], "gave", fault["result"])
            print(fault["id"], "needs", fault["expected"]["result"])
            print("Check the return line in retry_receipt against the request.")
        else:
            print("Each request kept its receipt.", display_total(game, rows[-1]["value"]))
    actual = "no" if first_error(history["After Bo"]) else "yes"
    reply_notes.append(dict(
        question=prompt, code="After Bo", prediction=predict, result=actual,
        reason=edit_reason, help=edit_help, history=history, edit=retry_receipt,
    ))


if run_exercise:
    check_edit(works_late)


# %% markdown finish
# ## Keep your explanation
#
# Run the last block to see your calls. Save its output and your edited
# `retry_receipt` together. Each run of the script starts a fresh session.
#
# Try `OWL1-CSLP2`. At a cinema, Ari wants two seats in two separate
# bookings. Which request does the desk need to recognize as new? Change
# your prediction and run again. Explain a case where the total alone
# would hide a mistake.
#
# This exercise handles one message at a time in memory. A restart would
# erase the receipts. A real scorer also has to keep each grant together
# with its receipt when two messages arrive at once or the scorer stops.

# %% code notes
if run_exercise:
    for item in reply_notes:
        print(item["code"], "| call", item["prediction"], "| result", item["result"])
        print("Reason", item["reason"] or "not given", "| help", item["help"])
