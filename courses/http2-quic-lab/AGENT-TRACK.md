# Build the transport behind a page load

A phone requests a banner and a one-byte headline. The banner is still loading. Can the browser show the headline? You and a coding agent will build a scheduler that makes that decision, then follow the download through a missing packet and a switch from Wi-Fi to cellular.

**First prediction.** The banner needs two pieces. The headline needs one. Both are ready, and the banner goes first. Write down which piece you would send second and what the reader sees as a result. Take that prediction to [the first exercise](agent-track/prompts/rung-01.md).

## Run one exercise

Use Node.js 22.12 or newer and a terminal. Start in the directory containing this guide. The exercises operate on local bytes and recorded events. The tests use Node's built-in runner.

1. Create a folder for your implementation with `mkdir -p work`. If you keep notes there, append each original question, your prediction, help received, observed result and revision. Keep your first attempt.
2. Open the exercise and give your coding agent its **Design request**. Explain your prediction before you ask it to write code. Have the agent write only the requested module under `work/`.
3. Run the command below. Look for lines starting with **your model**. Failures name the first behavior that disagrees with the test. Save a failing input, repair the model, and try the transfer question.

```sh
QUIC_WORK=./work node --test agent-track/test/rung-01.test.mjs
```

Each suite also checks a worked model and confirms that the same assertion rejects a plausible mistake. To inspect the course checks on their own, run the following command. A green run of this command checks the supplied materials. The command above also checks your own file.

```sh
node --test agent-track/test/*.test.mjs
```

## The five builds

| Exercise | What you can decide with its output |
| --- | --- |
| [1. Frame a response](agent-track/prompts/rung-01.md) | When a small file gets a turn beside a large write |
| [2. Fill a hole](agent-track/prompts/rung-02.md) | Which bytes the browser can hand to its reader now |
| [3. Time a second try](agent-track/prompts/rung-03.md) | Which trip a late acknowledgment actually timed |
| [4. Share buffer space](agent-track/prompts/rung-04.md) | Which incoming bytes fit two separate limits |
| [5. Follow the phone](agent-track/prompts/rung-05.md) | When a server has enough evidence to move a download |

**Final handoff.** Give someone who has your checkout a short incident report. Start with equal weights and two banner pieces. The first banner piece goes missing, the headline arrives next, and the phone later changes networks. Compare which bytes TCP and QUIC can release before the first piece returns. Then replay with only the second banner piece missing. Does the headline still face a gap in front of it? Include the frame order, the bytes released before recovery, the packet number whose trip you timed, both byte limits after a read, and the first event that permits the path change. For each claim, give the exact inputs you chose, what you predicted, and the observed trace. Include the command and working directory that reproduce that trace. If you used a test, name it and include any new fixture or test file so your reader can run it. Ask your reader to change one event and predict which claims still hold.

Once you have a result of your own, compare it with the [worked modules](agent-track/src/reference/) and [mistaken drafts](agent-track/src/traps/). Each exercise names the protocol rules and the simplifications its tests assume.
