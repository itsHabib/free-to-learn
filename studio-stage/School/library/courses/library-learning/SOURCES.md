# Library learning: sources and scope

This is an original developer course about discovering, evaluating, and using reusable program abstractions. Public primary sources support its core mechanisms; a secondary exploratory review motivates the application discussion. The course uses a small integer-turtle language and three learner-written JavaScript functions to make those concepts inspectable. It does not reproduce a research system or its benchmark results.

## For learners

### Sources

| Source | What the course takes from it | Where to read |
| --- | --- | --- |
| [DreamCoder: Growing generalizable, interpretable knowledge with wake-sleep Bayesian program learning](https://arxiv.org/abs/2006.08381), Ellis et al., arXiv v1, 2020 | Programs as task solutions; symbolic libraries; the tradeoff between solution depth and search breadth; the difference between a library and learned search guidance | “Wake/Sleep Program Learning”; LOGO graphics discussion in “Results” |
| [babble: Learning Better Abstractions with E-Graphs and Anti-Unification](https://arxiv.org/abs/2212.04596), Cao et al., arXiv v1, 2022; POPL 2023 | Least general patterns, repeated-variable relationships, definition and use costs, and learning with supplied equations | §§3–5; limitations in §8 |
| [Top-Down Synthesis for Library Learning](https://arxiv.org/abs/2211.16605), Bowers et al., arXiv v2, 2023; POPL 2023 | Corpus-guided abstraction discovery; the cost of the actual rewritten corpus; careful reading of library-construction speed | §§3, 4.1, 4.4 |
| [Anti-Unification and Library Learning: An Exploratory Review](https://inst.eecs.berkeley.edu/~cs294-260/sp24/projects/erawn/), Eric Rawn, Berkeley CS294-260, Spring 2024 (secondary) | Refactoring and repair as research directions for library learning | “Program Repair” section |

DreamCoder grows a symbolic library and trains a neural recognition model together; the recognition model guides search, so leaving it out changes the experiment. Babble uses an equational theory and e-graphs to expose patterns hidden by syntax, and that theory needs justification in its domain. Stitch searches for abstractions efficiently using corpus information and pruning; its main speedup concerns building the library, with compression used to measure library quality. Rawn's review discusses repair as a direction, not as established performance: a repair changes faulty behavior on purpose, while a refactoring must preserve behavior.

### Choices the course makes

- The turtle starts at `(0, 0)`, heading east, and uses integer moves and quarter-turns, so behavior is exact and no pixel tolerance or floating-point equality enters the lesson.
- Behavior is the **ordered directed segments and the final x, y and heading**. Two programs that draw the same pixels can be unequal under this contract. The debug log and work counters are not behavior.
- Programs are JSON trees. Holes stand for numbers or whole subtrees, and a repeated identical ordered pair shares one hole. This keeps the required implementation free of lambda binding.
- Cost is one unit per operator, numeric value and parameter occurrence. A call costs one for its function name plus its arguments, with no extra charge for the `call` marker. A definition costs one for its name, one per declared parameter, and its body. These are course conventions, not the papers' exact objectives.
- Four separately stored corner programs cost 28 under that convention; one definition costing 9 plus four calls costing 8 gives 17. This is a worked calculation, not a benchmark.
- The worked search regression at candidate 46 against a budget of 80 is an authored illustration. Live results come from the executable search and show their bounds and work counts.
- The supplied search uses a fixed order and bounded call arguments. It implements neither a neural recognition model nor open-ended program synthesis.
- The sequence-flattening example in chapter 5 is a supplied rule with a command-order argument, not an e-graph implementation or a proof from passing examples.

### What you write and what is supplied

You write three functions:

1. `generalize(left, right)`: return a pattern and binding maps that reconstruct both inputs while keeping repeated-pair relationships.
2. `totalCost(definitions, programs)`: account for every library definition and the actual rewritten programs.
3. `sameTrace(left, right)`: compare the contracted behavior, including the final pose and segment order.

The interpreter, drawings, matcher, substitution, rewriter, discovery loop and searcher are supplied. The learner starter and the author demonstration are separate downloads. Writing another searcher, a normalization rule or a stronger abstraction learner is optional.

### What the course does not establish

- human learning, retention or effectiveness;
- reproduction of the papers' algorithms or published speedups;
- reliable transfer to real repair systems or autonomous exploration;
- correctness of arbitrary proposed domain equations;
- general semantic equivalence from finite examples;
- secure remote hosting or authenticated grading of arbitrary learner code.

Passing the finite checks shows agreement with those cases only.

## Notes for reviewers

Source text was checked on 2026-10-02. The machine-readable claim inventory is in `sources.json`; objectives, their kinds and the predicted difficulty per chapter are in `plan.json`.

- DreamCoder informs representation, compression and the search tradeoff; chapter 6 traces its wake, abstraction and dreaming cycle beside the course's fixed enumeration.
- Babble informs the generalization lab, including repeated-variable constraints; chapter 5 adds the supplied sequence-flattening example.
- Rawn's review informs the chapter 7 refactoring-versus-repair discussion and its three authored transformation cases. Learners commit classifications, inspect executed traces and keep their revisions. This is bounded interpretation practice, not evidence of repair capability.
- No paper figure is copied. Prose, diagrams, drawing tasks, questions, feedback and numeric examples are original. Attribution supports conceptual claims and implies neither endorsement nor identical implementations.
- Concept-check answers and demonstration playback are not implementation evidence. Keep first and revised source snapshots, fresh-case results, assistance labels and explanations. Accept behaviorally valid parameter renaming.
- The three papers are sufficient to ground this bounded course: executable representations, structural generalization, complete compression accounting, preservation arguments, search tradeoffs and separate measurements. No private platform documents or workplace material are used.
- An unfamiliar task should challenge the chosen library, not rename a familiar example. Transfer to a new domain needs its own representation, observation contract, cost and independent controls. A useful next evaluation keeps a learner's first attempt, repair and explanation on structural cases they have not just watched being solved.
- No misconception catalog with sourced entries exists for this course (`docs/features/library-learning/misconceptions.md`). Distractors are authored, not sourced; new items prefer computed numeric answers until human learner errors are logged.
