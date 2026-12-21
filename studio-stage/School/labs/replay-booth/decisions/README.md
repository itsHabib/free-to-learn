# The missing reply

A runner asks the scorer to add 10 points for Ari’s race win. No reply
comes back, so the runner asks again. Could one win add 20 points?
Find the first wrong decision and change how the scorer replies.

Open [The missing reply](../reply/index.html) in the extracted folder.
Start with a sample race. The runner labels the request `A1` and keeps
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
In **Jumps**, raise B’s upward speed to 3.45 m/s. Save a new cup.
Which request changed while every paddle stroke stayed the same?

### Trade a replay

In the full school, open **Start.html**. Choose **Course map**, then
**Play it twice**. Under **Give a friend this exact replay**, copy the
ten characters starting with `OWL1-`. Enter them in The missing reply.

One partner records the runner’s requests and the replies that arrive.
The other records the scorer’s awards and replies. Compare the same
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
a folder. Put `1`, `2`, `3` or `none` between the quotes in `guess`.
Save the file. In a terminal in that folder run

```sh
python3 missing_reply.py
```

On Windows with the Python launcher, use `py -3 missing_reply.py`.
To try a partner’s code, change `replay_code` near the top.

Find `retry_receipt`. Will it work after Bo earns an award? Set
`works_late` to `yes` or `no` and run again. Change the return line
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
