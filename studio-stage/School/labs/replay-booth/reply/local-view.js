(()=>{var mn={"../decisions/README.md":`# The missing reply

A runner asks the scorer to add 10 points for Ari\u2019s race win. No reply
comes back, so the runner asks again. Could one win add 20 points?
Find the first wrong decision and change how the scorer replies.

Open [The missing reply](../reply/index.html) in the extracted folder.
Start with a sample race. The runner labels the request \`A1\` and keeps
that label on the second try. The scorer records each award and sends
a numbered **receipt**. Receipt 1 identifies the first award, worth
10 points.

Predict which step goes wrong, if any. Compare the replies the scorer
sent with those the runner received. Which reply went missing? Did the
second try change the score or the receipt?

## Connection guide

### Bring in a race

In [The Lantern Cup](../relay.html), judge the race and the qualifying
jumps. Choose **Save cup** and open that file in The missing reply.
A race file alone leaves out the jumps.

The exercise uses the official winners. Each win earns the team 10
points. Both awards need a single winner, so choose another heat if
the riders tie or neither qualifies. The names follow the results.
Even rider B can be Ari.

| Award | Name in this replay | Request |
| --- | --- | --- |
| Race | Ari | A1 |
| Cup won by the same rider | Ari | A2 |
| Cup won by the other rider | Bo | B1 |

In The Lantern Cup, choose **Races & files**, then **Final heat**.
In **Jumps**, raise B\u2019s upward speed to 3.45 m/s. Save a new cup.
Which request changed while every paddle stroke stayed the same?

### Trade a replay

In the full school, open **Start.html**. Choose **Course map**, then
**Play it twice**. Under **Give a friend this exact replay**, copy the
ten characters starting with \`OWL1-\`. Enter them in The missing reply.

One partner records the runner\u2019s requests and the replies that arrive.
The other records the scorer\u2019s awards and replies. Compare the same
step. Alone, make one pass for each role.

The code carries the world, second recipient, timing, rule and selected
step. Your predictions and cup file stay out of the code. In Play it
twice, the same requests earn points for catching stars or book seats
in a cinema. A ticket number is a receipt. The three rules there have
codes. Returning the latest receipt is a separate experiment here.

## Edit one line in Python

Open a copy of [the notebook](missing_reply.ipynb) in Jupyter with
Python 3.9 or newer. Run the blocks in order. The exercise runs on a
CPU without extra Python packages or a race file. If you choose Google
Colab, upload only your copy of the notebook there.

For an offline script, copy [missing_reply.py](missing_reply.py) into
a folder. Put \`1\`, \`2\`, \`3\` or \`none\` between the quotes in \`guess\`.
Save the file. In a terminal in that folder run

\`\`\`sh
python3 missing_reply.py
\`\`\`

On Windows with the Python launcher, use \`py -3 missing_reply.py\`.
To try a partner\u2019s code, change \`replay_code\` near the top.

Find \`retry_receipt\`. Will it work after Bo earns an award? Set
\`works_late\` to \`yes\` or \`no\` and run again. Change the return line
and compare all four tests. Save the output beside each edit. A new
Python session starts without your earlier attempts.

## Borrow the experiment with a coding agent

Make your own call first. Give a local coding agent this job and note
its help in your copy.

> Work on a copy of missing_reply.py. Explain how the score can be right
> when the receipt is wrong. Add a case where the replies to A1 and B1
> both go missing. Retry each request, check both original receipts and
> show the final score. Keep the existing tests working. Stay offline.

This model handles one message at a time. A real scorer also has to keep
each award and its receipt together through a restart or two requests
arriving at once.
`,"../decisions/missing_reply.ipynb":`{
 "cells": [
  {
   "cell_type": "markdown",
   "id": "opening",
   "source": [
    "# The missing reply\\n",
    "\\n",
    "The race winner earns 10 points for the team. The cup winner earns another\\n",
    "10 after the qualifying jumps. A runner sends each award to the scorer.\\n",
    "The scorer sends back a numbered receipt. Receipt 1 identifies the first\\n",
    "award, worth 10 points.\\n",
    "\\n",
    "The runner misses the first reply. You\u2019ll find the first wrong decision\\n",
    "and edit one line so the runner gets the right receipt on a second try.\\n",
    "\\n",
    "1. The runner sends A1 for Ari\u2019s race win.\\n",
    "2. With no reply, the runner sends A1 again for that same win.\\n",
    "3. The runner sends B1 for Bo\u2019s cup win.\\n",
    "\\n",
    "The scorer in this example adds 10 points for every message. Each win\\n",
    "should count once and keep its first receipt. **Which step first breaks\\n",
    "that rule?** Choose 1, 2, 3 or none. Write your choice between the quotes\\n",
    "in \`guess\`. Add your reason and note any help. Leave \`guess\` empty to\\n",
    "see the order of messages before deciding.\\n",
    "\\n",
    "Run the blocks from top to bottom with Python 3.9 or newer. The file\\n",
    "uses only Python\u2019s standard library. No race file is needed."
   ],
   "metadata": {}
  },
  {
   "cell_type": "code",
   "id": "choose",
   "source": [
    "replay_code = \\"OWL1-GDIE2\\"\\n",
    "guess = \\"\\"\\n",
    "why = \\"\\"\\n",
    "help_used = \\"none\\""
   ],
   "metadata": {},
   "execution_count": null,
   "outputs": []
  },
  {
   "cell_type": "markdown",
   "id": "code-guide",
   "source": [
    "## Try another replay\\n",
    "\\n",
    "A replay code saves five settings. Replace the ten characters inside the\\n",
    "quotes in \`replay_code\` with a code from **Play it twice** or a partner.\\n",
    "You can also keep the example. Run the blocks again for each new guess.\\n",
    "\\n",
    "| Mark after OWL1- | Meaning |\\n",
    "| --- | --- |\\n",
    "| G or C | Game with 10 points per award or cinema with two open seats |\\n",
    "| D or S | Different people, Ari then Bo, or the same person, Ari twice |\\n",
    "| I or L | A1 repeats immediately or later, after the other request |\\n",
    "| E, P or R | Count every message, once per person or once per request |\\n",
    "| 0 to 3 | Which step to inspect closely, with 0 for the start |\\n",
    "\\n",
    "In the cinema the runner sends bookings. The ticket number is the\\n",
    "receipt. A second booking by Ari uses A2. The first reply goes missing\\n",
    "in both worlds. Judge all three steps even if the code selects an earlier\\n",
    "one for inspection."
   ],
   "metadata": {}
  },
  {
   "cell_type": "code",
   "id": "settings",
   "source": [
    "import re\\n",
    "import sys\\n",
    "\\n",
    "run_exercise = globals().get(\\"__name__\\", \\"__main__\\") == \\"__main__\\"\\n",
    "from_terminal = run_exercise and \\"__file__\\" in globals()\\n",
    "if from_terminal:\\n",
    "    if len(sys.argv) > 1:\\n",
    "        replay_code = sys.argv[1]\\n",
    "    if len(sys.argv) > 2:\\n",
    "        guess = sys.argv[2]\\n",
    "\\n",
    "\\n",
    "def read_code(text):\\n",
    "    code = text.strip().upper() if isinstance(text, str) else \\"\\"\\n",
    "    match = re.fullmatch(r\\"OWL1-([GC])([DS])([IL])([EPR])([0-3])\\", code)\\n",
    "    if not match:\\n",
    "        raise ValueError(\\"Check the five marks after OWL1- in the table.\\")\\n",
    "    world, people, order, policy, step = match.groups()\\n",
    "    second = \\"A2\\" if people == \\"S\\" else \\"B1\\"\\n",
    "    requests = [\\"A1\\", second, \\"A1\\"] if order == \\"L\\" else [\\"A1\\", \\"A1\\", second]\\n",
    "    rule = {\\"E\\": \\"every\\", \\"P\\": \\"person\\", \\"R\\": \\"request\\"}[policy]\\n",
    "    return world == \\"G\\", requests, rule, int(step)"
   ],
   "metadata": {},
   "execution_count": null,
   "outputs": []
  },
  {
   "cell_type": "markdown",
   "id": "engine-guide",
   "source": [
    "## Trace the runner and scorer\\n",
    "\\n",
    "The supplied \`trace\` function plays one message at a time. Follow\\n",
    "\`sent\` and \`received\` to see which replies reach the runner. The scorer\u2019s\\n",
    "\`grants\` list holds the awards or tickets it issued. The \`issued\`\\n",
    "dictionary lets the scorer look up a receipt by a person or request.\\n",
    "\\n",
    "The \`needed\` dictionary checks each decision against the original receipts.\\n",
    "The check compares the reply as well as the points or seats left.\\n",
    "The scorer can give the wrong ticket even when the seat count looks right.\\n",
    "Leave this block unchanged for your first run."
   ],
   "metadata": {}
  },
  {
   "cell_type": "code",
   "id": "engine",
   "source": [
    "def total(game, count):\\n",
    "    return count * 10 if game else 2 - count\\n",
    "\\n",
    "\\n",
    "def trace(game, requests, rule, retry=None, missed=1):\\n",
    "    if not game and len(set(requests)) > 2:\\n",
    "        raise ValueError(\\"This cinema exercise has only two bookings.\\")\\n",
    "    unit = \\"award\\" if game else \\"ticket\\"\\n",
    "    grants, sent, received = [], [], []\\n",
    "    issued, needed = {}, {}\\n",
    "    rows = []\\n",
    "    for step, request in enumerate(requests, 1):\\n",
    "        person = \\"Ari\\" if request.startswith(\\"A\\") else \\"Bo\\"\\n",
    "        key = person if rule == \\"person\\" else request\\n",
    "        prior = issued.get(key) if rule != \\"every\\" else None\\n",
    "\\n",
    "        if prior is not None:\\n",
    "            number = retry(request, issued, len(grants)) if retry else prior\\n",
    "            result = f\\"Same {unit} {number}\\"\\n",
    "        elif not game and len(grants) == 2:\\n",
    "            number, result = None, \\"Sold out\\"\\n",
    "        else:\\n",
    "            number = len(grants) + 1\\n",
    "            issued[key] = number\\n",
    "            grants.append((request, number))\\n",
    "            result = f\\"New {unit} {number}\\"\\n",
    "\\n",
    "        sent.append((request, number, result))\\n",
    "        if step != missed:\\n",
    "            received.append(sent[-1])\\n",
    "\\n",
    "        kind = \\"Same\\" if request in needed else \\"New\\"\\n",
    "        original = needed.setdefault(request, len(needed) + 1)\\n",
    "        expected = f\\"{kind} {unit} {original}\\"\\n",
    "        value = total(game, len(grants))\\n",
    "        target = total(game, len(needed))\\n",
    "        rows.append({\\n",
    "            \\"step\\": step, \\"id\\": request, \\"receipt\\": number,\\n",
    "            \\"result\\": result, \\"value\\": value,\\n",
    "            \\"expected\\": {\\"result\\": expected, \\"receipt\\": original, \\"value\\": target},\\n",
    "            \\"matches\\": result == expected and value == target,\\n",
    "            \\"grants\\": list(grants), \\"sent\\": list(sent), \\"received\\": list(received),\\n",
    "        })\\n",
    "    return rows\\n",
    "\\n",
    "\\n",
    "def first_error(rows):\\n",
    "    return next((row for row in rows if not row[\\"matches\\"]), None)"
   ],
   "metadata": {},
   "execution_count": null,
   "outputs": []
  },
  {
   "cell_type": "markdown",
   "id": "inspect-guide",
   "source": [
    "## Check your call\\n",
    "\\n",
    "Each line shows the request, the scorer\u2019s reply and the total after\\n",
    "that step. Compare the replies that went out with those that arrived at\\n",
    "the selected step. A missing reply tells the runner to try again.\\n",
    "Check which request each receipt belongs to before blaming the scorer.\\n",
    "\\n",
    "You can revise your answer. The list called \`reply_notes\` keeps your\\n",
    "earlier calls in this session. Save a copy of the notes at the end\\n",
    "before you close or restart Python."
   ],
   "metadata": {}
  },
  {
   "cell_type": "code",
   "id": "display",
   "source": [
    "reply_notes = globals().setdefault(\\"reply_notes\\", [])\\n",
    "question = \\"Which step first breaks the rule of one grant and its original receipt?\\"\\n",
    "\\n",
    "\\n",
    "def display_total(game, value):\\n",
    "    if game:\\n",
    "        return f\\"{value} points\\"\\n",
    "    return \\"1 open seat\\" if value == 1 else f\\"{value} open seats\\"\\n",
    "\\n",
    "\\n",
    "def pairs(entries):\\n",
    "    parts = []\\n",
    "    for request, number, *_ in entries:\\n",
    "        reply = f\\"#{number}\\" if number is not None else \\"sold out\\"\\n",
    "        parts.append(f\\"{request} {reply}\\")\\n",
    "    return \\", \\".join(parts) or \\"none\\"\\n",
    "\\n",
    "\\n",
    "def show_step(requests, rows, frame):\\n",
    "    state = rows[frame - 1] if frame else {}\\n",
    "    arrived = state.get(\\"received\\", [])\\n",
    "    waiting = set(requests[:frame]) - {reply[0] for reply in arrived}\\n",
    "    print(\\"Selected step\\", frame)\\n",
    "    print(\\"Scorer granted\\", pairs(state.get(\\"grants\\", [])))\\n",
    "    print(\\"Scorer sent\\", pairs(state.get(\\"sent\\", [])))\\n",
    "    print(\\"Runner received\\", pairs(arrived))\\n",
    "    waiting_for = \\", \\".join(sorted(waiting))\\n",
    "    print(f\\"Runner still waiting for {waiting_for}\\" if waiting else \\"No replies pending.\\")"
   ],
   "metadata": {},
   "execution_count": null,
   "outputs": []
  },
  {
   "cell_type": "markdown",
   "id": "run-guide",
   "source": [
    "The supplied block above formats the output. For example, \`A1 #1\`\\n",
    "pairs the request A1 with receipt 1. Run the next block to compare\\n",
    "your prediction with the first wrong decision."
   ],
   "metadata": {}
  },
  {
   "cell_type": "code",
   "id": "inspect",
   "source": [
    "def inspect_run(code, prediction):\\n",
    "    try:\\n",
    "        game, requests, rule, frame = read_code(code)\\n",
    "    except ValueError as problem:\\n",
    "        print(problem)\\n",
    "        return\\n",
    "    print(\\"Game\\" if game else \\"Cinema\\", \\"|\\", rule, \\"|\\", \\" -> \\".join(requests))\\n",
    "    if prediction not in (\\"1\\", \\"2\\", \\"3\\", \\"none\\"):\\n",
    "        print(question)\\n",
    "        print(\\"Set guess to 1, 2, 3 or none and run again.\\")\\n",
    "        return\\n",
    "\\n",
    "    rows = trace(game, requests, rule)\\n",
    "    fault = first_error(rows)\\n",
    "    first = str(fault[\\"step\\"]) if fault else \\"none\\"\\n",
    "    reply_notes.append(dict(\\n",
    "        question=question, code=code, prediction=prediction, reason=why,\\n",
    "        help=help_used, result=first, history=rows,\\n",
    "    ))\\n",
    "    print(\\"Your call\\", prediction, \\"| First wrong decision\\", first)\\n",
    "    print(\\"0 | Start |\\", display_total(game, total(game, 0)))\\n",
    "    for row in rows:\\n",
    "        lost = \\" | reply lost\\" if row[\\"step\\"] == 1 else \\"\\"\\n",
    "        amount = display_total(game, row[\\"value\\"])\\n",
    "        print(row[\\"step\\"], row[\\"id\\"], \\"|\\", row[\\"result\\"], \\"|\\", amount + lost)\\n",
    "    show_step(requests, rows, frame)\\n",
    "\\n",
    "    if prediction == \\"1\\":\\n",
    "        print(\\"The scorer made a valid grant before receipt 1 went missing.\\")\\n",
    "    elif prediction != \\"none\\" and prediction != first:\\n",
    "        if rows[int(prediction) - 1][\\"matches\\"]:\\n",
    "            print(\\"Your step still gave the right total and receipt.\\")\\n",
    "        else:\\n",
    "            print(\\"Your step inherited a mistake from an earlier message.\\")\\n",
    "    if not fault:\\n",
    "        print(\\"Each new request got its own receipt. A1 kept receipt 1.\\")\\n",
    "        return\\n",
    "    need = fault[\\"expected\\"]\\n",
    "    print(\\"Step\\", first, \\"needed\\", need[\\"result\\"], \\"|\\", display_total(game, need[\\"value\\"]))\\n",
    "    if rule == \\"person\\":\\n",
    "        print(\\"A2 belongs to Ari too. A second request needs its own receipt.\\")\\n",
    "    elif fault[\\"receipt\\"] is None:\\n",
    "        print(\\"A1 has ticket 1. A full cinema still owes that reply.\\")\\n",
    "    else:\\n",
    "        print(\\"A1 already counted. Its second delivery repeats one action.\\")\\n",
    "\\n",
    "\\n",
    "if run_exercise:\\n",
    "    inspect_run(replay_code, guess)"
   ],
   "metadata": {},
   "execution_count": null,
   "outputs": []
  },
  {
   "cell_type": "markdown",
   "id": "experiment",
   "source": [
    "## Change the reply\\n",
    "\\n",
    "Now keep one award per request. When a request repeats, the supplied\\n",
    "\`retry_receipt\` function returns the most recent receipt. Will that rule\\n",
    "also work if Bo gets a new award before Ari tries again?\\n",
    "\\n",
    "Enter \`yes\` or \`no\` for \`works_late\`. Run both blocks below. Then\\n",
    "change the return line to use a receipt from \`issued\`. The dictionary\\n",
    "pairs each request with its original receipt number. Use \`request\` to\\n",
    "tell which one the runner asked for. Keep the points unchanged.\\n",
    "\\n",
    "In the third test, Bo misses the reply to B1 instead. Ari earns a third\\n",
    "award, A2, before Bo tries again. This case goes beyond what an OWL1\\n",
    "code can carry. Use it to check an edit that always returns a fixed number."
   ],
   "metadata": {}
  },
  {
   "cell_type": "code",
   "id": "edit",
   "source": [
    "works_late = \\"\\"\\n",
    "edit_reason = \\"\\"\\n",
    "edit_help = \\"none\\"\\n",
    "if from_terminal and len(sys.argv) > 3:\\n",
    "    works_late = sys.argv[3]\\n",
    "\\n",
    "\\n",
    "def retry_receipt(request, issued, latest):\\n",
    "    return latest"
   ],
   "metadata": {},
   "execution_count": null,
   "outputs": []
  },
  {
   "cell_type": "code",
   "id": "experiment-check",
   "source": [
    "def check_edit(predict):\\n",
    "    prompt = \\"Does my reply work after Bo gets a new award?\\"\\n",
    "    if predict not in (\\"yes\\", \\"no\\"):\\n",
    "        print(prompt, \\"Set works_late to yes or no and run again.\\")\\n",
    "        return\\n",
    "    # Each row ends with the step whose reply goes missing.\\n",
    "    trials = [\\n",
    "        (\\"Immediate\\", True, [\\"A1\\", \\"A1\\", \\"B1\\"], 1),\\n",
    "        (\\"After Bo\\", True, [\\"A1\\", \\"B1\\", \\"A1\\"], 1),\\n",
    "        (\\"Bo retries\\", True, [\\"A1\\", \\"B1\\", \\"A2\\", \\"B1\\"], 2),\\n",
    "        (\\"Two bookings by Ari\\", False, [\\"A1\\", \\"A2\\", \\"A1\\"], 1),\\n",
    "    ]\\n",
    "    print(\\"Your call for After Bo\\", predict)\\n",
    "    history = {}\\n",
    "    for label, game, requests, missed in trials:\\n",
    "        rows = trace(game, requests, \\"request\\", retry_receipt, missed)\\n",
    "        history[label] = rows\\n",
    "        fault = first_error(rows)\\n",
    "        result = \\"no\\" if fault else \\"yes\\"\\n",
    "        print(label, \\"|\\", \\" -> \\".join(requests), \\"| works\\", result)\\n",
    "        if fault:\\n",
    "            print(\\"Grants\\", pairs(fault[\\"grants\\"]), \\"|\\", display_total(game, fault[\\"value\\"]))\\n",
    "            print(\\"Step\\", fault[\\"step\\"], \\"gave\\", fault[\\"result\\"])\\n",
    "            print(fault[\\"id\\"], \\"needs\\", fault[\\"expected\\"][\\"result\\"])\\n",
    "            print(\\"Check the return line in retry_receipt against the request.\\")\\n",
    "        else:\\n",
    "            print(\\"Each request kept its receipt.\\", display_total(game, rows[-1][\\"value\\"]))\\n",
    "    actual = \\"no\\" if first_error(history[\\"After Bo\\"]) else \\"yes\\"\\n",
    "    reply_notes.append(dict(\\n",
    "        question=prompt, code=\\"After Bo\\", prediction=predict, result=actual,\\n",
    "        reason=edit_reason, help=edit_help, history=history, edit=retry_receipt,\\n",
    "    ))\\n",
    "\\n",
    "\\n",
    "if run_exercise:\\n",
    "    check_edit(works_late)"
   ],
   "metadata": {},
   "execution_count": null,
   "outputs": []
  },
  {
   "cell_type": "markdown",
   "id": "finish",
   "source": [
    "## Keep your explanation\\n",
    "\\n",
    "Run the last block to see your calls. Save its output and your edited\\n",
    "\`retry_receipt\` together. Each run of the script starts a fresh session.\\n",
    "\\n",
    "Try \`OWL1-CSLP2\`. At a cinema, Ari wants two seats in two separate\\n",
    "bookings. Which request does the desk need to recognize as new? Change\\n",
    "your prediction and run again. Explain a case where the total alone\\n",
    "would hide a mistake.\\n",
    "\\n",
    "This exercise handles one message at a time in memory. A restart would\\n",
    "erase the receipts. A real scorer also has to keep each grant together\\n",
    "with its receipt when two messages arrive at once or the scorer stops."
   ],
   "metadata": {}
  },
  {
   "cell_type": "code",
   "id": "notes",
   "source": [
    "if run_exercise:\\n",
    "    for item in reply_notes:\\n",
    "        print(item[\\"code\\"], \\"| call\\", item[\\"prediction\\"], \\"| result\\", item[\\"result\\"])\\n",
    "        print(\\"Reason\\", item[\\"reason\\"] or \\"not given\\", \\"| help\\", item[\\"help\\"])"
   ],
   "metadata": {},
   "execution_count": null,
   "outputs": []
  }
 ],
 "metadata": {
  "colab": {
   "name": "missing_reply.ipynb"
  },
  "kernelspec": {
   "display_name": "Python 3",
   "language": "python",
   "name": "python3"
  },
  "language_info": {
   "name": "python"
  }
 },
 "nbformat": 4,
 "nbformat_minor": 5
}
`,"../decisions/missing_reply.py":`# %% markdown opening
# # The missing reply
#
# The race winner earns 10 points for the team. The cup winner earns another
# 10 after the qualifying jumps. A runner sends each award to the scorer.
# The scorer sends back a numbered receipt. Receipt 1 identifies the first
# award, worth 10 points.
#
# The runner misses the first reply. You\u2019ll find the first wrong decision
# and edit one line so the runner gets the right receipt on a second try.
#
# 1. The runner sends A1 for Ari\u2019s race win.
# 2. With no reply, the runner sends A1 again for that same win.
# 3. The runner sends B1 for Bo\u2019s cup win.
#
# The scorer in this example adds 10 points for every message. Each win
# should count once and keep its first receipt. **Which step first breaks
# that rule?** Choose 1, 2, 3 or none. Write your choice between the quotes
# in \`guess\`. Add your reason and note any help. Leave \`guess\` empty to
# see the order of messages before deciding.
#
# Run the blocks from top to bottom with Python 3.9 or newer. The file
# uses only Python\u2019s standard library. No race file is needed.

# %% code choose
replay_code = "OWL1-GDIE2"
guess = ""
why = ""
help_used = "none"

# %% markdown code-guide
# ## Try another replay
#
# A replay code saves five settings. Replace the ten characters inside the
# quotes in \`replay_code\` with a code from **Play it twice** or a partner.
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
# The supplied \`trace\` function plays one message at a time. Follow
# \`sent\` and \`received\` to see which replies reach the runner. The scorer\u2019s
# \`grants\` list holds the awards or tickets it issued. The \`issued\`
# dictionary lets the scorer look up a receipt by a person or request.
#
# The \`needed\` dictionary checks each decision against the original receipts.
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
# Each line shows the request, the scorer\u2019s reply and the total after
# that step. Compare the replies that went out with those that arrived at
# the selected step. A missing reply tells the runner to try again.
# Check which request each receipt belongs to before blaming the scorer.
#
# You can revise your answer. The list called \`reply_notes\` keeps your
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
# The supplied block above formats the output. For example, \`A1 #1\`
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
# \`retry_receipt\` function returns the most recent receipt. Will that rule
# also work if Bo gets a new award before Ari tries again?
#
# Enter \`yes\` or \`no\` for \`works_late\`. Run both blocks below. Then
# change the return line to use a receipt from \`issued\`. The dictionary
# pairs each request with its original receipt number. Use \`request\` to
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
# \`retry_receipt\` together. Each run of the script starts a fresh session.
#
# Try \`OWL1-CSLP2\`. At a cinema, Ari wants two seats in two separate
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
`},M=new URL("view.mjs",document.baseURI).href,be=new Map(Object.entries(mn).map(([e,t])=>[new URL(e,document.baseURI).href,t])),ht=location.protocol==="file:"||document.documentElement.hasAttribute("data-bundled-readings");ht&&document.addEventListener("click",e=>{let t=e.target.closest?.("a[download][href]");if(!t||e.defaultPrevented||!be.has(t.href))return;e.preventDefault();let n=document.createElement("a");n.download=t.download||t.pathname.split("/").at(-1);let r=URL.createObjectURL(new Blob([be.get(t.href)],{type:"application/octet-stream"}));n.href=r,document.body.append(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(r),3e4)});async function C(e,t){if(!ht)return globalThis.fetch(e,t);let n=new URL(e,document.baseURI).href;if(t?.method&&t.method!=="GET")throw Error("Open the Studio player to connect a terminal.");return be.has(n)?new Response(be.get(n)):new Response("Missing reading",{status:404})}function Ne({game:e=!1,same:t=!1,late:n=!1,rule:r="every"}={}){let s={who:"Ari",id:"A1"},o={who:t?"Ari":"Bo",id:t?"A2":"B1"},a={...s,repeat:!0},c=n?[s,o,a]:[s,a,o],i=new Map,l=[{value:e?0:2,event:"Start",result:"Ready",good:!0}],u=0;for(let m of c){let f=r==="person"?m.who:m.id,y=r!=="every"&&i.get(f),b=!y&&!e&&u===2;!y&&!b&&i.set(f,++u);let E=y||u,g=m.repeat?y===1:!y&&!b,w=b?"Sold out":(y?"Same ":"New ")+(e?"award ":"ticket ")+E;l.push({value:e?u*10:2-u,event:m.who+" \xB7 "+m.id,repeat:!!m.repeat,result:w,good:g})}return l}function We(e,t){return e===t?"tie":e<t?"A":"B"}function gt(e,t){let n=0;for(let r of e)r.drawn<=t&&r.tick>n&&(n=r.tick);return n}var oe=30,P=1800,gn=14,yt=P/4,ke=["A","B"],ft=()=>({x:0,ready:1,crossed:null}),wt=()=>({tick:0,A:ft(),B:ft()});function mt(e,t,n){if(e.crossed)return e;let r=n?t+gn:e.ready,s=Math.max(0,r-t-2),o=Math.min(P,e.x+4+s);return{x:o,ready:r,crossed:o===P?t:null}}function vt(e,t){let n=e.tick+1,r=(a,c)=>!e[a].crossed&&n>=e[a].ready?t&c:0,s=r("A",1)|r("B",2);return{state:{tick:n,A:mt(e.A,n,s&1),B:mt(e.B,n,s&2)},mask:s}}var bt=e=>!!(e.A.crossed&&e.B.crossed);function ce(e){let t=[wt()],n=0;for(;!bt(t.at(-1));){let[r,s]=e[n]??[],o=r===t.length,a=vt(t.at(-1),o?s:0);if(o&&(!s||s!==a.mask))throw Error("A press in this recording could not have been accepted.");o&&n++,t.push(a.state)}if(n!==e.length)throw Error("The press log is out of order or continues past the finish.");return t}function Ie(e,t,n){let r=.13+.73*t.x/P,s=(e==="A"?.51:.752)+.011*Math.sin(n*.17+(e==="A"?0:2));return[r,s].map(o=>Math.round(o*1e5)/1e5)}function kt(e){return{format:"ftl-riders-v1",hz:oe,frames:e.map(t=>[...Ie("A",t.A,t.tick),...Ie("B",t.B,t.tick)])}}function xe(e){let t=[],n=wt();for(;!bt(n);){let{state:r,mask:s}=vt(n,e(n.tick+1,n));s&&t.push([r.tick,s]),n=r}return t}var Pe="ftl-replay-v1",yn=128*1024,wn=["lesson","challenge","solo","local","windows","lan"],v=e=>{throw Error(e)},le=e=>Number.isInteger(e)&&e>=0&&e<3600,ae=(e,t)=>e&&typeof e=="object"&&!Array.isArray(e)&&Object.keys(e).length===t.length&&t.every(n=>Object.hasOwn(e,n));function He(e){let t=2166136261;for(let n of JSON.stringify(e))t=Math.imul(t^n.charCodeAt(0),16777619);return(t>>>0).toString(16).padStart(8,"0")}function xt(e){(!Array.isArray(e)||e.length>yt)&&v("The press log is too large or missing.");for(let t of e)(!Array.isArray(t)||t.length!==2||!le(t[0])||![1,2,3].includes(t[1]))&&v("Every press needs a tick and a rider.");return ce(e)}function vn(e,t){(!Array.isArray(e)||e.length>t)&&v("This screen has too many updates or no recording.");let n=0;for(let r of e){ae(r,["tick","received","drawn"])||v("A screen update has unknown or missing fields.");let{tick:s,received:o,drawn:a}=r;(![s,o,a].every(le)||s<=n||s>t||s>o||o>a)&&v("An update has an impossible time or repeats a tick."),n=s}}function bn(e,t){(!Array.isArray(e)||e.length>12)&&v("Check the list of bell messages.");let n=0;for(let r of e)(!ae(r,["at","id","confirmed"])||r.id!=="finish:1"||typeof r.confirmed!="boolean")&&v("Unrecognized finish message."),(!le(r.at)||r.at<n||r.confirmed&&r.at<t)&&v("A finish message has an impossible time."),n=r.at;e.some(r=>r.confirmed)||v("The recording is missing the confirmed finish.")}function kn({inputs:e,guess:t},n){if(t===null)return null;(!ae(t,["at","corrected"])||!le(t.at)||!le(t.corrected)||t.at<1||t.at>=n.length||t.at>=t.corrected)&&v("Check the predicted press and its correction.");let r=new Map(e),s=xe(a=>(r.get(a)??0)|+(a===t.at)),o=ce(s);return o[t.at]?.A.x===n[t.at].A.x&&v("The extra press has no effect."),o}function Fe(e){(!ae(e,["format","hz","origin","inputs","views","events","guess"])||e.format!==Pe||e.hz!==oe||!wn.includes(e.origin))&&v("Choose a Replay Booth recording made at 30 ticks per second.");let t=xt(e.inputs),n=t.at(-1),r=n.A.crossed,s=n.B.crossed;ae(e.views,ke)||v("The recording needs two screen logs.");for(let c of ke)vn(e.views[c],n.tick);bn(e.events,Math.min(r,s));let o=kn(e,t),a=Math.max(n.tick,e.events.at(-1).at,e.guess?.corrected??0,...ke.flatMap(c=>e.views[c].map(i=>i.drawn)));return{body:e,states:t,predicted:o,end:a,a:r,b:s,rank:We(r,s),stateHash:He(t)}}function Ae(e){let t={race:e.body,stateHash:e.stateHash};return JSON.stringify({...t,check:He(t)})}function At(e){(typeof e!="string"||e.length>yn)&&v("Choose a JSON recording under 128 KB.");let t;try{t=JSON.parse(e)}catch{v("This file is not valid JSON. Keep the original recording intact.")}(!ae(t,["race","stateHash","check"])||typeof t.stateHash!="string")&&(t?.format==="ftl-riders-v1"&&v("Open a full replay. A Coast path alone cannot restore the screens."),t?.edition===1&&Array.isArray(t.events)&&v("This notebook records your answers. Choose the race saved in the replay booth."),v("Choose a full replay saved in the replay booth."));let n=Fe(t.race);return n.stateHash!==t.stateHash&&v("Replaying the presses changed the race. The saved state check failed."),He({race:t.race,stateHash:t.stateHash})!==t.check&&v("The saved recording has changed. Open the original file."),n.body.origin==="lesson"&&Ae(n)!==Ae(Ue())&&v("This practice race differs from the supplied version."),n}function xn(e,t,n){let r=xt(e).at(-1),o=[{at:Math.min(r.A.crossed,r.B.crossed),id:"finish:1",confirmed:!0}];return Fe({format:Pe,hz:oe,origin:t,inputs:e,views:n,events:o,guess:null})}function Ue(){let e=xe(o=>+((o-5)%23===0)+2*+((o-1)%23===0)),t=o=>o>=40&&o<44?44:o,n=ce(e).slice(1),r={A:n.map(({tick:o})=>({tick:o,received:t(o),drawn:t(o)})),B:n.map(({tick:o})=>({tick:o,received:o,drawn:t(o)}))},s=[236,238,244].map((o,a)=>({at:o,id:"finish:1",confirmed:a>0}));return Fe({format:Pe,hz:oe,origin:"lesson",inputs:e,views:r,events:s,guess:{at:226,corrected:240}})}function Te(e,t,n){let{body:r,states:s,predicted:o}=e,a=Math.max(0,Math.min(e.end,Math.floor(n))),c=t==="ref"?Math.min(a,s.length-1):gt(r.views[t],a),i=s[c],l=t==="A"&&o&&c>=r.guess.at&&c<r.guess.corrected,u=l?o[Math.min(c,o.length-1)].A:i.A;return{tick:c,A:u,B:i.B,guess:!!l}}function Tt(e,t,n){for(let r=0;r<=e.end;r++){let s=Te(e,t,r),o=Te(e,n,r);if(s.A.x!==o.A.x||s.B.x!==o.B.x)return r}return null}function De(e,t){let n=null,r=null;for(let s=0;s<=e.end;s++){let o=Te(e,t,s);if(n===null&&o.A.x===P&&(n=s),r===null&&o.B.x===P&&(r=s),n!==null&&r!==null)break}return{a:n,b:r,rank:n===null||r===null?"unknown":We(n,r)}}function $t(){let e=xe(s=>+((s-6)%21===0)+2*+((s-2)%26===0)),t=ce(e),n=t.slice(1),r={A:n.map(({tick:s})=>{let o=s>=71&&s<76?76:s;return{tick:s,received:o,drawn:o}}),B:n.map(({tick:s})=>({tick:s,received:s,drawn:s>=37&&s<44?44:s}))};return xn(e,"challenge",r)}var Z=Object.freeze({time:0,wave:.1,wavelength:4.6,speed:1.4,cross:.32,phase:0,phase2:0});function V(e,t,{time:n=Z.time,wave:r=Z.wave,wavelength:s=Z.wavelength,speed:o=Z.speed,cross:a=Z.cross,phase:c=Z.phase,phase2:i=Z.phase2}={}){if(!Number.isFinite(s)||s<=0)throw new RangeError("Wavelength must be positive");let l=2*Math.PI/s,u=o*n,m=Math.sin(l*(e-u)+c),f=Math.sin(l*(.86*e+1.32*t-1.24*u)+i);return r*(m+a*f)}var X=(e,t=2)=>Number(e.toFixed(t)),_t=e=>e*180/Math.PI,An=e=>e*Math.PI/180,Ye={wave:0,pitch:0,cross:0,time:0,wind:.28,sun:.04},Tn=Object.freeze({A:[18,10],B:[2,10]});function $e([e,t],n){return t+n*(t-e)}function Ge(e){return e===1?{min:-1,max:2,start:0,tick:1,seconds:.8}:e===6||e===8?{min:0,max:.8,start:.4,tick:.025,seconds:2.6}:{min:0,max:4,start:e===4||e===5?.5:0,tick:.05,seconds:4}}function _e(e){let t={wave:.16,wavelength:4,speed:2,sun:.04};return{1:{track:"A",rides:Tn,ghost:!1,ruler:!0,wire:!1},2:t,3:{...t,cross:1,offset:180},4:{...t,sun:.4},5:{...t,response:0},6:{launch:2.45,lane:0,point:"base"},7:{...t,scale:1},8:{launch:3.2,lane:1,point:"base"}}[e]}function pe({launch:e,lane:t=0,point:n="base"}){let o=.32+.36*t,a=Je(e,.4),c=a-o,i=c+(n==="eye"?1.35:0),l=4*e/4.9,u=c<-1e-9?"clip":l<2.48-1e-9?"short":l>2.84+1e-9?"long":"land";return{lip:o,atLine:a,gap:c,readout:i,landing:l,status:u,lineTime:.4,speed:4}}function Je(e,t){return .1+e*t-4.9*t*t}function Ct(e,t){return{...Ye,...t,time:e,phase:Math.PI/2,phase2:Math.PI/2+An(t.offset??0),hideBoard:!0,previousTime:e-.05,height:0,previousHeight:0}}function $n(e){let t=V(-1,0,e),n=V(1,0,e);return{nose:n,tail:t,angle:Math.atan2(n-t,2)}}function _n(e,t,n){if(e===1){let s=n.rides[n.track];return{...Ye,time:t*.1,height:$e(s,t)/100,previousHeight:$e(s,Math.max(-1,t-1))/100,ghost:n.ghost&&t>-1,wire:n.wire}}if(e===6||e===8){let{launch:s,lane:o}=n,a=c=>c>=s/4.9?.1:Je(s,c);return{...Ye,time:t,height:a(t),previousHeight:a(Math.max(0,t-.025)),span:4.25,focusY:.86,jump:{distance:Math.min(4*t,4*s/4.9),lane:o,sloping:e===8},lane:o,wire:!!n.wire}}let r=Ct(t,n);if(e===5||e===7){let s=Ct(t-.05,n),o=c=>{let{nose:i,tail:l,angle:u}=$n(c);return{pitch:u*(n.response??1),height:(i+l)/2+.105-V(0,0,c)}},a=o(s);return{...r,...o(r),previousHeight:a.height,previousPitch:a.pitch,hideBoard:!1}}return{...r,span:3.9,focusY:.03}}var St={1:["Board gap","cm"],2:["Water height","cm"],3:["Combined height","cm"],4:["Surface tilt","\xB0"],5:["Board tilt","\xB0"],6:["Board height","cm"],7:["Board tilt","\xB0"],8:["Board height","cm"]};function ie(e,t,n){let r=_n(e,t,n);if(e===2||e===3)return V(0,0,r)*100;if(e===4){let s=(V(.001,0,r)-V(-.001,0,r))/.002;return _t(Math.atan(s))}return e===5||e===7?_t(r.pitch):r.height*100}function qt(e){let t=n=>Array.isArray(n)&&n.length===2&&n.every(r=>Number.isFinite(r)&&r>=0&&r<=35)&&$e(n,2)>=-12&&$e(n,2)<=46;if(!e||Object.keys(e).sort().join()!=="A,B"||!t(e.A)||!t(e.B))throw new Error("Use A and B pairs in centimetres from 0 to 35. Keep step +2 between \u221212 and 46 cm.");return{A:e.A.slice(),B:e.B.slice()}}var Mt="ocean-replay-1",Ce=(e,t,n)=>Number.isFinite(e)&&e>=t&&e<=n,Et=(e,t,n,r)=>Ce(e,t,n)&&Math.abs((e-t)/r-Math.round((e-t)/r))<1e-7,ze=(e,...t)=>t.includes(e),Bt={wave:[.04,.28,.01],speed:[.25,3,.25],wavelength:[2,8,.25],offset:[0,360,15],cross:[0,1,.05],sun:[0,1,.05],response:[0,1,.05],launch:[2.1,3.8,.05],lane:[0,1,.05],scale:[.5,1,.25]},Cn=[[],["track","ghost","ruler","rides"],["wave","speed","wavelength"],["offset","cross"],["sun","wavelength"],["response","wave"],["point","launch"],["scale"],["point","launch","lane"]];function Sn(e,t){let n=()=>{throw Error("The controls in this replay are outside the lesson.")};(!t||Array.isArray(t))&&n();let r=_e(e),s=Cn[e].concat("wire");Object.keys(t).some(o=>!s.includes(o)&&!Object.hasOwn(r,o))&&n();for(let o of Object.keys(r))!s.includes(o)&&r[o]!==t[o]&&n();for(let o of s){let a=t[o];if(o==="rides")r.rides=qt(a);else{if(o==="wire"&&a==null)continue;(Object.hasOwn(Bt,o)?Et(a,...Bt[o]):o==="point"?ze(a,"eye","base"):o==="track"?ze(a,"A","B"):typeof a=="boolean")||n(),r[o]=a}}return r}function Rt(e,t,n){let r=Ge(e),s=Array.from({length:Math.round((r.max-r.min)/r.tick)+1},(c,i)=>X(ie(e,r.min+i*r.tick,n),4)),o={time:t,controls:n,values:s};(e===6||e===8)&&(o.crossing=pe(n));let a=2166136261;for(let c of JSON.stringify(o,(i,l)=>typeof l=="number"?X(l,6):l))a=Math.imul(a^c.charCodeAt(0),16777619);return(a>>>0).toString(16).padStart(8,"0")}function Lt(e){let{unit:t,time:n,view:r,camera:s}=e??{};if(!Number.isInteger(t)||t<1||t>8)throw Error("Choose an Ocean Lab replay.");let{min:o,max:a,tick:c}=Ge(t);if(!Et(n,o,a,c)||!ze(r,"perspective","side","top"))throw Error("The recorded frame or camera is unavailable.");if(s&&(!Ce(s.yaw,-Math.PI,Math.PI)||!Ce(s.elevation,.135,1.5)||!Ce(s.zoom,.55,2.3)))throw Error("Camera position outside the replay.");let i=Sn(t,e.settings),l=X(ie(t,n,i),3);if(e.value!==l)throw Error("The recorded reading and the current model disagree. Keep these runs separate.");return{unit:t,time:n,view:r,settings:i,value:l,metric:St[t],open:!0,camera:s&&{yaw:s.yaw,elevation:s.elevation,zoom:s.zoom}}}function ue(e){let t=Lt(e),{unit:n,time:r,settings:s}=t;return JSON.stringify({format:Mt,trace:Rt(n,r,s),replay:t},null,2)}function Ot(e){if(typeof e!="string"||e.length>8192)throw Error("Choose a single Ocean Lab replay under 8 KB.");let t;try{t=JSON.parse(e)}catch{throw Error("The replay is incomplete or unreadable.")}if(t?.format!==Mt)throw Error("Choose an Ocean Lab replay saved by this edition.");let n=Lt(t.replay);if(t.trace!==Rt(n.unit,n.time,n.settings))throw Error("This trace belongs to a different run. Your current replay is still here.");return n}var Y=Object.freeze({count:168,seed:823,radius:48,cell:48,push:1,layout:"lagoon"}),de=(e,t,n)=>Math.min(n,Math.max(t,e)),S=e=>Math.round(e*64)/64||0;function qn(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296)}function It(e,t){return{step:t,count:e,x:new Float64Array(e),y:new Float64Array(e),vx:new Float64Array(e),vy:new Float64Array(e)}}function Bn(e,t,n,r){if(Math.hypot(n-480,r-262)<69)return!1;for(let s=0;s<t;s++)if((n-e.x[s])**2+(r-e.y[s])**2<21**2)return!1;return!0}function Wt({count:e,seed:t,layout:n}=Y){let r=It(e,0),s=qn(t),o=a=>{let c=s(),i=s()+s()+s()-1.5;return n==="channel"?[305+350*c,267+i*48,a%2?1:-1,.2*i]:a%5<3?[155+635*c+i*47,120+295*c+i*75+51*Math.sin(c*6.1),1.6,.5+.76*Math.cos(c*6.1)]:a%5===3?[365+c*462,52+162*c+i*44,-1.8,-.7]:[92+c*445,351+91*c+i*55,1.64,.5-.68*c]};for(let a=0;a<e;a++){let[c,i,l,u]=o(a);if(n==="lagoon"&&e<=256)for(let m=0;m<9&&!Bn(r,a,c,i);m++)[c,i,l,u]=o(a);if(n==="lagoon"&&e<=256&&Math.hypot(c-480,i-262)<64){let f=s()*Math.PI*2,y=64+s()*40;c=480+y*Math.cos(f),i=262+y*Math.sin(f)}r.x[a]=S(de(c,5,955)),r.y[a]=S(de(i,5,535)),r.vx[a]=S(l*(.75+s()*.5)),r.vy[a]=S(u+(s()-.5)*.56)}if(n==="lagoon"&&e>=24&&e<=256){let a=[[17,480,262],[6,528,262],[9,472,276],[20,451,277],[14,498,229],[23,520,302]];for(let[c,i,l]of a)r.x[c-1]=i,r.y[c-1]=l,r.vx[c-1]=1.5,r.vy[c-1]=-.25;r.vy[16]=.3125}return r}function Mn(e,t,n){return e*e+t*t<=n*n}function En(e,t){return Math.ceil(e/t)}function Rn(e,t,n){let r=n==="all"?961:t.cell,s=n==="all"?0:En(t.radius,r),o=Math.floor(960/r)+1,a=Math.floor(540/r)+1,c=new Int32Array(o*a).fill(-1),i=new Int32Array(e.count);for(let l=e.count-1;l>=0;l--){let u=Math.floor(e.x[l]/r),f=Math.floor(e.y[l]/r)*o+u;i[l]=c[f],c[f]=l}return{side:r,k:s,cols:o,rows:a,head:c,link:i}}function Ln(e,t,n,r,s,o=-1){let{x:a,y:c,vx:i,vy:l}=e,{side:u,k:m,cols:f,rows:y,head:b,link:E}=t,g=Math.floor(a[n]/u),w=Math.floor(c[n]/u),N=Math.max(g-m,0),k=Math.min(g+m,f-1),q=Math.max(w-m,0),I=Math.min(w+m,y-1),F=0,z=0,A=0,we=0,B=0,ve=0,K=0,Q=0,W=0,se=s?[]:null;for(let U=q;U<=I;U++)for(let D=N;D<=k;D++)for(let _=b[U*f+D];_!==-1;_=E[_]){if(n===_||_===o)continue;W++;let L=a[_]-a[n],d=c[_]-c[n];if(!Mn(L,d,r))continue;Q++,F+=L,z+=d,A+=i[_]-i[n],we+=l[_]-l[n];let T=L*L+d*d<324;T&&(B+=L,ve+=d,K++),s&&se.push({id:_+1,dx:L,dy:d,crowded:T})}return s&&se.sort((U,D)=>U.id-D.id),{dx:F,dy:z,dvx:A,dvy:we,nearX:B,nearY:ve,close:K,n:Q,checks:W,neighbours:se}}function jt(e,t,n,r,s){let o=e-n,a=t-r,c=o*o+a*a;if(c>=12544)return[0,0];let i=.011*s*(1-c/12544);return[S(o*i),S(a*i)]}function On(e,t,n,r,s){let o=e.x[t],a=e.y[t],c=n.n||1,i=n.close||1,l=[S(.09*n.dvx/c),S(.09*n.dvy/c)],u=[S(.003*n.dx/c),S(.003*n.dy/c)],m=[S(-.015*n.nearX/i),S(-.015*n.nearY/i)],f=r?jt(o,a,r[0]*960,r[1]*540,s):[0,0],y=r?jt(o,a,r[2]*960,r[3]*540,s):[0,0],b=[S((a-540/2)*13e-5+.005*(Math.max(48-o,0)-Math.max(48+o-960,0))),S((960/2-o)*9e-5+.005*(Math.max(48-a,0)-Math.max(48+a-540,0)))];return{match:l,gather:u,space:m,a:f,b:y,current:b}}function Nt(e,t,n,r){let s=de(t+n,-3,3),o=e+s;return o<0||o>r?[de(o,0,r),-s]:[o,s]}function jn(e,t,n,r,s){let o=On(e,t,n,r,s),{match:a,gather:c,space:i,a:l,b:u,current:m}=o,f=a[0]+c[0]+i[0]+l[0]+u[0]+m[0],y=a[1]+c[1]+i[1]+l[1]+u[1]+m[1],[b,E]=Nt(e.x[t],e.vx[t],f,960),[g,w]=Nt(e.y[t],e.vy[t],y,540);return{x:b,y:g,vx:E,vy:w,dx:f,dy:y,force:o}}function Se(e,t,n=Y,r="grid",s=0){let o=It(e.count,e.step+1),a=Rn(e,n,r),c=0,i=0,l=null;for(let u=0;u<e.count;u++){let m=s===u+1,f=Ln(e,a,u,n.radius,m),{x:y,y:b,vx:E,vy:g,dx:w,dy:N,force:k}=jn(e,u,f,t,n.push);o.x[u]=y,o.y[u]=b,o.vx[u]=E,o.vy[u]=g,c+=f.checks,i+=f.n,m&&(l={id:s,neighbours:f.neighbours,checks:f.checks,force:k,old:[e.vx[u],e.vy[u]],delta:[w,N],now:[o.vx[u],o.vy[u]]})}return{next:o,checks:c,pairs:i,watch:l}}var Nn=["x","y","vx","vy"];function Ke(e,t){if(e.step!==t.step||e.count!==t.count)throw new RangeError("Compare the same state number and school size.");for(let n=0;n<e.count;n++)for(let r of Nn)if(e[r][n]!==t[r][n])return{step:e.step,id:n+1,key:r,left:e[r][n],right:t[r][n]};return null}var qe=15;function In(e,t,n){return Number.isInteger(e)&&t<=e&&e<=n}var he=class{constructor(t,n,r=null){this.trace=t,this.config={...n},this.drop=r,this.current=Wt(n),this.saved=new Map([[0,this.current]])}frame(t){return t===this.drop?null:this.trace.frames[t]}nearest(t){let r=t-t%qe;for(;!this.saved.has(r);)r-=qe;return this.current.step<=t&&this.current.step>r?this.current:this.saved.get(r)}step(t,n=!0){if(t.step>=this.trace.frames.length)throw new RangeError("No more rider inputs.");let{next:r}=Se(t,this.frame(t.step),this.config);return r.step%qe===0&&this.saved.set(r.step,r),n&&(this.current=r),r}*seek(t,n=!0){if(!In(t,0,this.trace.frames.length))throw new RangeError("State lies outside the race.");let r=this.nearest(t);for(;r.step<t;)r=this.step(r,!1),yield r.step;return n&&(this.current=r),r}};function Pt(e,t,n){let r=Se(e,t,n).next,s=Se(e,null,n).next;return Ke(r,s)}var Ze=["A","B"],Ht=["race","gate","school"],Wn=["wide","overhead","followA","followB","fish"],Pn={race:["A","B","tie"],gate:["A","B","tie","none"],school:["now","next","same"]};var Dt="lantern-cup-1",me=384*1024,ee=(e,t,n)=>Number.isInteger(e)&&e>=t&&e<=n,Ft=e=>Number.isFinite(e)&&e>=2.1&&e<=3.8&&Math.abs(20*e-Math.round(20*e))<1e-7;function R(e,t="Check the saved cup settings."){if(!e)throw Error(t)}function Qe(e,t){R(e&&typeof e=="object"&&!Array.isArray(e)&&Object.keys(e).length===t.length&&t.every(n=>Object.hasOwn(e,n)),"Open a complete Lantern Cup file.")}function Ut(e){let t=e==="A"?6:8,n={..._e(t),launch:3.2};return ue({unit:t,time:.4,view:"perspective",settings:n,value:X(ie(t,.4,n),3)})}function fe(e){let t=Ot(e);return R([6,8].includes(t.unit),"Pick an Ocean Lab jump from lesson 6 or 8."),t}function Hn(e,t,n){let r=t.status==="land",s=n.status==="land";return r&&s?e:r?"A":s?"B":"none"}function Ve(e,t){return{...e.jumps[t].settings,launch:e.launch[t]}}function Yt(e){let t=pe(Ve(e,"A")),n=pe(Ve(e,"B"));return{A:t,B:n,rank:Hn(e.tape.rank,t,n)}}function Fn(e,t){let n=e.jumps[t],r=Ve(e,t);return ue({...n,settings:r,time:.4,value:X(ie(n.unit,.4,r),3)})}function Gt(e,t,n){let r=kt(e.states),s={A:De(e,"A"),B:De(e,"B")},o=[s.A.a,s.A.b].filter(l=>l!==null),a=o.length?Math.min(...o):Math.min(e.a,e.b),c=Math.min(r.frames.length-1,17),i={tape:e,trace:r,calls:s,split:Tt(e,"A","B"),jumps:{A:t,B:n},launch:{A:t.settings.launch,B:n.settings.launch},stage:"race",view:"wide",source:"A",clock:a,jumpStep:16,water:c,drop:c,fish:1,stream:"missing",book:[],original:new he(r,Y),missing:null,mismatch:null};return zt(i,c),i}function et(e=Ue()){return Gt(e,fe(Ut("A")),fe(Ut("B")))}function Jt(){let e=et($t());e.launch={A:3.6,B:3.45};for(let t of Ze)e.jumps[t]=fe(Fn(e,t));return e}function Un(e){return Ae(e.tape)}function Dn(e,t){for(let n of e.seek(t));return e.current}function zt(e,t){R(ee(t,0,e.trace.frames.length-1)),e.drop=t,e.water=t,e.stream="missing",e.missing=new he(e.trace,Y,t),e.mismatch=Pt(Dn(e.original,t),e.trace.frames[t],Y),e.fish=e.mismatch?.id??1}var Lr=P/100;var Xe=["stage","view","source","clock","jumpStep","launch","water","drop","fish","stream","book"];function Kt(e){let t=Object.fromEntries(Xe.map(r=>[r,e[r]])),n=JSON.stringify({format:Dt,race:Un(e),A:ue(e.jumps.A),B:ue(e.jumps.B),...t});return R(new TextEncoder().encode(n).length<=me,"Save the race and jumps separately. This cup is too large."),n}function Qt(e){R(typeof e=="string"&&new TextEncoder().encode(e).length<=me,"Select a cup smaller than 384 KB.");let t;try{t=JSON.parse(e)}catch{throw Error("Select an intact Lantern Cup JSON file.")}R(t?.format===Dt,"Use a Lantern Cup save here. For a Replay Booth race, choose Open race."),Qe(t,["format","race","A","B",...Xe]);let n=Gt(At(t.race),fe(t.A),fe(t.B));Qe(t.launch,Ze),R(Ht.includes(t.stage)&&Wn.includes(t.view)&&(t.view!=="fish"||t.stage==="school")&&["A","B","ref"].includes(t.source)&&["missing","reference"].includes(t.stream)&&ee(t.clock,0,n.tape.end)&&ee(t.jumpStep,0,32)&&Ze.every(o=>Ft(t.launch[o]))&&ee(t.water,0,n.trace.frames.length)&&ee(t.fish,1,Y.count)),zt(n,t.drop),R(Array.isArray(t.book)&&t.book.length<=800);let r=new Set,s=0;for(let o of t.book){Qe(o,["stage","key","moves"]);let{stage:a,key:c,moves:i}=o;R(Ht.includes(a)&&Array.isArray(c)&&(a==="gate"?c.length===2&&c.every(Ft):a==="school"?c.length===1&&ee(c[0],0,n.trace.frames.length-1):c.length===0));let l=JSON.stringify([a,...c]);R(!r.has(l)&&Array.isArray(i)&&ee(i.length,1,80)&&i.every(u=>u==="hint"||Pn[a].includes(u))),r.add(l),s+=i.length}R(s<=800);for(let o of Xe)n[o]=t[o];return n}var tt={E:"every",P:"person",R:"request"};function Be(e){if(typeof e!="string")return null;let t=/^OWL1-([CG])([SD])([LI])([EPR])([0-3])$/.exec(e.trim().toUpperCase());if(!t)return null;let[,n,r,s,o,a]=t;return{game:n==="G",same:r==="S",late:s==="L",rule:tt[o],frame:Number(a)}}function ge({game:e,same:t,late:n,rule:r,frame:s}){if(![e,t,n].every(a=>typeof a=="boolean"))throw Error("Choose the world, second recipient and order of requests.");if(!Number.isInteger(s)||s<0||s>3)throw Error("Choose a step from 0 to 3.");if(r==="latest")return null;let o=Object.keys(tt).find(a=>tt[a]===r);if(!o)throw Error("Choose a rule for the reply.");return"OWL1-"+(e?"G":"C")+(t?"S":"D")+(n?"L":"I")+o+s}function Vt(e){let t=e.tape.rank,n=Yt(e).rank,r=[];if(t==="tie"&&r.push("The race ended in a tie."),n==="tie"&&r.push("The cup ended in a tie."),n==="none"&&r.push("Neither rider qualified for the cup."),r.length){let a=r.join(" ")+" Choose a heat with one winner for each award.";return{race:t,cup:n,eligible:!1,same:null,aliases:"",reason:a}}let s=t===n,o=s?`Rider ${t} won both. Ari stands for rider ${t} on both requests, A1 and A2.`:`Ari stands for race winner ${t} on A1. Bo stands for cup winner ${n} on B1.`;return{race:t,cup:n,eligible:!0,same:s,aliases:o,reason:""}}function Me(e,t){if(e!==1&&e!==2)throw Error("Choose heat 1 or 2.");let n=e===1?et():Jt();if(t===void 0)return Vt(n);if(!Number.isFinite(t))throw Error("Use a number for the jump speed.");return n.launch.B=t,nt(Kt(n))}function nt(e){return Vt(Qt(e))}function Zt({value:e,result:t}){if(t==="Ready"||t==="Sold out")return{value:e,result:t,receipt:null};let n=/^(New|Same) (award|ticket) (\d+)$/.exec(t);if(!n)throw Error("This reply format has changed. Check the replay model.");return{value:e,result:t,receipt:Number(n[3])}}function Yn(e,t,n,r){let{id:s,repeat:o,step:a,receipt:c,scorer:i}=e,l=t?"award":"ticket";if(a===0)return t?"The team starts with 0 points.":"The cinema has two open seats.";if(a===1)return`A1 ${t?"earned 10 points":"took one seat"}. The runner missed receipt 1. The two records differ, but the first decision was right.`;if(r!==null&&r<a)return o?`A1 gets receipt 1. Step ${r} still left A2 without its own ${l}.`:t?`${s} is new. The extra award in step ${r} pushed its receipt to 3 and the score to 30.`:`${s} needs a seat. The extra booking in step ${r} took the last one.`;if(e.good)return o?n==="latest"?"Receipt 1 still happens to be the latest. Try sending A1 again after the other request.":`A1 already has ${l} 1. Sending that receipt again leaves the ${t?"score":"seat count"} unchanged.`:`${s} is a new request. It gets ${l} ${c} while A1 keeps ${l} 1.`;if(!o)return`Ari made a new request, A2. Matching the name reused A1\u2019s receipt and skipped a real ${l}.`;if(n==="latest"){let u=i.grants.at(-1).id;return`The ${t?"score":"seat count"} is right. Receipt 2 belongs to ${u}. A1 needs receipt 1.`}return t?"A1 already earned 10 points. Counting that request again adds 10 extra points.":c===null?"Both seats are taken. A1 already has ticket 1, so the desk should return it even now.":"A1 already has ticket 1. Counting the request again takes the last seat."}function Gn(e,t){let{requests:n,received:r,grants:s,sent:o}=e,{id:a,who:c,receipt:i,result:l,step:u}=t;u>0&&(n.push(a),l.startsWith("New ")&&s.push({id:a,who:c,receipt:i}),o.push({id:a,receipt:i,result:l}),u!==1&&r.push({id:a,receipt:i,result:l}));let m=[...new Set(n)].filter(y=>!r.some(b=>b.id===y)),f=y=>y.map(b=>({...b}));return{runner:{requests:[...n],received:f(r),pending:m},scorer:{grants:f(s),sent:f(o)}}}function te({game:e=!0,same:t=!1,late:n=!1,rule:r="every",frame:s=0}={}){let o={game:e,same:t,late:n,rule:r,frame:s},a=ge(o),c=Ne({...o,rule:"request"}),i=r==="latest"?c:Ne(o),l={requests:[],received:[],grants:[],sent:[]},u=null,m=i.map((f,y)=>{let[b,E]=y?f.event.split(" \xB7 "):[null,null],g={step:y,who:b,id:E,repeat:!1,...f,...Zt(f)};return g.expected=Zt(c[y]),r==="latest"&&g.repeat&&(g.receipt=l.grants.at(-1).receipt,g.result="Same "+(e?"award ":"ticket ")+g.receipt,g.good=g.receipt===g.expected.receipt),g.matches=g.value===g.expected.value&&g.result===g.expected.result,!g.good&&u===null&&(u=y),Object.assign(g,Gn(l,g)),g.reason=Yn(g,e,r,u),g});return{...o,code:a,rows:m,firstBroken:u}}var Xt="#ffd784",en="#82efda",ne="#141f40";function rt(e){return e?`<g stroke="${ne}" stroke-width="3.8" stroke-linejoin="round">
    <path d="M-36-29 -17-17Q0-26 17-17L36-29 30 5Q47 30 23 39H-23Q-47 30-30 5Z" fill="#6fc8cf"/>
    <path d="M-20-11Q0 1 20-11Q38 7 20 24Q0 34-20 24Q-38 7-20-11Z" fill="#ffefc7"/>
    <circle cx="-13" cy="4" r="12" fill="#fff6d9"/><circle cx="13" cy="4" r="12" fill="#fff6d9"/>
    <circle cx="-11" cy="4" r="3.7" fill="${ne}"/><circle cx="11" cy="4" r="3.7" fill="${ne}"/>
    <path d="m0 8 7 6-7 7-7-7Z" fill="#ff8963"/>
    <path d="M-37 8Q-44-23-7-27H5Q44-25 37 8" fill="none" stroke-width="6"/>
    <path d="M-38 6h-3v14h11V5h-8zm76 0h3v14H30V5h8Z" fill="#f4a762"/>
    <path d="M-17-17q17-11 34 0" stroke="#fff6d9" fill="none"/>
  </g>`:`<g stroke="${ne}" stroke-width="3.7" stroke-linejoin="round">
    <path d="M-24-6Q-51-20-41-35Q-29-40-14-9M-11-6Q-33-44-14-48Q-1-47 0-11" fill="#ffc395"/>
    <path d="M-28 9Q-37 31-23 38H17Q34 38 33 24L40 12 27 1 18-12-19-15Z" fill="#f6b278"/>
    <path d="M-2 36Q-18 22 1 17L17 15 38 13Q34 37 19 38Z" fill="#ffeac6" stroke="none"/>
    <path d="M-33 11Q-41-22-9-27 26-33 34-5L36 0 4 2-12 17Z" fill="#fc8266"/>
    <path d="M-33 3q25-24 66-13l3 7q-32-7-68 14Z" fill="#ffdf85"/>
    <circle cx="11" cy="10" r="3" fill="${ne}"/><circle cx="34" cy="12" r="3" fill="${ne}"/>
    <path d="M17 24q4 4 10 1M-32 18l-18 8 7 6-8 7 26-4" stroke-linecap="round" fill="#ff775e"/>
    <circle cx="-20" cy="12" r="7" fill="#ffdb84"/>
  </g>`}var st=e=>`<svg class="badge" aria-hidden="true" viewBox="-54 -54 108 108">${rt(e==="scorer")}</svg>`;function tn(e){let t=e.step===1,n=e.step===0,r=Array.from({length:49},(c,i)=>`<circle cx="${(i*43+37)%564}" cy="${(i*71+7)%128}" r="${i%4===0?1.9:.9}" fill="#e2efff" opacity=".45"/>`).join(""),s=(c,i,l)=>`<path d="M0 157${Array.from({length:26},(u,m)=>` L${m*24} ${i+m*23*l%31}`).join("")}V157Z" fill="${c}"/>`,o=n?"Ready":e.id+(e.repeat?" again":""),a=n?"":t?"Lost":e.receipt?"Receipt "+e.receipt:"Sold out";return`<svg class="wire" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${n?"The runner and scorer are ready.":`Runner sends ${o}. The scorer answers. ${t?"The reply goes missing.":a+" arrives."}`}" viewBox="0 0 568 158">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#172348"/><stop offset="1" stop-color="#504275"/></linearGradient></defs>
    <rect fill="url(#sky)" width="568" height="158" rx="12"/>
    ${r}<circle cx="456" cy="45" r="23" fill="#ffe7c0"/><circle cx="448" cy="40" r="22" fill="#26305a"/>
    ${s("#534a81",90,4)}${s("#313563",109,3)}${s("#19254a",121,2)}
    <path d="M0 145H568M0 152H568" stroke="#8187bc" stroke-width="2" stroke-dasharray="22 8"/>
    <g transform="translate(69 68)">${rt(!1)}</g>
    <g transform="translate(499 68)">${rt(!0)}</g>
    <g font-size="20" fill="white" text-anchor="middle" font-weight="650">
    <text x="63" y="133">Runner</text><text x="503" y="133">Scorer</text>
    <path d="M131 44H423m-13-8 13 8-13 8" stroke="${Xt}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <rect x="213" y="23" width="142" height="41" rx="20" fill="${Xt}"/><text x="284" y="51" fill="#322341">${o}</text>
    ${n?"":`<path d="M426 96H138m13-8-13 8 13 8" stroke="${t?"#ff8c7a":en}" stroke-dasharray="${t?"6 8":"0"}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="213" y="76" width="142" height="41" rx="20" fill="${t?"#ff987a":en}"/>
    <text x="284" y="103" fill="${ne}">${a}</text>`}</g>
  </svg>`}var Jn="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";function zn(){return Array.from(crypto.getRandomValues(new Uint8Array(6)),e=>Jn[e%32]).join("")}var nn=e=>typeof e=="string"&&/^[A-HJ-NP-Z2-9]{6}$/.test(e),ot=e=>e==="runner"?"Runner":"Scorer",Ee=(e,t)=>t===0?e==="runner"?"No receipt":"No score error":(e==="runner"?"Receipt ":"Step ")+t;function rn({root:e,test:t,identity:n,room:r,relay:s,scenario:o,button:a,call:c}){let i=d=>e.querySelector(d),l=t.game?"points":"open seats",f={runner:t.rows[3].runner.received.find(d=>d.id==="A1")?.receipt??0,scorer:t.rows.find(d=>d.value!==d.expected.value)?.step??0},y={runner:"The runner sent A1 twice. What came back on the retry?",scorer:`When did the total of ${l} first go wrong? Ignore the receipt number for now.`},b=t.game?"Each new ID earns 10 points. Start from zero.":"Each new ID takes one of two empty seats.",E=d=>t.rows.slice(1).map(T=>{let O=d==="runner"?T.step===1?"No answer":T.receipt?"Receipt "+T.receipt:"Sold out":String(T.value);return`<tr><td>${T.step}</td><td>${T.id}${T.repeat?" again":""}</td><td>${O}</td></tr>`}).join(""),g=()=>A.runner!==null&&A.scorer!==null,w="runner",N="scorer",k="",q=null,I=!1,F=!1,z=!1,A={runner:null,scorer:null},we=()=>s?"Both open this lesson from the same local relay. The relay sends the printed settings, roles and numbered choices. It keeps no file or history.":"Live rooms use two tabs of this browser profile on the same address. For separate devices, use the optional local relay below or compare the code aloud.";e.innerHTML=`<span class="slug">Two views \xB7 One question</span>
  <h1>Can a good total hide a bad reply?</h1>
  <p class="wide">The runner asks for A1. The scorer replies, but the runner never hears it. Now the runner tries again with the same ID. ${b} A retry should get the <b>first receipt for that ID</b>. Check the two records separately, then put them together.</p>
  <p>Replay <span class="num">${n}</span> \xB7 ${o(t)}</p><p class="small">Enter a replay in Find the split to change the settings. The separate six-character room code below connects your two views.</p>
  <section id="options" class="pair sheet">
    <div class="card"><h2>Pass the screen</h2><p>Use one screen alone or with a friend. The runner records what arrived. The scorer checks the total. Each person answers before the two results appear.</p>
    <div class="line"><button class="strong" id="solo">Start with the runner</button></div></div>
    <div class="card purple"><h2>${s?"Use two devices":"Use two tabs"}</h2>
    <p>${we()}</p>
    <div class="line"><button id="host">Open a room</button>
    <label><span>Room code</span><input id="room" size="8" autocomplete="off" maxlength="6" spellcheck="false" placeholder="6 characters"></label>
    <button id="join">Join</button></div>
    <p class="small" id="pairError" role="status"></p>
    </div>
  </section>
  <section id="partner" class="card sheet" hidden>
    <div class="split"><h2 id="who"></h2><button id="stop">Leave this round</button></div>
    <p id="invitation" class="small"></p>
    <p id="status" role="status"></p>
    <div id="scene" class="sheet"></div>
  </section>
  <details id="setup" class="card"><summary>Play on two devices on a trusted local network</summary>
    <p>The full browser folder includes a small relay. With Node.js 20 or newer open a terminal in <code>labs/replay-booth</code> or the extracted Replay Booth folder containing <code>tools</code>. On one computer run <code>node tools/pair.mjs</code> for this computer alone. To invite a second device, look in the connected Wi-Fi or Ethernet details for the computer\u2019s local IPv4 address. Use that address after the command. Both devices must be on the same trusted network. For example, if that address is <code>192.168.1.8</code>, use <code>node tools/pair.mjs 192.168.1.8</code>.</p>
    <p>Open the printed Missing reply address on each device. On the first choose <b>Open a room</b>. On the other, open the same replay code before joining that room. A room link includes both. Use a trusted private network only. Anyone on that network with the code could join. Stop the relay with Ctrl+C.</p>
  </details>
  <div class="line sheet">${a("case","Change the replay")}${a("repair","Test the repair")}</div>`,nn(r)&&(i("#room").value=r,i("#pairError").textContent="Invited as scorer. Choose Join to compare decisions.");let B=d=>{!z&&i("#status")&&(i("#status").textContent=d)},ve=()=>{let d=f.runner===A.runner&&f.scorer===A.scorer,T=`The retry returned ${Ee("runner",f.runner).toLowerCase()}. ${f.scorer?"The first wrong total was at step "+f.scorer+".":"The totals stayed correct."}`,O=t.rows[t.firstBroken||3].reason;i("#scene").innerHTML=`<div class="panes">${["runner","scorer"].map(x=>`<div class="postcard">${st(x)}<div><h3>${ot(x)} chose ${Ee(x,A[x]).toLowerCase()}</h3><p>${A[x]===f[x]?"Matches the log.":"Trace the log again."} ${Ee(x,f[x])}.</p></div></div>`).join("")}</div>
    ${c(d,T,O)}
    <div class="line">${a("repair","Change one rule",!0)}<button id="nextRound">New round</button></div>`,i("#nextRound").onclick=D};function K(){if(g()){ve();return}if(A[w]!==null){i("#scene").innerHTML=k?"<p>Your call is in. The other answer stays hidden until both are in.</p>":'<h2>Pass to the scorer</h2><p>The first call is hidden. Hand over the device or take the second role yourself.</p><div class="line"><button class="strong" id="pass">Open the scorer\u2019s log</button></div>',k||(i("#pass").onclick=()=>{w="scorer",i("#who").textContent="Scorer\u2019s view",K()});return}i("#scene").innerHTML=`<div class="panes"><div><div class="postcard">${st(w)}<div><h3>${ot(w)}\u2019s record</h3><p>${w==="runner"?"Each row is one request you sent and the answer you saw.":"Each row is one arrival and your total after it. "+b}</p></div></div>
    <table><thead><tr><th>Step</th><th>Request</th><th>${w==="runner"?"You got":t.game?"Points":"Open seats"}</th></tr></thead>
    <tbody>${E(w)}</tbody></table></div>
    <div><h3>${y[w]}</h3><div class="options">${[1,2,3,0].map(d=>`<button data-call="${d}">${Ee(w,d)}</button>`).join("")}</div></div></div>`;for(let d of i("#scene").querySelectorAll("button"))d.onclick=()=>{A[w]=+d.dataset.call,k&&W("call"),K()}}function Q(){if(k){if(!I){B("Opening the room\u2026");return}if(!F){B("Waiting for the other screen. You can make your call now.");return}B(g()?"Both calls are in.":A[w]!==null?"Your call is in. Waiting for your partner.":A[N]!==null?"Your partner has made a call. Your turn.":"Both screens are here. Make your calls separately.")}}function W(d){if(!q||!I)return;let T={kind:"decision",intent:d,seat:w,setup:n,point:A[w]};if(s){let O=k;C("/room/"+O,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(T),keepalive:d==="bye"}).then(x=>{if(!x.ok)throw Error()}).catch(()=>{O===k&&!z&&B("The other screen may not have received this call. Rejoin or pass one screen.")})}else q.postMessage(T);d==="call"&&Q()}function se(d){if(!(z||!d||d.kind!=="decision"||d.seat!==N||!["hello","call","state","bye"].includes(d.intent))){if(d.setup!==n){B("These replays differ. Leave and use the same replay code or room link."),d.intent==="hello"&&W("state");return}if(!(d.point!==null&&(!Number.isInteger(d.point)||d.point<0||d.point>3))){if(d.intent==="bye"){F=!1,g()||(A[N]=null,B("Partner left. Use the same invitation to reconnect."));return}F=!0,g()||(A[N]=d.point),d.intent==="hello"&&W("state"),Q(),g()&&K()}}}function U(){q&&(I&&W("bye"),q.close()),q=null,I=!1,F=!1,k=""}function D(){U(),A.runner=A.scorer=null,i("#partner").hidden=!0,i("#options").hidden=!1,i("#scene").replaceChildren(),i("#status").textContent="",i("#invitation").replaceChildren(),i("#pairError").textContent="Round ended. Answers cleared on this screen.",i("#solo").focus()}function _(d,T=""){if(w=d,N=d==="scorer"?"runner":"scorer",k=T,i("#options").hidden=!0,i("#partner").hidden=!1,i("#who").textContent=(k?"Room "+k+" \xB7 ":"")+ot(w)+"\u2019s view",i("#status").textContent="",K(),!k)return;let O=new URL(location.href);O.hash="pair/"+n+"/"+k,d==="runner"&&(i("#invitation").innerHTML=`<span class="room">${k}</span> \xB7 <a id="invite" target="_blank" rel="noopener">Open the scorer\u2019s view</a> \xB7 <button id="link">Copy room link</button>`,i("#invite").href=O.href,location.protocol==="file:"?(i("#link").remove(),i("#invitation").append(" This file link works only on your computer. If local tabs cannot connect, pass the screen.")):i("#link").onclick=async()=>{try{await navigator.clipboard.writeText(O.href),i("#link").textContent="Link copied"}catch{B("Copy the scorer\u2019s link using your browser.")}});try{if(s){let x=q=new EventSource("/room/"+k);x.onopen=()=>{q===x&&(I=!0,Q(),W("hello"))},x.onmessage=fn=>{if(q===x)try{se(JSON.parse(fn.data))}catch{B("A message was unreadable. Try a new round.")}},x.onerror=()=>{q===x&&(F=!1,I=!1,B("Room unavailable or full. Check both addresses. Leave to try a different room."))}}else q=new BroadcastChannel("ftl-reply-"+k),q.onmessage=x=>se(x.data),I=!0,Q(),W("hello")}catch{B("Live rooms are unavailable. Leave this round and pass one screen instead.")}}i("#solo").onclick=()=>_("runner"),i("#host").onclick=()=>_("runner",zn()),i("#join").onclick=()=>{let d=i("#room").value.trim().toUpperCase();if(!nn(d)){i("#pairError").textContent="Enter the six letters and digits shown on the runner\u2019s screen.";return}_("scorer",d)},i("#stop").onclick=D;let L=()=>{z=!0,U()};return window.addEventListener("pagehide",L),()=>{window.removeEventListener("pagehide",L),L()}}var p=e=>document.querySelector(e),J=p("main"),sn=[["case","Find the split"],["pair","Trade views"],["repair","Fix the rule"],["study","Take it apart"]],it={every:"Count each arrival",person:"Remember each person",latest:"Return the latest receipt",request:"Keep each request\u2019s receipt"},Kn="OWL1-GDLE3",Qn=e=>e?"points":"open seats",H=e=>ge(e)||ge({...e,rule:"request"}).replace("OWL1","DESK1").replace(/R(\d)$/,"T$1"),ye=e=>/^DESK1-[CG][SD][LI]T[0-3]$/.test(e)?{...Be(e.replace("DESK1","OWL1").replace(/T(\d)$/,"R$1")),rule:"latest"}:Be(e),ct=e=>`${e.game?"Arcade":"Cinema"} \xB7 ${e.same?"Ari twice":"Ari and Bo"} \xB7 ${e.late?"late retry":"quick retry"}`;function lt(e,t,n){return`<div class="call${e?"":" wait"}"><b>${t}</b>${n}</div>`}var on=(e,t,n,r)=>`<label><span>${t}</span><select id="${e}">${Object.entries(n).map(([s,o])=>`<option value="${s}" ${s===String(r)?"selected":""}>${o}</option>`).join("")}</select></label>`,re=(e,t,n=!1)=>`<a class="btn${n?" strong":""}" data-goto="${e}" href="#${e}/${H(h)}">${t} \u2192</a>`,h=Be(Kn),G="",at=()=>{},$=Me(1),j=[],Re=!0,pt="ftl.reply.v1",Le=e=>e.code.slice(0,-1);try{let e=JSON.parse(localStorage.getItem(pt)||"[]");if(!Array.isArray(e)||e.length>60||!e.every(t=>t&&typeof t.code=="string"&&ye(t.code)&&Number.isInteger(t.pick)&&t.pick>=0&&t.pick<=3))throw Error();j=e.map(t=>({code:H(ye(t.code)),pick:t.pick}))}catch{Re=!1,p("#storage").textContent="Earlier notes could not be read. This tab keeps new notes separately. Save them before leaving."}function Zn(e){let t=H(h);if(j.push({code:t,pick:e}),j.length>60){let n=j.findIndex((r,s)=>j.findIndex(o=>Le(o)===Le(r))!==s);j.splice(Math.max(0,n),1)}if(Re)try{localStorage.setItem(pt,JSON.stringify(j))}catch{Re=!1,p("#storage").textContent="Storage is unavailable. Save your notes before closing this tab."}}function cn(){return j.map((e,t)=>{let n=te(ye(e.code)),r=n.firstBroken||0;return`${t+1} \xB7 ${e.code} \xB7 ${it[n.rule]}
${ct(n)}. ${j.findIndex(s=>Le(s)===Le(e))===t?"First call":"Retry"} \xB7 ${e.pick?"Step "+e.pick:"None"}. ${r===e.pick?"Correct.":"Look again."} ${r?"First error at step "+r+".":"No wrong decision."} ${n.rows[r||3].reason}`})}p("#notes").onclick=()=>{p("#entries").replaceChildren();let e=cn();for(let t of e.length?e:["No calls yet. In Find the split, pick a step or choose None."]){let n=document.createElement("article");n.textContent=t,p("#entries").append(n)}p("dialog").showModal(),p("dialog").scrollTop=0};p("#close").onclick=()=>p("dialog").close();p("#erase").onclick=()=>{if(confirm("Clear individual notes for The missing reply in this browser?")){try{Re&&localStorage.removeItem(pt)}catch{p("#storage").textContent="Could not clear saved notes.";return}j=[],p("dialog").close()}};p("#save").onclick=()=>{let e=document.createElement("a"),t=URL.createObjectURL(new Blob([["The missing reply \xB7 Individual calls",...cn()].join(`

`)+`
`],{type:"text/plain"}));e.href=t,e.download="Replay-notes.txt",document.body.append(e),e.click(),e.remove(),setTimeout(()=>URL.revokeObjectURL(t),3e4)};function ut(){let e=H(h);location.hash!=="#"+G+"/"+e&&history.replaceState(null,"","#"+G+"/"+e),document.querySelectorAll("[data-goto]").forEach(t=>t.href="#"+t.dataset.goto+"/"+e),p("#printed")&&(p("#printed").textContent=e),p("#return")&&(p("#return").href="../../../Start.html#replay/"+e)}function Vn(){let e=h.same?"Ari":"Bo";return h.game?`Ari wins a race. ${e} wins the cup after the jumps. Each win earns the team <b>10 points</b>. The runner sends request <b>A1</b> for the race. The scorer sends back a numbered receipt, but it gets lost.`:`Two cinema seats are open. Ari asks for one. ${e} makes a second booking. The runner sends request <b>A1</b> for Ari. The desk sends back a numbered ticket, but the reply gets lost.`}var Oe=(e,t)=>`${e.value} ${Qn(t)}`,an=e=>e?e.receipt?"Receipt "+e.receipt:e.result:"\u2014";function Xn(e){if(!e.step)return["Waiting to send A1.","Nothing recorded."];let{runner:t,scorer:n}=e,r=t.received.at(-1),s=e.step===1?"No answer for A1.":e.id+" \xB7 "+an(r),o=an(n.sent.at(-1));return[s+`<br>${t.pending.length?"Waiting for "+t.pending.join(", ")+".":"Nothing pending."}`,`${o} for ${e.id}.<br>${n.grants.length} ${h.game?"award":"seat"}${n.grants.length===1?"":"s"} recorded.`]}function je(e,t){let n=t.rows[h.frame],[r,s]=Xn(n),o=p(e);if(!o.querySelector(".steps")){o.innerHTML=`<div aria-live="polite" class="split"><span class="slug" id="step"></span><b class="score" id="score"></b></div>
    <figure id="wires"></figure>
    <div role="group" class="steps" aria-label="Replay step">${t.rows.map(a=>`<button data-frame="${a.step}" aria-label="Step ${a.step}, ${a.event}"><span class="muted">${a.step?"Step "+a.step:"Start"}</span><b>${a.step?a.id+(a.repeat?" retry":""):"Ready"}</b></button>`).join("")}</div>
    <div class="sides"><article><h3>Runner received</h3><p id="received"></p></article><article><h3>Scorer sent</h3><p id="sent"></p></article></div>
    <p class="legend">Pick a step. The top arrow carries the request. The lower one carries the reply. A dashed line marks a loss.</p>`;for(let a of o.querySelectorAll("[data-frame]"))a.onclick=()=>{h.frame=+a.dataset.frame,ut(),je(e,t)}}p("#step").textContent=n.step?`${n.step} / 3 \xB7 ${n.event}`:"Start \xB7 No messages",p("#score").textContent=Oe(n,h.game),p("#wires").innerHTML=tn(n),p("#received").innerHTML=r,p("#sent").innerHTML=s;for(let a of o.querySelectorAll("[data-frame]"))a.setAttribute("aria-pressed",String(+a.dataset.frame===h.frame))}function ln(e,t=null){return`<table><thead><tr><th scope="col">Step</th><th scope="col">What came in</th><th scope="col">What the scorer sent</th><th scope="col">${e.game?"Points":"Open seats"}</th></tr></thead><tbody>${e.rows.slice(1).map(n=>`<tr class="${n.step===t?"here":""}"><td>${n.step}</td><td>${n.id}${n.repeat?" again":""}</td><td>${n.result}${n.step===1?" \xB7 lost":""}</td><td>${n.value}</td></tr>`).join("")}</tbody></table>`}function pn(){return`The runner tries A1 again ${h.late?"after the second request":"before the second request"}. ${h.same?"A2 is Ari\u2019s second real request.":"B1 belongs to Bo."} Count each request once. A retry must get its <b>original receipt</b>.`}function er(){let e=te(h),t=h.rule==="latest"?"The scorer keeps the total steady on a retry but sends back the newest receipt.":h.rule==="every"?"The scorer counts every message that arrives.":h.rule==="request"?"The scorer remembers each request ID and returns its own receipt.":"The scorer gives each person a single receipt and reuses it whenever their name appears.";J.innerHTML=`<div class="intro">
  <section class="lead"><span class="slug">${h.game?"Lantern Cup \xB7 Points":"Cinema \xB7 Bookings"}</span>
  <h1>The missing reply</h1><p>${Vn()}</p><p>${pn()}</p><p><b>Rule on trial</b> \xB7 ${t}</p></section>
  <section id="stand" class="display" aria-label="Message replay"></section>
  <section class="pick"><h2>When does the scorer first go wrong?</h2>
    <div class="line" id="predict">${[1,2,3,0].map(n=>`<button data-pick="${n}">${n?"Step "+n:"None"}</button>`).join("")}</div>
    <div class="empty" id="answer" role="status"></div>
  </section></div>
  <section class="pair sheet">
  <div class="card"><h2>Both records</h2><p>A receipt number tells you which request got through. A missing reply on step 1 leaves the runner unsure, even when the scorer did the right thing.</p>${ln(e)}
    <div class="line">${re("pair","Compare with a partner")}${re("repair","Try another rule",!0)}</div></div>
  <div class="card purple"><h2>Put a race on trial</h2>
    <p>The race and the qualifying jumps decide who earns each award. Can one person win both?</p>
    <div class="line">${re("study","Change a jump or bring a cup")}</div>
    <div class="sheet" id="exchange"></div></div></section>`,je("#stand",e),un(),p("#predict").onclick=n=>{let r=n.target.closest("[data-pick]");if(!r)return;let s=+r.dataset.pick;for(let u of p("#predict").children)u.setAttribute("aria-pressed",String(u===r));let o=e.firstBroken||0,a=e.rows[o||3],c=o?"First wrong decision \xB7 Step "+o:"All three decisions held.",i=a.reason+(o?` The scorer should send \u201C${a.expected.result}\u201D and show ${Oe(a.expected,h.game)}.`:" A silent reply alone tells you very little about what was recorded."),l=s===1?e.rows[1].reason+" ":"";p("#answer").innerHTML=lt(s===o,(s===o?"Yes. ":"Look again. ")+c,l+i),Zn(s),h.frame=o||3,ut(),je("#stand",e)}}function un(){let e=H(h),t=!ge(h);p("#exchange").innerHTML=`<h3>Trade this run</h3>
  <p class="small">${t?"DESK1 replays use Return the latest receipt. Enter that code here in The missing reply. Choose a different rule for an OWL1 code.":"Enter this OWL1 code here or in Play it twice. The latter is a workshop in Your first AI agent team. In the full school, open Start.html, then Course map, Play it twice and Give a friend this exact replay."}</p>
  <p><b class="num" id="printed">${e}</b></p>
  ${document.documentElement.hasAttribute("data-school")&&!t?`<p><a id="return" href="../../../Start.html#replay/${e}">Try this replay in the agent course \u2192</a></p>`:""}
  <div class="line"><button id="copy">Copy code</button><label><span>Replay code</span><input id="incoming" maxlength="18" size="15" autocomplete="off" spellcheck="false" placeholder="OWL1-GDLE3"></label><button id="read">Open</button></div>
  <p class="small" id="feedback" role="status"></p>
  <p class="small">Only the setting, second player, order, rule and selected step travel. No files or answers.</p>`,p("#copy").onclick=async()=>{try{await navigator.clipboard.writeText(H(h)),p("#feedback").textContent="Copied the five settings."}catch{getSelection().selectAllChildren(p("#printed")),p("#feedback").textContent="Code selected. Copy it with your keyboard or device."}},p("#read").onclick=()=>{let n=ye(p("#incoming").value.trim().toUpperCase());if(!n){p("#feedback").textContent="Check the whole OWL1 or DESK1 code. Your current replay is unchanged.";return}h=n,$=null,hn("case")}}function tr(){J.innerHTML=`<span class="slug">Eight cases \xB7 One repair</span><h1>Keep the right receipt</h1>
  <p class="wide">A runner sends A1 a second time after losing a reply. A repeat must get the same receipt. A new action by Ari needs a new one. Test a rule in the arcade, then in a two-seat cinema. Can a rule get the total right and the receipt wrong?</p>
  <div class="pair sheet">
  <div class="card"><h2>Change the scorer</h2><p>Keep both the points or seats and the receipt right at <b>every step</b>.</p>
  <div class="options" id="switches">${Object.entries(it).map(([r,s])=>`<button data-rule="${r}" aria-pressed="${h.rule===r}">${s}</button>`).join("")}</div>
  <p id="meaning" class="small"></p>
  </div>
  <div id="stand" class="display"></div>
  </div>
  <div class="card sheet">
  <div class="split"><div><span class="slug">Same rule \xB7 Changed inputs</span><h2 id="scoreline"></h2></div><button class="strong" id="check">Run eight cases</button></div>
  <p>Each case changes the setting, who acts next or when the repeat arrives. Pick a result below to inspect that run.</p>
  <div id="checks" class="trials"></div><div id="mismatch" role="status"></div>
  </div>
  <div class="pair sheet"><section class="card"><h2 id="caseName">This case</h2><div id="details"></div>
  <div class="line">${re("case","Predict the first error")}${re("pair","Send to a partner")}</div></section>
  <div class="card mint"><h2>Keep a promise</h2><p>\u201COne award per person\u201D sounds safe until Ari wins both contests. \u201CReply with the latest receipt\u201D sounds fine until Bo has a receipt too. Write down what can be trusted after a retry.</p>
  <details><summary>Show a repair in plain language</summary>
  <pre>For each request ID
  If we kept its receipt
    return the saved receipt

  Otherwise grant once
    save that receipt with this ID
    return it</pre>
  <p class="small">This teaching example handles one request at a time. A real service needs to record the award and its receipt together, even if it stops or two copies arrive at once.</p></details>
  <div class="line">${re("study","Edit the Python",!0)}</div></div></div>`;let e={every:"Treat every message as a new action.",person:"Match the name Ari or Bo. Every message from the same person uses their first receipt.",latest:"Match the ID to avoid awarding points or booking a seat twice. On a repeat, send whichever receipt was issued most recently.",request:"For A1, return the receipt kept for A1. Give A2 its own receipt."},t=null;function n(){let r=te(h);p("#caseName").textContent=ct(h),p("#meaning").textContent=e[h.rule],p("#details").innerHTML=`<p>${pn()}</p>${ln(r,t?r.firstBroken:null)}`,p("#stand").replaceChildren(),je("#stand",r),ut(),p("#scoreline").textContent=t?`${t.filter(i=>!i.firstBroken).length} of 8 passed`:"Predict which cases will break";let s=p("#checks");if(s.replaceChildren(),p("#mismatch").replaceChildren(),!t)return;let o=i=>i.game===h.game&&i.same===h.same&&i.late===h.late;s.innerHTML=t.map((i,l)=>`<button data-trial="${l}" aria-pressed="${o(i)}"><b>${i.game?"Arcade":"Cinema"} \xB7 ${i.same?"Ari twice":"Ari & Bo"}</b><span>${i.late?"Late retry":"Quick retry"}</span><em class="${i.firstBroken?"bad":"pass"}">${i.firstBroken?"\u2715 Step "+i.firstBroken:"\u2713 Passed"}</em></button>`).join("");let a=r.rows[r.firstBroken||3],c=!r.firstBroken;p("#mismatch").innerHTML=lt(c,c?"All three decisions are right here.":"First error \xB7 Step "+a.step,a.reason+" Expected "+a.expected.result+" and "+Oe(a.expected,h.game)+". Observed "+a.result+" and "+Oe(a,h.game)+".");for(let i of s.children)i.onclick=()=>{let l=t[+i.dataset.trial];$=null,h={game:l.game,same:l.same,late:l.late,rule:h.rule,frame:l.firstBroken||3},n(),p("#checks [aria-pressed=true]").focus({preventScroll:!0})}}p("#switches").onclick=r=>{let s=r.target.closest("button");if(s){for(let o of p("#switches").children)o.setAttribute("aria-pressed",String(o===s));h.rule=s.dataset.rule,t=null,n()}},p("#check").onclick=()=>{t=[];for(let r of[!0,!1])for(let s of[!1,!0])for(let o of[!1,!0])t.push(te({game:r,same:s,late:o,rule:h.rule,frame:3}));h.frame=te(h).firstBroken||3,n()},n()}function nr(){J.innerHTML=`<span class="slug">From a race to a request</span><h1>Two wins, one name?</h1>
    <p class="wide">The first rider over the line wins the race. The cup goes to the fastest rider who also qualifies in the jump. Each win earns 10 points. Try a different jump, keep the race fixed and see whose name moves onto the second request.</p>
    <div class="pair sheet">
    <section class="card"><h2>Use a real finish</h2>
      <p>Choose a saved race from our simulation or change one rider\u2019s jump. The scorer uses both results.</p>
      <div class="options" id="samples"><button data-cup="1">Final heat</button><button data-cup="3">Same race \xB7 B launches at 3.45 m/s</button><button data-cup="2">Second sample</button></div>
      <p>In <a id="lantern" href="../relay.html">Lantern Cup</a>, choose <b>Save cup</b>. Bring that file here. A plain race file leaves out the jumps.</p>
      <div class="line"><label><span>Cup file \xB7 Local only \xB7 384 KiB maximum</span><input type="file" id="import" accept="application/json,.json"></label></div>
      <p id="file-note" role="status" class="warning"></p>
      <p class="small">The page reads this file locally. Only the two winners matter here. Your file, path and answers stay out of all room messages.</p>
    </section>
    <section class="card purple"><h2>Send the awards</h2>
      <div id="cup" aria-live="polite"></div>
      <p class="small">Choose Run these awards to update the replay. Two races with the same pattern of winners can produce the same code.</p>
      <div class="line">
      ${on("rule","Scorer",it,h.rule)}
      ${on("order","Retry A1",{late:"After the cup",quick:"Before the cup"},h.late?"late":"quick")}
      <button class="strong" id="use-cup">Run these awards</button>
      </div>
    </section>
    </div>
    <div class="pair sheet"><section class="card"><h2>Bring a different replay</h2><div id="exchange"></div></section>
    <section class="card mint"><h2>Replay your code in Python</h2>
      <p>Change when the second message arrives. Can your repair return the first receipt even after a different player wins?</p>
      <ol><li>Save a copy of the notebook. Open it locally with Jupyter or choose <b>Upload</b> in Google Colab. Only the notebook is needed. Colab runs it on an external service.</li>
      <li>Set <code>replay_code</code> to the OWL1 code for the case you want and work through the cells in order. Make a prediction before editing the repair.</li>
      <li>For a local script, run <code>py missing_reply.py</code> on Windows or <code>python3 missing_reply.py</code> on Mac. Both versions need Python 3.9 or later. No extra libraries are required for the calculations.</li></ol>
      <div class="line"><a class="btn strong" download href="../decisions/missing_reply.ipynb">Save notebook</a><a class="btn" download href="../decisions/missing_reply.py">Save Python</a></div>
      <p class="small">The script accepts OWL1 codes. Try Return the latest receipt here with a DESK1 code. No personal files are needed.</p>
    </section></div>`;let e="";function t(){p("#cup").innerHTML=$?`<div class="sides"><article><h3>Race \xB7 A1</h3><p>Rider ${$.race}</p></article><article><h3>Cup \xB7 ${$.same?"A2":"B1"}</h3><p>Rider ${$.cup}</p></article></div><p>${$.aliases}</p><table><thead><tr><th>Win</th><th>Name</th><th>Request</th></tr></thead><tbody><tr><td>Race</td><td>Ari</td><td>A1</td></tr><tr><td>Cup</td><td>${$.same?"Ari":"Bo"}</td><td>${$.same?"A2":"B1"}</td></tr></tbody></table><p>The second award always gets a new ID. A1 keeps its own ID when the runner tries again.</p>`:"<p>Choose a heat or open a saved cup. This replay code carries the player pattern but leaves out the race itself.</p>";for(let r of p("#samples").children)r.setAttribute("aria-pressed",String(r.dataset.cup===e));p("#use-cup").disabled=!$}let n=0;p("#samples").onclick=r=>{let s=r.target.closest("button")?.dataset.cup;s&&(n++,e=s,p("#import").value="",$=s==="3"?Me(1,3.45):Me(+s),p("#file-note").textContent="",t())},p("#import").onchange=async r=>{let s=r.target.files[0];if(!s)return;let o=++n;$=null,e="",t();let a=p("#file-note");a.textContent="Reading a saved cup on this device\u2026";try{if(s.size>me)throw Error();let c=nt(await s.text());if(o!==n||!a.isConnected)return;if(!c.eligible){a.textContent=c.reason;return}$=c,a.textContent="The two winners are ready."}catch{o===n&&(a.textContent="Choose a saved Lantern Cup up to 384 KiB. Your current replay has not changed.")}finally{o===n&&a.isConnected&&(r.target.value="",t())}},p("#use-cup").onclick=()=>{$&&(h={game:!0,same:$.same,late:p("#order").value==="late",rule:p("#rule").value,frame:3},hn("case"))},dn&&(p("#lantern").href="../relay.html"),t(),un()}var dn=new URLSearchParams(location.search).get("relay")==="1";function hn(e){let t="#"+e+"/"+H(h);location.hash===t?dt():location.hash=t}function dt(){at(),at=()=>{};let[e,t,n]=location.hash.slice(1).split("/");G=sn.some(s=>s[0]===e)?e:"case";let r=ye(t);if(r&&((!r.game||r.same!==$?.same)&&($=null),h=r),p("nav").innerHTML=sn.map(([s,o],a)=>`<a data-goto="${s}" href="#${s}/${H(h)}" ${s===G?'aria-current="page"':""}><small>0${a+1}</small>${o}</a>`).join(""),G==="case"&&er(),G==="repair"&&tr(),G==="study"&&nr(),G==="pair"&&(at=rn({root:J,test:te(h),identity:H(h),room:n,relay:dn,scenario:ct,button:re,call:lt})),t&&!r){let s=document.createElement("p");s.className="warning",s.textContent="That replay code is incomplete. Check the settings below before you continue.",J.prepend(s)}window.scrollTo(0,0),J.focus({preventScroll:!0})}window.addEventListener("hashchange",dt);p(".skip").onclick=e=>{e.preventDefault(),J.focus(),J.scrollIntoView()};dt();})();
