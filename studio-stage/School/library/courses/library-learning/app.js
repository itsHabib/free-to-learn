(() => {
  // content.mjs
  var course = {
    title: "Library learning",
    subtitle: "Find repeated code, turn it into functions, and measure whether they help.",
    units: [
      {
        id: "programs",
        // The order the chapter renders in: paragraphs, chunk items, labs and the chapter check (S-3, S-13).
        // sequencing-01: solve a sibling repeat and pose before asking the learner to trace them.
        layout: ["p1", "item:primitive-or-learned", "p2", "notation", "repeat-worked", "item:tree-reading", "p3", "worked", "item:pose-trace", "p4", "item:contract-pair", "p5", "lab", "check"],
        repeatWorked: {
          title: "Count executed moves",
          code: `seq(move(1), repeat(2, seq(move(2), turn(1))), move(4))

first move:  1
repeat body: 1 move × 2 repetitions = 2
last move:   1
total:       1 + 2 + 1 = 4 moves`,
          explanation: "Only move draws segments; turn rotates the cursor without adding a move. Each move inside repeat executes once per iteration."
        },
        needs: "Needs: no earlier chapter. Start here.",
        primer: "Start here if you have never seen this drawing language. A cursor sits on a grid of whole-number points; it starts at (0, 0), the centre, facing east (right). Four built-in commands steer it: move(n) draws a line n squares forward, turn(n) turns left n quarter-turns (90° each), seq(...) runs the commands inside it in order, and repeat(n, ...) runs the commands inside it n times. Real drawings repeat the same few steps many times, so this course asks when it pays to pull a repeated pattern out into one reusable helper.",
        title: "Draw with a program",
        kicker: "01 · Representation",
        lead: "Predict where seq(move(2), repeat(2, turn(1)), move(2)) ends from (0, 0) facing east. Intuition guesses (4, 0) or zero distance. Running it finishes at (0, 0) facing west with two overlapping segments. Here you trace programs and separate primitives (built-in starting commands) from learned functions.",
        paragraphs: [
          "Four supplied primitives (built-in starting commands) drive the turtle (drawing cursor). Each takes arguments (inputs inside parentheses): move(n) draws n units forward, turn(n) turns left n quarter-turns, seq(...) runs its inner steps (the commands inside its parentheses) in order, and repeat(n, body) runs body n times. Those two left turns spin east to west, so the second move(2) retraces back to (0, 0). When a library-learning program extracts a shared pattern from solved example drawings into a library, that definition is a learned abstraction. Renaming a primitive by hand is not.",
          "Nested arrays form an abstract syntax tree (AST): the commands and arguments the interpreter (the runner) executes. Call notation writes the same tree as seq(...), move(...), and turn(...). A command’s inner steps are called its children. Below, seq groups its children and runs them from left to right. Count executed moves by multiplying each repeat count by the moves inside its body.",
          "The turtle begins at (0, 0) facing east. Headings 0, 1, 2, and 3 mean east, north, west, and south, with positive y pointing north. turn(n) adds n left quarter-turns and wraps back to 0 after 3: from east, turn(1) faces north, turn(3) faces south, and turn(4) faces east again. Every move records a directed segment using positive integer distances and stops after 400 primitive steps. Execution returns the ordered segments plus the final pose (position and heading).",
          "A contract lists what two programs must share to count as equal. Ours compares the ordered segments and the final pose: x, y, and heading. Two paths can paint the same pixels while splitting a straight line into different segment counts or finishing with different headings. Because later commands continue from that final pose, the contract treats both differences as observable.",
          "Before running the supplied example below, predict the endpoint of its last move. If the trace disagrees, check the heading right after each turn, then add the displacement along that direction. This demonstration interpreter generates outputs for inspection; later your project implements a behavior comparator from them."
        ],
        worked: {
          title: "A corner has an endpoint and a heading",
          code: `['seq', ['move', 3], ['turn', 1], ['move', 2]]

start:    (0, 0), east
segment:  (0, 0) → (3, 0)
turn:     north
segment:  (3, 0) → (3, 2)
finish:   (3, 2), heading 1`,
          explanation: "The turn rotates the cursor in place without adding a segment. Recording final heading matters because appending another corner from this finish draws north, not east."
        },
        takeaways: [
          "The AST describes a program; executing it produces observable behavior.",
          "The starting language is supplied. Discovered definitions must be derived from a collection of example programs.",
          "Ordered segments and final pose define equality for this course."
        ],
        // Two authored versions per check. A miss offers the other version as a fresh retry.
        // Attempts store the version id; attempts without one belong to an earlier build's question.
        quiz: [
          {
            id: "pose-left",
            prompt: "Starting at (0, 0), heading east, run move(2), turn(1), move(1). Which final pose should you record?",
            options: [
              { id: "east", text: "(3, 0), heading east" },
              { id: "north", text: "(2, 1), heading north" },
              { id: "south", text: "(2, −1), heading south" }
            ],
            correct: "north",
            pointer: 3,
            feedback: {
              east: "This keeps the first heading for the second move. After the turn you are still at (2, 0) but face north, so move(1) changes y, not x.",
              north: "move(2) reaches (2, 0); turn(1) faces north; move(1) adds 1 to y. Record the heading with the position.",
              south: "This turns right. turn(1) is one left quarter-turn, and positive y points north, so from east you face north."
            }
          },
          {
            id: "pose-three-turns",
            prompt: "Starting at (0, 0), heading east, run move(3), turn(3), move(2). Which final pose should you record?",
            options: [
              { id: "north", text: "(3, 2), heading north" },
              { id: "east", text: "(5, 0), heading east" },
              { id: "south", text: "(3, −2), heading south" }
            ],
            correct: "south",
            pointer: 2,
            feedback: {
              north: "This treats turn(3) as one left quarter-turn. It is three: from east, that is north, west, then south, so the last move lowers y.",
              east: "This skips the turn. turn(3) changes the heading before the last move, so move(2) changes y, not x.",
              south: "move(3) reaches (3, 0); three left quarter-turns face south; move(2) ends at (3, −2)."
            }
          }
        ],
        sources: ["dreamcoder"]
      },
      {
        id: "search",
        // The order the chapter renders in: paragraphs, chunk items, labs and the chapter check (S-3, S-13).
        layout: ["p1", "bfs-worked", "item:bfs-count", "p2", "item:bound-meaning", "p3", "item:branching-count", "p4", "counting", "item:steps-count", "p5", "lab", "worked", "check"],
        bfsWorked: {
          title: "Count a breadth-first search",
          code: `2 available actions, sequences of at most 2 actions

length 0: 1 empty program
length 1: 2 programs
length 2: 2 × 2 = 4 programs
through length 2: 1 + 2 + 4 = 7 candidates`,
          explanation: "Each of the two positions can hold either action, giving 2 × 2 = 4 length-2 programs. Breadth-first search tests length 0 (the empty program) and length 1 first, stopping early if it finds a match."
        },
        needs: "Needs chapter 1: move, turn, seq, program trees (ASTs) and the segments-and-pose contract.",
        title: "Finding a program",
        kicker: "02 · Bounded search",
        lead: "Adding a shortcut function can make a target slower to find. Each learned call shortens matching programs, yet multiplies choices at every position in the search. Count candidates up front, then predict which of two libraries tests fewer before running both.",
        paragraphs: [
          "A synthesis task gives a target behavior and asks a searcher to find a matching AST. Using move(1), move(2), turn(1), and turn(3), breadth-first enumeration tests shorter sequences before longer ones. It checks candidates against the target behavior contract without inspecting the target AST.",
          "A budget caps how many candidate programs the searcher evaluates. A depth bound caps sequence length. Hitting either cap proves only that this bounded run found no solution; a larger cap or different search order can still succeed.",
          "Replacing primitives with a reusable corner call can pull one target forward in the search stream. At the same time, every new call becomes an extra branch at every sequence position. Parameterized calls add one branch per allowed argument combination.",
          "Track evaluated candidates separately from executed primitive steps. Expanding library calls and repeat loops means one candidate can run many primitive moves and turns. Elapsed wall time depends on machine load, so compare candidate and step counts directly.",
          "Lock in your prediction for which library tests fewer candidates before running the lab. Keep the budget, depth bound, contract, and search order fixed across both runs. When a prediction misses, trace whether a shorter call path or extra branching moved the match."
        ],
        worked: {
          title: "A shorter route can come with more branches",
          code: `Illustration: flat sequences of exactly 3 actions

4 available actions: 4 × 4 × 4 = 64 sequences
5 available actions: 5 × 5 × 5 = 125 sequences

primitive route: move(2), turn(1), move(2)
library route:   corner(2)`,
          explanation: "These fixed-length counts show the branching tradeoff rather than a live lab run. Adding corner(2) shortens one solution to one step while nearly doubling three-action combinations from 64 to 125."
        },
        takeaways: [
          "A bounded search failure is evidence about that run and its limits.",
          "A library changes both solution length and branching.",
          "Compare candidate evaluations separately from expanded execution work."
        ],
        quiz: [
          {
            id: "first-match-rank",
            prompt: "A search with budget 50 and depth bound 5 evaluates all 50 candidate programs without finding the target. You know a 3-action solution; in this enumeration order it is candidate 70, and no earlier candidate matches. You rerun with budget 100 and change nothing else. What happens?",
            options: [
              { id: "seventy", text: "It finds the target and stops after 70 candidates." },
              { id: "hundred", text: "It finds the target after using all 100 candidates." },
              { id: "resume", text: "It picks up at 51 and stops after 20 more candidates." }
            ],
            correct: "seventy",
            pointer: 2,
            feedback: {
              seventy: "The budget of 50 ended the first run before candidate 70. With 100, the searcher reaches the solution at 70 and stops there.",
              hundred: "The searcher stops at the first match. A budget is a ceiling, not a quota, so candidate 70 ends the run.",
              resume: "Each run starts again from the first candidate; nothing carries over from the budget-50 run. The rerun reaches your solution at candidate 70 and stops there."
            }
          },
          {
            id: "depth-bound-reason",
            prompt: "A search with depth bound 3 and budget 5000 evaluates every sequence of up to 3 actions and does not find the target. Your hand solution uses 4 actions. You rerun with budget 50000 and the same depth bound. What happens?",
            options: [
              { id: "budget", text: "It finds your solution; ten times the budget reaches it." },
              { id: "too-few", text: "It fails again; 50000 candidates are still too few." },
              { id: "depth", text: "It fails again; depth 3 excludes your 4-action solution." }
            ],
            correct: "depth",
            pointer: 2,
            feedback: {
              budget: "The first run ran out of sequences, not budget: it tested every sequence of up to 3 actions. More budget cannot add a fourth action.",
              "too-few": "It does fail again, but not for lack of budget: the first run already tested every sequence of up to 3 actions. Only a depth bound of 4 or more can reach your solution.",
              depth: "Every sequence of up to 3 actions was already tested. Only a depth bound of 4 or more can reach your solution."
            }
          }
        ],
        sources: ["dreamcoder", "stitch"]
      },
      {
        id: "patterns",
        // The order the chapter renders in: paragraphs, chunk items, labs and the chapter check (S-3, S-13).
        layout: ["p1", "item:substitute-pose", "p2", "lab", "item:second-pair", "p3", "p4", "item:parameter-count", "p5", "worked", "code", "p6", "check"],
        needs: "Needs chapter 1: program trees (ASTs) and their commands.",
        title: "Discovering shared structure",
        kicker: "03 · Anti-unification",
        lead: "Two corners of size 3 and 7 share the exact same shape. Anti-unification extracts that common tree and replaces differing values with parameters. Predict which values stay linked, then write generalize.",
        paragraphs: [
          "A pattern is an AST holding parameter holes like {param: 'p0'}, written as move(p0) in call form. Bindings map each hole name to a number or subtree, and substitution fills those holes back in. Substituting leftBindings must reconstruct the left input; substituting rightBindings must reconstruct the right input.",
          "Anti-unification keeps matching nodes and introduces holes where subtrees differ. Same operator and child count? Keep the operator and recurse on each child pair. Different operator or child count? Replace both subtrees with a single hole. Holes stand in for arguments or subtrees, never bare operator names.",
          "Repeated differences must stay linked. When the same ordered pair (3, 4) appears at two sites, reuse the same parameter so both sites vary together. Giving each site its own hole still reconstructs both inputs, yet throws away their equality link. Reversed pairs like (4, 3) are distinct and keep separate holes.",
          "This comparison yields the least general common pattern for those two trees, up to parameter renaming. Names like p0 or width are labels; the tree shape and shared bindings are what matter. Structural matching never guesses human intent or promises the link holds on future tasks.",
          "Write generalize in the lab to return the pattern and both binding maps. Start from equal leaves, then single differences, then repeated ordered pairs. Check failed tests by verifying whether substitution reconstructs both inputs and whether identical difference pairs share one hole.",
          "Scanning pairs of subtrees across a solved corpus produces candidate abstractions, turning each hole into a function parameter. For example, seq(move(p0), turn(1), move(p0)) becomes corner(p0). Structural candidates can still bloat total size, so the next chapter prices each one before adding it."
        ],
        worked: {
          title: "One parameter, two uses",
          code: `A, the left input:  ['seq', ['move', 3], ['turn', 1], ['move', 3]]
B, the right input: ['seq', ['move', 4], ['turn', 1], ['move', 4]]

pattern:
['seq', ['move', {param:'p0'}], ['turn', 1], ['move', {param:'p0'}]]

A bindings (leftBindings):  {p0:3}
B bindings (rightBindings): {p0:4}`,
          explanation: "Both move sites hold the ordered pair (3, 4), so one parameter p0 fills both while turn(1) stays fixed. Using two parameters would erase the equal-leg constraint."
        },
        takeaways: [
          "A pattern and its bindings must reconstruct each original input.",
          "Repeated identical ordered pairs share a parameter.",
          "A structurally justified candidate still needs an economic and behavioral check."
        ],
        quiz: [
          {
            id: "equal-tail",
            prompt: "Compare seq(move(4), turn(1), move(1)) with seq(move(7), turn(1), move(1)). Which is the least general pattern that reconstructs both?",
            options: [
              { id: "shared", text: "seq(move(p0), turn(1), move(p0))" },
              { id: "two", text: "seq(move(p0), turn(1), move(p1))" },
              { id: "one", text: "seq(move(p0), turn(1), move(1))" }
            ],
            correct: "one",
            pointer: 2,
            feedback: {
              shared: "Reusing p0 would make the first program end with move(4), not move(1). The last moves are equal, so they stay concrete.",
              two: "This reconstructs both, but the last moves are equal (1 and 1). A hole there makes the pattern more general than needed.",
              one: "Only the first move differs, as the pair (4, 7). The equal turn and last move stay concrete."
            }
          },
          {
            id: "repeat-pair",
            prompt: "Compare seq(move(4), move(3), move(4)) with seq(move(6), move(8), move(6)). Which pattern keeps the strongest shared relationship and still reconstructs both?",
            options: [
              { id: "all-shared", text: "seq(move(p0), move(p0), move(p0))" },
              { id: "linked", text: "seq(move(p0), move(p1), move(p0))" },
              { id: "independent", text: "seq(move(p0), move(p1), move(p2))" }
            ],
            correct: "linked",
            pointer: 3,
            feedback: {
              "all-shared": "The middle pair is (3, 8), not (4, 6). One p0 cannot give the first program both 4 and 3.",
              linked: "The pair (4, 6) occurs twice and shares p0; the pair (3, 8) occurs once and gets p1.",
              independent: "This reconstructs both but treats the first and last moves as unrelated. They share the pair (4, 6), so give them one parameter."
            }
          }
        ],
        sources: ["babble", "stitch"]
      },
      {
        id: "cost",
        // The order the chapter renders in: paragraphs, chunk items, labs and the chapter check (S-3, S-13).
        layout: ["p1", "p2", "item:program-cost", "p3", "item:definition-cost", "worked", "p4", "lab", "p5", "item:match-subtree", "p6", "p7", "code", "check"],
        needs: "Needs chapter 3: patterns, parameters and definitions.",
        title: "Choosing what belongs in the library",
        kicker: "04 · Compression",
        lead: "Extracting a repeated corner shrinks calling programs, yet adds a stored definition to the library. Price the definition and every call together to decide whether total size drops or grows.",
        paragraphs: [
          "Replacing repeated subtrees with corner(size) shortens each calling program while adding one definition to the library. We compare total description length before and after: all definitions plus all rewritten programs. Each definition is charged once; every call and its arguments are charged wherever they appear.",
          "Node cost counts AST nodes so you can check every total by hand. Charge 1 per operator, 1 per numeric argument, and 1 per parameter use. A seq adds 1 plus its children; a repeat adds 1 plus its count and body. A call charges 1 for the function name plus its arguments, omitting the array's 'call' tag.",
          "A definition costs 1 for its name, 1 per declared parameter, and the node cost of its body (which also counts parameter uses inside the body). A library maps each function name to its parameters and body. totalCost(definitions, programs) adds every definition cost once plus every rewritten program cost.",
          "Savings equal original corpus cost minus the new total (definitions plus rewritten programs). Positive savings indicate compression; search speed is tested separately in chapter 6. Tiny patterns or helpers used only once often cost more to define than they save, giving negative savings that reject the candidate.",
          "To rewrite a program, match a definition body node by node against a candidate subtree. Fixed operators and numbers must match verbatim, and repeated parameters must bind the same value at every site. For jog(d) = seq(move(d), turn(3)), seq(move(6), turn(3)) binds d = 6 and becomes jog(6); seq(move(6), turn(1)) fails.",
          "Measure savings on the actual rewritten corpus, not hypothetical match counts. Parent and child matches can overlap, where rewriting the outer tree eliminates the inner match. Our rewriter walks top-down without overlaps and scores the rewritten trees; later extractions can call earlier definitions.",
          "Implement totalCost in the lab, then verify it on zero-parameter helpers, repeated parameter uses, repeats, and calls with arguments. Too small a total usually means missing the library definitions; too large a total usually means charging definitions repeatedly or counting the call marker."
        ],
        worked: {
          title: "Five zigzags repay one definition",
          code: `zig(p0) = seq(move(p0), turn(3), move(p0), turn(1))

body:       1 + 2 + 2 + 2 + 2 = 9
definition: 1 name + 1 parameter + 9 body = 11
one call:   1 name + 1 argument = 2

five original zigzag programs: 5 × 9 = 45
five rewritten calls:          5 × 2 = 10
complete representation:       11 + 10 = 21
savings:                       45 − 21 = 24`,
          explanation: "Across five programs, zig saves 24 cost units even after paying 11 for its definition. On a single program, zig costs 11 + 2 = 13 against the original 9, which would increase size by 4."
        },
        takeaways: [
          "Count definitions, parameter declarations, bodies, calls, and arguments.",
          "Compute savings from a concrete rewritten corpus with no overlapping replacements.",
          "Compression and search performance are separate measurements."
        ],
        quiz: [
          {
            id: "hop-two-programs",
            prompt: "Your corpus has two programs: seq(move(3), turn(1)) and seq(move(4), turn(3)). The candidate abstraction is hop(a, b) = seq(move(a), turn(b)), and each program becomes one call. What is the complete new total, and should you keep hop?",
            options: [
              { id: "calls", text: "6 units; keep hop" },
              { id: "definition", text: "8 units; keep hop" },
              { id: "complete", text: "14 units; drop hop" },
              { id: "no-declarations", text: "12 units; drop hop" }
            ],
            correct: "complete",
            pointer: 3,
            feedback: {
              calls: "6 counts only the two calls, at 3 each. The definition of hop is stored too, once.",
              definition: "8 is the definition alone. Each program still stores a call costing 3.",
              complete: "The definition costs 1 + 2 + 5 = 8 and the two calls cost 3 each, so 14. The original programs cost 10, so hop adds 4: drop it.",
              "no-declarations": "12 leaves out hop’s two declared parameters. A definition costs 1 for its name, 1 per parameter, plus its body."
            }
          },
          {
            id: "box-three-programs",
            prompt: "Your corpus has three programs, each repeat(2, seq(move(n), turn(1), move(n), turn(1))) with n = 1, 2 and 3. The candidate is box(n) with that body. After rewriting each program as one call, what is the complete new total, and should you keep box?",
            options: [
              { id: "calls", text: "6 units; keep box" },
              { id: "complete", text: "19 units; keep box" },
              { id: "no-declarations", text: "18 units; keep box" },
              { id: "original", text: "33 units; drop box" }
            ],
            correct: "complete",
            pointer: 3,
            feedback: {
              calls: "6 counts only the three calls, at 2 each. The definition of box is stored too, once.",
              complete: "The body costs 11 and the definition 1 + 1 + 11 = 13. Three calls add 6, so 19 against the original 33: keep box.",
              "no-declarations": "18 leaves out box’s declared parameter. A definition costs 1 for its name, 1 per parameter, plus its body.",
              original: "33 is the cost of the original programs. The new total is the definition once plus the three rewritten calls."
            }
          }
        ],
        sources: ["dreamcoder", "babble", "stitch"]
      },
      {
        id: "semantics",
        // The order the chapter renders in: paragraphs, chunk items, labs and the chapter check (S-3, S-13).
        layout: ["p1", "item:equality-kind", "lab", "p2", "p3", "p4", "item:sound-rule", "p5", "research", "item:flatten-pattern", "worked", "p6", "code", "check"],
        needs: "Needs chapter 1 for the segments-and-pose contract and chapter 3 for definitions and calls.",
        title: "Preserving behavior",
        kicker: "05 · Equivalence",
        lead: "Two programs can paint the exact same picture yet diverge when another move follows. Decide whether one can safely replace the other, then write sameTrace.",
        paragraphs: [
          "Structural equality compares AST nodes; behavioral equality compares executed traces (ordered segments plus final pose). Expanding a call like corner(2) substitutes its argument into the definition body to produce seq(move(2), turn(1), move(2)). Showing that an extracted call expands back to the matched subtree proves structural preservation, regardless of what pixels appear.",
          "Different ASTs can still share identical behavior: seq(move(1)) behaves like move(1), and repeat(2, move(1)) behaves like seq(move(1), move(1)). By contrast, move(2) records one segment while seq(move(1), move(1)) records two. Same picture, different segment list, so our contract marks them unequal.",
          "Your sameTrace function compares two completed interpreter results. Check segment array length, every segment coordinate in order, and final x, y, and heading. Ignore incidental fields like steps, trace logs, or timing counters so implementation details never leak into behavioral equality.",
          "Any algebraic rewrite rule needs justification across every program it matches. Flattening nested sequences preserves command order and trace, whereas reordering moves and turns usually breaks it. Finite tests can catch bad rules, while exact substitution justifies expanding or folding library calls.",
          "Babble finds hidden patterns across differing syntax by applying domain equations inside an e-graph (a compact store of equivalent expressions). Those equations still depend on domain soundness: an e-graph stores asserted equalities without proving them.",
          "Implement sameTrace and test it against flipped headings, split segments, reordered segments, and altered step counters. In your final writeup, explain why extraction preserves behavior and note what cases your tests leave uncovered."
        ],
        worked: {
          title: "The same line, a different continuation",
          code: `A: ['seq', ['move', 3], ['turn', 3]]
B: ['move', 3]

A segments: [(0,0) → (3,0)]   final: (3,0), south
B segments: [(0,0) → (3,0)]   final: (3,0), east

Append move(2):
A continues to (3,−2)
B continues to (5,0)`,
          explanation: "Both draw one line to (3, 0), hiding the difference in final heading until move(2) runs. They are unequal under the course contract; checking only endpoints misses the divergence."
        },
        research: {
          title: "When a sound equation reveals a pattern",
          code: `Supplied equation:
seq(seq(a, b), c) = seq(a, b, c)

A = seq(seq(move(2), turn(1)), move(2))
B = seq(move(5), turn(1), move(5))

Literal comparison: p0 (the whole tree)
Flatten A, then compare:
seq(move(p0), turn(1), move(p0))
A: p0 = 2; B: p0 = 5`,
          explanation: "Flattening regroups seq without changing command order, segments, or final pose, revealing the shared corner pattern (2, 5). Babble searches across such equivalent forms in an e-graph, though every rule still requires a semantic justification beyond these two examples."
        },
        takeaways: [
          "Exact expansion of a call can justify a local extraction structurally.",
          "Behavioral equality depends on the observations included in its contract.",
          "Supplied rewrite rules require domain justification; passing examples is narrower evidence."
        ],
        quiz: [
          {
            id: "split-and-clock",
            prompt: "Three completed results. P: one segment (0, 0) → (3, 0), final (3, 0) facing east, elapsedMs 4. Q: the same segment and final pose, elapsedMs 9. R: segments (0, 0) → (1, 0) and (1, 0) → (3, 0), final (3, 0) facing east, elapsedMs 4. What should sameTrace(P, Q) and then sameTrace(P, R) return?",
            options: [
              { id: "true-false", text: "true, then false" },
              { id: "false-false", text: "false, then false" },
              { id: "true-true", text: "true, then true" },
              { id: "false-true", text: "false, then true" }
            ],
            correct: "true-false",
            pointer: 3,
            feedback: {
              "true-false": "P and Q differ only in elapsedMs, which the contract does not compare. P and R differ in their segments: one against two.",
              "false-false": "elapsedMs is outside the contract, which compares only ordered segments and final x, y and heading. P and Q agree on all of those.",
              "true-true": "R splits the line into two segments. The contract compares ordered segments, so one segment and two differ even on the same line.",
              "false-true": "Both verdicts are reversed: elapsedMs is outside the contract, and the segment split is inside it."
            }
          },
          {
            id: "heading-and-cache",
            prompt: "Three completed results. P: one segment (0, 0) → (0, 2), final (0, 2) facing north, cacheHits 0. Q: the same segment, final (0, 2) facing west, cacheHits 0. R: the same segment and final pose as P, cacheHits 5. What should sameTrace(P, Q) and then sameTrace(P, R) return?",
            options: [
              { id: "true-false", text: "true, then false" },
              { id: "false-false", text: "false, then false" },
              { id: "true-true", text: "true, then true" },
              { id: "false-true", text: "false, then true" }
            ],
            correct: "false-true",
            pointer: 3,
            feedback: {
              "true-false": "Both verdicts are reversed: the final heading is inside the contract, and cacheHits is outside it.",
              "false-false": "cacheHits is outside the contract. P and R agree on every ordered segment and on the final x, y and heading.",
              "true-true": "P and Q draw the same segment but finish facing different ways. Final heading is part of the contract.",
              "false-true": "P and Q differ in final heading, which the contract compares. P and R differ only in cacheHits, which it ignores."
            }
          }
        ],
        sources: ["babble", "stitch"]
      },
      {
        id: "transfer",
        // The order the chapter renders in: paragraphs, chunk items, labs and the chapter check (S-3, S-13).
        layout: ["p1", "p2", "item:generator-reach", "p3", "lab", "p4", "item:capped-baseline", "worked", "p5", "research", "item:cycle-phase", "p6", "check"],
        needs: "Needs chapter 2 for bounded search and chapter 4 for compression savings.",
        title: "Testing a library on unfamiliar tasks",
        kicker: "06 · Transfer and failure",
        lead: "A helper that shrinks existing programs can make an unfamiliar target harder to find. Pick a library for each of three fresh tasks and compare the search counts.",
        paragraphs: [
          "A training corpus measures reuse on solved programs. A transfer task tests whether a frozen library helps solve a brand-new problem. Lock in the library before inspecting the target outcome.",
          "Transfer tests probe new arguments, new combinations, or unfamiliar shapes. Because our searcher only plugs arguments 1, 2, and 3 into calls, a missing solution using 5 reflects generator bounds rather than failed library learning.",
          "In the lab, pick primitives-only or primitives plus stair for each job and predict evaluated candidates. Both searches run with budget 80 and depth bound 5, reporting solved status, candidate count, and primitive steps. Only exact contract matches count.",
          "Negative transfer happens when an added helper slows search on a new task. Extra library calls widen branching ahead of short primitive programs, so a library can compress training code while hurting fresh search. Keep losing runs and diagnose the branching mechanism.",
          "DreamCoder pairs a learned library with a neural recognition model that guides search order; our fixed enumerator isolates library effects alone. Stitch speeds up finding compressive abstractions, which is distinct from speeding up downstream synthesis.",
          "When a prediction misses, compare your recorded guess against the measured candidate and step counts. State one cause, change one choice, and re-run; one successful task does not prove broad generalization."
        ],
        worked: {
          title: "An authored outcome to diagnose",
          code: `Illustrative comparison; these are not live measurements.

training corpus savings: +11 cost units
fresh target, budget:    80 evaluated candidates

primitive-only:          solved at candidate 46
with learned calls:     unsolved after candidate 80

question: Did compression succeed? Did this search improve?`,
          explanation: "Compression succeeded (+11 cost units), yet the fresh bounded search failed by candidate 80. Inspect added branching and action ordering before changing the library, rather than generalizing from one target.",
          measures: [{ savings: 11, solved: !1 }, { savings: 0, solved: !0 }]
        },
        research: {
          title: "Two things can improve between searches",
          code: `Wake:
  tasks + library + recognition model → solved programs
Sleep / abstraction:
  solved programs → revised library
Sleep / dreaming:
  replayed solutions + sampled programs → train recognition model
Next wake:
  revised library + updated guidance → search again`,
          explanation: "DreamCoder alternates wake search with two sleep phases: abstraction compresses solved programs into library functions, while dreaming trains a recognition model on replayed and sampled tasks to rank future candidates. Our fixed enumerator holds search order constant to measure library effects alone.",
          // S-34, H-6: drawn as a loop of labeled boxes; the cycle-phase item depends on it.
          cycle: [
            { name: "Wake", changes: "searches for solutions", passes: "solved programs" },
            { name: "Abstraction (sleep)", changes: "revises the library", passes: "revised library" },
            { name: "Dreaming (sleep)", changes: "trains the model", passes: "updated library and model" }
          ]
        },
        takeaways: [
          "Freeze the library and prediction before seeing a fresh outcome.",
          "Separate training compression, library-construction work, and later synthesis work.",
          "A harmful learned library is an informative result to explain and preserve."
        ],
        quiz: [
          {
            id: "search-up-size-down",
            prompt: "Library M makes the training corpus 3 cost units larger (savings −3). On a fresh target with budget 80, primitives-only search is unsolved after 80 candidates, while search with M solves it at candidate 20. Which claim do these data support?",
            measures: [{ savings: -3, solved: !0 }, { savings: 0, solved: !1 }],
            options: [
              { id: "miscount", text: "M’s savings must be miscounted, since its search improved." },
              { id: "mirror", text: "M helped this search while storing the corpus less compactly." },
              { id: "universal", text: "M will help search on every unfamiliar drawing target." }
            ],
            correct: "mirror",
            pointer: 4,
            feedback: {
              miscount: "Savings and search effort measure different things, so one cannot audit the other. A library can add stored size and still put a useful call early in the search.",
              mirror: "Search improved on this target (20 against more than 80) while savings fell below zero. Report both, with their conditions.",
              universal: "One fresh target cannot support a claim about every target. Test targets that do and do not use M’s structure."
            }
          },
          {
            id: "both-favor-x",
            prompt: "Library X saves 6 cost units on the training corpus; library Y saves 1. On one fresh target with budget 80, search with X solves it at candidate 20, while search with Y is unsolved after 80 candidates. Which claim do these data support?",
            measures: [{ savings: 6, solved: !0 }, { savings: 1, solved: !1 }],
            options: [
              { id: "cause", text: "X’s larger saving caused its faster search on this target." },
              { id: "both", text: "X did better on both measures, on this one target." },
              { id: "always", text: "X will beat Y on every fresh target, since it saves more." }
            ],
            correct: "both",
            pointer: 4,
            feedback: {
              cause: "Both measures favor X here, but they measure different things: stored size and search effort on one target. Two results that agree do not show that one caused the other.",
              both: "X stores the corpus more compactly (6 against 1) and reached this target within the budget (20 against more than 80). Report both results; neither explains the other.",
              always: "One fresh target cannot support a claim about every target, and a larger saving does not predict search. Test targets that do and do not use X’s structure."
            }
          }
        ],
        sources: ["dreamcoder", "babble", "stitch"]
      },
      {
        id: "project",
        // The order the chapter renders in: paragraphs, chunk items, labs and the chapter check (S-3, S-13).
        // IC-17 (practice-02): the fresh-checks paragraph belongs to the routes section, whose project checker follows it.
        layout: ["h:The four parts of this chapter", "p1", "h:Two project routes", "p2", "p4", "routes", "h:Build an evidence record", "p3", "item:over-general", "worked", "evidence", "h:Refactoring, repair and the classification cases", "p6", "workshop", "h:Optional: transfer the design to another domain", "p5", "design", "check"],
        needs: "Needs chapters 1 to 6. Each project route below names the chapters it builds on.",
        title: "Build and defend a small library learner",
        kicker: "07 · Engineering project",
        lead: "Decide whether adding a helper shrinks a drawing corpus without changing behavior. Connect your generalize, totalCost, and sameTrace code, inspect the measured tradeoffs, and test on a changed problem.",
        paragraphs: [
          "The route and the classification cases are required, and code checks them; the evidence record and optional transfer design are saved for review without grading. Your exported notebook stores your code, predictions, and revisions. The browser decision route selects and rewrites a library directly; the downloadable project connects your generalize(left, right), totalCost(definitions, programs), and sameTrace(left, right) functions while crediting the supplied interpreter and searcher.",
          "For Route B, download the starter project, fill in the TODO functions, and run its local test suite. Keep your own lab snapshots and outcomes separate from the author demonstration, which is provided solely for inspection.",
          "Build your evidence record around one accepted helper and one rejected candidate. Include source examples, bindings, rewritten trees, node-cost totals, sameTrace checks, and a fixed-budget fresh search showing candidate counts separately from primitive steps.",
          "Run the fresh lab checks after committing your first solution, logging any hints used alongside earlier attempts. Verify independent holes, repeated holes, nested calls, and final-heading differences, then identify a counterexample your suite would miss.",
          "Optionally transfer the learner architecture to text edits, arithmetic expressions, or deterministic repair commands. Specify the primitives, corpus, candidate helper, equality contract, cost model, and a fresh target, stating exactly which side effects or outputs the contract preserves.",
          "Eric Rawn’s review explores how library learning applies to refactoring versus program repair. Refactoring preserves existing behavior under the contract; repair fixes failing behavior to satisfy a specification, which an equality check against the buggy code would reject. Classify each case below after inspecting its trace."
        ],
        worked: {
          title: "A reviewable claim",
          code: `Claim: this abstraction is useful for this workload.

Attach:
  source programs and reconstructed bindings
  learner generalize / totalCost / sameTrace code
  original cost, definition cost, rewritten cost
  behavior contract and a rejected counterexample
  frozen library, search bounds, fresh target
  actual candidate and primitive-step counts
  first attempt, assistance, repair, remaining limits`,
          explanation: "Each item grounds a separate part of the claim: origin, code, cost accounting, behavioral check, and fresh search effort, leaving unsupported generalizations open."
        },
        takeaways: [
          "Export your notebook: it keeps your first and revised attempts for all three functions.",
          "A defensible result includes a rejected abstraction or a failed transfer case.",
          "Optionally, transfer the method by specifying another domain’s representation, contract, and workload."
        ],
        quiz: [
          {
            id: "two-gaps-named",
            prompt: "Record 1: rewritten programs cost 12 (originals 20); sameTrace is true for all 4 programs; a fresh target is solved at candidate 15 instead of 40. Record 2: definition 9 + rewritten programs 12 = 21 (originals 28); sameTrace is true for all 4 programs; no fresh target was tried. Of definition cost, behavior check and fresh-target comparison, which does each record lack?",
            options: [
              { id: "swapped", text: "1 lacks a fresh-target comparison; 2 lacks its definition cost." },
              { id: "gaps", text: "1 lacks its definition cost; 2 lacks a fresh-target comparison." },
              { id: "behavior", text: "1 lacks none of them; 2 lacks a behavior check on its programs." },
              { id: "nothing", text: "Neither lacks one; both report smaller programs and checks." }
            ],
            correct: "gaps",
            pointer: 3,
            feedback: {
              swapped: "This reverses them. Record 1 already reports a fresh target but prices only the rewritten programs; record 2 includes the definition but tries no fresh target.",
              gaps: "Record 1’s 12 against 20 leaves out the stored definition. Record 2 shows compression but no search on a task it was not chosen from.",
              behavior: "Record 1 reports no definition cost, so 12 against 20 overstates its savings. Record 2 already has sameTrace checks.",
              nothing: "Smaller programs alone leave out the stored definition, and compression alone says nothing about a new task. Each record lacks one of these."
            }
          },
          {
            id: "pictures-versus-trace",
            prompt: "Record P: definition 11 + rewritten programs 14 = 25 (originals 33); a fresh target is solved at candidate 22 instead of 51; the rewritten drawings look the same as the originals. Record Q: the same costs and search result; sameTrace is true for every rewritten program. Which record is reviewable as stated, and why?",
            options: [
              { id: "p", text: "P; matching drawings already show that behavior is preserved." },
              { id: "both", text: "Both; a picture check and sameTrace test the same thing." },
              { id: "neither", text: "Neither; both leave the definition cost out of the total." },
              { id: "q", text: "Q; P compares pictures, not ordered segments and final pose." }
            ],
            correct: "q",
            pointer: 3,
            feedback: {
              p: "Two drawings can look the same while their segments split differently or their final headings differ. The contract needs sameTrace.",
              both: "A picture hides segment boundaries and the final heading; sameTrace compares both.",
              neither: "Both records include the definition: 11 + 14 = 25 against 33. The difference is the behavior check.",
              q: "Q checks the contract itself. P’s matching pictures could hide a split segment or a different final heading."
            }
          }
        ],
        sources: ["dreamcoder", "babble", "stitch", "berkeley-review"]
      }
    ]
  };

  // version.mjs
  var build = "4b260fb761cac8adaceaac9957eec59cc12e25c0e0d663d5883323704e0892f3";

  // model.mjs
  var identifier = /^[A-Za-z][A-Za-z0-9_]{0,31}$/, plain = (value) => value !== null && typeof value == "object" && Object.getPrototypeOf(value) === Object.prototype, hole = (value) => plain(value) && Object.keys(value).length === 1 && typeof value.param == "string" && identifier.test(value.param), own = (value, key) => Object.hasOwn(value, key), copy = (value) => JSON.parse(JSON.stringify(value));
  function requireThat(condition, message) {
    if (!condition) throw new Error(message);
  }
  function integer(value, min, max, label) {
    requireThat(Number.isInteger(value) && value >= min && value <= max, `${label} must be an integer from ${min} to ${max}.`);
  }
  function checkTerm(value, context = "term", state = { count: 0, path: /* @__PURE__ */ new Set() }, depth = 0) {
    if (requireThat(++state.count <= 4e3 && depth <= 32, "Program exceeds the node or nesting limit."), !hole(value)) {
      if (typeof value == "number") {
        if (context === "program") throw Object.assign(new Error("Expected a program, not a number."), { code: "AST_TYPE" });
        integer(value, -1e3, 1e3, "Number");
        return;
      }
      requireThat(Array.isArray(value) && context !== "number", "Expected a valid AST, number or parameter."), requireThat(Object.keys(value).length === value.length, "AST arrays must be dense JSON arrays."), requireThat(!state.path.has(value), "Cyclic input is not a JSON program."), requireThat(value.length <= 128, "Too many operands."), state.path.add(value), checkNode(value, state, depth), state.path.delete(value);
    }
  }
  function child(value, context, state, depth) {
    checkTerm(value, context, state, depth + 1);
  }
  function checkNode(node, state, depth) {
    let [op, value] = node;
    if (op === "move" || op === "turn") {
      requireThat(node.length === 2, `${op} needs one argument.`), child(value, "number", state, depth), op === "move" && !hole(value) && integer(value, 1, 1e3, "Distance");
      return;
    }
    if (op === "seq") {
      node.slice(1).forEach((item2) => child(item2, "program", state, depth));
      return;
    }
    if (op === "repeat") {
      requireThat(node.length === 3, "repeat needs count and body."), child(value, "number", state, depth), hole(value) || integer(value, 0, 1e3, "Repeat count"), child(node[2], "program", state, depth);
      return;
    }
    requireThat(op === "call" && typeof value == "string" && identifier.test(value), "Unknown or malformed program operator."), requireThat(node.length >= 2 && node.length <= 5, "Call arity exceeds the limit."), node.slice(2).forEach((item2) => child(item2, "term", state, depth));
  }
  function checkProgram(value) {
    checkTerm(value, "program"), requireThat(Array.isArray(value), "Expected a resolved program root.");
  }
  function children(node) {
    return Array.isArray(node) ? node[0] === "call" ? node.slice(2) : node.slice(1) : [];
  }
  function visit(value, action2) {
    action2(value), children(value).forEach((item2) => visit(item2, action2));
  }
  function parametersIn(body) {
    let names2 = /* @__PURE__ */ new Set();
    return visit(body, (value) => {
      hole(value) && names2.add(value.param);
    }), names2;
  }
  function checkDefinition(definition2) {
    requireThat(plain(definition2) && Object.keys(definition2).length === 2 && own(definition2, "parameters") && own(definition2, "body"), "Definition needs parameters and body.");
    let { parameters, body } = definition2;
    requireThat(Array.isArray(parameters) && parameters.length <= 3 && parameters.every((name) => typeof name == "string" && identifier.test(name)), "Invalid definition parameters."), requireThat(new Set(parameters).size === parameters.length, "Duplicate definition parameter."), checkProgram(body);
    let used = parametersIn(body);
    requireThat(used.size === parameters.length && parameters.every((name) => used.has(name)), "Every parameter must be declared and used.");
  }
  function checkCalls(program2, library) {
    visit(program2, (value) => {
      !Array.isArray(value) || value[0] !== "call" || (requireThat(own(library, value[1]), `Unknown function: ${value[1]}.`), requireThat(value.length - 2 === library[value[1]].parameters.length, `Wrong argument count for ${value[1]}.`));
    });
  }
  function checkLibrary(library) {
    requireThat(plain(library) && Object.keys(library).length <= 8, "Library must contain at most eight definitions."), Object.entries(library).forEach(([name, definition2]) => {
      requireThat(identifier.test(name), "Invalid library name."), checkDefinition(definition2);
    }), Object.values(library).forEach((definition2) => checkCalls(definition2.body, library));
    let completed = /* @__PURE__ */ new Set();
    function checkCycle(name, path) {
      if (requireThat(!path.has(name), "Recursive library definitions are not supported."), completed.has(name)) return;
      let next = /* @__PURE__ */ new Set([...path, name]);
      visit(library[name].body, (value) => {
        Array.isArray(value) && value[0] === "call" && checkCycle(value[1], next);
      }), completed.add(name);
    }
    Object.keys(library).forEach((name) => checkCycle(name, /* @__PURE__ */ new Set()));
  }
  function replaceParameters(value, bindings) {
    if (hole(value))
      return requireThat(own(bindings, value.param), `Missing binding: ${value.param}.`), copy(bindings[value.param]);
    if (!Array.isArray(value)) return value;
    let offset = value[0] === "call" ? 2 : 1;
    return [...value.slice(0, offset), ...value.slice(offset).map((item2) => replaceParameters(item2, bindings))];
  }
  function substitute(pattern, bindings) {
    checkTerm(pattern), requireThat(plain(bindings), "Bindings must be a JSON object."), requireThat(Object.keys(bindings).length <= 4e3, "Too many bindings."), Object.values(bindings).forEach((value) => checkTerm(value));
    let result = replaceParameters(pattern, bindings);
    return checkTerm(result), result;
  }
  function inline(value, library, state, depth = 0) {
    if (requireThat(++state.count <= 4e3 && depth <= 32, "Expansion exceeds the node or nesting limit."), requireThat(!hole(value), "Unresolved parameter cannot execute."), !Array.isArray(value)) return value;
    if (value[0] === "call") {
      let definition2 = library[value[1]], args = value.slice(2).map((item2) => inline(item2, library, state, depth + 1)), bindings = Object.fromEntries(definition2.parameters.map((name, index) => [name, args[index]]));
      return inline(replaceParameters(definition2.body, bindings), library, state, depth + 1);
    }
    return [value[0], ...value.slice(1).map((item2) => inline(item2, library, state, depth + 1))];
  }
  function expand(program2, library = {}) {
    checkProgram(program2), checkLibrary(library), checkCalls(program2, library);
    let result = inline(program2, library, { count: 0 });
    return checkProgram(result), result;
  }
  function runExpanded(program2, maxSteps) {
    let result = { segments: [], x: 0, y: 0, heading: 0, steps: 0, trace: [] }, visits = 0, vectors = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    function run(node) {
      if (requireThat(++visits <= 2e4, "Execution exceeds the structural work limit."), node[0] === "seq") {
        node.slice(1).forEach(run);
        return;
      }
      if (node[0] === "repeat") {
        for (let index = 0; index < node[1]; index++) run(node[2]);
        return;
      }
      if (requireThat(result.steps < maxSteps, "Execution exceeds maxSteps."), result.steps++, node[0] === "turn") {
        result.heading = ((result.heading + node[1]) % 4 + 4) % 4, result.trace.push({ op: "turn", value: node[1], x: result.x, y: result.y, heading: result.heading });
        return;
      }
      let [dx, dy] = vectors[result.heading], x = result.x + dx * node[1], y = result.y + dy * node[1];
      result.segments.push({ x1: result.x, y1: result.y, x2: x, y2: y }), result.x = x, result.y = y, result.trace.push({ op: "move", value: node[1], x, y, heading: result.heading });
    }
    try {
      run(program2);
    } catch (error) {
      throw error.primitiveSteps = result.steps, error;
    }
    return result;
  }
  function execute(program2, { library = {}, maxSteps = 400 } = {}) {
    return integer(maxSteps, 1, 1e4, "maxSteps"), runExpanded(expand(program2, library), maxSteps);
  }
  function same(left, right) {
    return JSON.stringify(left) === JSON.stringify(right);
  }
  function sameBehavior(left, right) {
    return left.x === right.x && left.y === right.y && left.heading === right.heading && same(left.segments, right.segments);
  }
  function compatible(left, right) {
    return Array.isArray(left) && Array.isArray(right) && left.length === right.length && left[0] === right[0] && (left[0] !== "call" || left[1] === right[1]);
  }
  function antiUnify(left, right) {
    checkTerm(left), checkTerm(right);
    let parameters = [], pairs = /* @__PURE__ */ new Map();
    function generalize(a, b) {
      if (same(a, b) && parametersIn(a).size === 0) return copy(a);
      if (compatible(a, b)) {
        let offset = a[0] === "call" ? 2 : 1;
        return [...a.slice(0, offset), ...a.slice(offset).map((item2, index) => generalize(item2, b[index + offset]))];
      }
      let key = JSON.stringify([a, b]);
      if (pairs.has(key)) return { param: pairs.get(key) };
      let name = `p${parameters.length}`;
      return pairs.set(key, name), parameters.push({ name, left: copy(a), right: copy(b) }), { param: name };
    }
    return {
      pattern: generalize(left, right),
      parameters,
      leftBindings: Object.fromEntries(parameters.map((item2) => [item2.name, item2.left])),
      rightBindings: Object.fromEntries(parameters.map((item2) => [item2.name, item2.right]))
    };
  }
  function matchUnchecked(pattern, program2, bindings) {
    if (hole(pattern))
      return own(bindings, pattern.param) ? same(bindings[pattern.param], program2) : (Object.defineProperty(bindings, pattern.param, { value: copy(program2), enumerable: !0, writable: !0, configurable: !0 }), !0);
    if (!Array.isArray(pattern)) return same(pattern, program2);
    if (!compatible(pattern, program2)) return !1;
    let offset = pattern[0] === "call" ? 2 : 1;
    return pattern.slice(offset).every((item2, index) => matchUnchecked(item2, program2[index + offset], bindings));
  }
  function match(pattern, program2) {
    checkTerm(pattern), checkTerm(program2);
    let bindings = {};
    return matchUnchecked(pattern, program2, bindings) ? bindings : null;
  }
  function cost(value) {
    return Array.isArray(value) ? 1 + children(value).reduce((total, item2) => total + cost(item2), 0) : 1;
  }
  function nodeCost(program2) {
    return checkTerm(program2), cost(program2);
  }
  function rewriteUnchecked(program2, name, definition2) {
    if (!Array.isArray(program2)) return copy(program2);
    let bindings = {};
    if (matchUnchecked(definition2.body, program2, bindings)) return ["call", name, ...definition2.parameters.map((parameter2) => copy(bindings[parameter2]))];
    let offset = program2[0] === "call" ? 2 : 1;
    return [...program2.slice(0, offset), ...program2.slice(offset).map((item2) => rewriteUnchecked(item2, name, definition2))];
  }
  function checkCorpus(corpus) {
    requireThat(Array.isArray(corpus) && corpus.length > 0 && corpus.length <= 24, "Corpus needs one to 24 programs.");
    let state = { count: 0, path: /* @__PURE__ */ new Set() };
    corpus.forEach((program2) => {
      checkTerm(program2, "program", state), requireThat(Array.isArray(program2), "Corpus requires program roots.");
    });
  }
  function scoreLibrary(corpus, library) {
    checkCorpus(corpus), checkLibrary(library);
    let rewritten = corpus.map((program2) => Object.entries(library).reduce((current, [name, definition2]) => rewriteUnchecked(current, name, definition2), program2)), before = corpus.reduce((sum, program2) => sum + nodeCost(program2), 0), definitionCost3 = Object.values(library).reduce((sum, definition2) => sum + 1 + definition2.parameters.length + nodeCost(definition2.body), 0), programCost2 = rewritten.reduce((sum, program2) => sum + nodeCost(program2), 0);
    return rewritten.forEach((program2, index) => requireThat(same(expand(program2, library), expand(corpus[index], library)), "Rewriting changed the expanded program.")), { before, definitionCost: definitionCost3, programCost: programCost2, after: definitionCost3 + programCost2, savings: before - definitionCost3 - programCost2, rewritten };
  }
  function usefulPattern(pattern, parameters) {
    if (!Array.isArray(pattern) || parameters.length > 3) return !1;
    let fixedPrimitives = 0, fixedArguments = 0;
    return visit(pattern, (value) => {
      Array.isArray(value) && (value[0] === "move" || value[0] === "turn") && fixedPrimitives++, typeof value == "number" && fixedArguments++;
    }), fixedPrimitives >= 2 && fixedArguments > 0 && nodeCost(pattern) > 4;
  }
  function discover(corpus) {
    checkCorpus(corpus);
    let subtrees = /* @__PURE__ */ new Map();
    corpus.forEach((program2) => visit(program2, (value) => {
      Array.isArray(value) && subtrees.size < 32 && subtrees.set(JSON.stringify(value), value);
    }));
    let nodes2 = [...subtrees.values()], found = /* @__PURE__ */ new Map(), pairs = 0;
    function consider(left, right) {
      let result = antiUnify(left, right);
      if (!usefulPattern(result.pattern, result.parameters)) return;
      let key = JSON.stringify(result.pattern);
      if (found.has(key)) return;
      let name = `shape${found.size + 1}`, definition2 = { parameters: result.parameters.map((item2) => item2.name), body: result.pattern }, score = scoreLibrary(corpus, { [name]: definition2 });
      score.savings <= 0 || found.set(key, { name, ...definition2, score });
    }
    function compareFrom(left, index) {
      for (let right = index; right < nodes2.length && pairs < 256; right++)
        pairs++, consider(left, nodes2[right]);
    }
    return nodes2.forEach(compareFrom), [...found.values()].sort((a, b) => b.score.savings - a.score.savings || a.name.localeCompare(b.name));
  }
  function argumentTuples(arity) {
    return arity === 0 ? [[]] : argumentTuples(arity - 1).flatMap((tuple) => [1, 2, 3].map((value) => [...tuple, value]));
  }
  function searchActions(library) {
    let actions2 = [["move", 1], ["move", 2], ["turn", 1], ["turn", 3]];
    return Object.entries(library).forEach(([name, definition2]) => {
      argumentTuples(definition2.parameters.length).forEach((args) => {
        let program2 = ["call", name, ...args];
        try {
          expand(program2, library), actions2.push(program2);
        } catch (error) {
          if (error.code !== "AST_TYPE") throw error;
        }
      });
    }), actions2;
  }
  function sequenceAt(index, depth, actions2) {
    let items2 = new Array(depth);
    for (let position = depth - 1; position >= 0; position--)
      items2[position] = actions2[index % actions2.length], index = Math.floor(index / actions2.length);
    return ["seq", ...items2.map(copy)];
  }
  function search(targetProgram, { library = {}, budget = 500, maxDepth = 5 } = {}) {
    integer(budget, 1, 5e4, "budget"), integer(maxDepth, 0, 12, "maxDepth");
    let target = execute(targetProgram, { library }), actions2 = searchActions(library), result = { solved: !1, program: null, evaluated: 0, primitiveSteps: 0, exhausted: !1, samples: [] };
    function attempt(index, depth) {
      let program2 = sequenceAt(index, depth, actions2), matched = !1, steps = 0, error;
      try {
        let observed2 = execute(program2, { library });
        steps = observed2.steps, matched = sameBehavior(target, observed2);
      } catch (caught) {
        steps = caught.primitiveSteps ?? 0, error = caught.message;
      }
      result.evaluated++, result.primitiveSteps += steps, (result.samples.length < 12 || matched) && result.samples.push({ program: program2, steps, matched, ...error ? { error } : {} }), matched && (result.solved = !0, result.program = program2);
    }
    function level(depth) {
      let count2 = actions2.length ** depth;
      for (let index = 0; index < count2 && result.evaluated < budget && !result.solved; index++) attempt(index, depth);
    }
    for (let depth = 0; depth <= maxDepth && result.evaluated < budget && !result.solved; depth++) level(depth);
    let available = Array.from({ length: maxDepth + 1 }, (_, depth) => actions2.length ** depth).reduce((sum, count2) => sum + count2, 0);
    return result.exhausted = !result.solved && result.evaluated >= Math.min(budget, available), result;
  }
  function format(program2) {
    checkTerm(program2);
    function render2(value) {
      if (hole(value)) return value.param;
      if (!Array.isArray(value)) return String(value);
      let [name, ...args] = value[0] === "call" ? value.slice(1) : value;
      return `${name}(${args.map(render2).join(", ")})`;
    }
    return render2(program2);
  }
  var corner = (size) => ["seq", ["move", size], ["turn", 1], ["move", size]], cornerDefinition = { parameters: ["p0"], body: ["seq", ["move", { param: "p0" }], ["turn", 1], ["move", { param: "p0" }]] }, examples = {
    corner,
    cornerDefinition,
    cornerLibrary: { corner: cornerDefinition },
    corpus: [corner(1), corner(2), corner(3), corner(2)],
    target: corner(2),
    negativeTarget: ["seq", ["turn", 3], ["move", 2]],
    negativeLibrary: { corner: cornerDefinition }
  };

  // lab.mjs
  var exercises = [
    {
      id: "anti-unify",
      title: "Generalize two programs",
      functionName: "generalize",
      signature: "generalize(left, right) -> {pattern, leftBindings, rightBindings}",
      inputExample: `left = ['move', 2]
right = ['move', 5]
// A returned hole looks like {param: 'size'}.
// A binding map looks like {size: 2}.
// A call node is ['call', name, ...arguments], e.g. ['call', 'corner', 2].
// Its name is fixed syntax: keep a shared name, generalize the arguments.`,
      brief: "Keep equal structure. Replace each distinct ordered mismatch pair with a parameter; reuse that parameter when the same pair recurs. Different operators, numbers of children or call names require a whole-subtree parameter. Reconstruct both inputs with your bindings.",
      starter: `function generalize(left, right) {
  // TODO: preserve shared structure and repeated parameter relationships.
  return { pattern: { param: "p0" }, leftBindings: { p0: left }, rightBindings: { p0: right } };
}`,
      // S-16 (sequencing-01, sequencing-02): a worked procedure on a sibling pair, then completion
      // problems that blank the final step first and then more steps, before the blank function.
      walkthrough: `Worked procedure: generalize(seq(move(1), turn(1), move(1)), seq(move(6), turn(1), move(6)))

1. Both roots are seq with three children: keep seq and compare the children in order.
2. move(1) against move(6): same operator and number of children, so keep move and compare 1 with 6.
3. 1 against 6 differ. The ordered pair (1, 6) is new, so name it p0 and record leftBindings.p0 = 1 and rightBindings.p0 = 6.
4. turn(1) against turn(1): equal, so keep turn(1) unchanged.
5. move(1) against move(6): compare 1 with 6 again. The pair (1, 6) is already named, so reuse p0.

Result: pattern seq(move(p0), turn(1), move(p0)), leftBindings {p0: 1}, rightBindings {p0: 6}.
Check: substituting each binding map reconstructs its input.`,
      completions: [
        { id: "completion-1", label: "Completion 1: write the last step", code: `function generalize(left, right) {
  const leftBindings = {}, rightBindings = {};
  const names = new Map(); // ordered mismatch pair -> parameter name
  function walk(a, b) {
    if (JSON.stringify(a) === JSON.stringify(b)) return a;
    const sameShape = Array.isArray(a) && Array.isArray(b) && a.length === b.length
      && a[0] === b[0] && (a[0] !== "call" || a[1] === b[1]);
    if (sameShape) {
      const fixed = a[0] === "call" ? 2 : 1;
      return [...a.slice(0, fixed), ...a.slice(fixed).map((child, i) => walk(child, b[i + fixed]))];
    }
    // TODO, last step: a and b are a mismatch. Return a hole {param: name}.
    // Reuse the name if this ordered pair was seen before; otherwise make a new
    // name and record a in leftBindings and b in rightBindings.
    throw new Error("TODO: name the mismatch");
  }
  return { pattern: walk(left, right), leftBindings, rightBindings };
}` },
        { id: "completion-2", label: "Completion 2: write the last two steps", code: `function generalize(left, right) {
  const leftBindings = {}, rightBindings = {};
  const names = new Map(); // ordered mismatch pair -> parameter name
  function walk(a, b) {
    if (JSON.stringify(a) === JSON.stringify(b)) return a;
    // TODO, step 2: if a and b are arrays with the same operator and length
    // (and the same name, for a call), keep the operator and walk the children.
    // TODO, last step: otherwise return a hole, reusing the name of a repeated
    // ordered pair and recording new pairs in both binding maps.
    throw new Error("TODO: walk shared structure and name mismatches");
  }
  return { pattern: walk(left, right), leftBindings, rightBindings };
}` }
      ],
      // S-17 (feedback-11): three levels, each with its reason; the last is a sibling worked step and
      // opens only after a recorded run. The hints address practice, never a fresh case.
      hints: [
        "Start with the equal case: if left and right are structurally equal, return left unchanged. Reason: an equal subtree needs no hole, and a hole there makes the pattern more general than the inputs.",
        "Recurse only when both nodes are arrays with the same operator and the same length, and the same function name for a call; keep that part and generalize the children position by position. Reason: shared structure must stay in the pattern.",
        'Sibling step: comparing seq(move(4), move(4)) with seq(move(9), move(9)), the first mismatch is the pair (4, 9). Store it in a Map under JSON.stringify([4, 9]) as p0; the second mismatch finds that key and returns {param: "p0"} again. Reason: a table keyed by the ordered pair is what makes a repeated pair share one parameter.'
      ]
    },
    {
      id: "cost",
      title: "Count the complete representation",
      functionName: "totalCost",
      signature: "totalCost(definitions, programs) -> nonnegative integer",
      inputExample: `definitions = {step: {
  parameters: ['n'], body: ['move', {param: 'n'}]
}}
programs = [['call', 'step', 3]]`,
      brief: "Each operator costs 1; each number or parameter costs 1. A call costs 1 for its function name plus its arguments (no extra call-marker cost). Each definition adds 1 for its name, its parameter count, and its body cost, once. Include every definition and every program.",
      starter: `function totalCost(definitions, programs) {
  // TODO: count definition overhead, definition bodies, and all programs.
  return 0;
}`,
      walkthrough: `Worked procedure: totalCost({dash: {parameters: ["a"], body: seq(move(a), turn(2))}}, [dash(3), dash(1), move(4)])

1. Size of a tree: 1 for a number or a parameter; 1 plus the children for an operator; 1 for the name plus the arguments for a call.
2. Body seq(move(a), turn(2)): 1 for seq + 2 for move(a) + 2 for turn(2) = 5.
3. Definition dash: 1 for the name + 1 for the parameter a + 5 for the body = 7, paid once.
4. Programs: dash(3) = 1 + 1 = 2; dash(1) = 2; move(4) = 1 + 1 = 2.
5. Total: 7 + 2 + 2 + 2 = 13.`,
      completions: [
        { id: "completion-1", label: "Completion 1: write the last step", code: `function totalCost(definitions, programs) {
  function size(node) {
    if (!Array.isArray(node)) return 1; // a number or a parameter
    const children = node[0] === "call" ? node.slice(2) : node.slice(1);
    return 1 + children.reduce((sum, child) => sum + size(child), 0);
  }
  let total = 0;
  for (const definition of Object.values(definitions)) {
    total += 1 + definition.parameters.length + size(definition.body);
  }
  // TODO, last step: add the size of every stored program.
  return total;
}` },
        { id: "completion-2", label: "Completion 2: write the last two steps", code: `function totalCost(definitions, programs) {
  function size(node) {
    if (!Array.isArray(node)) return 1; // a number or a parameter
    const children = node[0] === "call" ? node.slice(2) : node.slice(1);
    return 1 + children.reduce((sum, child) => sum + size(child), 0);
  }
  let total = 0;
  // TODO, step 2: add each definition once: 1 for its name, 1 per declared
  // parameter, plus the size of its body.
  // TODO, last step: add the size of every stored program.
  return total;
}` }
      ],
      hints: [
        "Write a recursive size(node) first: 1 for a number or a parameter, and 1 plus the sizes of the children for an operator. Reason: every other part of the total is built from this one measure.",
        'For a call node ["call", name, ...args], charge 1 for the name plus the sizes of the arguments, and nothing extra for the "call" marker. Reason: the brief prices a call as its name plus its arguments.',
        'Sibling step: for definitions {hop: {parameters: ["a", "b"], body: seq(move(a), turn(b))}} with no programs, the total is 1 for the name + 2 for the parameters + 5 for the body = 8. Reason: a stored definition costs space whether or not a program calls it.'
      ]
    },
    {
      id: "equivalence",
      title: "Compare exact drawing behavior",
      functionName: "sameTrace",
      signature: "sameTrace(left, right) -> boolean",
      inputExample: `// left and right each have this shape:
{segments: [{x1: 0, y1: 0, x2: 2, y2: 0}],
 x: 2, y: 0, heading: 0, steps: 1, trace: []}
// steps is a counter and trace holds the debug log; ignore both.`,
      brief: "Compare ordered segments and final x, y and heading. Each segment has x1, y1, x2, y2. Ignore the steps counter and the debug log in the trace field. Compare values, not the order of keys in an object. Matching final poses alone, or matching an unordered picture, is insufficient.",
      starter: `function sameTrace(left, right) {
  // TODO: compare ordered segments and the final pose.
  return left.x === right.x && left.y === right.y && left.heading === right.heading;
}`,
      walkthrough: `Worked procedure: sameTrace(L, R)
L: segments [(0,0)→(1,0), (1,0)→(1,2)], x 1, y 2, heading 1, steps 3
R: segments [(0,0)→(1,0), (1,0)→(1,2)], x 1, y 2, heading 1, steps 7

1. Final pose: x 1 = 1, y 2 = 2, heading 1 = 1. Continue.
2. Segment counts: 2 = 2. Continue.
3. Segment 1: x1, y1, x2, y2 are 0, 0, 1, 0 on both sides. Segment 2: 1, 0, 1, 2 on both sides.
4. steps (3 against 7) and the debug log are not compared.

Result: true.`,
      completions: [
        { id: "completion-1", label: "Completion 1: write the last step", code: `function sameTrace(left, right) {
  if (left.x !== right.x || left.y !== right.y || left.heading !== right.heading) return false;
  if (left.segments.length !== right.segments.length) return false;
  // TODO, last step: return true only if every segment matches the segment at the
  // same index on the other side in x1, y1, x2 and y2.
  throw new Error("TODO: compare the segments");
}` },
        { id: "completion-2", label: "Completion 2: write the last two steps", code: `function sameTrace(left, right) {
  if (left.x !== right.x || left.y !== right.y || left.heading !== right.heading) return false;
  // TODO, step 2: return false if the two segment lists have different lengths.
  // TODO, last step: compare each segment with the one at the same index, by
  // x1, y1, x2 and y2.
  throw new Error("TODO: compare the segment lists");
}` }
      ],
      hints: [
        "Compare the final x, y and heading first, and return false on any difference. Reason: the next command starts from the final pose.",
        "Then compare segments.length, and return false if the counts differ. Reason: a line split in two records two segments, and the contract counts them.",
        "Sibling step: with left segments [{x1: 0, y1: 0, x2: 1, y2: 0}] and right segments [{x1: 1, y1: 0, x2: 0, y2: 0}], compare index 0 field by field: x1 is 0 against 1, so return false. Reason: reading each field by name compares values, so the order of keys in an object does not matter."
      ]
    }
  ], hole2 = (name) => ({ param: name }), corner2 = (distance) => ["seq", ["move", distance], ["turn", 1], ["move", distance]], binding = (pattern, leftBindings = {}, rightBindings = {}) => ({ pattern, leftBindings, rightBindings }), item = (id, label, input, expected) => ({ id, label, input, expected }), segment = (x1, y1, x2, y2) => ({ x1, y1, x2, y2 }), pose = (segments, x = 0, y = 0, heading2 = 0, extra = {}) => ({ segments, x, y, heading: heading2, ...extra }), edge = segment(0, 0, 2, 0), back = segment(2, 0, 0, 0), definition = { corner: { parameters: ["p0"], body: corner2(hole2("p0")) } }, suites = {
    "anti-unify": {
      practice: [
        item("au-p-identical", "Equal programs stay concrete", [["move", 2], ["move", 2]], binding(["move", 2])),
        item("au-p-number", "Generalize the differing argument", [["move", 2], ["move", 5]], binding(["move", hole2("a")], { a: 2 }, { a: 5 })),
        item("au-p-sharing", "Repeated ordered pairs share a parameter", [corner2(2), corner2(3)], binding(corner2(hole2("a")), { a: 2 }, { a: 3 })),
        item("au-p-distinct", "Different ordered pairs stay independent", [["seq", ["move", 2], ["move", 3]], ["seq", ["move", 3], ["move", 2]]], binding(["seq", ["move", hole2("a")], ["move", hole2("b")]], { a: 2, b: 3 }, { a: 3, b: 2 })),
        item("au-p-subtree", "Different operators become a subtree parameter", [["move", 2], ["turn", 1]], binding(hole2("a"), { a: ["move", 2] }, { a: ["turn", 1] })),
        item("au-p-empty", "Identical empty sequences stay empty", [["seq"], ["seq"]], binding(["seq"])),
        item("au-p-call", "A shared call name stays fixed while its argument varies", [["call", "corner", 3], ["call", "corner", 4]], binding(["call", "corner", hole2("a")], { a: 3 }, { a: 4 }))
      ],
      fresh: [
        item("au-f-repeat", "Preserve the repeat constructor and shared number", [["repeat", 3, ["move", 3]], ["repeat", 5, ["move", 5]]], binding(["repeat", hole2("a"), ["move", hole2("a")]], { a: 3 }, { a: 5 })),
        item("au-f-independent", "One shared left value can have different right bindings", [["seq", ["move", 2], ["move", 2]], ["seq", ["move", 4], ["move", 7]]], binding(["seq", ["move", hole2("a")], ["move", hole2("b")]], { a: 2, b: 2 }, { a: 4, b: 7 })),
        item("au-f-arity", "Sequences with different numbers of children become a subtree parameter", [["seq", ["move", 1]], ["seq", ["move", 1], ["turn", 1]]], binding(hole2("a"), { a: ["seq", ["move", 1]] }, { a: ["seq", ["move", 1], ["turn", 1]] })),
        item("au-f-subtree-sharing", "Repeated subtree mismatches share a parameter", [["seq", ["move", 2], ["move", 2]], ["seq", ["turn", 1], ["turn", 1]]], binding(["seq", hole2("a"), hole2("a")], { a: ["move", 2] }, { a: ["turn", 1] })),
        item("au-f-nested", "Keep the common nested skeleton", [["repeat", 4, corner2(6)], ["repeat", 4, corner2(9)]], binding(["repeat", 4, corner2(hole2("a"))], { a: 6 }, { a: 9 })),
        item("au-f-equal", "A fresh equal program needs no parameters", [corner2(8), corner2(8)], binding(corner2(8))),
        item("au-f-call", "Preserve a shared call name", [["call", "corner", 2], ["call", "corner", 7]], binding(["call", "corner", hole2("a")], { a: 2 }, { a: 7 })),
        item("au-f-call-name", "Different call names require a subtree parameter", [["call", "corner", 2], ["call", "zigzag", 2]], binding(hole2("a"), { a: ["call", "corner", 2] }, { a: ["call", "zigzag", 2] }))
      ]
    },
    cost: {
      practice: [
        item("cost-p-empty", "An empty corpus and library cost zero", [{}, []], 0),
        item("cost-p-seq", "Count sequence, move and turn arguments", [{}, [corner2(2)]], 7),
        item("cost-p-repeat", "A repeat stores its body once", [{}, [["repeat", 4, ["move", 2]]]], 4),
        item("cost-p-corner", "Pay one definition and four call costs", [definition, [1, 2, 3, 4].map((value) => ["call", "corner", value])], 17),
        item("cost-p-unused", "An unused definition still costs space", [definition, []], 9)
      ],
      fresh: [
        item("cost-f-noop", "Empty sequences still have an operator", [{}, [["seq"], ["seq"]]], 2),
        item("cost-f-two-defs", "Count multiple definitions, including a zero-argument one", [{ step: { parameters: [], body: ["move", 1] }, bend: { parameters: ["a", "b"], body: ["seq", ["move", hole2("a")], ["turn", hole2("b")]] } }, [["call", "step"], ["call", "bend", 2, 1]]], 15),
        item("cost-f-tree-arg", "Call arguments can contain a stored tree", [{ run: { parameters: ["body"], body: ["repeat", 2, hole2("body")] } }, [["call", "run", ["seq", ["move", 3], ["turn", 1]]]]], 11),
        item("cost-f-mixed", "Add definition, expanded program and call costs", [definition, [corner2(9), ["call", "corner", 9]]], 18)
      ]
    },
    equivalence: {
      practice: [
        item("eq-p-equal", "Equal empty paths and poses agree", [pose([]), pose([])], !0),
        item("eq-p-heading", "Final heading is semantic", [pose([], 0, 0, 0), pose([], 0, 0, 1)], !1),
        item("eq-p-path", "Equal endpoints do not erase a drawn detour", [pose([edge, back]), pose([])], !1),
        item("eq-p-order", "Segment order is semantic", [pose([edge, back]), pose([back, edge])], !1),
        item("eq-p-debug", "Execution counters and the debug log are incidental", [pose([edge], 2, 0, 0, { steps: 1, trace: ["move"] }), pose([edge], 2, 0, 0, { steps: 9, trace: ["expanded", "move"] })], !0),
        item("eq-p-position", "Final coordinates are semantic", [pose([], 0, 0), pose([], 1, 0)], !1)
      ],
      fresh: [
        item("eq-f-key-order", "Object property order is not semantic", [pose([edge], 2), { heading: 0, y: 0, x: 2, segments: [{ y2: 0, x2: 2, y1: 0, x1: 0 }] }], !0),
        item("eq-f-direction", "Segment direction is semantic", [pose([edge]), pose([back])], !1),
        item("eq-f-split", "Splitting a segment changes this exact trace contract", [pose([edge], 2), pose([segment(0, 0, 1, 0), segment(1, 0, 2, 0)], 2)], !1),
        item("eq-f-y", "Final y matters independently of x", [pose([], 2, 1), pose([], 2, 3)], !1),
        item("eq-f-deep-copy", "Separate objects with equal coordinates agree", [pose([segment(0, 0, 0, 3)], 0, 3, 1), pose([segment(0, 0, 0, 3)], 0, 3, 1)], !0)
      ]
    }
  }, plain2 = (value) => value !== null && typeof value == "object" && Object.getPrototypeOf(value) === Object.prototype, exact = (value, keys) => plain2(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key)), isHole = (value) => exact(value, ["param"]) && typeof value.param == "string" && /^[A-Za-z][A-Za-z0-9_]{0,31}$/.test(value.param), equal = (left, right) => JSON.stringify(left) === JSON.stringify(right);
  function dense(array) {
    for (let index = 0; index < array.length; index++)
      if (!Object.hasOwn(array, index)) return !1;
    return !0;
  }
  function casesFor(id, phase) {
    if (!Object.hasOwn(suites, id) || !["practice", "fresh"].includes(phase)) throw Error("Choose a known exercise and practice or fresh phase.");
    return structuredClone(suites[id][phase]);
  }
  function boundedValue(value, depth = 0, budget = { nodes: 0 }) {
    return budget.nodes += 1, budget.nodes > 1e3 || depth > 24 ? !1 : typeof value == "number" ? Number.isFinite(value) : typeof value == "string" ? value.length <= 200 : Array.isArray(value) ? value.length <= 100 && value.every((child2) => boundedValue(child2, depth + 1, budget)) : plain2(value) ? Object.keys(value).length <= 100 && Object.entries(value).every(([key, child2]) => /^[A-Za-z][A-Za-z0-9_]{0,31}$/.test(key) && boundedValue(child2, depth + 1, budget)) : !1;
  }
  function samePattern(actual, expected, names2, used) {
    if (isHole(expected)) {
      if (!isHole(actual)) throw Error("Keep a parameter at each mismatch.");
      if (names2.has(expected.param) && names2.get(expected.param) !== actual.param) throw Error("Repeated ordered mismatch pairs must reuse the same parameter.");
      if (!names2.has(expected.param) && used.has(actual.param)) throw Error("Different ordered mismatch pairs need distinct parameters.");
      names2.set(expected.param, actual.param), used.add(actual.param);
      return;
    }
    if (!Array.isArray(expected)) {
      if (actual !== expected) throw Error("Preserve equal concrete values.");
      return;
    }
    if (!Array.isArray(actual) || actual.length !== expected.length) throw Error("Preserve shared operators and numbers of children; an all-hole answer loses shared structure.");
    expected.forEach((value, index) => samePattern(actual[index], value, names2, used));
  }
  function validateGeneralization(actual, expected) {
    if (!exact(actual, ["pattern", "leftBindings", "rightBindings"]) || !boundedValue(actual)) throw Error("Return a bounded {pattern, leftBindings, rightBindings} object.");
    let names2 = /* @__PURE__ */ new Map();
    samePattern(actual.pattern, expected.pattern, names2, /* @__PURE__ */ new Set());
    for (let side of ["leftBindings", "rightBindings"]) {
      if (!exact(actual[side], [...names2.values()])) throw Error("Bindings must contain exactly the parameters used in the pattern.");
      names2.forEach((actualName, expectedName) => {
        if (!equal(actual[side][actualName], expected[side][expectedName])) throw Error("Bindings must reconstruct the original input on each side.");
      });
    }
  }
  function evaluateCase(id, test, actual) {
    try {
      if (id === "anti-unify" && validateGeneralization(actual, test.expected), id === "cost" && (!Number.isSafeInteger(actual) || actual < 0 || actual !== test.expected)) throw Error(`Expected total stored cost ${test.expected}; count definitions once and include all programs.`);
      if (id === "equivalence" && (typeof actual != "boolean" || actual !== test.expected)) throw Error(`Expected ${test.expected}; compare ordered segments and final x, y, heading, excluding debug fields.`);
      return { id: test.id, label: test.label, passed: !0 };
    } catch (error) {
      return { id: test.id, label: test.label, passed: !1, error: error.message };
    }
  }
  function evaluateResults(id, cases, outputs) {
    if (!Object.hasOwn(suites, id)) throw Error("Unknown exercise.");
    if (!Array.isArray(cases) || !cases.length || cases.length > 40 || !dense(cases)) throw Error("Provide between one and forty authored cases with no missing entries.");
    let authored = [...suites[id].practice, ...suites[id].fresh], selected = cases.map((test) => {
      let original = authored.find((candidate) => candidate.id === test?.id);
      if (!original || !equal(test, original)) throw Error("Case differs from the authored check.");
      return original;
    });
    if (!Array.isArray(outputs) || outputs.length !== cases.length || !dense(outputs)) return { results: [], passed: !1, error: "The runner must return exactly one value per case, with no missing entries." };
    let results = selected.map((test, index) => evaluateCase(id, test, outputs[index]));
    return { results, passed: results.length > 0 && results.every((result) => result.passed) };
  }

  // lab-runner.mjs
  var failure = (error) => ({ results: [], passed: !1, error });
  function returnedValues(data, length) {
    if (data?.kind !== "ivy-library-results" || !Array.isArray(data.rows) || data.rows.length !== length) throw Error("The worker returned an invalid result envelope.");
    return data.rows.map((row) => {
      if (!(row?.encoded === null && typeof row.error == "string" && row.error.length <= 300)) {
        if (typeof row?.encoded != "string" || row.encoded.length > 32e3 || row.error !== null) throw Error("The worker returned an invalid value.");
        return JSON.parse(row.encoded);
      }
    });
  }
  function runCode(id, code, cases, { timeoutMs = 1500 } = {}) {
    let exercise = exercises.find((candidate) => candidate.id === id);
    if (!exercise) return Promise.resolve(failure("Unknown exercise."));
    if (typeof code != "string" || !code.trim() || code.length > 2e4) return Promise.resolve(failure("Supply JavaScript under 20,000 characters."));
    if (!Number.isInteger(timeoutMs) || timeoutMs < 50 || timeoutMs > 1e4) return Promise.resolve(failure("The worker limit must be 50–10,000 milliseconds."));
    try {
      evaluateResults(id, cases, Array(cases?.length).fill(void 0));
    } catch (error) {
      return Promise.resolve(failure(error.message));
    }
    return new Promise((resolve) => {
      let worker, timer, settled = !1, finish = (result) => {
        settled || (settled = !0, clearTimeout(timer), worker?.terminate(), resolve(result));
      };
      try {
        worker = new Worker(new URL("./library-code-worker.js", location.href)), timer = setTimeout(() => finish(failure(`The worker exceeded ${timeoutMs} ms. Check for an infinite loop; no verdict was produced.`)), timeoutMs), worker.onerror = (event) => {
          event.preventDefault(), finish(failure("The worker stopped unexpectedly. Check syntax and browser runner permissions."));
        }, worker.onmessageerror = () => finish(failure("The worker response could not be read.")), worker.onmessage = ({ data }) => {
          if (!settled) {
            if (data?.kind === "ivy-library-error" && typeof data.error == "string") return finish(failure(data.error.slice(0, 300)));
            try {
              let result = evaluateResults(id, cases, returnedValues(data, cases.length));
              result.results.forEach((row, index) => {
                data.rows[index].error && (row.error = data.rows[index].error), !row.passed && typeof data.rows[index].encoded == "string" && (row.returned = data.rows[index].encoded.slice(0, 400));
              }), finish(result);
            } catch (error) {
              finish(failure(error.message));
            }
          }
        }, worker.postMessage({ code, functionName: exercise.functionName, inputs: cases.map((test) => structuredClone(test.input)) });
      } catch (error) {
        finish(failure(`Could not start the code runner: ${String(error.message).slice(0, 300)}`));
      }
    });
  }

  // state.mjs
  var unitIds = ["programs", "search", "patterns", "cost", "semantics", "transfer", "project"], legacyActivityIds = [
    ...unitIds,
    ...unitIds.map((id) => `${id}-quiz`),
    "code-anti-unify",
    "code-cost",
    "code-equivalence",
    "search-run",
    "transfer-run",
    "project-design"
  ], versionTwoActivityIds = [...legacyActivityIds, "selection-project"], activityIds = [...versionTwoActivityIds, ...unitIds.map((id) => `${id}-items`), "programs-predict", "project-evidence"], attemptLimit = 100, idsFor = (version) => [legacyActivityIds, versionTwoActivityIds, activityIds][version - 1], plain3 = (value) => value !== null && typeof value == "object" && Object.getPrototypeOf(value) === Object.prototype, exact2 = (value, keys) => plain3(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key)), buildId = (value) => typeof value == "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(value), prohibited = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
  function jsonValue(value, depth, budget) {
    return budget.nodes += 1, depth > 24 || budget.nodes > 3e4 ? !1 : value === null || typeof value == "boolean" ? !0 : typeof value == "number" ? Number.isFinite(value) : typeof value == "string" ? (budget.characters += value.length, value.length <= 2e4 && budget.characters <= 1e6) : Array.isArray(value) ? value.length <= 1e3 && Object.keys(value).length === value.length && value.every((child2) => jsonValue(child2, depth + 1, budget)) : !plain3(value) || Object.keys(value).length > 100 ? !1 : Object.entries(value).every(([key, child2]) => /^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(key) && !prohibited.has(key) && jsonValue(child2, depth + 1, budget));
  }
  function payloadValid(value) {
    return !plain3(value) || !jsonValue(value, 0, { nodes: 0, characters: 0 }) ? !1 : JSON.stringify(value).length <= 96e3;
  }
  function assistanceValid(value) {
    return !exact2(value, ["ai", "hints"]) || ![!0, !1, null].includes(value.ai) || !Array.isArray(value.hints) || value.hints.length > 32 ? !1 : new Set(value.hints).size === value.hints.length && value.hints.every((hint) => typeof hint == "string" && hint.length > 0 && hint.length <= 100);
  }
  function attemptValid(entry, index) {
    return exact2(entry, ["index", "build", "assistance", "payload"]) && entry.index === index + 1 && buildId(entry.build) && assistanceValid(entry.assistance) && payloadValid(entry.payload);
  }
  function historiesValid(value, ids) {
    return ids.every((id) => Array.isArray(value.attempts[id]) && value.attempts[id].length <= attemptLimit && value.attempts[id].every(attemptValid) && payloadValid(value.drafts[id]));
  }
  var selectionFields = ["submissionId", "contractVersion", "taskId", "code", "prediction", "reasoning", "sourceSha256", "taskSha256"];
  function selectionEntryValid(entry) {
    let p2 = entry.payload;
    return !exact2(p2, [...selectionFields, "status", "output", "feedback"]) || !/^selection-[1-9][0-9]*$/.test(p2.submissionId) || p2.contractVersion !== "library-selection-v1" || !["workshop", "transfer"].includes(p2.taskId) || !["pending", "complete", "error"].includes(p2.status) || typeof p2.code != "string" || !p2.code.trim() || p2.code.length > 2e4 || typeof p2.prediction != "string" || p2.prediction.length > 80 || typeof p2.reasoning != "string" || p2.reasoning.length > 3e3 || ![p2.sourceSha256, p2.taskSha256].every((v) => typeof v == "string" && /^[a-f0-9]{64}$/.test(v)) ? !1 : p2.status === "pending" ? p2.output === null && p2.feedback === null : plain3(p2.feedback) ? p2.status === "error" ? p2.output === null && typeof p2.feedback.message == "string" : p2.output !== null : !1;
  }
  function selectionHistoryValid(entries) {
    let starts = /* @__PURE__ */ new Map(), finished = /* @__PURE__ */ new Set();
    for (let entry of entries) {
      if (!selectionEntryValid(entry)) return !1;
      let p2 = entry.payload;
      if (p2.status === "pending" && (starts.has(p2.submissionId) || p2.submissionId !== `selection-${entry.index}`)) return !1;
      if (p2.status === "pending") {
        starts.set(p2.submissionId, entry);
        continue;
      }
      let start = starts.get(p2.submissionId);
      if (!start || finished.has(p2.submissionId) || entry.build !== start.build || JSON.stringify(entry.assistance) !== JSON.stringify(start.assistance) || selectionFields.some((key) => p2[key] !== start.payload[key])) return !1;
      finished.add(p2.submissionId);
    }
    return !0;
  }
  var codeFields = ["submissionId", "code", "phase", "exposure", "helpAtRun", "scaffold", "contract", "question"];
  function codeHistoryValid(entries, activity) {
    let starts = /* @__PURE__ */ new Map(), finished = /* @__PURE__ */ new Set();
    for (let entry of entries) {
      let p2 = entry.payload;
      if (!Object.hasOwn(p2, "status")) continue;
      if (!exact2(p2, [...codeFields, "status", "verdict"]) || !["pending", "complete", "error"].includes(p2.status) || !["practice", "fresh"].includes(p2.phase) || !["practice", "fresh", "revealed-case-practice"].includes(p2.exposure) || typeof p2.code != "string" || !p2.code.trim() || !assistanceValid(p2.helpAtRun) || !["completion-1", "completion-2", "blank"].includes(p2.scaffold) || typeof p2.contract != "string" || !plain3(p2.question) || JSON.stringify(p2.helpAtRun) !== JSON.stringify(entry.assistance)) return !1;
      if (p2.status === "pending") {
        if (p2.submissionId !== `${activity}-${entry.index}` || p2.verdict !== null || starts.has(p2.submissionId)) return !1;
        starts.set(p2.submissionId, entry);
        continue;
      }
      let start = starts.get(p2.submissionId);
      if (!start || finished.has(p2.submissionId) || entry.build !== start.build || codeFields.some((key) => JSON.stringify(p2[key]) !== JSON.stringify(start.payload[key])) || !plain3(p2.verdict) || typeof p2.verdict.passed != "boolean" || !Array.isArray(p2.verdict.results) || p2.status === "error" && (typeof p2.verdict.error != "string" || p2.verdict.passed) || p2.status === "complete" && Object.hasOwn(p2.verdict, "error")) return !1;
      finished.add(p2.submissionId);
    }
    return !0;
  }
  function codeSubmissions(notebook2, activity) {
    let submissions = [], positions = /* @__PURE__ */ new Map();
    for (let entry of notebook2.attempts[activity] ?? []) {
      let p2 = entry.payload;
      if (!p2.status || p2.status === "pending") {
        positions.set(p2.submissionId, submissions.length), submissions.push(entry);
        continue;
      }
      let index = positions.get(p2.submissionId);
      index !== void 0 && (submissions[index] = { ...submissions[index], payload: { ...submissions[index].payload, status: p2.status, verdict: p2.verdict } });
    }
    return submissions;
  }
  function startCodeSubmission(notebook2, activity, payload) {
    if (!activity.startsWith("code-")) throw Error("Unknown code activity.");
    if (notebook2.attempts[activity].length > attemptLimit - 2) throw Error("Saved work is full. Export your work before starting over.");
    let start = { ...payload, submissionId: `${activity}-${notebook2.attempts[activity].length + 1}`, status: "pending", verdict: null }, next = appendAttempt(notebook2, activity, start);
    return finishCodeSubmission(next, activity, start.submissionId, { passed: !1, results: [], error: "No outcome recorded." }), next;
  }
  function finishCodeSubmission(notebook2, activity, submissionId, verdict) {
    let start = notebook2.attempts[activity]?.find((entry) => entry.payload.submissionId === submissionId && entry.payload.status === "pending");
    if (!start) throw Error("The original code submission is missing. Preserve a notebook export.");
    let payload = { ...start.payload, status: verdict.error ? "error" : "complete", verdict };
    return { ...appendAttempt({ ...notebook2, assistance: start.assistance }, activity, payload), assistance: structuredClone(notebook2.assistance) };
  }
  function freshNotebook(build2) {
    if (!buildId(build2)) throw Error("A nonempty build identifier of at most 128 letters, digits, dots, underscores or hyphens is required.");
    return {
      version: 3,
      course: "library-learning",
      build: build2,
      unit: "programs",
      assistance: { ai: null, hints: [] },
      drafts: Object.fromEntries(activityIds.map((id) => [id, {}])),
      attempts: Object.fromEntries(activityIds.map((id) => [id, []]))
    };
  }
  function validNotebook(value, build2) {
    try {
      if (!exact2(value, ["version", "course", "build", "unit", "assistance", "drafts", "attempts"]) || ![1, 2, 3].includes(value.version) || value.course !== "library-learning" || !buildId(value.build) || build2 !== void 0 && value.build !== build2 || !unitIds.includes(value.unit) || !assistanceValid(value.assistance)) return !1;
      let ids = idsFor(value.version);
      return !exact2(value.drafts, ids) || !exact2(value.attempts, ids) || !jsonValue(value, 0, { nodes: 0, characters: 0 }) || !historiesValid(value, ids) || value.version >= 2 && !selectionHistoryValid(value.attempts["selection-project"]) || !["code-anti-unify", "code-cost", "code-equivalence"].every((id) => codeHistoryValid(value.attempts[id], id)) ? !1 : JSON.stringify(value).length <= 15e5;
    } catch {
      return !1;
    }
  }
  function migrateNotebook(value) {
    if (!validNotebook(value)) throw Error("Cannot migrate an invalid notebook. Preserve the original.");
    let next = structuredClone(value);
    for (let id of activityIds)
      Object.hasOwn(next.attempts, id) || (next.drafts[id] = {}, next.attempts[id] = []);
    return value.version < 3 && next.drafts.project?.helpDeclared !== !0 && (next.assistance.ai = null), next.version = 3, next;
  }
  function appendAttempt(notebook2, activityId, payload) {
    if (!validNotebook(notebook2)) throw Error("Invalid notebook. Preserve a backup before starting another.");
    if (!activityIds.includes(activityId)) throw Error("Unknown course activity.");
    if (!payloadValid(payload)) throw Error("Activity evidence must be bounded plain JSON (at most 96,000 characters).");
    let next = migrateNotebook(notebook2);
    if (next.attempts[activityId].length >= attemptLimit) throw Error(`${attemptLimit} attempts are already preserved for this activity. Export your notebook before starting another.`);
    if (next.attempts[activityId].push({
      index: next.attempts[activityId].length + 1,
      build: notebook2.build,
      assistance: structuredClone(notebook2.assistance),
      payload: structuredClone(payload)
    }), !validNotebook(next)) throw Error("Notebook evidence limit reached. Export your notebook before starting another.");
    return next;
  }
  function exportNotebook(notebook2) {
    if (!validNotebook(notebook2)) throw Error("Cannot export an invalid notebook. Preserve the original input for recovery.");
    return `${JSON.stringify(notebook2, null, 2)}
`;
  }

  // project.mjs
  function starterProject(solutions = {}, { freshFor = [] } = {}) {
    if (!solutions || Object.getPrototypeOf(solutions) !== Object.prototype) throw Error("Provide a plain object of committed learner code.");
    let ids = exercises.map((exercise) => exercise.id);
    if (Object.keys(solutions).some((id) => !ids.includes(id))) throw Error("Unknown learner function.");
    if (Object.values(solutions).some((code) => typeof code != "string" || !code.trim() || code.length > 2e4)) throw Error("Committed functions must be nonempty strings under 20,000 characters.");
    if (!Array.isArray(freshFor) || freshFor.some((id) => !ids.includes(id))) throw Error("Unknown fresh-case scope.");
    let authoredCases = Object.fromEntries(ids.map((id) => [id, [...casesFor(id, "practice"), ...freshFor.includes(id) ? casesFor(id, "fresh") : []]])), defaults = {
      "anti-unify": `function generalize(left, right) {
  // TODO: implement shared structure, ordered-pair memoization and bindings.
  throw new Error("TODO: implement generalize");
}`,
      cost: `function totalCost(definitions, programs) {
  // TODO: count definitions once, plus all stored programs.
  throw new Error("TODO: implement totalCost");
}`,
      equivalence: `function sameTrace(left, right) {
  // TODO: compare ordered segments and final pose, excluding debug data.
  throw new Error("TODO: implement sameTrace");
}`
    };
    return `#!/usr/bin/env node
/* Library learning — learner implementation project
 * Read and edit this file, then run locally: node my-library-project.mjs
 * This is YOUR local execution with Node's ordinary filesystem/network rights.
 * No provider call, authentication, hidden tests, or hostile-code isolation.
 * TODO functions are incomplete. Supplied functions, if any, are committed learner code.
 * All checks below are finite authored controls, independent of the course model.
 * Fresh cases are included only for functions whose fresh cases you attempted in the course.
 * Passing them is not a proof of general correctness or learning.
 * Once every check passes, your three functions drive one complete experiment.
 * The matcher, substitution, rewrite traversal and turtle interpreter are supplied
 * teaching glue. This project does not implement library search or discovery ranking.
 * Extend this project with your own counterexamples and a changed problem domain.
 */
import assert from 'node:assert/strict';

// Each independently written exercise keeps its helper names in its own scope.
const solvers = {
${exercises.map((exercise) => `${JSON.stringify(exercise.id)}: (() => {
${solutions[exercise.id] ?? defaults[exercise.id]}
return ${exercise.functionName};
})()`).join(`,
`)}
};

const cases = ${JSON.stringify(authoredCases, null, 2)};
const plain = value => value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;
const hole = value => plain(value) && Object.keys(value).length === 1 && typeof value.param === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,31}$/.test(value.param);

function comparePattern(actual, expected, names, used) {
  if (hole(expected)) {
    assert.ok(hole(actual), 'Keep a parameter at a mismatch.');
    if (names.has(expected.param)) assert.equal(actual.param, names.get(expected.param), 'Repeated ordered pairs share a parameter.');
    if (!names.has(expected.param)) assert.ok(!used.has(actual.param), 'Distinct pairs need distinct parameters.');
    names.set(expected.param, actual.param); used.add(actual.param);
    return;
  }
  if (!Array.isArray(expected)) { assert.equal(actual, expected, 'Keep equal concrete structure.'); return; }
  assert.ok(Array.isArray(actual), 'Do not replace shared structure with one hole.');
  assert.equal(actual.length, expected.length);
  expected.forEach((child, index) => comparePattern(actual[index], child, names, used));
}
function checkGeneralization(actual, expected) {
  assert.ok(plain(actual));
  assert.deepEqual(Object.keys(actual).sort(), ['leftBindings', 'pattern', 'rightBindings']);
  const names = new Map();
  comparePattern(actual.pattern, expected.pattern, names, new Set());
  for (const side of ['leftBindings', 'rightBindings']) {
    assert.ok(plain(actual[side]));
    assert.deepEqual(Object.keys(actual[side]).sort(), [...names.values()].sort());
    names.forEach((name, reference) => assert.deepEqual(actual[side][name], expected[side][reference], 'Bindings must reconstruct each input.'));
  }
}
function checkCase(id, test) {
  try {
    const actual = solvers[id](...structuredClone(test.input));
    if (id === 'anti-unify') { checkGeneralization(actual, test.expected); return { id: test.id, passed: true }; }
    assert.equal(actual, test.expected);
    return { id: test.id, passed: true };
  } catch (error) { return { id: test.id, passed: false, error: String(error.message).slice(0, 300) }; }
}

// AUTHOR-PROVIDED GLUE: one bounded experiment, not a learner-built search engine.
// Your functions propose the pattern, measure storage, and compare its behavior.
function runLibraryExperiment() {
  const corner = distance => ['seq', ['move', distance], ['turn', 1], ['move', distance]];
  const sameValue = (left, right) => JSON.stringify(left) === JSON.stringify(right);
  function matchNode(pattern, value, bindings) {
    if (hole(pattern)) {
      if (Object.hasOwn(bindings, pattern.param)) return sameValue(bindings[pattern.param], value);
      bindings[pattern.param] = structuredClone(value);
      return true;
    }
    if (!Array.isArray(pattern)) return pattern === value;
    if (!Array.isArray(value) || pattern.length !== value.length) return false;
    return pattern.every((part, index) => matchNode(part, value[index], bindings));
  }
  function match(pattern, value) {
    const bindings = Object.create(null);
    if (!matchNode(pattern, value, bindings)) return null;
    return bindings;
  }
  function substitute(pattern, bindings) {
    if (hole(pattern)) {
      assert.ok(Object.hasOwn(bindings, pattern.param), 'Missing parameter binding.');
      return structuredClone(bindings[pattern.param]);
    }
    if (Array.isArray(pattern)) return pattern.map(part => substitute(part, bindings));
    return pattern;
  }
  function rewrite(program, name, definition) {
    const bindings = match(definition.body, program);
    // A top-level match returns immediately: overlapping children are never rewritten.
    if (bindings) return ['call', name, ...definition.parameters.map(parameter => bindings[parameter])];
    return program.map(part => Array.isArray(part) ? rewrite(part, name, definition) : part);
  }
  function execute(program, library = {}) {
    const state = { segments: [], x: 0, y: 0, heading: 0 };
    let visits = 0;
    function visit(node, depth = 0) {
      assert.ok(Array.isArray(node) && node.length > 0 && depth <= 20 && ++visits <= 400, 'Invalid or unbounded program.');
      if (node[0] === 'seq') { node.slice(1).forEach(child => visit(child, depth + 1)); return; }
      if (node[0] === 'call') {
        assert.ok(Object.hasOwn(library, node[1]), 'Unknown library call.');
        const definition = library[node[1]];
        assert.equal(node.length, definition.parameters.length + 2, 'Call arity mismatch.');
        const bindings = Object.fromEntries(definition.parameters.map((name, index) => [name, node[index + 2]]));
        visit(substitute(definition.body, bindings), depth + 1);
        return;
      }
      assert.ok(node.length === 2 && Number.isInteger(node[1]), 'Expected one integer argument.');
      if (node[0] === 'turn') { state.heading = ((state.heading + node[1]) % 4 + 4) % 4; return; }
      assert.ok(node[0] === 'move' && node[1] > 0 && node[1] <= 1000, 'This supplied interpreter supports seq, call, turn and bounded move.');
      const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][state.heading];
      const x = state.x + dx * node[1]; const y = state.y + dy * node[1];
      state.segments.push({ x1: state.x, y1: state.y, x2: x, y2: y });
      state.x = x; state.y = y;
    }
    visit(program);
    return state;
  }
  const proposal = solvers['anti-unify'](corner(2), corner(3));
  checkGeneralization(proposal, { pattern: corner({ param: 'distance' }), leftBindings: { distance: 2 }, rightBindings: { distance: 3 } });
  assert.deepEqual(substitute(proposal.pattern, proposal.leftBindings), corner(2));
  assert.deepEqual(substitute(proposal.pattern, proposal.rightBindings), corner(3));
  const name = 'learnedCorner';
  const definition = { parameters: Object.keys(proposal.leftBindings), body: structuredClone(proposal.pattern) };
  const library = { [name]: definition };
  const corpus = [2, 3, 4, 5].map(corner);
  const rewritten = corpus.map(program => rewrite(program, name, definition));
  const before = solvers.cost({}, structuredClone(corpus));
  const after = solvers.cost(structuredClone(library), structuredClone(rewritten));
  assert.equal(before, 28, 'Four expanded corners should cost 28.');
  assert.equal(after, 17, 'One definition plus four calls should cost 17.');
  const rewrites = corpus.map((program, index) => {
    const originalTrace = execute(program);
    const rewrittenTrace = execute(rewritten[index], library);
    const equivalent = solvers.equivalence(structuredClone(originalTrace), structuredClone(rewrittenTrace));
    assert.equal(equivalent, true, 'A rewrite changed the exact trace.');
    return { original: program, rewritten: rewritten[index], equivalent, originalTrace, rewrittenTrace };
  });
  // C-25: a size the proposal did not use: not in the two seeds or the four-program corpus.
  const unusedSize = corner(7);
  const unusedBindings = match(proposal.pattern, unusedSize);
  assert.ok(unusedBindings, 'The same parameter relationship must match a new distance.');
  const reconstructed = substitute(proposal.pattern, unusedBindings);
  assert.deepEqual(reconstructed, unusedSize);
  const unusedRewritten = rewrite(unusedSize, name, definition);
  assert.equal(solvers.equivalence(execute(unusedSize), execute(unusedRewritten, library)), true);
  const mismatchedLegs = ['seq', ['move', 7], ['turn', 1], ['move', 8]];
  assert.equal(match(proposal.pattern, mismatchedLegs), null, 'A shared parameter must reject mismatched legs.');
  return { kind: 'learner functions with author-provided glue; one authored experiment, not search or a proof',
    proposal, library, costs: { before, after, savings: before - after }, rewrites,
    sizeNotUsedByProposal: { program: unusedSize, bindings: unusedBindings, reconstructed, rewritten: unusedRewritten, equivalent: true },
    negativeControl: { program: mismatchedLegs, rejected: true },
    invariants: { proposalSeedsReconstruct: true, allFourRewritesPreserveTrace: true, sharedParameterPreserved: true } };
}
const results = Object.entries(cases).flatMap(([id, tests]) => tests.map(test => checkCase(id, test)));
console.log(JSON.stringify({ kind: 'finite authored local checks, not a proof', results }, null, 2));
if (results.some(result => !result.passed)) process.exitCode = 1;
if (results.length > 0 && results.every(result => result.passed)) {
  try { console.log(JSON.stringify(runLibraryExperiment(), null, 2)); }
  catch (error) {
    console.log(JSON.stringify({ kind: 'library experiment failed', error: String(error.message).slice(0, 500) }, null, 2));
    process.exitCode = 1;
  }
}
`;
  }

  // selection-project.mjs
  var contractVersion = "library-selection-v1", parameter = (name) => ({ param: name }), corner3 = (distance) => ["seq", ["move", distance], ["turn", 1], ["move", distance]], frame = (distance) => ["seq", corner3(distance), corner3(distance), ["turn", 2]], candidates = [
    { name: "corner", parameters: ["distance"], body: corner3(parameter("distance")) },
    { name: "frame", parameters: ["distance"], body: frame(parameter("distance")) },
    { name: "bend", parameters: ["first", "second"], body: ["seq", ["move", parameter("first")], ["turn", 1], ["move", parameter("second")]] }
  ];
  function freeze(value) {
    return !value || typeof value != "object" ? value : (Object.values(value).forEach(freeze), Object.freeze(value));
  }
  var selectionTasks = freeze([
    { id: "workshop", corpus: [frame(2), frame(4), frame(7), ["seq", ["move", 2], ["turn", 1], ["move", 5]]], candidates },
    { id: "transfer", corpus: [corner3(6), ["seq", ["move", 3], ["turn", 1], ["move", 8]]], candidates }
  ]), selectionStarter = `// Supplied matcher, as practiced in chapter 4: match(body, subtree) returns the
// bindings of body's parameters, such as {distance: 2}, or null when subtree does
// not match. A repeated parameter must bind the same number every time.
function match(body, subtree, bindings = {}) {
  if (body !== null && typeof body === 'object' && !Array.isArray(body)) {
    if (Object.hasOwn(bindings, body.param)) return bindings[body.param] === subtree ? bindings : null;
    return { ...bindings, [body.param]: subtree };
  }
  if (!Array.isArray(body)) return body === subtree ? bindings : null;
  if (!Array.isArray(subtree) || body.length !== subtree.length) return null;
  let current = bindings;
  for (let index = 0; index < body.length && current; index++) current = match(body[index], subtree[index], current);
  return current;
}

function selectLibrary(task) {
  // Return {choice, programs}; choice is null or one supplied candidate name.
  // Implement your own selection and legal rewrite. Do not return a score.
  throw new Error('Implement your selection and rewrite.');
}`, programLimits = "Each returned program has a depth of at most 8, at most 300 nodes, and at most 16 children in any seq.", selectionLesson = freeze({
    title: "Choose a library for this corpus",
    lead: "A corpus is a collection of programs. Choose zero or one supplied function definition and write the code that rewrites this corpus at the lowest total cost, preserving every program’s behavior.",
    steps: [
      "Inspect the corpus and definitions. You can record a prediction and an explanation before running your code. If you do, compare the full costs, name what must stay unchanged, and explain how fewer matching programs could reverse the decision.",
      'Implement selectLibrary(task). Return exactly {choice, programs}; keep one program per input, in its original order. Primitives are ["move", n] and ["turn", n]; ["seq", ...children] groups programs. A replacement is ["call", name, ...arguments], in the definition’s parameter order. Your code must handle the supplied task rather than return a claimed score.',
      "Replace an exact matching subtree with a call to your chosen definition, or keep its operator and recursively rewrite its child programs. Repeated parameters must bind to the same integer. Keep all other structure and numbers unchanged. If choice is null, return the original corpus unchanged.",
      "Check both the stored description and behavior. Each program starts at the origin facing east; preserve every ordered drawing segment and the final position and heading. A similar-looking drawing alone is insufficient.",
      "Commit your first submission and inspect the cost and trace feedback. You can record an explanation of any repair. Then try the Changed corpus task using the same interface; a new prediction is optional."
    ],
    costExample: "Count each operator and numeric or parameter occurrence as one. A seq costs one plus its children. A call costs one plus its numeric arguments. A definition costs one for its name, one per declared parameter, plus its body. For example, a parameterized move has body cost 2 and definition cost 4; its one-argument call costs 2. Pay a selected definition once even if it is unused, and add every stored program. With no added definition, count only the original programs. Any tied global minimum is accepted.",
    limits: `You select among supplied definitions; discovery is outside this project. Moves are integers 1–9; turns are −4..4 counterclockwise quarter-turns. ${programLimits} Programs use move, turn and seq; rewritten programs may call only the chosen definition. Candidate bodies have no calls. No sequence flattening, arithmetic edits or overlapping substitutions. Execute synchronously without imports. Runs use a fresh disposable worker with a time limit: supervised local practice, not a hostile-code sandbox. Public practice feedback is inspectable and does not establish learning.`
  }), identifier2 = /^[A-Za-z][A-Za-z0-9_]{0,31}$/, plain4 = (value) => value !== null && typeof value == "object" && Object.getPrototypeOf(value) === Object.prototype, equal2 = (left, right) => JSON.stringify(left) === JSON.stringify(right);
  function requireThat2(condition, message) {
    if (!condition) throw Error(message);
  }
  function fields(value, names2, message) {
    requireThat2(plain4(value) && equal2(Object.keys(value).sort(), [...names2].sort()), message);
  }
  function numberArgument(value, operator, parameters, used) {
    if (plain4(value)) {
      fields(value, ["param"], "A parameter has exactly one param field."), requireThat2(parameters.includes(value.param), "Unknown parameter."), used.add(value.param);
      return;
    }
    let minimum = operator === "move" ? 1 : -4, maximum = operator === "move" ? 9 : 4;
    requireThat2(Number.isInteger(value) && value >= minimum && value <= maximum, `Invalid ${operator} argument.`);
  }
  function validateProgram(program2, { parameters = [], chosen = null, limit = 300 } = {}) {
    let budget = { nodes: 0 }, used = /* @__PURE__ */ new Set();
    function visit2(node, depth = 0) {
      if (requireThat2(depth <= 8 && ++budget.nodes <= limit, "Program exceeds its depth or node limit."), requireThat2(Array.isArray(node) && node.length > 0, "A program must be an operator array."), node[0] === "seq") {
        requireThat2(node.length <= 17, "A seq has at most 16 children."), node.slice(1).forEach((child2) => visit2(child2, depth + 1));
        return;
      }
      if (node[0] === "call") {
        requireThat2(chosen && node[1] === chosen.name && node.length === chosen.parameters.length + 2, "A call must name the chosen definition with its declared number of arguments."), requireThat2(node.slice(2).every(Number.isSafeInteger), "Call arguments must be integers."), budget.nodes += node.length - 2, requireThat2(budget.nodes <= limit, "Program exceeds its node limit.");
        return;
      }
      requireThat2(["move", "turn"].includes(node[0]) && node.length === 2, "Expected move, turn or seq."), numberArgument(node[1], node[0], parameters, used), requireThat2(++budget.nodes <= limit, "Program exceeds its node limit.");
    }
    return visit2(program2), used;
  }
  function validateTask(task) {
    fields(task, ["id", "corpus", "candidates"], "Task must contain id, corpus and candidates."), requireThat2(typeof task.id == "string" && task.id.length > 0 && task.id.length <= 100, "Invalid task ID."), requireThat2(Array.isArray(task.corpus) && task.corpus.length >= 1 && task.corpus.length <= 8, "A task needs 1–8 programs."), task.corpus.forEach((program2) => validateProgram(program2)), requireThat2(Array.isArray(task.candidates) && task.candidates.length >= 2 && task.candidates.length <= 3, "A task needs 2–3 candidates.");
    let names2 = /* @__PURE__ */ new Set();
    task.candidates.forEach((candidate) => {
      fields(candidate, ["name", "parameters", "body"], "Invalid candidate fields."), requireThat2(typeof candidate.name == "string" && identifier2.test(candidate.name) && !names2.has(candidate.name), "Candidate names must be valid and unique."), names2.add(candidate.name), requireThat2(Array.isArray(candidate.parameters) && candidate.parameters.length <= 2, "A candidate has at most two parameters."), requireThat2(candidate.parameters.every((name) => typeof name == "string" && identifier2.test(name)) && new Set(candidate.parameters).size === candidate.parameters.length, "Parameters must be valid and unique.");
      let used = validateProgram(candidate.body, { parameters: candidate.parameters });
      requireThat2(used.size === candidate.parameters.length, "Every declared parameter must appear in the body.");
    });
  }
  function match2(pattern, original, bindings = /* @__PURE__ */ new Map()) {
    return plain4(pattern) ? bindings.has(pattern.param) ? bindings.get(pattern.param) === original : (bindings.set(pattern.param, original), !0) : Array.isArray(pattern) ? !Array.isArray(original) || pattern.length !== original.length ? !1 : pattern.every((part, index) => match2(part, original[index], bindings)) : pattern === original;
  }
  function matchesCall(original, rewritten, candidate) {
    let bindings = /* @__PURE__ */ new Map();
    return !candidate || rewritten[0] !== "call" || !match2(candidate.body, original, bindings) ? !1 : candidate.parameters.every((name, index) => bindings.get(name) === rewritten[index + 2]);
  }
  function legalRewrite(original, rewritten, candidate) {
    return rewritten[0] === "call" ? matchesCall(original, rewritten, candidate) : original[0] !== "seq" ? equal2(original, rewritten) : rewritten[0] !== "seq" || original.length !== rewritten.length ? !1 : original.slice(1).every((child2, index) => legalRewrite(child2, rewritten[index + 1], candidate));
  }
  function expectedCall(original, candidate) {
    let bindings = /* @__PURE__ */ new Map();
    return !candidate || !match2(candidate.body, original, bindings) ? null : ["call", candidate.name, ...candidate.parameters.map((name) => bindings.get(name))];
  }
  var callText = (call) => `${call[1]}(${call.slice(2).join(", ")})`;
  function rewriteFailure(original, rewritten, candidate, path = "root") {
    if (legalRewrite(original, rewritten, candidate)) return null;
    if (rewritten[0] === "call") {
      let expected = expectedCall(original, candidate), observed2 = `observed ${callText(rewritten)}`;
      return expected ? `${path}: ${observed2}, expected ${callText(expected)} from the original subtree.` : `${path}: ${observed2}, but the original subtree does not match ${candidate?.name ?? "the chosen definition"}; keep it or rewrite its children.`;
    }
    if (original[0] !== "seq" || rewritten[0] !== "seq" || original.length !== rewritten.length) return `${path}: keep the original structure and numbers, or replace an exactly matching subtree with one call.`;
    for (let index = 1; index < original.length; index++) {
      let failure3 = rewriteFailure(original[index], rewritten[index], candidate, `${path}.children[${index - 1}]`);
      if (failure3) return failure3;
    }
    return null;
  }
  function cost2(program2) {
    return Array.isArray(program2) ? program2[0] === "call" ? program2.length - 1 : 1 + program2.slice(1).reduce((sum, child2) => sum + cost2(child2), 0) : 1;
  }
  var definitionCost = (candidate) => 1 + candidate.parameters.length + cost2(candidate.body);
  function cheapest(program2, candidate) {
    let retained = program2[0] === "seq" ? 1 + program2.slice(1).reduce((sum, child2) => sum + cheapest(child2, candidate), 0) : cost2(program2);
    return match2(candidate.body, program2) ? Math.min(retained, 1 + candidate.parameters.length) : retained;
  }
  function minimumCost(task) {
    let baseline = task.corpus.reduce((sum, program2) => sum + cost2(program2), 0);
    return Math.min(baseline, ...task.candidates.map((candidate) => definitionCost(candidate) + task.corpus.reduce((sum, program2) => sum + cheapest(program2, candidate), 0)));
  }
  function observe(program2, candidate) {
    let trace = { segments: [], x: 0, y: 0, heading: 0 }, directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    function visit2(node, bindings = {}) {
      if (node[0] === "seq") {
        node.slice(1).forEach((child2) => visit2(child2, bindings));
        return;
      }
      if (node[0] === "call") {
        visit2(candidate.body, Object.fromEntries(candidate.parameters.map((name, index) => [name, node[index + 2]])));
        return;
      }
      let value = plain4(node[1]) ? bindings[node[1].param] : node[1];
      if (node[0] === "turn") {
        trace.heading = ((trace.heading + value) % 4 + 4) % 4;
        return;
      }
      let [dx, dy] = directions[trace.heading], x = trace.x + dx * value, y = trace.y + dy * value;
      trace.segments.push({ x1: trace.x, y1: trace.y, x2: x, y2: y }), trace.x = x, trace.y = y;
    }
    return visit2(program2), trace;
  }
  function costMessage(task, chosen, total, before, best) {
    if (!chosen) return `Behavior preserved, but keeping the original corpus costs ${before} and a supplied definition can lower the total to ${best}. Compare each definition’s full cost with what it saves across this corpus.`;
    let own2 = definitionCost(chosen) + task.corpus.reduce((sum, program2) => sum + cheapest(program2, chosen), 0);
    return own2 === best ? `Behavior preserved and ${chosen.name} is a cheapest choice, but some exactly matching subtrees were left unreplaced: ${total} against ${best}. Replace every exact match.` : best === before ? `Behavior preserved, but ${chosen.name} costs more to store than it saves here: ${total} against ${before} for the original corpus. Choosing no definition is cheapest.` : `Behavior preserved, but ${chosen.name} saves less than another choice: your best total with it is ${own2}, and the minimum is ${best}.`;
  }
  var stages = ["task", "shape", "legal-rewrite", "observation", "minimum-cost"];
  function judgeSelection(task, output) {
    let checks = [], stage = "task";
    try {
      validateTask(task), stage = "shape", fields(output, ["choice", "programs"], "Return exactly {choice, programs}; scores are derived by the checker.");
      let chosen = task.candidates.find((candidate) => candidate.name === output.choice);
      requireThat2(output.choice === null || chosen, "Choose null or a supplied candidate name."), requireThat2(Array.isArray(output.programs) && output.programs.length === task.corpus.length, "Keep one program per input, in its original order."), output.programs.forEach((program2) => validateProgram(program2, { chosen })), checks.push({ id: stage, passed: !0, detail: "The result is {choice, programs}, and every program uses only move, turn, seq and the chosen call." }), stage = "legal-rewrite", requireThat2(output.choice !== null || equal2(output.programs, task.corpus), "Choosing no library requires the original corpus unchanged."), task.corpus.forEach((program2, index) => {
        let failure3 = rewriteFailure(program2, output.programs[index], chosen);
        requireThat2(!failure3, `Program ${index + 1}, ${failure3} Use “Inspect a corpus program” to compare this input.`);
      }), checks.push({ id: stage, passed: !0, detail: "Every program is a legal rewrite of its corresponding input." }), stage = "observation";
      let traces = task.corpus.map((program2, index) => ({ before: observe(program2, null), after: observe(output.programs[index], chosen) }));
      requireThat2(traces.every((trace) => equal2(trace.before, trace.after)), "Ordered segments or the final position/heading changed."), checks.push({ id: stage, passed: !0, detail: "All ordered segments and final positions/headings are preserved." });
      let before = task.corpus.reduce((sum, program2) => sum + cost2(program2), 0), definitions = chosen ? definitionCost(chosen) : 0, programs2 = output.programs.reduce((sum, program2) => sum + cost2(program2), 0), total = definitions + programs2, best = minimumCost(task), passed = total === best;
      return checks.push({ id: "minimum-cost", passed, detail: `Stored total ${total} = definition ${definitions} + programs ${programs2}; minimum ${best}. Original cost ${before}.` }), { valid: !0, passed, checks, costs: { before, definitions, programs: programs2, total, best }, traces, message: passed ? "Behavior preserved at minimum total cost. Your explanation is reviewed separately." : costMessage(task, chosen, total, before, best) };
    } catch (error) {
      let message = String(error?.message ?? error).slice(0, 400);
      checks.push({ id: stage, passed: !1, detail: message });
      for (let later of stages.slice(stages.indexOf(stage) + 1)) checks.push({ id: later, passed: !1, notRun: !0, detail: "Not run: an earlier check failed." });
      return { valid: !1, passed: !1, checks, costs: null, traces: [], message };
    }
  }
  var workedTask = freeze({ id: "worked", corpus: [["seq", ["move", 3], ["turn", 1], ["move", 6]], ["seq", ["move", 4], ["turn", 1], ["move", 1]], corner3(3)], candidates });
  function rewriteWith(program2, candidate) {
    let call = expectedCall(program2, candidate);
    return call || (program2[0] === "seq" ? ["seq", ...program2.slice(1).map((child2) => rewriteWith(child2, candidate))] : program2);
  }
  function workedSelection() {
    let before = workedTask.corpus.reduce((sum, program2) => sum + cost2(program2), 0), rows = workedTask.candidates.map((candidate) => {
      let programs2 = workedTask.corpus.map((program2) => rewriteWith(program2, candidate)), total = definitionCost(candidate) + programs2.reduce((sum, program2) => sum + cost2(program2), 0);
      return { candidate, programs: programs2, total };
    }), best = rows.reduce((low, row) => row.total < low.total ? row : low), show = (program2) => program2[0] === "call" ? callText(program2) : JSON.stringify(program2), lines = [
      `Corpus: ${workedTask.corpus.map((program2) => JSON.stringify(program2)).join(", ")}`,
      `No definition: the original programs cost ${before}.`,
      ...rows.map(({ candidate, programs: programs2, total }) => `${candidate.name}: definition ${definitionCost(candidate)} + programs ${programs2.map(cost2).join(" + ")} = ${total}; rewrite ${programs2.map(show).join(", ")}.`),
      `Choose ${best.total < before ? best.candidate.name : "no definition"}: ${Math.min(best.total, before)} is the lowest total.`
    ], output = best.total < before ? { choice: best.candidate.name, programs: best.programs } : { choice: null, programs: workedTask.corpus };
    return { task: workedTask, text: lines.join(`
`), output, judged: judgeSelection(workedTask, output) };
  }

  // selection-runner.mjs
  var failure2 = (error) => ({ output: null, error });
  function parseResult(data) {
    if (data?.kind === "ivy-selection-error" && typeof data.error == "string" && data.error.length > 0 && data.error.length <= 300) return failure2(data.error);
    if (data?.kind !== "ivy-selection-result" || typeof data.encoded != "string" || data.encoded.length > 64e3) throw Error("The worker returned an invalid result envelope.");
    let output = JSON.parse(data.encoded);
    if (output === null) throw Error("The worker returned null instead of a result.");
    return { output, error: null };
  }
  function runSelection(code, task, { timeoutMs = 2e3 } = {}) {
    if (typeof code != "string" || !code.trim() || code.length > 2e4) return Promise.resolve(failure2("Supply JavaScript under 20,000 characters."));
    if (!Number.isInteger(timeoutMs) || timeoutMs < 50 || timeoutMs > 1e4) return Promise.resolve(failure2("The worker limit must be 50–10,000 milliseconds."));
    let input;
    try {
      let encoded = JSON.stringify(task);
      if (typeof encoded != "string" || encoded.length > 64e3) throw Error("Task input must be JSON under 64,000 characters.");
      input = JSON.parse(encoded);
    } catch (error) {
      return Promise.resolve(failure2(String(error.message).slice(0, 300)));
    }
    return new Promise((resolve) => {
      let worker, timer, settled = !1, finish = (result) => {
        settled || (settled = !0, clearTimeout(timer), worker?.terminate(), resolve(result));
      };
      try {
        worker = new Worker(new URL("./library-selection-worker.js", location.href)), timer = setTimeout(() => finish(failure2(`The worker exceeded ${timeoutMs} ms. Check for an infinite loop; no verdict was produced.`)), timeoutMs), worker.onerror = (event) => {
          event.preventDefault(), finish(failure2("The worker stopped unexpectedly. Check syntax and browser runner permissions."));
        }, worker.onmessageerror = () => finish(failure2("The worker response could not be read.")), worker.onmessage = ({ data }) => {
          try {
            finish(parseResult(data));
          } catch (error) {
            finish(failure2(String(error.message).slice(0, 300)));
          }
        }, worker.postMessage({ code, task: input });
      } catch (error) {
        finish(failure2(`Could not start the code runner: ${String(error.message).slice(0, 250)}`));
      }
    });
  }

  // applications.mjs
  var changeCases = [
    {
      id: "unroll",
      title: "1. Replace a loop",
      contract: "Draw two separate 2-unit segments east. Preserve their order and finish at (4, 0), heading east.",
      before: ["repeat", 2, ["move", 2]],
      after: ["seq", ["move", 2], ["move", 2]],
      target: ["seq", ["move", 2], ["move", 2]],
      explanation: "Unrolling this fixed loop keeps both ordered segments and the final pose. This is refactoring under the stated contract. A library learner may treat these as equivalent spellings; neither version fixes a failing task.",
      wrong: {
        repair: "A repair changes a program that failed its task. The loop already drew both segments and finished at (4, 0), so there was nothing to fix.",
        neither: "Both programs record the same two segments and final pose, so the change keeps the contract. That makes it a valid refactoring."
      }
    },
    {
      id: "direction",
      title: "2. Change a turn",
      contract: "Draw 2 units east, then 2 units south. Finish at (2, −2), heading south. The current program turns north instead.",
      before: ["seq", ["move", 2], ["turn", 1], ["move", 2]],
      after: ["seq", ["move", 2], ["turn", 3], ["move", 2]],
      target: ["seq", ["move", 2], ["turn", 3], ["move", 2]],
      explanation: "The old behavior fails the task. Changing the turn repairs it by changing the trace and final pose. Calling the two programs equivalent would erase the very error you repaired. A reusable patch needs a precondition and an independent task check.",
      wrong: {
        refactor: "A refactoring keeps the old behavior. Here the second segment now runs south instead of north, so the behavior changed, and the old program failed the task.",
        neither: "The change does alter behavior, but the new program meets the task that the old one failed. A change that fixes a failing task is a repair."
      }
    },
    {
      id: "segments",
      title: "3. Combine two moves",
      contract: "Record two separate 1-unit segments east, in order, and finish at (2, 0), heading east. Segment boundaries are observable, even on the same line.",
      before: ["seq", ["move", 1], ["move", 1]],
      after: ["move", 2],
      target: ["seq", ["move", 1], ["move", 1]],
      explanation: "The endpoints match, but the change replaces two recorded segments with one. It breaks this contract, so it is neither a valid refactoring nor a repair. A different contract might allow the change; a matching picture alone cannot authorize it.",
      wrong: {
        refactor: "The picture and the endpoint match, but this contract counts segments: one 2-unit segment replaces two 1-unit segments, so behavior changed.",
        repair: "The old program already met the task. The new one stops meeting it, because the contract requires two separate segments."
      }
    }
  ];
  function changeCase(id) {
    let item2 = changeCases.find((item3) => item3.id === id);
    if (!item2) throw Error("Choose one of the supplied change cases.");
    return item2;
  }
  function sameObservation(left, right) {
    return left.x === right.x && left.y === right.y && left.heading === right.heading && JSON.stringify(left.segments) === JSON.stringify(right.segments);
  }
  function classifyChange(beforeProgram, afterProgram, targetProgram) {
    let before = execute(beforeProgram), after = execute(afterProgram), target = execute(targetProgram), preserved = sameObservation(before, after), passedBefore = sameObservation(before, target), passedAfter = sameObservation(after, target);
    return { actual: classification(preserved, passedBefore, passedAfter), preserved, passedBefore, passedAfter };
  }
  function reviewChange(id, choice) {
    if (!["refactor", "repair", "neither"].includes(choice)) throw Error("Classify the change before checking it.");
    let item2 = changeCase(id), { actual, preserved, passedBefore, passedAfter } = classifyChange(item2.before, item2.after, item2.target);
    return { caseId: id, choice, actual, correct: choice === actual, preserved, passedBefore, passedAfter };
  }
  function classification(preserved, passedBefore, passedAfter) {
    return preserved && passedAfter ? "refactor" : !passedBefore && passedAfter ? "repair" : "neither";
  }

  // visuals.mjs
  function escape(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }
  function drawing(result, { label = "Program drawing", extent = result, pose: pose2 = !0, newest = null, ring = !1, legs = null } = {}) {
    let segments = result.segments, xs = [0, extent.x, result.x, ...extent.segments.flatMap((s) => [s.x1, s.x2])], ys = [0, extent.y, result.y, ...extent.segments.flatMap((s) => [s.y1, s.y2])], minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys), scale = Math.min(95, 250 / Math.max(1, maxX - minX), 180 / Math.max(1, maxY - minY)), px = (x) => 190 + (x - (minX + maxX) / 2) * scale, py = (y) => 142 - (y - (minY + maxY) / 2) * scale, gridUnit = Math.max(1, 10 ** Math.ceil(Math.log10(18 / scale))), gridSize = scale * gridUnit, gridId = `grid-${unique++}`, headingWord = ["east", "north", "west", "south"][result.heading], lines = segments.map((s, i) => {
      let dim = newest !== null && i !== newest ? " old-line" : "", text = legs?.[i] ? `${i + 1} · ${legs[i]}` : `${i + 1}`, longHorizontalLabel = legs?.[i] && s.y1 === s.y2, labelX = longHorizontalLabel ? Math.max(px(s.x1), px(s.x2)) - 12 : (px(s.x1) + px(s.x2)) / 2 + 8, anchor = longHorizontalLabel ? ' text-anchor="end"' : "";
      return `<path class="path-line${dim}" d="M${px(s.x1)} ${py(s.y1)}L${px(s.x2)} ${py(s.y2)}"/><text class="segment-number" x="${labelX}"${anchor} y="${(py(s.y1) + py(s.y2)) / 2 - 8}">${escape(text)}</text>`;
    }).join(""), joints = segments.slice(1).map((s) => `<circle class="segment-joint" cx="${px(s.x1)}" cy="${py(s.y1)}" r="4.5"/>`).join(""), directions = [[1, 0], [0, -1], [-1, 0], [0, 1]], [dx, dy] = directions[result.heading], ex = px(result.x), ey = py(result.y), arrow = `${ex + dx * 12},${ey + dy * 12} ${ex - dx * 6 - dy * 6},${ey - dy * 6 + dx * 6} ${ex - dx * 6 + dy * 6},${ey - dy * 6 - dx * 6}`, ending = pose2 ? `Final position (${result.x}, ${result.y}), heading ${headingWord}.` : `Final position (${result.x}, ${result.y}). Final heading hidden until you commit.`, marker = pose2 ? `<polygon class="end" points="${arrow}"/>` : `<circle class="end" cx="${ex}" cy="${ey}" r="6"/>`, side = (x) => x > 205 ? ` x="${x - 12}" text-anchor="end"` : ` x="${x + 12}"`, endText = "end", atStart = result.x === 0 && result.y === 0, unmoved = atStart && segments.length === 0, startLabel = `<text class="marker-label"${side(px(0))} y="${py(0) + 24}">start</text>`, finalSegment = segments.at(-1), endOffset = !atStart && finalSegment?.y1 === finalSegment?.y2 ? 32 : -14, endLabel = unmoved ? "" : `<text class="marker-label"${side(ex)} y="${ey + endOffset}">${endText}</text>`, ringMark = ring ? `<circle class="turn-ring" cx="${ex}" cy="${ey}" r="15"/>` : "", description = `${label}. ${segments.length} ordered segments. Each grid square is ${gridUnit} unit${gridUnit === 1 ? "" : "s"}. Start at (0, 0). ${ending} ${segments.map((s, i) => `Segment ${i + 1}${legs?.[i] ? `, ${legs[i]}` : ""}: (${s.x1},${s.y1}) to (${s.x2},${s.y2}).`).join(" ")}`, headingSymbol = ["→", "↑", "←", "↓"][result.heading];
    return `<figure class="trace-figure"><figcaption class="trace-heading">${escape(label)}</figcaption><svg class="drawing" role="img" aria-label="${escape(description)}" viewBox="0 0 380 284"><defs><pattern id="${gridId}" x="${px(0)}" y="${py(0)}" width="${gridSize}" height="${gridSize}" patternUnits="userSpaceOnUse"><path d="M${gridSize} 0H0V${gridSize}" fill="none" class="grid-line"/></pattern></defs><rect x="20" y="12" width="340" height="252" fill="url(#${gridId})"/>${lines}${joints}<circle class="start" cx="${px(0)}" cy="${py(0)}" r="6"/>${ringMark}${marker}${startLabel}${endLabel}</svg><div class="trace-readout"><span><small>Position</small><b>(${result.x}, ${result.y})</b></span><span><small>${pose2 ? "Heading" : "Heading hidden"}</small><b>${pose2 ? `${headingSymbol} ${headingWord}` : "until prediction"}</b></span></div><p class="trace-scale">Grid square = ${gridUnit} unit${gridUnit === 1 ? "" : "s"} · ${segments.length} segment${segments.length === 1 ? "" : "s"}</p></figure>`;
  }
  var unique = 0;
  function programNotation(program2) {
    let array = `[${JSON.stringify(program2[0])},
${program2.slice(1).map((child2) => `  ${JSON.stringify(child2)}`).join(`,
`)}
]`;
    return `<figure class="reading-figure" id="program-notation"><figcaption><strong>Two notations, one program tree</strong></figcaption><div class="notation-pair"><div><p class="notation-label">Nested array · interpreter input</p><pre>${escape(array)}</pre><p class="notation-label">Call notation · the same program</p><pre>${escape(format(program2))}</pre></div><div class="notation-tree"><p class="notation-label">seq groups these children</p><div class="tree" role="img" aria-label="Program tree: ${escape(format(program2))}. The seq root connects to move with argument 3, turn with argument 1, and move with argument 2, in that order.">${tree(program2)}</div><p class="tree-order">Run children left to right <span aria-hidden="true">→</span></p></div></div><dl class="command-key"><div><dt><code>move(n)</code></dt><dd>Draw forward n units.</dd></div><div><dt><code>turn(n)</code></dt><dd>Turn left n quarter-turns, without drawing. turn(3) is a right turn.</dd></div><div><dt><code>seq(…)</code></dt><dd>Run any number of children in order, including none.</dd></div><div><dt><code>repeat(n, body)</code></dt><dd>Run body n times.</dd></div></dl></figure>`;
  }
  function executionWork(runs) {
    let total = runs.reduce((sum, { result }) => sum + result.steps, 0);
    return `<figure class="reading-figure execution-work" id="execution-work"><figcaption><strong>Count programs. Then count the work inside.</strong><span>Worked examples of execution, not an enumeration order.</span></figcaption><div class="execution-columns" aria-hidden="true"><span>Candidate program</span><span>Executed primitive steps</span></div><ol class="execution-rows">${runs.map(({ program: program2, result }, index) => `<li><div class="execution-candidate"><span class="candidate-number">${index + 1}</span><code>${escape(format(program2))}</code></div><div class="execution-expansion"><span class="expansion-arrow" aria-hidden="true">→</span><ol class="primitive-steps">${result.trace.map((step) => `<li class="${step.op}"><code>${escape(format([step.op, step.value]))}</code></li>`).join("")}</ol><strong class="execution-count">${result.steps} steps</strong></div></li>`).join("")}</ol><div class="execution-totals"><div><strong>${runs.length}</strong><span>candidate programs</span></div><div><strong>${total}</strong><span>primitive steps in total</span></div></div><p class="figure-caption">Each row is one candidate. Its expansion can contain several primitive steps; <code>repeat</code> and <code>seq</code> add no primitive step of their own.</p></figure>`;
  }
  function tree(value, bindings = {}) {
    if (typeof value == "number") return `<div class="tree-node"><span class="token">${value}</span></div>`;
    if (!Array.isArray(value)) return `<div class="tree-node"><span class="token hole">${escape(value.param)}</span>${bindings[value.param] ? `<span class="binding">${escape(bindings[value.param]).replace(" · ", "<br>")}</span>` : ""}</div>`;
    let call = value[0] === "call", label = call ? value[1] : value[0];
    return `<div class="tree-node"><span class="token">${escape(label)}</span><div class="tree-children">${value.slice(call ? 2 : 1).map((child2) => tree(child2, bindings)).join("")}</div></div>`;
  }
  function costBars(score) {
    let max = Math.max(score.before, score.after, 1), split = Number.isFinite(score.definitionCost) && Number.isFinite(score.programCost), definition2 = split ? score.definitionCost / max * 1e3 : 0, programs2 = split ? score.programCost / max * 1e3 : score.after / max * 1e3, hatch = `cost-hatch-${unique++}`, row = (label, total, parts, description) => `<div class="cost-row"><div class="cost-heading"><span>${label}</span><span><strong>${total}</strong> units</span></div><svg class="bar-track cost-track" role="img" aria-label="${escape(description)}" viewBox="0 0 1000 24" preserveAspectRatio="none"><defs><pattern id="${hatch}-${label.startsWith("Without") ? "original" : "library"}" patternUnits="userSpaceOnUse" width="12" height="12"><rect width="12" height="12" fill="#efd3c2"/><path d="M-3 3L3 -3M0 12L12 0M9 15L15 9" stroke="#b66a50" stroke-width="3"/></pattern></defs>${parts}</svg></div>`, plain5 = row("Without library", score.before, `<rect class="cost-original" width="${score.before / max * 1e3}" height="24"/>`, `Without library: ${score.before} cost units`), revised = row("With library", score.after, `${split ? `<rect class="cost-definition" width="${definition2}" height="24"/>` : ""}<rect class="cost-programs" x="${definition2}" width="${programs2}" height="24" fill="url(#${hatch}-library)"/>`, `With library: ${score.after} cost units${split ? `, definition ${score.definitionCost} plus programs ${score.programCost}` : ""}`), accounting = split ? `<div class="cost-accounting"><div class="cost-term definition"><strong>${score.definitionCost}</strong><span>definition<br>paid once</span></div><span class="cost-plus" aria-hidden="true">+</span><div class="cost-term programs"><strong>${score.programCost}</strong><span>rewritten<br>programs</span></div></div>` : "";
    return `<div class="cost-comparison"><p class="mono-label">Whole description cost · one shared scale</p>${plain5}${revised}${accounting}</div>`;
  }
  function searchBars(panels, maximum = Math.max(...panels.map(([, run]) => run.evaluated), 1)) {
    return `<div class="search-measures">${panels.map(([label, run]) => {
      let endpoint = 3 + run.evaluated / maximum * 94, status = run.solved ? "target found" : "limit reached · target not found", marker = run.solved ? `<circle cx="${endpoint}%" cy="16" r="6" class="search-found"/>` : `<circle cx="${endpoint}%" cy="16" r="6" class="search-capped"/>`;
      return `<div class="search-measure"><div class="search-measure-heading"><span>${escape(label)}</span><strong>${run.evaluated}</strong></div><svg role="img" aria-label="${escape(label)}: ${run.evaluated} candidates evaluated; ${status}."><line x1="3%" x2="97%" y1="16" y2="16" class="search-measure-axis"/><line x1="3%" x2="${endpoint}%" y1="16" y2="16" class="search-measure-bar${run.solved ? "" : " stopped"}"/>${marker}</svg><p class="search-measure-status">${status}</p></div>`;
    }).join("")}<div class="search-measure-scale"><span>0</span><span>${maximum} candidates</span></div></div>`;
  }
  function metrics(items2) {
    return `<div class="metrics">${items2.map(([value, label]) => `<div class="metric"><strong>${escape(value)}</strong><span>${escape(label)}</span></div>`).join("")}</div>`;
  }
  function candidateTree(panels) {
    let description = panels.map((p2) => `${p2.title}: ${p2.actions.length} actions at every depth; the solution ${p2.path.join(", ")} is at depth ${p2.path.length}.`).join(" "), cards = panels.map(({ title, actions: actions2, path, macro }) => `<section class="search-branch-panel"><header><h4>${escape(title)}</h4><p><strong>${actions2.length}</strong> actions at each depth</p></header><ol class="search-depths">${path.map((step, depth) => `<li><div class="depth-label">Depth ${depth + 1}${depth === path.length - 1 ? "<span>target reached</span>" : ""}</div><div class="tree-actions">${actions2.map((name) => `<span class="tree-choice${name === step ? " on-path" : ""}${macro.includes(name) ? " macro" : ""}"><code>${escape(name)}</code>${name === step ? '<span class="path-cue">on solution</span>' : ""}</span>`).join("")}</div></li>`).join("")}</ol><p class="search-route"><span>Solution · ${path.length} action${path.length === 1 ? "" : "s"}</span><code>${escape(path.join(" → "))}</code></p></section>`).join("");
    return `<div class="candidate-tree" role="img" aria-label="${escape(description)}">${cards}<p class="figure-caption">Outlined route: the chosen action at each depth. Dashed boxes: library calls.</p></div>`;
  }
  function cycleFigure(steps) {
    let description = steps.map((step) => `${step.name}: ${step.changes}; passes ${step.passes} to the next phase.`).join(" ");
    return `${wideCycleFigure(steps)}<div class="cycle cycle-narrow" role="img" aria-label="${escape(description)}"><ol class="cycle-steps">${steps.map((step, index) => `<li><div class="cycle-stage"><span class="cycle-order">${index + 1}</span><div><strong>${escape(step.name)}</strong><span>${escape(step.changes)}</span></div></div>${index < steps.length - 1 ? `<div class="cycle-transfer"><span aria-hidden="true">↓</span>${escape(step.passes)}</div>` : ""}</li>`).join("")}</ol><p class="cycle-return"><span aria-hidden="true">↺</span><span>${escape(steps.at(-1).passes)}<br><strong>back to ${escape(steps[0].name)}</strong></span></p></div>`;
  }
  function wideCycleFigure(steps) {
    let width = steps.length * 190 + (steps.length - 1) * 60 + 20, parts = steps.map((step, index) => {
      let x = 10 + index * 250, arrow = index < steps.length - 1 ? `<path class="cycle-arrow" d="M${x + 190 + 4} 70H${x + 190 + 60 - 8}" marker-end="url(#cycle-wide-head)"/><text class="cycle-label" x="${x + 190 + 60 / 2}" y="28" text-anchor="middle">${escape(step.passes)}</text>` : "";
      return `<rect class="cycle-box" x="${x}" y="40" width="190" height="60" rx="4"/><text class="cycle-name" x="${x + 190 / 2}" y="66" text-anchor="middle">${escape(step.name)}</text><text class="cycle-change" x="${x + 190 / 2}" y="88" text-anchor="middle">${escape(step.changes)}</text>${arrow}`;
    }).join(""), back2 = `<path class="cycle-arrow" fill="none" d="M${width - 10 - 190 / 2} 104V136H${10 + 190 / 2}V108" marker-end="url(#cycle-wide-head)"/><text class="cycle-label" x="${width / 2}" y="154" text-anchor="middle">${escape(steps.at(-1).passes)}</text>`, description = steps.map((step) => `${step.name}: ${step.changes}; passes ${step.passes} to the next phase.`).join(" ");
    return `<svg class="cycle cycle-wide" role="img" aria-label="${escape(description)}" viewBox="0 0 ${width} 165"><defs><marker id="cycle-wide-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="cycle-head"/></marker></defs>${parts}${back2}</svg>`;
  }

  // drawing-framing.mjs
  var anchors = { origin: [24.447, 53.125], east: [71.884, 79.355], north: [40.408, 14.926] };

  // drawing-study.mjs
  var program = ["seq", ["move", 3], ["turn", 1], ["move", 2]], titles = ["Start", "1 · move(3)", "2 · turn(1)", "3 · move(2)"], notes = [
    "The cursor starts at the origin. Its arrow points east.",
    "move(3) draws the first segment. The heading stays east.",
    "turn(1) turns left in place. The position and drawn segment stay unchanged.",
    "move(2) adds two units along the new heading: north. It draws the second segment."
  ], drawingStates = titles.map((title, step) => ({
    title,
    note: notes[step],
    ...execute(["seq", ...program.slice(1, step + 1)])
  })), heading = (state) => ["east", "north", "west", "south"][state.heading];
  function axes() {
    return `<svg class="drawing-study-axes" viewBox="0 0 1440 960" aria-hidden="true">${[["origin", "(0, 0)", -20, 88], ["east", "+x · east", 0, 45], ["north", "+y · north", 0, -16]].map(([key, label, dx, dy]) => {
      let [x, y] = anchors[key];
      return `<text x="${x * 14.4 + dx}" y="${y * 9.6 + dy}" text-anchor="middle">${label}</text>`;
    }).join("")}</svg>`;
  }
  function drawingStudy() {
    return `<section class="drawing-study" aria-label="Worked corner: position and heading">
    <p class="drawing-study-intro">Inspect each instruction. The arrow’s tail marks the position; its tip shows the heading.</p>
    <div class="drawing-study-controls" role="group" aria-label="Worked example instruction">${titles.map((title, step) => `<button type="button" data-drawing-step="${step}" aria-pressed="${step === 3}" aria-controls="drawing-study-panel-${step}">${escape(title)}</button>`).join("")}</div>
    ${drawingStates.map((state, step) => `<div class="drawing-study-panel" id="drawing-study-panel-${step}" data-drawing-panel="${step}"${step === 3 ? "" : " hidden"}>
      <div class="drawing-study-stage"><img src="drawing-step-${step}.webp" width="1440" height="960" decoding="async" alt="${escape(state.title)}. ${state.segments.length} drawn segments. Position (${state.x}, ${state.y}), heading ${heading(state)}. One grid square is one drawing unit.">${axes()}<p class="drawing-study-fallback" hidden>Image unavailable. This step’s position, heading, segment count and instruction are in the text readout.</p></div>
      <div class="drawing-study-readout"><dl><div><dt>Position</dt><dd>(${state.x}, ${state.y})</dd></div><div><dt>Heading</dt><dd>${heading(state)}</dd></div><div><dt>Segments</dt><dd>${state.segments.length}</dd></div></dl><p>${escape(state.note)}</p></div>
    </div>`).join("")}
    <p class="drawing-study-status" role="status" aria-live="polite"></p>
    <p class="figure-caption">One grid square = one drawing unit. The height and materials make the arrow and path easier to see; this is a two-dimensional program.</p>
  </section>`;
  }
  function installDrawingStudy(doc = document) {
    let generations = /* @__PURE__ */ new WeakMap();
    function showImageState(image, unavailable) {
      if (!image.matches?.(".drawing-study-stage img")) return;
      let stage = image.closest(".drawing-study-stage");
      image.hidden = unavailable, stage.querySelector(".drawing-study-axes").toggleAttribute("hidden", unavailable), stage.querySelector(".drawing-study-fallback").hidden = !unavailable;
    }
    doc.addEventListener("error", (event) => showImageState(event.target, !0), !0), doc.addEventListener("load", (event) => showImageState(event.target, !1), !0), doc.querySelectorAll(".drawing-study-stage img").forEach((image) => {
      image.complete && showImageState(image, image.naturalWidth === 0);
    }), doc.addEventListener("click", async (event) => {
      let button = event.target.closest?.("[data-drawing-step]");
      if (!button) return;
      let root = button.closest(".drawing-study"), step = Number(button.dataset.drawingStep), panel = root.querySelector(`[data-drawing-panel="${step}"]`);
      if (!panel) return;
      let generation = (generations.get(root) ?? 0) + 1;
      generations.set(root, generation);
      let status = root.querySelector(".drawing-study-status");
      status.textContent = "Loading instruction image…";
      try {
        await panel.querySelector("img").decode();
      } catch {
        root.isConnected && generations.get(root) === generation && (status.textContent = "The image could not load. The previous view is unchanged; the complete trace is written above.");
        return;
      }
      if (!root.isConnected || generations.get(root) !== generation) return;
      root.querySelectorAll("[data-drawing-panel]").forEach((el) => el.hidden = el !== panel), root.querySelectorAll("[data-drawing-step]").forEach((el) => el.setAttribute("aria-pressed", String(el === button)));
      let state = drawingStates[step];
      status.textContent = `${state.title}: (${state.x}, ${state.y}), heading ${heading(state)}, ${state.segments.length} segments.`;
    });
  }

  // items.mjs
  var p = (name) => ({ param: name }), headings = ["east", "north", "west", "south"], headingName = (heading2) => headings[heading2], num = (value) => value < 0 ? `−${-value}` : String(value), corner4 = (size) => ["seq", ["move", size], ["turn", 1], ["move", size]], cornerLibrary = { corner: { parameters: ["p0"], body: corner4(p("p0")) } }, stairShape = (height) => ["seq", ["move", 1], ["turn", 1], ["move", height], ["turn", 3]], stairLibrary = { stair: { parameters: ["height"], body: stairShape(p("height")) } }, transferTargets = [stairShape(2), ["seq", ["move", 1], ["turn", 1], ["move", 1]], ["seq", ...stairShape(1).slice(1), ...stairShape(2).slice(1)]];
  function finalPose(program2, library = {}) {
    let result = execute(program2, { library });
    return { x: result.x, y: result.y, heading: result.heading };
  }
  var poseText = (pose2) => `(${num(pose2.x)}, ${num(pose2.y)}), heading ${headingName(pose2.heading)}`, samePose = (a, b) => a.x === b.x && a.y === b.y && a.heading === b.heading;
  function mapTurns(program2, change) {
    return Array.isArray(program2) ? program2[0] === "turn" ? change(program2) : [program2[0], ...program2.slice(1).map((child2) => mapTurns(child2, change))] : program2;
  }
  var dropTurns = (program2) => Array.isArray(program2) ? [program2[0], ...program2.slice(1).filter((child2) => !(Array.isArray(child2) && child2[0] === "turn")).map(dropTurns)] : program2;
  function narrate(program2, library = {}) {
    return execute(program2, { library }).trace.map((row) => row.op === "move" ? `move(${row.value}) reaches (${num(row.x)}, ${num(row.y)})` : `turn(${row.value}) faces ${headingName(row.heading)}`).join("; ");
  }
  function segmentsText(program2, library = {}) {
    return execute(program2, { library }).segments.map((s) => `(${num(s.x1)}, ${num(s.y1)}) → (${num(s.x2)}, ${num(s.y2)})`).join(", then ");
  }
  function poseVersion(id, prompt, program2, lead = "") {
    let answer = finalPose(program2), right = `${lead}${lead ? " " : ""}Trace: ${narrate(program2)}.`, rightTurns = finalPose(mapTurns(program2, ([op, n]) => [op, -n])), noTurns = finalPose(dropTurns(program2));
    return {
      id,
      type: "pose",
      prompt,
      answer,
      right: `${right} The final pose is ${poseText(answer)}.`,
      diagnose(value) {
        return samePose(value, answer) ? null : samePose(value, rightTurns) ? `${poseText(rightTurns)} is where the program ends if each turn(n) turns right. turn(n) turns left n quarter-turns, and positive y points north.` : samePose(value, noTurns) ? `${poseText(noTurns)} skips the turns. A turn adds no segment, but it changes the heading for every later move.` : value.x === answer.x && value.y === answer.y ? "The position is right and the heading is not. Track the heading after every turn, including the last one." : value.heading === answer.heading ? "The heading is right and the position is not. Apply each move along the heading it has at that point." : null;
      },
      other: "Trace one command at a time: a turn changes only the heading, and a move adds its distance along the current heading."
    };
  }
  function numberVersion(id, prompt, answer, unit, right, misses, other) {
    let grouped = /* @__PURE__ */ new Map();
    for (let [value, text] of misses)
      value !== answer && grouped.set(value, [...grouped.get(value) ?? [], text]);
    let known = Object.fromEntries([...grouped].map(([value, texts]) => [value, texts.length === 1 ? texts[0] : `Two different slips give ${value}. ${texts.join(" Or: ")}`]));
    return { id, type: "number", prompt, answer, unit, right, misses: known, other };
  }
  function choiceVersion(id, prompt, options, correct, feedback2, extra = {}) {
    return { id, type: "choice", prompt, options: options.map(([optionId, text]) => ({ id: optionId, text })), correct, feedback: feedback2, ...extra };
  }
  var amount = (value, unit) => `${value} ${value === 1 ? unit.replace(/s$/, "") : unit}`;
  function answerText(version) {
    return version.type === "choice" ? version.options.find((option) => option.id === version.correct).text : version.type === "number" ? amount(version.answer, version.unit) : poseText(version.answer);
  }
  var appendPose = (id, first, rest) => poseVersion(id, `Program A is ${format(first)}. Append ${format(rest)} to it. Starting at (0, 0), facing east, what final pose does the whole program reach?`, ["seq", ...first.slice(1), ...rest.slice(1)]);
  function treeReading(id, program2) {
    let executed = execute(program2).trace.filter((row) => row.op === "move").length, written = 0;
    return JSON.stringify(program2).replace(/"move"/g, () => (written++, "")), numberVersion(
      id,
      `How many move commands does ${format(program2)} execute?`,
      executed,
      "moves",
      `Each repeat(n, body) runs its body n times, so ${format(program2)} executes ${executed} moves.`,
      [[written, `${written} counts each written move once. repeat(n, body) runs its body n times, so a move inside it runs n times.`]],
      "Count the moves the program executes, not the moves it writes: repeat(n, body) runs its body n times."
    );
  }
  function segmentCount(id, program2) {
    let result = execute(program2), written = 0;
    JSON.stringify(program2).replace(/"move"/g, () => (written++, ""));
    let merged = result.segments.reduce((count2, segment2, index) => {
      let previous = result.segments[index - 1], sameLine = previous && previous.x2 === segment2.x1 && previous.y2 === segment2.y1 && Math.sign(previous.x2 - previous.x1) === Math.sign(segment2.x2 - segment2.x1) && Math.sign(previous.y2 - previous.y1) === Math.sign(segment2.y2 - segment2.y1);
      return count2 + (sameLine ? 0 : 1);
    }, 0);
    return numberVersion(
      id,
      `How many segments does ${format(program2)} record?`,
      result.segments.length,
      "segments",
      `Every executed move records its own segment, so the program records ${result.segments.length}, in order.`,
      [
        [written, `${written} counts each written move once, but repeat runs its body more than once and each run of a move records a segment.`],
        [merged, `${merged} merges moves that continue along the same line. Each move records its own segment, even on a straight line.`]
      ],
      "Count one segment for every move the program executes."
    );
  }
  function figureVersion(id, program2, wrong) {
    let target = finalPose(program2), options = [["drew", format(program2)], ...wrong.map(([optionId, other]) => [optionId, format(other)])], feedback2 = { drew: `This program draws each numbered segment in order and ends at ${poseText(target)}.` }, drawn = execute(program2).segments, span = (segment2) => `(${num(segment2.x1)}, ${num(segment2.y1)}) to (${num(segment2.x2)}, ${num(segment2.y2)})`;
    for (let [optionId, other] of wrong) {
      let segments = execute(other).segments, index = segments.findIndex((segment2, at) => JSON.stringify(segment2) !== JSON.stringify(drawn[at])), theirs = drawn[index] ? `the drawing's segment ${index + 1} runs from ${span(drawn[index])}` : `the drawing has only ${drawn.length} segments`;
      feedback2[optionId] = `This program's segment ${index + 1} runs from ${span(segments[index])}; ${theirs}. Its final pose is ${poseText(finalPose(other))}.`;
    }
    return choiceVersion(id, "This drawing starts at (0, 0), facing east. Which program drew it?", options, "drew", feedback2, { figure: program2 });
  }
  function bfsCount(id, actionsText, actions2, depth) {
    let levels = Array.from({ length: depth + 1 }, (_, d) => actions2 ** d), total = levels.reduce((sum, count2) => sum + count2, 0), words = ["empty", "one-action", "two-action", "three-action"];
    return numberVersion(
      id,
      `The searcher uses ${actions2} actions: ${actionsText}. Breadth-first, it tests the empty program, then every one-action program, and so on. How many candidate programs has it tested when it finishes the last ${words[depth]} program?`,
      total,
      "candidate programs",
      `${levels.map((count2, d) => `${count2} ${words[d]}`).join(" + ")} = ${total}.`,
      [
        [total - 1, `${total - 1} leaves out the empty program, which is tested first.`],
        [levels[depth], `${levels[depth]} counts only the ${words[depth]} programs; every shorter program is tested first.`],
        [actions2 * depth, `${actions2 * depth} adds the actions once per position. Each position can hold any of the ${actions2} actions, so the counts multiply.`]
      ],
      `Add the programs of each length: ${actions2} choices per position, multiplied across the positions.`
    );
  }
  function branchCount(id, prompt, primitives, calls, positions, callText2) {
    let actions2 = primitives + calls, answer = actions2 ** positions;
    return numberVersion(
      id,
      prompt,
      answer,
      "candidate programs",
      `${primitives} primitives + ${calls} ${callText2} = ${actions2} actions${positions > 1 ? `; ${positions} positions give ${Array(positions).fill(actions2).join(" × ")} = ${answer}` : ""}.`,
      [
        [primitives ** positions, `${primitives ** positions} is the primitives-only count. Each position can now hold any of ${actions2} actions.`],
        [primitives ** positions + calls, `${primitives ** positions + calls} adds the ${calls} calls once. The calls can fill any position, so the count is ${actions2} per position, multiplied.`],
        [actions2 * positions, `${actions2 * positions} adds the actions once per position; the choices multiply across positions.`]
      ],
      "Count the actions with the library, then multiply one choice per position."
    );
  }
  function callActions(id, prompt, primitives, argumentValues, arity, name) {
    let calls = argumentValues ** arity, answer = primitives + calls;
    return numberVersion(
      id,
      prompt,
      answer,
      "candidate programs",
      `Each combination of ${name}'s ${arity} arguments is its own action: ${argumentValues}${arity > 1 ? ` × ${argumentValues}` : ""} = ${calls} calls, plus ${primitives} primitives = ${answer}.`,
      [
        [primitives + argumentValues, `${primitives + argumentValues} adds one call per argument value. ${name} takes ${arity} arguments, and each combination is a separate action.`],
        [primitives + 1, `${primitives + 1} counts ${name} once. Each argument combination is a separate action.`],
        [calls, `${calls} counts only the ${name} calls; the ${primitives} primitives are still actions.`]
      ],
      "Count one action per primitive and one per argument combination of each call."
    );
  }
  function stepsCount(id, candidates2) {
    let steps = candidates2.map((program2) => execute(program2, { library: cornerLibrary }).steps), total = steps.reduce((sum, value) => sum + value, 0), written = candidates2.reduce((sum, program2) => sum + (program2[0] === "seq" ? program2.length - 1 : 1), 0);
    return numberVersion(
      id,
      `Search with corner tests three candidate programs: ${candidates2.map(format).join(", then ")}. Recall corner(n) = seq(move(n), turn(1), move(n)). How many primitive steps do the three candidates execute in total?`,
      total,
      "primitive steps",
      `The calls expand before they run: ${steps.join(" + ")} = ${total} primitive steps for ${candidates2.length} candidates.`,
      [
        [candidates2.length, `${candidates2.length} counts the candidate programs. Primitive steps count the moves and turns that run after each call expands.`],
        [written, `${written} counts one step per written command. corner(n) expands to three primitives: move, turn, move.`]
      ],
      "Expand each call, then count every move and turn that runs."
    );
  }
  function substitutePose(id, pattern, bindings) {
    let program2 = substitute(pattern, bindings), shown = Object.entries(bindings).map(([name, value]) => `${name}: ${value}`).join(", ");
    return poseVersion(
      id,
      `Substitute the bindings {${shown}} into the pattern ${format(pattern)}, then run the result from (0, 0), facing east. What final pose does it reach?`,
      program2,
      `Substitution gives ${format(program2)}.`
    );
  }
  function parameterCount(id, left, right) {
    let result = antiUnify(left, right), answer = result.parameters.length, sites = 0, count2 = (value) => {
      if (value && typeof value == "object" && !Array.isArray(value)) {
        sites++;
        return;
      }
      Array.isArray(value) && value.forEach(count2);
    };
    count2(result.pattern);
    let unordered = new Set(result.parameters.map((item2) => JSON.stringify([item2.left, item2.right].sort()))).size, pairs = result.parameters.map((item2) => `(${JSON.stringify(item2.left)}, ${JSON.stringify(item2.right)})`).join(", ");
    return numberVersion(
      id,
      `How many distinct parameters does the least general pattern of ${format(left)} and ${format(right)} have?`,
      answer,
      "parameters",
      `The distinct ordered pairs at the differing sites are ${pairs}; each gets one parameter, and a pair that recurs reuses its parameter: ${answer}.`,
      [
        [sites, `${sites} gives every differing site its own parameter. A recurring ordered pair shares one parameter.`],
        [unordered, `${unordered} treats a pair and its reverse, such as (3, 5) and (5, 3), as one pair. Order matters: reversed pairs get separate parameters.`],
        [1, "One parameter would force every differing site to hold the same value in each program, but the ordered pairs differ."]
      ],
      "List the ordered pair at each differing site. Each distinct pair gets one parameter."
    );
  }
  var nodes = (program2, test) => Array.isArray(program2) ? (test(program2) ? 1 : 0) + program2.slice(1).reduce((sum, child2) => sum + nodes(child2, test), 0) : 0;
  function unrolledCost(program2) {
    return Array.isArray(program2) ? program2[0] === "repeat" ? 1 + unrolledCost(program2[1]) + program2[1] * unrolledCost(program2[2]) : 1 + program2.slice(1).reduce((sum, child2) => sum + unrolledCost(child2), 0) : 1;
  }
  function programCost(id, program2) {
    let answer = nodeCost(program2), seqs = nodes(program2, (node) => node[0] === "seq"), repeats = nodes(program2, (node) => node[0] === "repeat"), slips = [
      [nodes(program2, () => !0), `${nodes(program2, () => !0)} counts only the operators. Every numeric argument, including a repeat count, costs 1 as well.`],
      [unrolledCost(program2), `${unrolledCost(program2)} charges the repeat body once per repetition. A repeat stores its body once: 1 + its count + its body.`]
    ];
    return seqs && slips.push([answer - seqs, `${answer - seqs} leaves out the ${seqs === 1 ? "seq operator, which costs 1" : "seq operators, which cost 1 each"}.`]), repeats && slips.push([answer - repeats, `${answer - repeats} leaves out the repeat count, which costs 1.`]), numberVersion(
      id,
      `What is the node cost of ${format(program2)}?`,
      answer,
      "cost units",
      `Every operator and every numeric argument costs 1, and a repeat stores its body once: ${answer}.`,
      slips,
      "Charge 1 per operator and 1 per numeric argument; a repeat charges its count and its body once."
    );
  }
  function definitionCost2(id, name, parameters, body) {
    let bodyCost = nodeCost(body), answer = 1 + parameters.length + bodyCost;
    return numberVersion(
      id,
      `What does the definition ${name}(${parameters.join(", ")}) = ${format(body)} cost?`,
      answer,
      "cost units",
      `1 for the name + ${parameters.length} for the declared parameter${parameters.length === 1 ? "" : "s"} + ${bodyCost} for the body = ${answer}.`,
      [
        [bodyCost, `${bodyCost} is the body alone. A definition also costs 1 for its name and 1 per declared parameter.`],
        [1 + bodyCost, `${1 + bodyCost} adds the name but not the declared parameters. Each declared parameter costs 1.`],
        [bodyCost + parameters.length, `${bodyCost + parameters.length} adds the parameters but not the name, which costs 1.`]
      ],
      "Add 1 for the name, 1 per declared parameter and the node cost of the body."
    );
  }
  function repayCount(id, definition2, original, call) {
    let n = 1;
    for (; original * n <= definition2 + call * n; ) n++;
    let ignoresCalls = Math.floor(definition2 / original) + 1;
    return numberVersion(
      id,
      `A definition costs ${definition2}. Each occurrence costs ${original} in the original programs and ${call} as a call. What is the smallest number of occurrences for which the complete new total is smaller than the original total?`,
      n,
      "occurrences",
      `With ${n} occurrences: ${definition2} + ${call} × ${n} = ${definition2 + call * n} against ${original} × ${n} = ${original * n}. With ${n - 1}: ${definition2 + call * (n - 1)} against ${original * (n - 1)}.`,
      [
        [n - 1, `With ${n - 1}: ${definition2} + ${call} × ${n - 1} = ${definition2 + call * (n - 1)} against ${original * (n - 1)}, so the library does not yet pay back its definition.`],
        [ignoresCalls, `${ignoresCalls} ignores the calls. Each rewritten occurrence still stores a call costing ${call}.`],
        [n + 1, `${n + 1} occurrences save, but so do ${n}: ${definition2 + call * n} against ${original * n}.`]
      ],
      "Compare the definition plus one call per occurrence with the original cost of the occurrences."
    );
  }
  function savingsVersion(id, count2, original, definition2, call) {
    let before = count2 * original, after = definition2 + count2 * call, answer = before - after;
    return numberVersion(
      id,
      `An evidence record lists ${count2} original programs at ${original} cost units each, one definition at ${definition2}, and ${count2} rewritten calls at ${call} each. What are the savings?`,
      answer,
      "cost units",
      `${count2} × ${original} = ${before} before; ${definition2} + ${count2} × ${call} = ${after} after; savings ${before} − ${after} = ${answer}.`,
      [
        [before - count2 * call, `${before - count2 * call} leaves out the stored definition, which is paid once.`],
        [before - definition2, `${before - definition2} leaves out the rewritten calls, which every program still stores.`],
        [after, `${after} is the new total. Savings are the original total minus the new total.`]
      ],
      "Savings are the original total minus the definition and every rewritten program."
    );
  }
  function totalWithLibrary(id, corpus, name, parameters, body) {
    let library = { [name]: { parameters, body } }, score = scoreLibrary(corpus, library);
    return numberVersion(
      id,
      `The corpus has ${corpus.length} programs: ${corpus.map(format).join(", ")}. The candidate is ${name}(${parameters.join(", ")}) = ${format(body)}, and each program becomes one call. What is the complete new total?`,
      score.after,
      "cost units",
      `The definition costs ${score.definitionCost} and the ${corpus.length} calls cost ${score.programCost}: ${score.after}, against ${score.before} for the original programs.`,
      [
        [score.programCost, `${score.programCost} counts only the calls. The definition of ${name} is stored too, once.`],
        [score.definitionCost, `${score.definitionCost} is the definition alone. Each program still stores a call.`],
        [score.before, `${score.before} is the cost of the original programs.`],
        [score.after - parameters.length, `${score.after - parameters.length} leaves out ${name}'s declared parameter${parameters.length === 1 ? "" : "s"}.`]
      ],
      "Add the definition once to the cost of every rewritten program."
    );
  }
  function stairSteps(id, candidate) {
    let steps = execute(candidate, { library: stairLibrary }).steps, calls = JSON.stringify(candidate).split('"call"').length - 1, written = candidate.length - 1;
    return numberVersion(
      id,
      `With stair(height) = ${format(stairLibrary.stair.body)} in the library, the searcher evaluates the single candidate ${format(candidate)}. How many primitive steps does it execute?`,
      steps,
      "primitive steps",
      `Each stair call expands to four primitives before it runs, so the candidate executes ${steps} primitive steps.`,
      [
        [1, "1 counts the candidate program. Primitive steps count the moves and turns that run."],
        [written, `${written} counts the written actions. Each stair call expands to four primitives.`],
        [calls, `${calls} counts the calls. Each stair call expands to four primitives.`]
      ],
      "Expand each call, then count every move and turn that runs."
    );
  }
  var flattenRoot = (program2) => program2[0] === "seq" && Array.isArray(program2[1]) && program2[1][0] === "seq" ? ["seq", ...program2[1].slice(1), ...program2.slice(2)] : program2, patternText = (pattern) => typeof pattern == "object" && !Array.isArray(pattern) ? `${pattern.param}, one hole for each whole program` : format(pattern);
  function flattenVersion(id, a, b) {
    let flat = flattenRoot(a), after = antiUnify(flat, b), before = antiUnify(a, b), pairs = after.parameters.map((item2) => `(${format(item2.left)}, ${format(item2.right)})`).join(" and "), shared = format(["seq", ["move", p("p0")], ["turn", 1], ["move", p("p0")]]), children2 = (tree2) => `${tree2.length - 1} children`, exposes = Array.isArray(after.pattern), reason = {
      after: exposes ? `After flattening, A is ${format(flat)}. The differing sites hold ${pairs}; each distinct ordered pair gets its own parameter.` : `After flattening, A is ${format(flat)}, with ${children2(flat)}, and B has ${children2(b)}. Different numbers of children make one hole for each whole program, so flattening exposes nothing here.`,
      shared: exposes ? `One shared p0 needs the same ordered pair at both moves, but they hold ${pairs}.` : `One shared p0 needs both moves compared site by site, but after flattening A has ${children2(flat)} and B has ${children2(b)}, so no move sites are compared.`,
      before: `That is the result before flattening, when A has ${children2(a)} and B has ${children2(b)}. After flattening, A is ${format(flat)}.`
    }, options = [["after", patternText(after.pattern)], ["shared", shared], ["before", patternText(before.pattern) === "seq(p0, p1)" ? "seq(p0, p1), one hole for each child" : patternText(before.pattern)]];
    return choiceVersion(
      id,
      `Apply the supplied equation seq(seq(a, b), c) = seq(a, b, c) to A = ${format(a)}. Then compare the result with B = ${format(b)}. Which least general pattern does anti-unification give?`,
      options,
      "after",
      reason
    );
  }
  var sameRun = (a, b) => a.x === b.x && a.y === b.y && a.heading === b.heading && JSON.stringify(a.segments) === JSON.stringify(b.segments), segmentsOf = (program2) => execute(program2).segments.length ? segmentsText(program2) : "no segment";
  function contractPair(id, pairs) {
    let equal3 = pairs.filter(([, left, right]) => sameRun(execute(left), execute(right)));
    if (equal3.length !== 1) throw Error(`${id} needs exactly one equal pair`);
    let feedback2 = Object.fromEntries(pairs.map(([optionId, left, right]) => {
      let [a, b] = [execute(left), execute(right)];
      return sameRun(a, b) ? [optionId, `Both record ${segmentsOf(left)} and finish at ${poseText(a)}. Instruction counts are outside the contract.`] : JSON.stringify(a.segments) !== JSON.stringify(b.segments) ? [optionId, `${format(left)} records ${segmentsOf(left)}, while ${format(right)} records ${segmentsOf(right)}. Ordered segments are part of the contract.`] : [optionId, `Both record ${segmentsOf(left)}, but ${format(left)} finishes at ${poseText(a)}, and ${format(right)} at ${poseText(b)}. The final pose is part of the contract.`];
    }));
    return choiceVersion(
      id,
      "Each program starts at (0, 0), facing east. Under the course contract, which pair is equal?",
      pairs.map(([optionId, left, right]) => [optionId, `${format(left)} and ${format(right)}`]),
      equal3[0][0],
      feedback2
    );
  }
  var bindingText = (bindings) => `{${Object.entries(bindings).map(([name, value]) => `${name}: ${format(value)}`).join(", ")}}`, returnText = (pattern, left, right) => `${format(pattern)} with ${bindingText(left)} and ${bindingText(right)}`;
  function generalizeVersion(id, left, right, wrong) {
    let result = antiUnify(left, right), pairs = result.parameters.map((item2) => `(${format(item2.left)}, ${format(item2.right)})`).join(" and "), options = [["right", returnText(result.pattern, result.leftBindings, result.rightBindings)], ...wrong.map(([optionId, value]) => [optionId, returnText(...value)])], reasons = {
      right: `The differing sites hold ${pairs}; each distinct ordered pair gets one parameter. Substituting leftBindings gives ${format(left)} and rightBindings gives ${format(right)}.`,
      swapped: `These bindings are swapped: substituting the first map gives ${format(right)}, which is the right input. leftBindings must reconstruct the left input.`,
      independent: "Both move sites hold the same ordered pair, so generalize reuses one parameter. A separate parameter for each site makes the pattern more general than the inputs need.",
      general: "An equal value stays concrete in the pattern. A hole where both inputs agree makes the pattern more general than the inputs need."
    };
    return choiceVersion(
      id,
      `generalize(left, right) returns {pattern, leftBindings, rightBindings}. For left = ${format(left)} and right = ${format(right)}, which return value is correct? Each option gives the pattern, then leftBindings, then rightBindings.`,
      options,
      "right",
      Object.fromEntries(options.map(([optionId]) => [optionId, reasons[optionId]]))
    );
  }
  var equalityOptions = [["all", "Equal as trees, after expansion and in behavior."], ["expanded", "Equal after expansion and in behavior, not as trees."], ["behavior", "Equal in behavior only; expansion leaves different trees."]];
  function equalityVersion(id, definitionText, library, left, right, order) {
    let tree2 = format(left) === format(right), [l, r] = [expand(left, library), expand(right, library)], expanded = format(l) === format(r);
    if (!sameRun(execute(left, { library }), execute(right, { library }))) throw Error(`${id} needs equal behavior`);
    let key = tree2 ? "all" : expanded ? "expanded" : "behavior", facts = `As trees, ${format(left)} and ${format(right)} ${tree2 ? "are the same" : "differ"}. Expanded, they are ${format(l)} and ${format(r)}${expanded ? ", the same tree" : ", still different trees"}. Both record ${segmentsText(left, library)} and finish at ${poseText(finalPose(left, library))}.`, lead = { all: "This option claims they are equal as trees.", expanded: "This option claims they are equal after expansion.", behavior: "This option claims expansion leaves different trees." }, options = order.map((optionId) => equalityOptions.find(([idOf]) => idOf === optionId));
    return choiceVersion(
      id,
      `${definitionText} Compare ${format(left)} with ${format(right)}. Which kinds of equality hold?`,
      options,
      key,
      Object.fromEntries(options.map(([optionId]) => [optionId, optionId === key ? facts : `${lead[optionId]} ${facts}`]))
    );
  }
  function matchVersion(id, name, parameters, body, subtree, options) {
    let bindings = match(body, subtree), callText2 = (args) => `${name}(${args.join(", ")})`, correctArgs = bindings && parameters.map((parameter2) => bindings[parameter2]), key = options.find(([, args]) => JSON.stringify(args) === JSON.stringify(correctArgs))[0], repeated = parameters.filter((parameter2) => JSON.stringify(body).split(`"${parameter2}"`).length > 2), reason = ([optionId, args]) => {
      if (optionId === key && bindings) return `Matching the body binds ${parameters.map((parameter2) => `${parameter2} = ${bindings[parameter2]}`).join(" and ")}, and a call lists its arguments in parameter order: ${callText2(correctArgs)}.`;
      if (optionId === key) return `${repeated.join(" and ")} occurs twice in the body, so both of its sites must bind the same number. In ${format(subtree)} they differ, so no call replaces it.`;
      if (args === null) return `Matching succeeds: it binds ${parameters.map((parameter2) => `${parameter2} = ${bindings[parameter2]}`).join(" and ")}, so ${callText2(correctArgs)} replaces the subtree.`;
      let expanded = substitute(body, Object.fromEntries(parameters.map((parameter2, index) => [parameter2, args[index]])));
      return `${callText2(args)} expands to ${format(expanded)}, not ${format(subtree)}.${bindings ? "" : ` ${repeated.join(" and ")} occurs twice in the body, so both sites must bind the same number.`}`;
    };
    return choiceVersion(
      id,
      `The definition ${name}(${parameters.join(", ")}) has the body ${format(body)}. Which call can replace ${format(subtree)}?`,
      options.map(([optionId, , text]) => [optionId, text]),
      key,
      Object.fromEntries(options.map((option) => [option[0], reason(option)]))
    );
  }
  var twiceLibrary = { twice: { parameters: ["p0"], body: ["seq", ["move", p("p0")], ["move", p("p0")]] } }, dashDefinition = { parameters: ["a"], body: ["seq", ["move", p("a")], ["turn", 1]] };
  function libraryChoice(id, target) {
    let plain5 = search(target, { budget: 80 }), withStair = search(target, { library: stairLibrary, budget: 80 }), key = plain5.solved && (!withStair.solved || plain5.evaluated <= withStair.evaluated) ? "plain" : "stair", counts = `Primitives-only search ${plain5.solved ? `finds it after ${plain5.evaluated} candidates` : `stops at the budget of ${plain5.evaluated} without it`}; search with stair ${withStair.solved ? `finds ${format(withStair.program)} after ${withStair.evaluated}` : `stops at ${withStair.evaluated} without it`}.`, why = key === "plain" ? "The stair calls add three actions at every position ahead of a short primitive solution." : "A stair call stands for four primitive commands, which brings the solution within the depth bound and near the front.";
    return choiceVersion(
      id,
      `Search with stair adds stair(1), stair(2) and stair(3) to the four primitive actions; both searches have budget 80 and depth bound 5. A fresh job is ${format(target)}. Which library makes the search evaluate fewer candidates?`,
      [["plain", "Primitives only: fewer candidates before the job."], ["stair", "Primitives + stair: its calls reach the job sooner."], ["tie", "Neither: both evaluate the same number of candidates."]],
      key,
      {
        [key]: `${counts} ${why}`,
        [key === "plain" ? "stair" : "plain"]: `${key === "plain" ? "A stair call is not in this job’s shortest program, so the calls only widen the search." : "Without stair, this job needs more primitive commands than the search reaches."} ${counts}`,
        tie: `The counts differ. ${counts}`
      }
    );
  }
  function selectionTotal(id, corpus, candidates2) {
    let scores = [["no definition", scoreLibrary(corpus, {})], ...Object.entries(candidates2).map(([name, definition2]) => [name, scoreLibrary(corpus, { [name]: definition2 })])], [bestName, best] = scores.reduce((low, row) => row[1].after < low[1].after ? row : low), lines = scores.map(([name, score]) => name === "no definition" ? `no definition: ${score.after}` : `${name}: ${score.definitionCost} + ${score.programCost} = ${score.after}`).join("; "), misses = scores.filter(([name]) => name !== bestName).map(([name, score]) => [score.after, `${score.after} is the total with ${name === "no definition" ? "no definition" : name}. Compare every choice and keep the lowest.`]);
    bestName !== "no definition" && misses.push([best.programCost, `${best.programCost} counts the rewritten programs but not the ${bestName} definition, which is paid once.`], [best.definitionCost, `${best.definitionCost} is the ${bestName} definition alone; every rewritten program is stored too.`]);
    let definitions = Object.entries(candidates2).map(([name, definition2]) => `${name}(${definition2.parameters.join(", ")}) = ${format(definition2.body)}`).join(" and ");
    return numberVersion(
      id,
      `A corpus has ${corpus.length} programs: ${corpus.map(format).join(", ")}. You may add one of two definitions, or neither: ${definitions}. A chosen definition replaces every subtree its body matches, and its cost is paid once. What is the lowest complete total you can reach?`,
      best.after,
      "cost units",
      `${lines}. The lowest is ${best.after}, with ${bestName}.`,
      misses,
      "Price each choice: the definition once plus every rewritten program, and the original programs for no definition."
    );
  }
  var classifyOptions = [["refactor", "A valid refactoring of the program"], ["repair", "A valid repair of the faulty program"], ["neither", "Neither one under this stated contract"]];
  function classifyVersion(id, contract, before, after, target, order) {
    let result = classifyChange(before, after, target), evidence = `Before ${result.passedBefore ? "meets" : "fails"} the task, after ${result.passedAfter ? "meets" : "fails"} it, and the original segments and final pose are ${result.preserved ? "preserved" : "not preserved"}.`, slip = {
      refactor: result.preserved ? "The behavior is preserved, but the program it preserves fails the task." : "A refactoring preserves the original segments and final pose, and this change does not.",
      repair: result.passedBefore ? "A repair needs a program that fails its task, and this one already met it." : "The program before fails the task, and so does the program after.",
      neither: result.actual === "repair" ? "This change turns a failing program into one that meets the task, which is a repair." : "This change keeps the behavior of a program that meets the task, which is a refactoring."
    }, meaning = { refactor: "A refactoring keeps the required behavior of a program that already meets it.", repair: "A repair changes a program that fails its task so that it meets it.", neither: "Neither fits when the change breaks the task or fixes nothing the contract asks for." };
    return choiceVersion(
      id,
      `Required behavior: ${contract} The change replaces ${format(before)} with ${format(after)}. How do you classify it?`,
      order.map((optionId) => classifyOptions.find(([idOf]) => idOf === optionId)),
      result.actual,
      Object.fromEntries(order.map((optionId) => [optionId, `${optionId === result.actual ? "" : `${slip[optionId]} `}${evidence} ${meaning[result.actual]}`]))
    );
  }
  var objectives = {
    programs: [
      { id: "primitive-or-learned", kind: "concept", text: "Tell a supplied primitive from an abstraction derived from example programs." },
      { id: "program-tree", kind: "concept", text: "Read a program tree: which commands run, in what order and how many times." },
      { id: "trace-pose", kind: "procedure", text: "Trace a move-and-turn program to its ordered segments and final pose." },
      { id: "trace-contract", kind: "concept", text: "Decide whether two results are equal under the contract: ordered segments and final pose." }
    ],
    search: [
      { id: "count-candidates", kind: "procedure", text: "Count the candidate programs a breadth-first search tests up to a given length." },
      { id: "bounded-failure", kind: "concept", text: "Interpret a search that stopped at its budget or its depth bound." },
      { id: "depth-and-branching", kind: "concept", text: "Predict how a library call changes solution length and the number of branches." },
      { id: "candidates-and-steps", kind: "concept", text: "Keep the count of candidate programs apart from the primitive steps they execute." }
    ],
    patterns: [
      { id: "substitute", kind: "procedure", text: "Substitute bindings into a pattern and run the program it reconstructs." },
      { id: "shared-parameter", kind: "principle", text: "Give a recurring ordered pair one parameter and keep different pairs independent." },
      { id: "generalize", kind: "procedure", text: "Write generalize: a least general pattern with bindings that reconstruct both inputs." }
    ],
    cost: [
      { id: "node-cost", kind: "procedure", text: "Compute the node cost of a program or a definition." },
      { id: "match-bindings", kind: "procedure", text: "Match a definition body against a subtree and read off its bindings." },
      { id: "total-cost", kind: "procedure", text: "Write totalCost: every definition once plus every rewritten program." },
      { id: "keep-or-drop", kind: "concept", text: "Keep or drop a candidate abstraction from its complete savings." }
    ],
    semantics: [
      { id: "equality-kinds", kind: "concept", text: "Tell structural equality, equality after expansion and behavioral equality apart." },
      { id: "sound-rule", kind: "concept", text: "Decide whether a rewrite rule preserves the trace of every program it applies to." },
      { id: "same-trace", kind: "procedure", text: "Write sameTrace: compare ordered segments and final pose, ignoring counters and the debug log." }
    ],
    transfer: [
      { id: "generator-limits", kind: "concept", text: "Decide whether a fresh target is reachable with the argument values the searcher tries." },
      { id: "transfer-choice", kind: "concept", text: "Choose a library for each fresh job from its effect on the search." },
      { id: "compression-vs-search", kind: "concept", text: "Keep training compression and fresh search results apart when stating a claim." },
      { id: "learning-cycle", kind: "concept", text: "Name what DreamCoder’s abstraction and dreaming phases each change." }
    ],
    project: [
      { id: "select-rewrite", kind: "procedure", text: "Choose zero or one definition and rewrite a corpus at the lowest total cost, preserving behavior." },
      { id: "evidence", kind: "concept", text: "Judge whether an evidence record supports its claim." },
      { id: "refactor-repair", kind: "concept", text: "Classify a change as a refactoring, a repair or neither under a stated contract." }
    ]
  }, items = {
    programs: [
      { id: "primitive-or-learned", title: "learned or supplied", place: "chunk", objective: "primitive-or-learned", pointer: 1, versions: [
        choiceVersion(
          "learned-corner",
          "The language supplies move, turn, seq and repeat. An author renames move to walk by hand. A searcher compares eight solved drawings, finds seq(move(n), turn(1), move(n)) in all of them, and stores it as corner(n). Which of these is a learned abstraction?",
          [["walk", "walk, because it adds a new name to the language"], ["corner", "corner, because it came from the solved drawings"], ["both", "both, because each adds a name programs can call"]],
          "corner",
          {
            walk: "Renaming a supplied primitive adds a name but derives nothing from example programs. walk is still the primitive move.",
            corner: "corner came from structure that the solved drawings share, so it is learned. walk is move under another name.",
            both: "Only corner was derived from example programs. walk renames the supplied primitive move, so it is not learned."
          }
        ),
        // IC-1: the keyed option shares no wording with version 1's key, so recalling that key does not answer this one.
        choiceVersion(
          "learned-uturn-search",
          "The language supplies move, turn, seq and repeat. A searcher finds seq(turn(1), turn(1)) in six solved drawings and stores it as uturn. An author also writes a command spin by hand as turn(4). Which of these is a learned abstraction?",
          [["spin", "spin: it is built from the supplied turn"], ["both", "both: each adds a command programs call"], ["uturn", "uturn: a searcher stored it from examples"]],
          "uturn",
          {
            spin: "spin was written by hand, not derived from example programs, so it is not learned, even though it is built from turn.",
            both: "Only uturn was derived from example programs. spin was written by hand.",
            uturn: "uturn came from structure that the solved drawings share, so it is learned. spin was written by hand."
          }
        )
      ] },
      { id: "tree-reading", title: "read a program tree", place: "chunk", objective: "program-tree", pointer: 2, versions: [
        treeReading("moves-in-repeat", ["seq", ["move", 1], ["repeat", 3, ["seq", ["move", 2], ["turn", 1]]], ["move", 4]]),
        treeReading("moves-in-repeat-four", ["seq", ["turn", 1], ["repeat", 4, ["seq", ["move", 1], ["move", 2]]], ["move", 3]])
      ] },
      { id: "pose-trace", title: "trace a final pose", place: "chunk", objective: "trace-pose", pointer: 3, versions: [
        poseVersion("pose-two-lefts", "Starting at (0, 0), facing east, run seq(move(3), turn(1), move(1), turn(1), move(2)). What final pose do you record?", ["seq", ["move", 3], ["turn", 1], ["move", 1], ["turn", 1], ["move", 2]]),
        poseVersion("pose-two-rights", "Starting at (0, 0), facing east, run seq(move(2), turn(3), move(2), turn(3), move(1)). What final pose do you record?", ["seq", ["move", 2], ["turn", 3], ["move", 2], ["turn", 3], ["move", 1]])
      ] },
      { id: "contract-pair", title: "equal under the contract", place: "chunk", objective: "trace-contract", pointer: 4, versions: [
        choiceVersion(
          "equal-full-turn",
          "Each program starts at (0, 0), facing east. Under the course contract, which pair is equal?",
          [["heading", "move(2) and seq(move(2), turn(1))"], ["full-turn", "move(2) and seq(move(2), turn(4))"], ["split", "move(2) and seq(move(1), move(1))"]],
          "full-turn",
          {
            heading: `Both draw ${segmentsText(["move", 2])}, but turn(1) leaves the second program at ${poseText(finalPose(["seq", ["move", 2], ["turn", 1]]))}. The final heading is part of the contract.`,
            "full-turn": `turn(4) is four left quarter-turns, a full turn. Both programs record one segment, ${segmentsText(["move", 2])}, and finish at ${poseText(finalPose(["move", 2]))}. The extra executed instruction is not part of the contract.`,
            split: `Both cover the same line, but seq(move(1), move(1)) records ${segmentsText(["seq", ["move", 1], ["move", 1]])}, while move(2) records one segment. Ordered segments are part of the contract.`
          }
        ),
        choiceVersion(
          "equal-repeat",
          "Each program starts at (0, 0), facing east. Under the course contract, which pair is equal?",
          [["repeat", "repeat(2, move(1)) and seq(move(1), move(1))"], ["merged", "seq(move(1), move(1)) and seq(move(2), turn(4))"], ["order", "seq(move(1), turn(1)) and seq(turn(1), move(1))"]],
          "repeat",
          {
            repeat: `repeat(2, move(1)) runs move(1) twice, so both programs record ${segmentsText(["repeat", 2, ["move", 1]])} and finish at ${poseText(finalPose(["repeat", 2, ["move", 1]]))}.`,
            merged: `Both end at ${poseText(finalPose(["move", 2]))}, since turn(4) is a full turn, but one records two segments and the other records one. Ordered segments are part of the contract.`,
            order: `Turning first sends the move north: the second program records ${segmentsText(["seq", ["turn", 1], ["move", 1]])} and the first records ${segmentsText(["seq", ["move", 1], ["turn", 1]])}.`
          }
        )
      ] },
      { id: "figure-program", place: "check", objective: "program-tree", pointer: 2, versions: [
        figureVersion("figure-right-then-left", ["seq", ["move", 2], ["turn", 3], ["move", 1], ["turn", 1], ["move", 1]], [["left-first", ["seq", ["move", 2], ["turn", 1], ["move", 1], ["turn", 3], ["move", 1]]], ["lengths", ["seq", ["move", 1], ["turn", 3], ["move", 2], ["turn", 1], ["move", 1]]]]),
        figureVersion("figure-two-lefts", ["seq", ["move", 1], ["turn", 1], ["move", 2], ["turn", 1], ["move", 1]], [["rights", ["seq", ["move", 1], ["turn", 3], ["move", 2], ["turn", 3], ["move", 1]]], ["swapped", ["seq", ["move", 2], ["turn", 1], ["move", 1], ["turn", 1], ["move", 2]]]])
      ] },
      { id: "segment-count", place: "check", objective: "trace-contract", pointer: 4, versions: [
        segmentCount("segments-repeat-corner", ["repeat", 2, ["seq", ["move", 1], ["turn", 1], ["move", 1]]]),
        segmentCount("segments-straight-run", ["seq", ["move", 2], ["repeat", 3, ["move", 1]], ["turn", 1], ["move", 1]])
      ] }
    ],
    search: [
      { id: "bfs-count", title: "count the candidates", place: "chunk", objective: "count-candidates", pointer: 1, versions: [
        bfsCount("bfs-four-actions", "move(1), move(2), turn(1) and turn(3)", 4, 2),
        bfsCount("bfs-three-actions", "move(1), turn(1) and turn(3)", 3, 3)
      ] },
      { id: "bound-meaning", title: "read a bounded failure", place: "chunk", objective: "bounded-failure", pointer: 2, versions: [
        // IC-3 (assessment-01): the prompt states only the total. The per-length breakdown it used to print
        // (1 + 4 + 16 + ...) answered bfs-count version 1, which sits above it on the same page.
        choiceVersion(
          "depth-exhausted",
          `A search with depth bound 4 and budget 500 stops after ${[0, 1, 2, 3, 4].map((d) => 4 ** d).reduce((a, b) => a + b)} candidate programs without a match, having tested every sequence of up to 4 of its 4 actions. Which conclusion does this run support?`,
          [["no-short", "No program of up to 4 actions matches; a longer one might."], ["impossible", "These actions cannot draw the target in any program."], ["budget", "A budget of 1000 with depth bound 4 would find a match."]],
          "no-short",
          {
            "no-short": "The run tested every sequence of up to 4 actions, so it rules out exactly those. A depth bound of 5 or more could still find a match.",
            impossible: "The run tested only sequences of up to 4 actions. A longer program is outside this run, so it can still draw the target.",
            budget: `The run stopped at ${[0, 1, 2, 3, 4].map((d) => 4 ** d).reduce((a, b) => a + b)} because no sequence of up to 4 actions was left; the budget of 500 was not used up. More budget at the same depth bound tests nothing new.`
          }
        ),
        choiceVersion(
          "budget-exhausted",
          "A search with depth bound 5 and budget 100 stops after 100 candidate programs without a match. Which conclusion does this run support?",
          [["no-five", "No program of up to 5 actions matches the target."], ["impossible", "These actions cannot draw the target in any program."], ["first-hundred", "The first 100 candidates in this order miss the target."]],
          "first-hundred",
          {
            "no-five": "The budget of 100 ran out first. With 4 actions there are far more than 100 sequences of up to 5 actions, so most were never tested.",
            impossible: "The run tested only the first 100 candidates. Later candidates, and longer programs, are outside this run.",
            "first-hundred": "The budget stopped the run, so it rules out exactly the 100 candidates it tested, in this order."
          }
        )
      ] },
      { id: "branching-count", title: "count the branches", place: "chunk", objective: "depth-and-branching", pointer: 3, versions: [
        branchCount("two-action-with-corner", "Primitives-only search uses 4 actions. Search with corner adds corner(1), corner(2) and corner(3). How many two-action candidate programs does search with corner have?", 4, 3, 2, "corner calls"),
        callActions("bend-one-action", "Primitives-only search uses 4 actions. A library adds bend(a, b), and the searcher tries a and b from 1, 2 and 3. How many one-action candidate programs does search with bend have?", 4, 3, 2, "bend")
      ] },
      { id: "steps-count", title: "candidates and steps", place: "chunk", objective: "candidates-and-steps", pointer: 4, versions: [
        stepsCount("steps-three-candidates", [["move", 2], ["call", "corner", 2], ["seq", ["call", "corner", 1], ["call", "corner", 1]]]),
        stepsCount("steps-mixed-candidates", [["turn", 1], ["call", "corner", 1], ["seq", ["call", "corner", 2], ["move", 1]]])
      ] },
      { id: "review-pose-search", place: "check", objective: "trace-pose", pointer: ["programs", 3], versions: [
        poseVersion("returned-pose-right", "A searcher returns seq(move(2), turn(3), move(1), turn(3), move(2)). Starting at (0, 0), facing east, what final pose does it reach?", ["seq", ["move", 2], ["turn", 3], ["move", 1], ["turn", 3], ["move", 2]]),
        poseVersion("returned-pose-left", "A searcher returns seq(turn(1), move(3), turn(3), move(2)). Starting at (0, 0), facing east, what final pose does it reach?", ["seq", ["turn", 1], ["move", 3], ["turn", 3], ["move", 2]])
      ] },
      { id: "two-measures", place: "check", objective: "candidates-and-steps", pointer: 4, versions: [
        choiceVersion(
          "p-fewer-candidates",
          "Search P finds the target after 12 candidate programs and 40 primitive steps. Search Q finds it after 30 candidate programs and 31 primitive steps. Which statement is right?",
          [["split", "P tested fewer candidates; Q executed fewer steps."], ["p-both", "P tested fewer candidates and executed fewer steps."], ["q-both", "Q tested fewer candidates and executed fewer steps."]],
          "split",
          {
            split: "P tested 12 candidates against 30, and Q executed 31 primitive steps against 40. The two measures can rank searches differently.",
            "p-both": "P tested fewer candidates (12 against 30), but it executed more primitive steps (40 against 31).",
            "q-both": "Q executed fewer primitive steps (31 against 40), but it tested more candidates (30 against 12)."
          }
        ),
        choiceVersion(
          "q-fewer-candidates",
          "Search P finds the target after 45 candidate programs and 52 primitive steps. Search Q finds it after 9 candidate programs and 70 primitive steps. Which statement is right?",
          [["p-both", "P tested fewer candidates and executed fewer steps."], ["split", "Q tested fewer candidates; P executed fewer steps."], ["q-both", "Q tested fewer candidates and executed fewer steps."]],
          "split",
          {
            split: "Q tested 9 candidates against 45, and P executed 52 primitive steps against 70. The two measures can rank searches differently.",
            "p-both": "P executed fewer primitive steps (52 against 70), but it tested more candidates (45 against 9).",
            "q-both": "Q tested fewer candidates (9 against 45), but it executed more primitive steps (70 against 52)."
          }
        )
      ] },
      // IC-7 (practice-03): re-asks of chapter 1 objectives with new cases.
      { id: "review-tree-reading", place: "check", objective: "program-tree", pointer: ["programs", 2], versions: [
        treeReading("moves-nested-repeat", ["repeat", 2, ["seq", ["move", 1], ["repeat", 3, ["move", 2]]]]),
        treeReading("moves-repeat-then-moves", ["seq", ["repeat", 3, ["seq", ["move", 1], ["turn", 1]]], ["move", 2], ["move", 1]])
      ] }
    ],
    patterns: [
      { id: "substitute-pose", title: "substitute and run", place: "chunk", objective: "substitute", pointer: 1, versions: [
        substitutePose("substitute-turn-three", ["seq", ["move", p("p0")], ["turn", p("p1")], ["move", p("p0")]], { p0: 4, p1: 3 }),
        substitutePose("substitute-turn-first", ["seq", ["turn", p("p1")], ["move", p("p0")], ["turn", p("p1")], ["move", p("p0")]], { p0: 2, p1: 1 })
      ] },
      // IC-1: the two versions have different keys. Version 1 ties both moves; version 2 has reversed pairs.
      { id: "second-pair", title: "compare two pairs", place: "chunk", objective: "shared-parameter", pointer: 3, versions: [
        choiceVersion(
          "corner-and-zigzag",
          "Pair 1 is seq(move(3), turn(1), move(3)) and seq(move(4), turn(1), move(4)). Pair 2 is seq(move(1), turn(3), move(1), turn(1)) and seq(move(6), turn(3), move(6), turn(1)). What do the two pairs have in common?",
          [["shared", "In each pair, one ordered pair of values fills two sites."], ["turns", "In each pair, the two programs differ only in their turns."], ["independent", "In each pair, each differing move needs its own parameter."]],
          "shared",
          {
            shared: "Pair 1 repeats (3, 4) at both moves and pair 2 repeats (1, 6) at both moves. In each, one parameter used twice keeps the two sites equal. Paragraph 3 states this as a rule.",
            turns: "In both pairs the turns are equal; only the moves differ, as (3, 4) and (1, 6).",
            independent: "In each pair both moves see the same ordered pair, (3, 4) or (1, 6), so one parameter can fill both sites and keep them equal."
          }
        ),
        choiceVersion(
          "swapped-legs",
          "Pair 1 is seq(move(3), turn(1), move(4)) and seq(move(4), turn(1), move(3)). Pair 2 is seq(move(2), turn(3), move(5), turn(1)) and seq(move(5), turn(3), move(2), turn(1)). What do the two pairs have in common?",
          [["shared", "In each pair, one ordered pair of values fills two sites."], ["reversed", "In each pair, the two moves see one pair and its reverse."], ["turns", "In each pair, the two programs differ only in their turns."]],
          "reversed",
          {
            reversed: "Pair 1 sees (3, 4) at its first move and (4, 3) at its second; pair 2 sees (2, 5) and then (5, 2). A pair and its reverse are different ordered pairs, so the two moves need separate parameters. Paragraph 3 states this as a rule.",
            shared: "The first move sees (3, 4) and the second sees (4, 3) in pair 1; (2, 5) and (5, 2) in pair 2. Reversed pairs are different ordered pairs, so no pair fills two sites.",
            turns: "In both pairs the turns are equal; only the moves differ, as (3, 4) and (4, 3) in pair 1, and (2, 5) and (5, 2) in pair 2."
          }
        )
      ] },
      { id: "parameter-count", title: "count the parameters", place: "chunk", objective: "shared-parameter", pointer: 3, versions: [
        parameterCount("three-distinct-pairs", ["seq", ["move", 2], ["move", 3], ["turn", 1], ["move", 5]], ["seq", ["move", 4], ["move", 1], ["turn", 1], ["move", 6]]),
        parameterCount("move-tied-to-count", ["seq", ["move", 3], ["repeat", 3, ["turn", 1]]], ["seq", ["move", 5], ["repeat", 5, ["turn", 1]]])
      ] },
      { id: "review-branching", place: "check", objective: "depth-and-branching", pointer: ["search", 3], versions: [
        branchCount("three-action-zig", "A searcher has 4 primitive actions and the calls zig(1), zig(2) and zig(3). How many three-action candidate programs can it form?", 4, 3, 3, "zig calls"),
        branchCount("two-action-hop", "A searcher has 4 primitive actions and the calls hop(1) and hop(2). How many two-action candidate programs can it form?", 4, 2, 2, "hop calls")
      ] },
      { id: "reversed-pairs", place: "check", objective: "shared-parameter", pointer: 3, versions: [
        parameterCount("reversed-legs", ["seq", ["move", 1], ["turn", 1], ["move", 2]], ["seq", ["move", 2], ["turn", 1], ["move", 1]]),
        parameterCount("reversed-and-recurring", ["seq", ["move", 3], ["move", 5], ["move", 3], ["move", 5]], ["seq", ["move", 5], ["move", 3], ["move", 5], ["move", 4]])
      ] },
      { id: "review-contract", place: "check", objective: "trace-contract", pointer: ["programs", 4], versions: [
        contractPair("equal-five-quarter-turns", [["turns", ["turn", 1], ["seq", ["turn", 3], ["turn", 2]]], ["split", ["move", 3], ["seq", ["move", 2], ["move", 1]]], ["heading", ["move", 2], ["seq", ["move", 2], ["turn", 2]]]]),
        contractPair("equal-full-turn-first", [["once", ["seq", ["move", 1], ["move", 1]], ["repeat", 1, ["move", 2]]], ["order", ["seq", ["turn", 2], ["move", 1]], ["seq", ["move", 1], ["turn", 2]]], ["full", ["repeat", 1, ["move", 2]], ["seq", ["turn", 4], ["move", 2]]]])
      ] }
    ],
    cost: [
      { id: "program-cost", title: "price a program", place: "chunk", objective: "node-cost", pointer: 2, versions: [
        programCost("cost-seq-repeat", ["seq", ["move", 2], ["repeat", 3, ["turn", 1]]]),
        // IC-3: the old version keyed 9, which the worked block below prints as its body cost.
        programCost("cost-repeat-then-turn", ["seq", ["repeat", 2, ["seq", ["move", 3], ["turn", 1], ["move", 1]]], ["turn", 3]])
      ] },
      { id: "definition-cost", title: "price a definition", place: "chunk", objective: "node-cost", pointer: 3, versions: [
        // IC-3: the old version keyed 10, which the worked block below prints for five calls.
        definitionCost2("define-hop2-turn", "hop2", ["a", "b"], ["seq", ["move", p("a")], ["turn", p("b")], ["move", p("a")], ["turn", 1]]),
        definitionCost2("define-spin", "spin", ["n"], ["repeat", p("n"), ["turn", 1]])
      ] },
      // IC-8 (practice-06, practice-10): paragraph 5 now teaches matching, just before this item.
      { id: "match-subtree", title: "match a body to a subtree", place: "chunk", objective: "match-bindings", pointer: 5, versions: [
        choiceVersion(
          "match-corner",
          "The definition corner(p0) has the body seq(move(p0), turn(1), move(p0)). Which subtree can the rewriter replace with a corner call?",
          [["match", "seq(move(4), turn(1), move(4)), as corner(4)"], ["unequal", "seq(move(4), turn(1), move(5)), as corner(4)"], ["turn", "seq(move(4), turn(3), move(4)), as corner(4)"]],
          "match",
          {
            match: "Both moves bind p0 = 4 and turn(1) matches the fixed turn, so the subtree becomes corner(4).",
            unequal: "p0 appears twice in the body, so both moves must bind the same number. 4 and 5 differ, so this subtree does not match.",
            turn: "turn(1) in the body is fixed, not a parameter, so turn(3) does not match it."
          }
        ),
        choiceVersion(
          "match-bend",
          "The definition bend(a, b) has the body seq(move(a), turn(1), move(b)). Which call can replace seq(move(6), turn(1), move(2))?",
          [["ba", "bend(2, 6), with a = 2 and b = 6"], ["none", "no call, since a and b must be equal"], ["ab", "bend(6, 2), with a = 6 and b = 2"]],
          "ab",
          {
            ab: "Matching the body binds a to the first move, 6, and b to the second, 2. The call lists arguments in parameter order: bend(6, 2).",
            ba: "bend(2, 6) expands to seq(move(2), turn(1), move(6)): the legs swap. a binds the first move, 6.",
            none: "a and b are different parameters, so they may bind different numbers. Only a repeated parameter forces equal values."
          }
        )
      ] },
      { id: "repay-count", place: "check", objective: "keep-or-drop", pointer: 4, versions: [
        repayCount("repay-nine", 9, 7, 2),
        repayCount("repay-thirteen", 13, 5, 3)
      ] },
      { id: "review-shared", place: "check", objective: "shared-parameter", pointer: ["patterns", 3], versions: [
        parameterCount("count-tied-to-first-leg", ["repeat", 3, ["seq", ["move", 3], ["turn", 1], ["move", 2]]], ["repeat", 5, ["seq", ["move", 5], ["turn", 1], ["move", 4]]]),
        parameterCount("turns-legs-and-tail", ["seq", ["turn", 1], ["move", 6], ["turn", 1], ["move", 2]], ["seq", ["turn", 3], ["move", 8], ["turn", 3], ["move", 4]])
      ] },
      { id: "review-learned", place: "check", objective: "primitive-or-learned", pointer: ["programs", 1], versions: [
        choiceVersion(
          "learned-frame",
          "A library holds three definitions. A discovery run stored frame(n) after comparing twelve solved drawings. An author typed go(n) as another name for move(n). An author wrote zag() by hand. Which definitions are learned?",
          [["frame", "frame alone, found in the solved drawings"], ["frame-go", "frame and go, since go reuses a primitive"], ["all", "all three, since each sits in the library"]],
          "frame",
          {
            frame: "Only frame was derived from example programs. go renames the supplied move and zag was written by hand; each adds a name and derives nothing from examples.",
            "frame-go": "go is the supplied move under another name. Renaming derives nothing from example programs, so go is not learned.",
            all: "Sitting in the library does not make a definition learned. go renames a primitive and zag was written by hand; only frame was derived from examples."
          }
        ),
        choiceVersion(
          "learned-built-on",
          "A discovery run over solved drawings stores tri(n). An author renames turn to rot. A second discovery run, over programs that already call tri, stores hex(n) = seq(tri(n), tri(n)). Which definitions are learned?",
          [["tri", "tri alone, from the first discovery run"], ["rot", "tri and rot, the two names added first"], ["tri-hex", "tri and hex, each stored by a discovery run"]],
          "tri-hex",
          {
            "tri-hex": "Both were derived from example programs: hex came from programs that already called tri, and a learned definition may build on earlier ones. rot only renames the supplied turn.",
            tri: "hex was also derived from example programs, by the second discovery run. Building on tri does not stop it from being learned.",
            rot: "rot renames the supplied turn and derives nothing from examples. hex was derived by the second discovery run."
          }
        )
      ] },
      { id: "review-generalize", place: "check", objective: "generalize", pointer: ["patterns", 3], versions: [
        generalizeVersion("generalize-turn-differs", ["seq", ["move", 2], ["turn", 1], ["move", 2]], ["seq", ["move", 5], ["turn", 3], ["move", 5]], [
          ["swapped", [["seq", ["move", p("p0")], ["turn", p("p1")], ["move", p("p0")]], { p0: 5, p1: 3 }, { p0: 2, p1: 1 }]],
          ["independent", [["seq", ["move", p("p0")], ["turn", p("p1")], ["move", p("p2")]], { p0: 2, p1: 1, p2: 2 }, { p0: 5, p1: 3, p2: 5 }]]
        ]),
        generalizeVersion("generalize-repeat-body", ["repeat", 2, ["seq", ["move", 3], ["turn", 1], ["move", 5]]], ["repeat", 4, ["seq", ["move", 6], ["turn", 3], ["move", 5]]], [
          ["general", [["repeat", p("p0"), ["seq", ["move", p("p1")], ["turn", p("p2")], ["move", p("p3")]]], { p0: 2, p1: 3, p2: 1, p3: 5 }, { p0: 4, p1: 6, p2: 3, p3: 5 }]],
          ["swapped", [["repeat", p("p0"), ["seq", ["move", p("p1")], ["turn", p("p2")], ["move", 5]]], { p0: 4, p1: 6, p2: 3 }, { p0: 2, p1: 3, p2: 1 }]]
        ])
      ] }
    ],
    semantics: [
      { id: "equality-kind", title: "kinds of equality", place: "chunk", objective: "equality-kinds", pointer: 1, versions: [
        choiceVersion(
          "call-and-body",
          "The library defines corner(p0) = seq(move(p0), turn(1), move(p0)). Compare corner(3) with seq(move(3), turn(1), move(3)). Which kinds of equality hold?",
          [["expanded", "Equal after expansion and in behavior, not as trees."], ["tree", "Equal as trees, after expansion and in behavior."], ["behavior", "Equal in behavior only; expansion gives another tree."]],
          "expanded",
          {
            expanded: "corner(3) is a call node and the other is a seq node, so the trees differ. Expanding corner(3) substitutes 3 for p0 and gives exactly the seq tree, so both also run the same.",
            tree: "corner(3) is a call node and the other program is a seq node, so the trees differ before expansion.",
            behavior: "Expanding corner(3) substitutes 3 for p0 and gives exactly seq(move(3), turn(1), move(3)), so they are also equal after expansion."
          }
        ),
        choiceVersion(
          "nested-seq",
          "There are no calls. Compare seq(seq(move(1), turn(1)), move(1)) with seq(move(1), turn(1), move(1)). Which kinds of equality hold?",
          [["tree", "Equal as trees, and so equal in behavior."], ["behavior", "Equal in behavior only, since the trees differ."], ["expanded", "Equal after expansion, and so in behavior."]],
          "behavior",
          {
            behavior: "One tree nests a seq and the other does not, and with no calls expansion changes neither. Both run move(1), turn(1), move(1) in order, so they behave the same.",
            tree: "The first program nests a seq inside a seq; the second has one seq with three children. The trees differ.",
            expanded: "With no calls, expansion leaves each tree unchanged, and the two trees differ. Only their behavior is equal."
          }
        )
      ] },
      // IC-10 (practice-01, assessment-05): each rule item applies the contract to a rule the chapter does
      // not state; regrouping and repeat-unrolling are stated in paragraphs 2 and 4, so they are no longer keys.
      { id: "sound-rule", title: "a rule that preserves the trace", place: "chunk", objective: "sound-rule", pointer: 4, versions: [
        choiceVersion(
          "cancel-half-turns",
          "Which rewrite rule preserves the trace of every program it applies to?",
          [["cancel", "seq(turn(2), turn(2)) becomes seq()"], ["merge", "seq(move(m), move(n)) becomes move(m + n)"], ["drop-turn", "seq(a, turn(1)) becomes a, for any a"]],
          "cancel",
          {
            cancel: `Two half turns make a full turn: ${format(["seq", ["turn", 2], ["turn", 2]])} records no segment and, from a start facing east, ends facing ${headingName(finalPose(["seq", ["turn", 2], ["turn", 2]]).heading)}, exactly as seq() does. Every segment and the final pose are unchanged.`,
            merge: "move(m + n) records one segment where the original records two, so the ordered segments change.",
            "drop-turn": "Dropping turn(1) leaves the final heading a quarter-turn different, and the final heading is part of the trace."
          }
        ),
        choiceVersion(
          "three-halves-turn",
          "Which rewrite rule preserves the trace of every program it applies to?",
          [["double", "seq(turn(1), turn(1)) becomes turn(3)"], ["drop", "seq(a, move(1)) becomes a, for any a"], ["turns", "seq(turn(3), turn(3)) becomes turn(2)"]],
          "turns",
          {
            turns: `Six left quarter-turns are one full turn plus a half turn, so seq(turn(3), turn(3)) faces ${headingName(finalPose(["seq", ["turn", 3], ["turn", 3]]).heading)} from a start facing east, as turn(2) does. Neither records a segment, so the trace is unchanged.`,
            double: `Two left quarter-turns are a half turn: seq(turn(1), turn(1)) faces ${headingName(finalPose(["seq", ["turn", 1], ["turn", 1]]).heading)} from a start facing east, while turn(3) faces ${headingName(finalPose(["turn", 3]).heading)}.`,
            drop: "Dropping move(1) removes a segment and changes the final position."
          }
        )
      ] },
      { id: "flatten-pattern", title: "flatten, then compare", place: "chunk", objective: "sound-rule", pointer: "research", versions: [
        flattenVersion("flatten-distinct-pairs", ["seq", ["seq", ["move", 4], ["turn", 1]], ["move", 2]], ["seq", ["move", 7], ["turn", 1], ["move", 5]]),
        flattenVersion("flatten-exposes-nothing", ["seq", ["seq", ["move", 3], ["turn", 1]], ["move", 3]], ["seq", ["move", 6], ["turn", 1]])
      ] },
      { id: "review-continuation", place: "check", objective: "trace-pose", pointer: ["programs", 3], versions: [
        appendPose("append-after-right", ["seq", ["move", 2], ["turn", 3]], ["seq", ["move", 1], ["turn", 1], ["move", 1]]),
        appendPose("append-after-left", ["seq", ["move", 1], ["turn", 1], ["move", 1]], ["seq", ["turn", 1], ["move", 2]])
      ] },
      { id: "segments-equal", place: "check", objective: "same-trace", pointer: 3, versions: [
        choiceVersion(
          "repeat-versus-long-move",
          "Compare the completed results of repeat(2, move(1)) and move(2). What should sameTrace return?",
          [["false-split", "false, because they record different segments"], ["true-line", "true, because both end at (2, 0), facing east"], ["false-steps", "false, because they ran different step counts"]],
          "false-split",
          {
            "false-split": `repeat(2, move(1)) records ${segmentsText(["repeat", 2, ["move", 1]])}; move(2) records one segment. Ordered segments are in the contract.`,
            "true-line": "The final poses match, but the segments do not: two against one. The contract compares ordered segments too.",
            "false-steps": "The verdict is right but the reason is not: step counts are outside the contract. The segments differ, two against one."
          }
        ),
        choiceVersion(
          "full-turn-versus-move",
          "Compare the completed results of seq(move(1), turn(4)) and move(1). What should sameTrace return?",
          [["false-steps", "false, because they ran different step counts"], ["true-same", "true, because segments and final pose match"], ["false-tree", "false, because the program trees differ"]],
          "true-same",
          {
            "true-same": `turn(4) is a full turn, so both record ${segmentsText(["move", 1])} and finish at ${poseText(finalPose(["move", 1]))}. Step counts are outside the contract.`,
            "false-steps": `Step counts are outside the contract. Both record ${segmentsText(["move", 1])} and finish at ${poseText(finalPose(["move", 1]))}, so sameTrace returns true.`,
            "false-tree": `sameTrace compares completed results, not trees. Both record ${segmentsText(["move", 1])} and finish at ${poseText(finalPose(["move", 1]))}.`
          }
        )
      ] },
      { id: "review-substitute", place: "check", objective: "substitute", pointer: ["patterns", 1], versions: [
        substitutePose("substitute-repeat-body", ["repeat", p("p1"), ["seq", ["move", p("p0")], ["turn", 1]]], { p0: 2, p1: 3 }),
        substitutePose("substitute-shared-turn", ["seq", ["move", p("p0")], ["turn", p("p0")], ["move", 1]], { p0: 3 })
      ] },
      { id: "review-node-cost", place: "check", objective: "node-cost", pointer: ["cost", 2], versions: [
        programCost("cost-nested-repeat", ["repeat", 2, ["repeat", 3, ["move", 1]]]),
        programCost("cost-two-repeats", ["seq", ["repeat", 2, ["move", 1]], ["repeat", 2, ["turn", 3]]])
      ] },
      { id: "review-match", place: "check", objective: "match-bindings", pointer: ["cost", 5], versions: [
        matchVersion(
          "match-leg-order",
          "leg",
          ["a", "b"],
          ["seq", ["move", p("a")], ["turn", p("b")], ["move", p("a")]],
          ["seq", ["move", 5], ["turn", 3], ["move", 5]],
          [["ab", [5, 3], "leg(5, 3), with a = 5 and b = 3"], ["ba", [3, 5], "leg(3, 5), with a = 3 and b = 5"], ["none", null, "no call: turn(3) cannot bind b"]]
        ),
        matchVersion(
          "match-leg-unequal",
          "leg",
          ["a", "b"],
          ["seq", ["move", p("a")], ["turn", p("b")], ["move", p("a")]],
          ["seq", ["move", 5], ["turn", 3], ["move", 2]],
          [["first", [5, 3], "leg(5, 3), binding the first move"], ["none", null, "no call: a would need 5 and 2"], ["last", [2, 3], "leg(2, 3), binding the last move"]]
        )
      ] }
    ],
    transfer: [
      { id: "generator-reach", title: "what the searcher tries", place: "chunk", objective: "generator-limits", pointer: 2, versions: [
        // IC-4 (assessment-05): the stem asks about the searcher, so "corner(5) draws it" is not a defensible yes.
        choiceVersion(
          "corner-five-candidate",
          "Search with corner tries corner(1), corner(2) and corner(3) as one-action candidates. A fresh target is seq(move(5), turn(1), move(5)). Can search with corner find it as a one-action candidate?",
          [["outside", "No: corner(5) is not among the calls it tries."], ["one-call", "Yes: corner(5) is one call to the same definition."], ["primitives", "No: only primitive actions can draw a fresh target."]],
          "outside",
          {
            outside: "corner(5) would draw the target, but the searcher instantiates arguments only from 1, 2 and 3, so corner(5) is never a candidate. A miss here is a limit of the generator, not of the library.",
            "one-call": "corner(5) would draw the target, but the searcher never tries it: it instantiates arguments only from 1, 2 and 3.",
            primitives: "Library calls can be one-action candidates for a fresh target. Here the limit is the argument values the searcher tries: 1, 2 and 3."
          }
        ),
        choiceVersion(
          "corner-three-candidate",
          "Search with corner tries corner(1), corner(2) and corner(3) as one-action candidates. A fresh target is seq(move(3), turn(1), move(3)). Can search with corner find it as a one-action candidate?",
          [["primitives", "No: only primitive actions can draw a fresh target."], ["inside", "Yes: the searcher tries corner(3) as a candidate."], ["outside", "No: legs of 3 are outside the arguments it tries."]],
          "inside",
          {
            inside: "corner(3) expands to seq(move(3), turn(1), move(3)), and 3 is one of the argument values the searcher tries, so corner(3) is a one-action candidate.",
            outside: "The searcher tries arguments 1, 2 and 3, so corner(3) is one of its one-action candidates.",
            primitives: "Library calls can be one-action candidates for a fresh target; corner(3) draws this one in one call."
          }
        )
      ] },
      { id: "capped-baseline", title: "read a capped run", place: "chunk", objective: "bounded-failure", pointer: ["search", 2], versions: [
        choiceVersion(
          "baseline-capped",
          "On a fresh target with budget 80, primitives-only search stops after 80 candidates without a match. Search with a learned library solves it at candidate 12. Which claim do these runs support?",
          [["impossible", "Primitives alone cannot draw this target in any program."], ["lower-bound", "Primitives-only search needs more than 80 candidates here."], ["always", "The library will also beat primitives on other targets."]],
          "lower-bound",
          {
            "lower-bound": "The budget stopped the primitives-only run, so 80 is a lower bound for that search on this target. The library search needed 12.",
            impossible: "A capped run shows only that the first 80 candidates miss. A longer primitive program can still draw the target.",
            always: "One fresh target supports a claim about this target only."
          }
        ),
        choiceVersion(
          "both-capped",
          "On a fresh target with budget 80, primitives-only search and search with a learned library both stop after 80 candidates without a match. Which claim do these runs support?",
          [["unranked", "These runs cannot say which search needs fewer."], ["tie", "Both searches need exactly the same number."], ["impossible", "Neither set of actions can draw this target."]],
          "unranked",
          {
            unranked: "Both counts are lower bounds: each search needs more than 80. Raise the budget to compare them.",
            tie: "Both stopped at the budget, so each needs more than 80. The runs do not show how many more.",
            impossible: "Each run tested only its first 80 candidates. Longer programs are outside both runs."
          }
        )
      ] },
      // IC-10 (practice-01, assessment-05): bare phase names, and a scenario the learner must reason from;
      // the options no longer carry the research box's definitions.
      { id: "cycle-phase", title: "the learning cycle", place: "chunk", objective: "learning-cycle", pointer: "research", versions: [
        choiceVersion(
          "ranking-from-recorded-model-update-v2",
          "Between two DreamCoder cycles the library and drawing task stay the same. The saved recognition model is updated using replayed solutions and sampled programs. In the next wake phase, it ranks a program starting with turn(1) earlier. Which phase updates that model?",
          [["wake", "The wake phase"], ["abstraction", "The abstraction phase"], ["dreaming", "The dreaming phase"]],
          "dreaming",
          {
            dreaming: "The run updates its recognition model from replayed solutions and sampled programs. Dreaming performs that training. The next wake phase searches with the updated model.",
            abstraction: "Abstraction revises library definitions. Here the library stays fixed and the recorded operation updates the recognition model, which dreaming trains.",
            wake: "Wake uses the current library and recognition model to search for solutions. The model update described here happens during dreaming."
          }
        ),
        choiceVersion(
          "new-definition-with-fixed-model-v2",
          "Between two DreamCoder cycles the recognition model is held fixed. A repeated command sequence from solved programs is stored as a new callable definition. The next wake phase uses that definition to solve a drawing task with two commands instead of six. Which phase created the new definition?",
          [["dreaming", "The dreaming phase"], ["wake", "The wake phase"], ["abstraction", "The abstraction phase"]],
          "abstraction",
          {
            abstraction: "Abstraction finds reusable structure in solved programs and stores it as library definitions. The new definition lets the later wake phase express this solution with fewer commands.",
            dreaming: "Dreaming trains the recognition model. This run holds that model fixed; the stated change is a new library definition, created during abstraction.",
            wake: "Wake searches with the supplied library. Here it uses a definition created earlier during abstraction."
          }
        )
      ] },
      { id: "review-total", place: "check", objective: "total-cost", pointer: ["cost", 3], versions: [
        totalWithLibrary("zag-three", [1, 2, 3].map((n) => ["seq", ["move", n], ["turn", 1]]), "zag", ["a"], ["seq", ["move", p("a")], ["turn", 1]]),
        totalWithLibrary("dip-four", [1, 2, 3, 4].map((n) => ["seq", ["turn", 3], ["move", n]]), "dip", ["a"], ["seq", ["turn", 3], ["move", p("a")]])
      ] },
      { id: "review-steps", place: "check", objective: "candidates-and-steps", pointer: ["search", 4], versions: [
        stairSteps("stair-two-calls", ["seq", ["call", "stair", 1], ["call", "stair", 2]]),
        stairSteps("stair-and-move", ["seq", ["call", "stair", 3], ["move", 1]])
      ] },
      { id: "review-bfs", place: "check", objective: "count-candidates", pointer: ["search", 1], versions: [
        bfsCount("bfs-five-actions", "move(1), move(2), move(3), turn(1) and turn(3)", 5, 2),
        bfsCount("bfs-two-actions", "move(1) and turn(1)", 2, 3)
      ] },
      { id: "review-equality", place: "check", objective: "equality-kinds", pointer: ["semantics", 1], versions: [
        equalityVersion("twice-versus-repeat", "The library defines twice(p0) = seq(move(p0), move(p0)).", twiceLibrary, ["call", "twice", 2], ["repeat", 2, ["move", 2]], ["expanded", "behavior", "all"]),
        equalityVersion("twice-versus-body", "The library defines twice(p0) = seq(move(p0), move(p0)).", twiceLibrary, ["call", "twice", 4], ["seq", ["move", 4], ["move", 4]], ["all", "behavior", "expanded"])
      ] },
      { id: "review-sound", place: "check", objective: "sound-rule", pointer: ["semantics", 4], versions: [
        choiceVersion(
          "rule-repeat-merge",
          "Which rewrite rule preserves the trace of every program it applies to?",
          [["order", "seq(turn(1), move(2)) becomes seq(move(2), turn(1))"], ["nested", "repeat(2, repeat(3, a)) becomes repeat(6, a)"], ["split", "repeat(2, seq(a, b)) becomes seq(a, a, b, b)"]],
          "nested",
          {
            nested: "repeat(2, repeat(3, a)) runs a three times, and then three times more: six runs of a in order, which is what repeat(6, a) runs. Every segment and the final pose match.",
            order: `Turning first sends the move north: seq(turn(1), move(2)) records ${segmentsText(["seq", ["turn", 1], ["move", 2]])}, while seq(move(2), turn(1)) records ${segmentsText(["seq", ["move", 2], ["turn", 1]])}.`,
            split: "repeat(2, seq(a, b)) runs a, b, a, b. seq(a, a, b, b) runs the same commands in another order, which can change the segments."
          }
        ),
        choiceVersion(
          "rule-turn-sum",
          "Which rewrite rule preserves the trace of every program it applies to?",
          [["drop-turn", "seq(move(1), turn(2)) becomes move(1)"], ["merge", "repeat(2, move(3)) becomes move(6)"], ["sum", "seq(turn(1), turn(2)) becomes turn(3)"]],
          "sum",
          {
            sum: `turn(1) then turn(2) is three left quarter-turns, so from a start facing east both sides face ${headingName(finalPose(["turn", 3]).heading)}. Neither records a segment, so the trace is unchanged.`,
            "drop-turn": `turn(2) leaves seq(move(1), turn(2)) facing ${headingName(finalPose(["seq", ["move", 1], ["turn", 2]]).heading)}; move(1) alone faces ${headingName(finalPose(["move", 1]).heading)}. The final heading is part of the trace.`,
            merge: `repeat(2, move(3)) records ${segmentsText(["repeat", 2, ["move", 3]])}; move(6) records one segment. Ordered segments are part of the trace.`
          }
        )
      ] }
    ],
    project: [
      { id: "over-general", title: "judge a proposed pattern", place: "chunk", objective: "evidence", pointer: ["patterns", 3], versions: [
        choiceVersion(
          "unequal-legs-allowed",
          "A proposal for the corpus seq(move(2), turn(1), move(2)) and seq(move(6), turn(1), move(6)) is seq(move(p0), turn(1), move(p1)). Its bindings reconstruct both programs. Should the evidence record accept it as the least general pattern?",
          [["too-general", "No: it also matches corners with unequal legs."], ["reconstructs", "Yes: reconstructing both inputs is sufficient."], ["whole", "No: it should be one whole-program parameter."]],
          "too-general",
          {
            "too-general": "Both moves see the ordered pair (2, 6), so they share one parameter. With p0 and p1 the pattern also matches seq(move(2), turn(1), move(6)).",
            reconstructs: "Reconstruction is required, but a pattern can reconstruct both inputs and still be too general. The repeated pair (2, 6) should share one parameter.",
            whole: "A whole-program parameter keeps no shared structure. The seq, the turn and both moves match, so only the move sizes vary."
          }
        ),
        choiceVersion(
          "free-turn",
          "A proposal for the corpus seq(move(3), move(3), turn(1)) and seq(move(5), move(5), turn(1)) is seq(move(p0), move(p1), turn(p2)). Its bindings reconstruct both programs. Should the evidence record accept it as the least general pattern?",
          [["fewer", "No: it should use one parameter for all three sites."], ["too-general", "No: equal moves and the fixed turn become free."], ["reconstructs", "Yes: reconstructing both inputs is sufficient."]],
          "too-general",
          {
            "too-general": "Both moves see the pair (3, 5), so they share one parameter, and turn(1) is equal in both programs, so it stays concrete: seq(move(p0), move(p0), turn(1)).",
            reconstructs: "Reconstruction is required, but this pattern also matches programs with unequal moves or another turn. It is more general than the corpus supports.",
            fewer: "The turn is equal in both programs, so it needs no parameter, and a turn of 3 or 5 would not reconstruct the inputs."
          }
        )
      ] },
      { id: "review-savings", place: "check", objective: "keep-or-drop", pointer: ["cost", 4], versions: [
        savingsVersion("savings-four-programs", 4, 13, 11, 3),
        savingsVersion("savings-three-programs", 3, 9, 8, 2)
      ] },
      { id: "review-bounded", place: "check", objective: "evidence", pointer: ["search", 2], versions: [
        choiceVersion(
          "both-stopped",
          "An evidence record compares search on a fresh target. Primitives-only search and search with the new library both stop at budget 80 without a match. What can the record claim?",
          [["unranked", "Neither search found it within 80; this does not rank them."], ["worse", "The new library made this search no better than primitives."], ["impossible", "No program built from these actions draws the target."]],
          "unranked",
          {
            unranked: "Both counts are lower bounds, so the record can say only that each search needs more than 80 here.",
            worse: "Each search needs more than 80, but the runs do not show how many more, so they cannot rank the searches.",
            impossible: "Each run tested only its first 80 candidates; longer programs were never tried."
          }
        ),
        choiceVersion(
          "library-stopped",
          "An evidence record compares search on a fresh target. Primitives-only search finds it at candidate 40. Search with the new library stops at budget 80 without a match. What can the record claim?",
          [["cannot", "The library cannot express any program for this target."], ["library-lower", "Search with the library needs more than 80 candidates here."], ["compress", "The library must have negative savings on its corpus."]],
          "library-lower",
          {
            "library-lower": "The budget stopped the library search, so 80 is a lower bound for it on this target, against 40 for primitives only.",
            cannot: "A capped run shows only that the first 80 candidates miss. Primitives are still in the library search, so longer programs can draw the target.",
            compress: "Savings and search effort measure different things. One slower search says nothing about the corpus savings."
          }
        )
      ] },
      // IC-7 (practice-03): chapter 6 objectives re-asked with new cases, and chapter 7 objectives re-asked
      // in this final set after the project and the classification workshop.
      { id: "review-same-trace", place: "check", objective: "same-trace", pointer: ["semantics", 3], versions: [
        choiceVersion(
          "trace-two-turns",
          "Compare the completed results of seq(move(2), turn(1), turn(3)) and move(2). What should sameTrace return?",
          [["false-turns", "false: one of them turns twice"], ["true-same", "true: segments and final pose agree"], ["false-steps", "false: their step counts differ"]],
          "true-same",
          {
            "true-same": `turn(1) then turn(3) is a full turn, so both record ${segmentsText(["move", 2])} and finish at ${poseText(finalPose(["move", 2]))}. Step counts are outside the contract.`,
            "false-turns": `The turns record no segment, and together they make a full turn: both finish at ${poseText(finalPose(["move", 2]))}. sameTrace returns true.`,
            "false-steps": `Step counts are outside the contract. Both record ${segmentsText(["move", 2])} and finish at ${poseText(finalPose(["move", 2]))}, so sameTrace returns true.`
          }
        ),
        choiceVersion(
          "trace-final-heading",
          "Compare the completed results of seq(move(1), turn(3)) and seq(move(1), turn(1)). What should sameTrace return?",
          [["true-line", "true: both draw the same segment"], ["true-steps", "true: both ran the same step count"], ["false-heading", "false: the final headings differ"]],
          "false-heading",
          {
            "false-heading": `Both record ${segmentsText(["move", 1])}, but one finishes at ${poseText(finalPose(["seq", ["move", 1], ["turn", 3]]))}, and the other at ${poseText(finalPose(["seq", ["move", 1], ["turn", 1]]))}. The final heading is part of the contract.`,
            "true-line": `The segments match, but the final headings do not: ${headingName(finalPose(["seq", ["move", 1], ["turn", 3]]).heading)} against ${headingName(finalPose(["seq", ["move", 1], ["turn", 1]]).heading)}.`,
            "true-steps": "Step counts are outside the contract, and the final headings differ, so sameTrace returns false."
          }
        )
      ] },
      { id: "review-generator", place: "check", objective: "generator-limits", pointer: ["transfer", 2], versions: [
        choiceVersion(
          "stair-four-candidate",
          `Search with stair tries stair(1), stair(2) and stair(3) as one-action candidates. A fresh target is ${format(stairShape(4))}. Can search with stair find it as a one-action candidate?`,
          [["outside", "No: the searcher never tries a height of 4."], ["one-call", "Yes: stair(4) is one call to the stair definition."], ["depth", "No: four primitive commands pass the depth bound."]],
          "outside",
          {
            outside: "stair(4) would draw the target, but the searcher instantiates heights only from 1, 2 and 3, so stair(4) is never a candidate. The limit is the generator, not the library.",
            "one-call": "stair(4) would draw the target, but the searcher never tries it: it instantiates heights only from 1, 2 and 3.",
            depth: "The depth bound is five actions, so four primitive commands are within it. The limit here is the heights the searcher tries: 1, 2 and 3."
          }
        ),
        choiceVersion(
          "stair-three-candidate",
          `Search with stair tries stair(1), stair(2) and stair(3) as one-action candidates. A fresh target is ${format(stairShape(3))}. Can search with stair find it as a one-action candidate?`,
          [["depth", "No: four primitive commands pass the depth bound."], ["inside", "Yes: height 3 is among the values it tries."], ["outside", "No: a height of 3 is outside what it tries."]],
          "inside",
          {
            inside: `stair(3) expands to ${format(stairShape(3))}, and 3 is one of the heights the searcher tries, so stair(3) is a one-action candidate.`,
            outside: "The searcher tries heights 1, 2 and 3, so stair(3) is one of its one-action candidates.",
            depth: "The depth bound is five actions, so four primitive commands are within it, and stair(3) draws the target in one action."
          }
        )
      ] },
      { id: "review-transfer-choice", place: "check", objective: "transfer-choice", pointer: ["transfer", 3], versions: [
        libraryChoice("job-short-turn", ["seq", ["move", 2], ["turn", 3]]),
        libraryChoice("job-stair-then-move", ["seq", ...stairShape(3).slice(1), ["move", 2]])
      ] },
      { id: "review-claim", place: "check", objective: "compression-vs-search", pointer: ["transfer", 4], versions: [
        choiceVersion(
          "claim-savings-only",
          "A record reports that library L saves 9 cost units on its training corpus. No fresh target was searched. Which claim does the record support?",
          [["compress", "L stores this training corpus more compactly."], ["search", "L will speed up search on fresh drawing targets."], ["both", "L compresses the corpus and so speeds up search."]],
          "compress",
          {
            compress: "Savings measure stored size on the training corpus, and that is all this record measured. Search on a fresh target is a separate measurement it never made.",
            search: "The record has no search at all. Savings measure stored size, and a smaller corpus does not predict faster search on a fresh target.",
            both: "The compression is measured; the search claim is not. A saving does not cause or predict a search result, so the record supports only the first half."
          }
        ),
        choiceVersion(
          "claim-two-capped",
          "On one training corpus, library A saves 8 cost units and library B saves 2. On one fresh target with budget 80, search with A and search with B both stop at 80 without a match. Which claim do these data support?",
          [["a-search", "A’s larger saving makes its search the faster one here."], ["split", "A stores the corpus more compactly; the searches are unranked."], ["b-search", "B’s smaller library must make its search faster here."]],
          "split",
          {
            split: "The savings rank storage: 8 against 2. Both searches stopped at the budget, so each needs more than 80 candidates, and the runs cannot rank them.",
            "a-search": "A saving measures stored size, not search effort. Both searches stopped at 80 without a match, so these runs cannot rank how many candidates each search needs to find the target.",
            "b-search": "Both searches stopped at 80 without a match, so the runs show neither as faster, whatever the library sizes."
          }
        )
      ] },
      { id: "review-cycle", place: "check", objective: "learning-cycle", pointer: ["transfer", "research"], versions: [
        choiceVersion(
          "cycle-both-fixed",
          "A DreamCoder run keeps both the library and the recognition model fixed from one cycle to the next. Which phase can still produce something new in each cycle?",
          [["abstraction", "The abstraction phase"], ["wake", "The wake phase"], ["dreaming", "The dreaming phase"]],
          "wake",
          {
            wake: "Wake searches for programs that solve the tasks, so it can still find new solutions. Abstraction would change the library and dreaming the model, and both are fixed.",
            abstraction: "Abstraction revises the library, which is fixed here. Wake still searches for and finds solutions.",
            dreaming: "Dreaming trains the recognition model, which is fixed here. Wake still searches for and finds solutions."
          }
        ),
        choiceVersion(
          "cycle-model-update-omitted-v2",
          "A run adds a new library function in every cycle. It searches with the same saved recognition model in every wake phase and never updates that model from replayed or sampled programs. Which phase’s work is omitted?",
          [["wake", "The wake phase"], ["dreaming", "The dreaming phase"], ["abstraction", "The abstraction phase"]],
          "dreaming",
          {
            dreaming: "Dreaming trains the recognition model from replayed and sampled programs. This run explicitly omits that update while still searching and adding library definitions.",
            abstraction: "The run adds library definitions, so it still performs abstraction. The omitted operation is recognition-model training during dreaming.",
            wake: "The run still searches for solutions in each wake phase. It omits the recognition-model update performed during dreaming."
          }
        )
      ] },
      { id: "review-select", place: "check", objective: "select-rewrite", pointer: ["cost", 4], versions: [
        selectionTotal("select-corner-wins", [corner4(2), corner4(4), ["seq", ["move", 1], ["turn", 1]]], { corner: cornerLibrary.corner, dash: dashDefinition }),
        selectionTotal("select-dash-wins", [["seq", ["move", 2], ["turn", 1]], ["seq", ["move", 3], ["turn", 1]], ["seq", ["move", 1], ["turn", 1]], corner4(2)], { corner: cornerLibrary.corner, dash: dashDefinition })
      ] },
      { id: "review-classify", place: "check", objective: "refactor-repair", pointer: 6, versions: [
        classifyVersion("classify-merged-segment", "draw one 4-unit segment east and finish at (4, 0), heading east.", ["seq", ["move", 2], ["move", 2]], ["move", 4], ["move", 4], ["refactor", "repair", "neither"]),
        classifyVersion("classify-full-turn-added", "draw 3 units east and finish at (3, 0), heading east.", ["move", 3], ["seq", ["move", 3], ["turn", 4]], ["move", 3], ["repair", "neither", "refactor"])
      ] }
    ]
  }, seed = (text) => [...text].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261);
  function placeKey(version, position) {
    let key = version.options.find((option) => option.id === version.correct), others = version.options.filter((option) => option !== key);
    version.options = [...others.slice(0, position), key, ...others.slice(position)];
  }
  for (let item2 of Object.values(items).flat()) {
    let [first, second] = item2.versions;
    if (first.type !== "choice") continue;
    let firstAt = seed(first.id) % first.options.length;
    if (placeKey(first, firstAt), second?.type !== "choice") continue;
    let secondAt = seed(second.id) % second.options.length;
    placeKey(second, secondAt === firstAt ? (secondAt + 1) % second.options.length : secondAt);
  }
  var scoredElsewhere = {
    quiz: { programs: "trace-pose", search: "bounded-failure", patterns: "shared-parameter", cost: "keep-or-drop", semantics: "same-trace", transfer: "compression-vs-search", project: "evidence" },
    code: { "anti-unify": "generalize", cost: "total-cost", equivalence: "same-trace" },
    labs: { "transfer-run": "transfer-choice", "selection-project": "select-rewrite", project: "refactor-repair" }
  }, unitOrder = Object.keys(objectives), codeUnits = { "anti-unify": "patterns", cost: "cost", equivalence: "semantics" }, labUnits = { "transfer-run": "transfer", "selection-project": "project", project: "project" };
  function scoredActivities() {
    return [
      ...Object.entries(items).flatMap(([unit, list]) => list.map((item2) => ({ unit, objective: item2.objective, place: item2.place, item: item2.id }))),
      ...Object.entries(scoredElsewhere.quiz).map(([unit, objective]) => ({ unit, objective, place: "check", item: "quiz" })),
      ...Object.entries(scoredElsewhere.code).map(([id, objective]) => ({ unit: codeUnits[id], objective, place: "lab", item: `code-${id}` })),
      ...Object.entries(scoredElsewhere.labs).map(([id, objective]) => ({ unit: labUnits[id], objective, place: "lab", item: id }))
    ];
  }
  function laterAsk(unitId, item2) {
    let index = unitOrder.indexOf(unitId), rows = scoredActivities().filter((row) => row.objective === item2.objective && row.place !== "lab" && row.item !== item2.id);
    return (item2.place === "chunk" ? rows.find((row) => row.unit === unitId && row.place === "check") : null) ?? rows.filter((row) => unitOrder.indexOf(row.unit) > index).sort((a, b) => unitOrder.indexOf(a.unit) - unitOrder.indexOf(b.unit))[0] ?? null;
  }
  var labContracts = { "transfer-run": "transfer-jobs-1", "code-anti-unify": "anti-unify-fresh-1", "code-cost": "cost-fresh-1", "code-equivalence": "equivalence-fresh-1", project: "change-cases-1" };

  // <stdin>
  function observeAnalyticsCheck(activity, token, verdict) {
    verdict?.error || verdict?.passed !== !0 && verdict?.passed;
  }
  var STORAGE = "freetolearn.library-learning.notebook.v1", $ = (selector) => document.querySelector(selector), saved = null, recovery = null, writable = !0, pendingImport = null, notebook = loadNotebook(), selectionMode = new URL(location.href).searchParams.get("activity") === "selection", activeUnit = selectionMode ? "project" : notebook.unit;
  selectionMode && validNotebook({ ...notebook, unit: "project" }) && (notebook = { ...notebook, unit: "project" });
  var programResult = execute(examples.target), programPreview = { program: examples.target, label: "Author corner demonstration" }, codeResults = /* @__PURE__ */ new Map(), running = /* @__PURE__ */ new Set(), selectionSessions = /* @__PURE__ */ new Map(), sessionDrafts = /* @__PURE__ */ new Map(), notebookEpoch = 0, pendingSaves = 0, sourceLinks = { dreamcoder: ["DreamCoder", "https://arxiv.org/abs/2006.08381"], babble: ["Babble", "https://arxiv.org/abs/2212.04596"], stitch: ["Stitch", "https://arxiv.org/abs/2211.16605"], "berkeley-review": ["Berkeley exploratory review", "https://inst.eecs.berkeley.edu/~cs294-260/sp24/projects/erawn/"] }, names = ["Programs", "Search", "Patterns", "Cost", "Semantics", "Transfer", "Your project"];
  function loadNotebook() {
    try {
      if (saved = localStorage.getItem(STORAGE), saved === null) return freshNotebook(build);
      let value = JSON.parse(saved);
      if (validNotebook(value, build)) return migrateNotebook(value);
      recovery = saved, writable = !1, warning("A notebook from another build or an unreadable save was found. It has not been replaced. Open Your notebook to export it or continue compatible saved work in this build. This new session is in memory only.");
    } catch {
      recovery = saved, writable = !1, warning("Browser storage is unavailable or unreadable. This session is in memory only. Export your work before closing.");
    }
    return freshNotebook(build);
  }
  function warning(message) {
    $("#storage-status").innerHTML = `<div class="storage-warning">${escape(message)}</div>`;
  }
  function renderSaveStatus() {
    let status = $("#save-status");
    status.dataset.state = "idle", status.textContent = saved === null ? "No saved work yet" : "Saved in this browser", pendingSaves && (status.dataset.state = "saving", status.textContent = "Saving…"), writable || (status.dataset.state = "memory", status.textContent = "Memory only · export work");
  }
  function persist(candidate = null) {
    if (commitInProgress && candidate === null) return Promise.resolve(!1);
    if (!writable)
      return renderSaveStatus(), Promise.resolve(!1);
    if (!navigator.locks?.request)
      return writable = !1, warning("This browser cannot coordinate safe notebook saves. Your work stays in memory; export it before closing."), renderSaveStatus(), Promise.resolve(!1);
    let next = exportNotebook(candidate ?? notebook), epoch = notebookEpoch;
    return pendingSaves++, renderSaveStatus(), navigator.locks.request(STORAGE, { mode: "exclusive" }, () => {
      if (!writable || epoch !== notebookEpoch) return !1;
      let current = localStorage.getItem(STORAGE);
      return current !== saved ? (recovery = current, writable = !1, warning("Another tab changed the saved notebook. Your current work is still here, in memory. Export both copies before continuing; this tab will not overwrite the other one."), !1) : (localStorage.setItem(STORAGE, next), saved = next, !0);
    }).catch(() => (writable = !1, warning("Your latest work could not be saved to this browser. It is still in memory. Export your notebook before closing."), !1)).finally(() => {
      pendingSaves--, renderSaveStatus();
    });
  }
  window.addEventListener("beforeunload", (event) => {
    pendingSaves && (event.preventDefault(), event.returnValue = "");
  });
  window.addEventListener("storage", (event) => {
    event.key !== STORAGE && event.key !== null || (writable = !1, recovery = event.newValue, warning("Another tab changed browser storage. This tab keeps its own work in memory. Export it before closing; no competing save will be overwritten."), renderSaveStatus());
  });
  function draft(id) {
    return sessionDrafts.get(id) ?? notebook.drafts[id] ?? {};
  }
  function setDraft(id, key, value) {
    replaceDraft(id, { ...draft(id), [key]: value });
  }
  function replaceDraft(id, value) {
    let next = { ...notebook, drafts: { ...notebook.drafts, [id]: value } };
    if (!validNotebook(next)) {
      sessionDrafts.set(id, next.drafts[id]), warning("This edit was not saved because the notebook limit was reached. It stays in this session and will be used by the next check. Copy it before closing, and export your recorded work before starting another notebook.");
      return;
    }
    sessionDrafts.delete(id), notebook = next, persist();
  }
  function replaceAssistance(assistance) {
    let next = { ...notebook, assistance };
    return validNotebook(next) ? (notebook = next, persist(), !0) : (warning("This help information could not be saved because the notebook limit was reached. Nothing changed. Export your work before starting over."), !1);
  }
  var commitInProgress = 0, commitQueue = Promise.resolve();
  function record(id, payload, assistance = notebook.assistance) {
    let epoch = notebookEpoch;
    commitInProgress++;
    let committed = !1, operation = commitQueue.then(async () => {
      if (epoch !== notebookEpoch) throw Error("The notebook changed before this submission could be saved.");
      if (!writable) throw Error("This submission was not recorded because browser saving is unavailable. Export your work before closing.");
      let next = { ...appendAttempt({ ...notebook, assistance }, id, payload), assistance: notebook.assistance };
      if (!validNotebook(next)) throw Error("Notebook evidence limit reached.");
      if (!await persist(next)) throw Error("Browser saving failed. The answer was not recorded and feedback remains closed.");
      if (epoch !== notebookEpoch) throw Error("The notebook changed while this submission was being saved. No feedback was opened.");
      return notebook = { ...notebook, attempts: { ...notebook.attempts, [id]: next.attempts[id] } }, committed = !0, renderNav(), renderAssistance(), id !== "selection-project" || payload.status, !0;
    }).catch((error) => {
      throw Error(`This submission could not be saved: ${error.message} Your earlier work is preserved. Export your work before starting over.`, { cause: error });
    });
    return commitQueue = operation.catch(() => {
    }), operation.finally(() => {
      commitInProgress--, committed && !commitInProgress && persist();
    });
  }
  function latest(id) {
    let entry = (id.startsWith("code-") ? codeSubmissions(notebook, id) : notebook.attempts[id])?.at(-1), result = entry?.payload ? { ...entry.payload, recordedBuild: entry.build } : null;
    return !result || !id.startsWith("code-") ? result : !["practice", "fresh"].includes(result.phase) || typeof result.code != "string" ? null : result.status === "pending" ? result : !result.verdict || !Array.isArray(result.verdict.results) || typeof result.verdict.passed != "boolean" || result.verdict.results.some((row) => !row || typeof row.label != "string" || typeof row.passed != "boolean") ? null : result;
  }
  function savedDecision(id, inputs, measure) {
    return Object.values(inputs).some((value) => value === void 0) ? null : notebook.attempts[id].findLast((entry2) => entry2.build === build && Object.entries(inputs).every(([key, value]) => entry2.payload[key] === value)) ? measure(inputs) : null;
  }
  function numericDraft(value, min, max, fallback) {
    let input = value ?? fallback, numberText = typeof input == "string" && /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(input);
    if (typeof input != "number" && !numberText) return NaN;
    let number = Number(input);
    return Number.isInteger(number) && number >= min && number <= max ? number : NaN;
  }
  function measureSearch(inputs) {
    let ast = inputs.target === "corner" ? examples.target : examples.negativeTarget;
    return { ...inputs, plain: search(ast, { budget: inputs.budget }), library: search(ast, { library: examples.cornerLibrary, budget: inputs.budget }) };
  }
  function measureCost(inputs) {
    let corpus = Array.from({ length: inputs.copies }, (_, i) => examples.corner(i % 3 + 1));
    return { ...inputs, score: scoreLibrary(corpus, examples.cornerLibrary), candidates: discover(corpus) };
  }
  var transferRuns = transferTargets.map((target) => ({ plain: search(target, { budget: 80 }), step: search(target, { library: stairLibrary, budget: 80 }) }));
  function measureTransfer(inputs) {
    return { ...inputs, jobs: structuredClone(transferRuns) };
  }
  function count(id) {
    return notebook.attempts[id]?.length ?? 0;
  }
  function action(name, label, primary = !1, attrs = "") {
    return `<button class="${primary ? "primary" : "secondary"}" data-action="${name}" ${attrs}>${label}</button>`;
  }
  function field(id, key, label, value = "", type = "text", attrs = "") {
    return `<label class="field">${label}<input aria-label="${escape(label)}" type="${type}" data-activity="${id}" data-field="${key}" value="${escape(draft(id)[key] ?? value)}" ${attrs}></label>`;
  }
  function textArea(id, key, label, value = "", attrs = "") {
    return `<label class="field wide">${label}<textarea aria-label="${escape(label)}" data-activity="${id}" data-field="${key}" maxlength="20000" ${attrs}>${escape(draft(id)[key] ?? value)}</textarea></label>`;
  }
  function selectField(id, key, label, options, value) {
    let chosen = draft(id)[key] ?? value;
    return `<label class="field">${label}<select aria-label="${escape(label)}" data-activity="${id}" data-field="${key}">${options.map(([v, label2]) => `<option value="${escape(v)}"${v === chosen ? " selected" : ""}>${escape(label2)}</option>`).join("")}</select></label>`;
  }
  function box(title, tag, body) {
    return `<section class="workspace"><div class="workspace-head"><h3>${title}</h3><span class="mono-label">${tag}</span></div><div class="workspace-body">${body}</div></section>`;
  }
  function feedback(title, text, pass = !1) {
    return `<div class="feedback${pass ? " pass" : ""}"><strong>${escape(title)}</strong>${escape(text)}</div>`;
  }
  function download(name, text, type = "text/plain") {
    let url = URL.createObjectURL(new Blob([text], { type })), link = document.createElement("a");
    link.href = url, link.download = name, link.click(), setTimeout(() => URL.revokeObjectURL(url), 15e3);
  }
  function attemptTotal() {
    return Object.values(notebook.attempts).reduce((sum, entries) => sum + entries.length, 0);
  }
  function renderAssistance() {
    let ask = draft("project").helpDeclared !== !0 && attemptTotal() > 0;
    $("#assistance-intro").innerHTML = ask ? `<p><strong>Label your recorded work</strong><br>Are you using AI or another person’s help? The label goes on your notebook attempts. It does not change the exercises or the feedback; until you choose, attempts are recorded as not labeled.</p><div class="controls">${action("declare-help", "Without outside help", !1, 'data-ai="false"')}${action("declare-help", "With AI or another person", !1, 'data-ai="true"')}</div>` : "";
  }
  var helpLabel = (ai) => ai === !0 ? "with AI or another person" : ai === !1 ? "without outside help" : "help not labeled";
  function renderNav() {
    $("#chapters").innerHTML = course.units.map((unit, index) => {
      let list = objectiveStatuses(unit), met = list.filter((row) => row.status === "met").length, attempted = list.some((row) => row.status !== "open"), mark = list.length && met === list.length ? "✓" : attempted ? "·" : "";
      return `<button data-action="navigate" data-unit="${unit.id}" ${activeUnit === unit.id ? 'aria-current="step"' : ""} aria-label="Chapter ${index + 1}: ${escape(names[index])}" aria-describedby="chapter-status-${unit.id}"><span class="chapter-number">0${index + 1}</span><span class="chapter-name">${escape(names[index])}</span><span class="chapter-mark" aria-hidden="true">${mark}</span><span class="sr-only" id="chapter-status-${unit.id}">${met} of ${list.length} objectives correct on first attempts</span></button>`;
    }).join("");
  }
  function render(focus = !1) {
    if (renderNav(), renderAssistance(), selectionMode) {
      renderSelectionPage(focus);
      return;
    }
    let unit = course.units.find((unit2) => unit2.id === activeUnit), index = course.units.indexOf(unit), blocks = unit.layout.map((token) => renderBlock(unit, token)).join("");
    $("#main").innerHTML = `<p class="kicker">CHAPTER 0${index + 1} / 07 · ${escape(unit.kicker)}</p><h2 id="lesson-title" class="lesson-heading" tabindex="-1">${escape(unit.title)}</h2><p class="small needs">${escape(unit.needs)}</p>${unit.primer ? `<p class="callout">${escape(unit.primer)}</p>` : ""}<p class="lead">${escape(unit.lead)}</p><p class="small skip-route">Already know this chapter? Answer the <a href="#chapter-check">chapter check</a> first. If every check item is correct on its first attempt, go straight to ${labTarget(unit)}.</p>${blocks}${objectivePanel(unit)}<div class="takeaways"><h3>Keep these ideas</h3><ul>${unit.takeaways.map((t) => `<li>${escape(t)}</li>`).join("")}</ul></div><div class="sources">Sources for this chapter: ${unit.sources.map((id) => `<a href="${sourceLinks[id][1]}" target="_blank" rel="noreferrer">${sourceLinks[id][0]} ↗</a>`).join("")}<a href="SOURCES.md" download>Source notes ↓</a></div><div class="chapter-footer">${index > 0 ? action("navigate", "← " + escape(names[index - 1]), !1, `data-unit="${course.units[index - 1].id}"`) : "<span></span>"}${index < 6 ? action("navigate", escape(names[index + 1]) + " →", !0, `data-unit="${course.units[index + 1].id}"`) : action("export", "Export your notebook", !0)}</div>`, focus && ($("#lesson-title").focus(), window.scrollTo({ top: 0, behavior: "instant" }));
  }
  var labTargets = { programs: "the drawing lab", search: "the search lab", patterns: "the generalize lab", cost: "the totalCost lab", semantics: "the sameTrace lab", transfer: "the transfer lab", project: "the project routes" };
  function labTarget(unit) {
    return `<a href="#${unit.layout.includes("code") ? "code-lab" : "lab"}-${unit.id}">${labTargets[unit.id]}</a>`;
  }
  function renderBlock(unit, token) {
    if (/^p\d+$/.test(token)) return `<div class="reading">${paragraph(unit, Number(token.slice(1)) - 1)}</div>`;
    if (token.startsWith("h:")) return `<h3 class="section-heading">${escape(token.slice(2))}</h3>`;
    if (token.startsWith("item:")) return chunkItem(unit, unitItems(unit).find((item2) => item2.id === token.slice(5)));
    let codingId = { patterns: "anti-unify", cost: "cost", semantics: "equivalence" }[unit.id];
    return {
      lab: () => `<div id="lab-${unit.id}" class="lab-anchor">${{ programs, search: searchLab, patterns, cost: costLab, semantics, transfer }[unit.id]()}</div>`,
      notation: () => programNotation(["seq", ["move", 3], ["turn", 1], ["move", 2]]),
      counting: () => executionWork([["repeat", 2, ["move", 1]], ["seq", ["repeat", 2, ["move", 1]], ["turn", 1]]].map((program2) => ({ program: program2, result: execute(program2) }))),
      "repeat-worked": () => procedureBlock("repeat", unit.repeatWorked),
      "bfs-worked": () => procedureBlock("bfs", unit.bfsWorked),
      worked: () => workedBlock(unit),
      research: () => researchExample(unit),
      check: () => chapterCheck(unit),
      code: () => `<div id="code-lab-${unit.id}" class="lab-anchor">${codeLab(codingId)}</div>`,
      routes: () => `<div id="lab-${unit.id}" class="lab-anchor">${projectRoutes()}</div>`,
      workshop: () => applicationWorkshop(),
      design: () => projectDesign(),
      evidence: () => projectEvidence()
    }[token]();
  }
  function workedBlock(unit) {
    return unit.id === "semantics" && latest("semantics")?.recordedBuild !== build ? '<p class="small worked" id="worked-semantics">The worked example opens after you commit your prediction in the lab above.</p>' : `<details class="worked" id="worked-${unit.id}"${["programs", "cost"].includes(unit.id) ? " open" : ""}><summary>Worked example · ${escape(unit.worked.title)}</summary><pre>${escape(unit.worked.code)}</pre>${workedFigure(unit)}<p>${escape(unit.worked.explanation)}</p></details>`;
  }
  function procedureBlock(id, example) {
    return `<details class="worked" id="worked-${id}" open><summary>Worked example · ${escape(example.title)}</summary><pre>${escape(example.code)}</pre><p>${escape(example.explanation)}</p></details>`;
  }
  function paragraph(unit, index) {
    return `<p id="${unit.id}-p${index + 1}">${escape(unit.paragraphs[index])}</p>`;
  }
  function quizAttempts(unit) {
    let versions = unit.quiz.map((variant) => variant.id);
    return (notebook.attempts[`${unit.id}-quiz`] ?? []).filter((entry) => versions.includes(entry.payload?.variant));
  }
  function quizVariant(unit) {
    return unit.quiz.find((variant) => variant.id === draft(`${unit.id}-quiz`).variant) ?? unit.quiz[0];
  }
  function nextVariant(unit, current) {
    let tried = new Set(quizAttempts(unit).map((entry) => entry.payload.variant));
    return unit.quiz.find((variant) => variant.id !== current.id && !tried.has(variant.id)) ?? null;
  }
  function pointerLink(unit, pointer) {
    if (pointer === "research") return `The research box in this chapter teaches this: <a href="#research-${unit.id}">go to the research box</a>.`;
    if (Array.isArray(pointer) && pointer[1] === "research") {
      let [unitId] = pointer, chapter = course.units.findIndex((item2) => item2.id === unitId) + 1;
      return `The research box in chapter ${chapter} teaches this: <button type="button" class="link-button" data-action="navigate" data-unit="${unitId}" data-anchor="research-${unitId}">go to the chapter ${chapter} research box</button>.`;
    }
    if (Array.isArray(pointer)) {
      let [unitId, number] = pointer, chapter = course.units.findIndex((item2) => item2.id === unitId) + 1;
      return `Chapter ${chapter}, paragraph ${number} teaches this: <button type="button" class="link-button" data-action="navigate" data-unit="${unitId}" data-anchor="${unitId}-p${number}">go to chapter ${chapter}, paragraph ${number}</button>.`;
    }
    return `Paragraph ${pointer} teaches this: <a href="#${unit.id}-p${pointer}">go to paragraph ${pointer}</a>.`;
  }
  function quizFeedback(unit, q, choice) {
    if (choice === q.correct) return feedback("Correct.", q.feedback[choice], !0);
    let answer = q.options.find((option) => option.id === q.correct).text, next = nextVariant(unit, q), retry = next ? `<div class="controls">${action("quiz-variant", "Try a new version of this question", !1, `data-unit="${unit.id}" data-variant="${next.id}"`)}</div>` : '<p class="small">You have tried both versions of this question.</p>';
    return `<div class="feedback"><strong>Not this one. The answer is ${escape(answer)}.</strong>${escape(q.feedback[choice])} ${pointerLink(unit, q.pointer)}</div>${retry}`;
  }
  function missedVersion(unit, q) {
    return quizAttempts(unit).some((entry) => entry.payload.variant === q.id && entry.payload.choice !== q.correct);
  }
  function attemptLine(unit) {
    let id = `${unit.id}-quiz`, earlier = count(id) - quizAttempts(unit).length, retired = earlier ? ` ${earlier} earlier attempt${earlier === 1 ? " answered a previous version" : "s answered previous versions"} of this check; ${earlier === 1 ? "it stays" : "they stay"} in your notebook.` : "";
    return `${count(id)} recorded attempt${count(id) === 1 ? "" : "s"}.${retired}`;
  }
  function quiz(unit) {
    let id = `${unit.id}-quiz`, q = quizVariant(unit), result = quizAttempts(unit).at(-1)?.payload, answered = result?.variant === q.id && result.choice === draft(id).choice && Object.hasOwn(q.feedback, result.choice);
    return `<div id="quiz-box" class="check-item"><p class="mono-label">Check item 1</p><fieldset class="answer-group"><legend>${escape(q.prompt)}</legend>${q.options.map((option) => `<label class="option"><input type="radio" name="${id}" value="${option.id}" data-activity="${id}" data-field="choice" ${draft(id).choice === option.id ? "checked" : ""}>${escape(option.text)}</label>`).join("")}</fieldset><div class="controls">${action("quiz", "Commit answer", !0, `data-unit="${unit.id}"${missedVersion(unit, q) ? " disabled" : ""}`)}<span class="small attempt-count">${escape(attemptLine(unit))}</span></div><div id="quiz-feedback" role="status">${answered ? quizFeedback(unit, q, result.choice) : ""}</div></div>`;
  }
  function unitItems(unit) {
    return items[unit.id] ?? [];
  }
  var itemActivity = (unit) => `${unit.id}-items`, itemKey = (item2, field2) => `${item2.id}--${field2}`;
  function itemAttempts(unit, item2) {
    let versions = item2.versions.map((version) => version.id);
    return (notebook.attempts[itemActivity(unit)] ?? []).filter((entry) => entry.payload?.item === item2.id && versions.includes(entry.payload.variant));
  }
  function itemVersion(unit, item2) {
    return item2.versions.find((version) => version.id === draft(itemActivity(unit))[itemKey(item2, "variant")]) ?? item2.versions[0];
  }
  function nextItemVersion(unit, item2, current) {
    let tried = new Set(itemAttempts(unit, item2).map((entry) => entry.payload.variant));
    return item2.versions.find((version) => version.id !== current.id && !tried.has(version.id)) ?? null;
  }
  function missedItem(unit, item2, version) {
    return itemAttempts(unit, item2).some((entry) => entry.payload.variant === version.id && entry.payload.correct !== !0);
  }
  function itemValue(unit, item2, version) {
    let d = draft(itemActivity(unit));
    return version.type === "choice" ? d[itemKey(item2, "choice")] || null : version.type === "number" ? numericDraft(d[itemKey(item2, "value")], -1e5, 1e5) : { x: numericDraft(d[itemKey(item2, "x")], -1e3, 1e3), y: numericDraft(d[itemKey(item2, "y")], -1e3, 1e3), heading: numericDraft(d[itemKey(item2, "heading")], 0, 3) };
  }
  function itemCorrect(version, value) {
    return version.type === "choice" ? value === version.correct : version.type === "number" ? value === version.answer : value.x === version.answer.x && value.y === version.answer.y && value.heading === version.answer.heading;
  }
  function chosenText(version, value) {
    return version.type === "choice" ? version.options.find((option) => option.id === value)?.text ?? value : version.type === "number" ? amount(value, version.unit) : poseText(value);
  }
  function itemReason(version, value) {
    return version.type === "choice" ? version.feedback[value] : itemCorrect(version, value) ? version.right : `${(version.type === "number" ? version.misses[value] : version.diagnose(value)) ?? version.other} ${version.right}`;
  }
  function itemFeedback(unit, item2, version, value) {
    let recap = `You answered ${chosenText(version, value)}.`;
    if (itemCorrect(version, value)) return feedback("Correct.", `${recap} ${itemReason(version, value)}`, !0);
    let next = nextItemVersion(unit, item2, version), retry = next ? `<div class="controls">${action("item-variant", "Try a new version of this item", !1, `data-unit="${unit.id}" data-item="${item2.id}" data-variant="${next.id}"`)}</div>` : `<p class="small">You have tried both versions of this item.${laterLine(unit, item2)}</p>`;
    return `<div class="feedback"><strong>Not this one. The answer is ${escape(answerText(version))}.</strong>${escape(recap)} ${escape(itemReason(version, value))} ${pointerLink(unit, item2.pointer)}</div>${retry}`;
  }
  function laterLine(unit, item2) {
    let later = laterAsk(unit.id, item2);
    if (!later) return "";
    let target = course.units.find((entry) => entry.id === later.unit), row = later.item === "quiz" ? { unit: target, label: "Check item 1", anchor: "quiz-box" } : { unit: target, label: itemLabel(target, unitItems(target).find((entry) => entry.id === later.item)), anchor: `item-${later.item}` };
    return ` ${row.unit.id === unit.id ? "This chapter’s check" : "A later chapter"} asks about this idea again with a new case: ${evidenceLink(unit, row)}.`;
  }
  function itemInputs(unit, item2, version) {
    let activity = itemActivity(unit), d = draft(activity), name = `${activity}-${item2.id}`;
    if (version.type === "choice") return version.options.map((option) => `<label class="option"><input type="radio" name="${name}" value="${option.id}" data-activity="${activity}" data-field="${itemKey(item2, "choice")}" ${d[itemKey(item2, "choice")] === option.id ? "checked" : ""}>${escape(option.text)}</label>`).join("");
    let numberField = (field2, label) => `<label class="field">${label}<input type="number" step="1" inputmode="numeric" data-activity="${activity}" data-field="${itemKey(item2, field2)}" value="${escape(d[itemKey(item2, field2)] ?? "")}"></label>`;
    if (version.type === "number") return `<div class="controls">${numberField("value", `Whole number of ${version.unit}`)}</div>`;
    let heading2 = d[itemKey(item2, "heading")] ?? "";
    return `<div class="controls">${numberField("x", "Final x (whole number)")}${numberField("y", "Final y (whole number)")}<label class="field">Final heading<select data-activity="${activity}" data-field="${itemKey(item2, "heading")}">${[["", "Choose a heading"], ...[0, 1, 2, 3].map((h) => [String(h), headingName(h)])].map(([v, label]) => `<option value="${v}"${String(heading2) === v ? " selected" : ""}>${label}</option>`).join("")}</select></label></div>`;
  }
  function itemBody(unit, item2, label) {
    let version = itemVersion(unit, item2), last = itemAttempts(unit, item2).at(-1)?.payload, value = itemValue(unit, item2, version), answered = last?.variant === version.id && JSON.stringify(last.choice ?? last.value) === JSON.stringify(value), figure = version.figure ? `<div class="item-figure">${drawing(execute(version.figure), { label: "Drawing to identify" })}</div>` : "", tries = itemAttempts(unit, item2).length;
    return `<section class="check-item" id="item-${item2.id}"><p class="mono-label">${escape(label)}</p><fieldset class="answer-group"><legend>${escape(version.prompt)}</legend>${figure}${itemInputs(unit, item2, version)}</fieldset><div class="controls">${action("item", "Commit answer", !0, `data-unit="${unit.id}" data-item="${item2.id}"${missedItem(unit, item2, version) ? " disabled" : ""}`)}<span class="small attempt-count">${tries} recorded attempt${tries === 1 ? "" : "s"}.</span></div><div class="item-feedback" id="feedback-${item2.id}" role="status">${answered ? itemFeedback(unit, item2, version, value) : ""}</div></section>`;
  }
  function chunkItem(unit, item2) {
    let first = unitItems(unit).find((entry) => entry.place === "chunk") === item2;
    return box(`Check: ${escape(item2.title)}`, "YOUR ANSWER", `${first ? '<p class="small">Commit an answer to see the correct answer and why. After a miss, that version takes no further answers and you can try a new version; your first answer stays recorded.</p>' : ""}${itemBody(unit, item2, itemLabel(unit, item2))}`);
  }
  function itemLabel(unit, item2) {
    let chunk = unitItems(unit).filter((entry) => entry.place === "chunk"), check = unitItems(unit).filter((entry) => entry.place === "check");
    return item2.place === "chunk" ? `Step check ${chunk.indexOf(item2) + 1}` : `Check item ${check.indexOf(item2) + 2}`;
  }
  function chapterCheck(unit) {
    let check = unitItems(unit).filter((item2) => item2.place === "check");
    return `<div id="chapter-check">${box("Chapter check", "YOUR ANSWERS", `<p class="small">${check.length + 1} items on new cases. Your first attempt at each is the one that counts toward your objectives; after a miss you get the correct answer, the reason and a new version.</p>${quiz(unit)}${check.map((item2) => itemBody(unit, item2, itemLabel(unit, item2))).join("")}<div id="check-result-${unit.id}" role="status">${checkResult(unit)}</div>`)}</div>`;
  }
  function firstAttempt(entries) {
    return entries[0] ?? null;
  }
  var observed = (first) => first && { correct: first.payload.correct === !0, assisted: !1, labeled: first.assistance.ai === !0 };
  function checkFirsts(unit) {
    let rows = [observed(firstAttempt(quizAttempts(unit)))];
    for (let item2 of unitItems(unit).filter((entry) => entry.place === "check")) rows.push(observed(firstAttempt(itemAttempts(unit, item2))));
    return rows;
  }
  function labelNote(rows) {
    let labeled = rows.filter((row) => row?.labeled).length;
    return labeled ? ` Help label: ${labeled} of these first attempt${labeled === 1 ? " is" : "s are"} labeled with AI or another person’s help.` : "";
  }
  function checkResult(unit) {
    let rows = checkFirsts(unit), done = rows.filter(Boolean);
    if (!done.length) return "";
    let right = done.filter((row) => row.correct).length, line = `First attempts: ${right} of ${rows.length} check items correct${done.length < rows.length ? `; ${rows.length - done.length} not yet attempted` : ""}.`;
    return done.length === rows.length && right === rows.length ? `<p class="small">${line} Recommended next: ${labTarget(unit)}, then the next chapter.${labelNote(done)}</p>` : `<p class="small">${line} The objectives list below links each missed item to the paragraph that teaches it.${labelNote(done)}</p>`;
  }
  function currentAttempt(activity, entry) {
    return entry.build === build ? !0 : activity === "selection-project" ? entry.payload?.contractVersion === contractVersion : Object.hasOwn(labContracts, activity) && entry.payload?.contract === labContracts[activity];
  }
  function labEvidence(activity, entries, pick) {
    let current = entries.filter((entry) => currentAttempt(activity, entry));
    return { first: pick(current) ?? null, historical: !pick(current) && !!pick(entries) };
  }
  function objectiveEvidence(objectiveId) {
    let rows = [];
    for (let unit of course.units) {
      for (let item2 of unitItems(unit).filter((entry) => entry.objective === objectiveId)) {
        let first = firstAttempt(itemAttempts(unit, item2));
        rows.push({ unit, label: itemLabel(unit, item2), anchor: `item-${item2.id}`, first: observed(first) });
      }
      if (scoredElsewhere.quiz[unit.id] === objectiveId) {
        let first = firstAttempt(quizAttempts(unit));
        rows.push({ unit, label: "Check item 1", anchor: "quiz-box", first: observed(first) });
      }
    }
    for (let [exerciseId, objective] of Object.entries(scoredElsewhere.code)) {
      if (objective !== objectiveId) continue;
      let unit = course.units.find((item2) => item2.id === { "anti-unify": "patterns", cost: "cost", equivalence: "semantics" }[exerciseId]), { first, historical } = labEvidence(`code-${exerciseId}`, codeSubmissions(notebook, `code-${exerciseId}`), (entries) => entries.find((entry) => entry.payload?.phase === "fresh"));
      rows.push({ unit, label: "Fresh cases in the code lab", anchor: `code-lab-${unit.id}`, historical, first: first && { correct: first.payload.verdict?.passed === !0, pending: first.payload.status === "pending", assisted: labAssisted(exerciseId, first.assistance.hints), labeled: first.assistance.ai === !0 } });
    }
    let labRows = {
      "transfer-run": () => {
        let { first, historical } = labEvidence("transfer-run", notebook.attempts["transfer-run"], (entries) => entries[0]);
        return [{ unit: course.units[5], label: "The transfer lab", anchor: "lab-transfer", historical, first: first && { correct: jobNames.every((name, i) => first.payload[`choice${name}`] === preferredLibrary(measureTransfer(transferInputs(first.payload)).jobs[i])), assisted: !1, labeled: first.assistance.ai === !0 } }];
      },
      "selection-project": () => {
        let { first, historical } = labEvidence("selection-project", notebook.attempts["selection-project"], (entries) => entries.find((entry) => entry.payload.status !== "pending"));
        return [{ unit: course.units[6], label: "The library decision project", anchor: "lab-project", historical, first: first && { correct: first.payload.feedback?.passed === !0, assisted: !1, labeled: first.assistance.ai === !0 } }];
      },
      project: () => changeCases.map((change) => {
        let { first, historical } = labEvidence("project", notebook.attempts.project, (entries) => entries.find((entry) => entry.payload.caseId === change.id));
        return { unit: course.units[6], label: `Classification case ${change.title.split(".")[0]}`, anchor: "application-workshop", historical, first: observed(first) };
      })
    };
    for (let [labId, objective] of Object.entries(scoredElsewhere.labs)) objective === objectiveId && rows.push(...labRows[labId]());
    return rows;
  }
  function objectiveStatuses(unit) {
    return (objectives[unit.id] ?? []).map((objective) => {
      let rows = safeEvidence(objective.id), tried = rows.filter((row) => row.first), missed = tried.filter((row) => !row.first.correct && !row.first.pending), status = tried.length ? missed.length ? "missed" : tried.some((row) => row.first.pending) ? "pending" : tried.some((row) => row.first.assisted) ? "assisted" : "met" : "open";
      return { objective, rows, missed, status };
    });
  }
  function safeEvidence(objectiveId) {
    try {
      return objectiveEvidence(objectiveId);
    } catch {
      return [];
    }
  }
  function evidenceLink(unit, row) {
    if (row.unit.id === unit.id) return `<a href="#${row.anchor}">${escape(row.label)}</a>`;
    let chapter = course.units.indexOf(row.unit) + 1;
    return `<button type="button" class="link-button" data-action="navigate" data-unit="${row.unit.id}" data-anchor="${row.anchor}">chapter ${chapter}, ${escape(row.label.toLowerCase())}</button>`;
  }
  function objectivePanel(unit) {
    let statusText = { pending: "First submission saved; no result recorded. Revisit:", met: "Correct on every first attempt so far.", assisted: "Correct on first attempts, some after a hint or author-engine download.", missed: "Missed on a first attempt. Revisit:", open: "Not attempted yet:" }, rows = objectiveStatuses(unit).map(({ objective, rows: rows2, missed, status }) => {
      let links = (status === "missed" ? missed : status === "open" || status === "pending" ? rows2 : []).map((row) => evidenceLink(unit, row)).join(", "), older = rows2.filter((row) => row.historical && !row.first).map((row) => evidenceLink(unit, row)).join(", "), historical = older ? ` <span class="small">Historical, not counted: attempts from an earlier course version at ${older}.</span>` : "", labeled = rows2.filter((row) => row.first?.labeled).length, label = labeled ? ` <span class="small">Help label: ${labeled} first attempt${labeled === 1 ? "" : "s"} labeled with AI or another person’s help.</span>` : "";
      return `<li><strong>${escape(objective.text)}</strong> <span class="objective-status" data-status="${status}">${statusText[status]}</span> ${links}${label}${historical}</li>`;
    }).join("");
    return `<section class="objectives" aria-labelledby="objectives-${unit.id}"><h3 id="objectives-${unit.id}">Your objectives in this chapter</h3><p class="small">Read from your first attempts at scored items. Nothing is locked; use the links to return to an item.</p><ul>${rows}</ul></section>`;
  }
  var guided = execute(examples.target), sessionPrediction = null;
  function guidedPrediction() {
    return sessionPrediction || (notebook.attempts["programs-predict"].findLast((entry2) => {
      let p2 = entry2.payload.prediction;
      return entry2.build === build && JSON.stringify(entry2.payload.program) === JSON.stringify(examples.target) && p2 && [p2.x, p2.y, p2.heading].every(Number.isInteger) && p2.heading >= 0 && p2.heading <= 3;
    })?.payload ?? null);
  }
  function guidedCommitted() {
    return !!guidedPrediction();
  }
  function guidedEndpoint(result) {
    return result.x === guided.x && result.y === guided.y && result.heading === guided.heading;
  }
  function stepState(step) {
    let program2 = ["seq", ...guided.trace.slice(0, step).map((row) => [row.op, row.value])];
    return execute(program2);
  }
  function instructionText(step) {
    if (step === 0) return `Before instruction 1 of ${guided.steps}: at (0, 0), heading east.`;
    let t = guided.trace[step - 1], segment2 = guided.trace.slice(0, step).filter((row) => row.op === "move").length, where = `(${t.x}, ${t.y}), heading ${headingName(t.heading)}`;
    return t.op === "move" ? `Instruction ${step} of ${guided.steps}: move(${t.value}) draws segment ${segment2}. Now at ${where}.` : `Instruction ${step} of ${guided.steps}: turn(${t.value}) draws no segment and turns in place. Now at ${where}.`;
  }
  function stepDrawing(step) {
    let state = stepState(step), t = guided.trace[step - 1];
    return drawing(state, { label: `After instruction ${step}`, extent: guidedCommitted() ? guided : state, newest: t?.op === "move" ? state.segments.length - 1 : null, ring: t?.op === "turn" });
  }
  var editorSeed = ["seq", ["move", 1], ["turn", 3], ["move", 3]];
  function editorDefault() {
    return JSON.stringify(guidedCommitted() ? examples.target : editorSeed, null, 2);
  }
  function programs() {
    let code = editorDefault(), committed = guidedCommitted(), last = committed ? guided.steps : guided.steps - 1, prediction = guidedPrediction();
    return box("Step through a drawing program", "SUPPLIED EXAMPLE · YOUR PREDICTION", `<p class="small">Goal: follow the supplied program ${escape(format(examples.target))} one instruction at a time, then predict where its last move ends and which way the turtle faces before you run that move.</p><p class="small">move(n) draws n units forward. turn(n) turns left n quarter-turns. A seq runs its children in order. repeat(n, body) runs body n times.</p><div class="wide-visual"><div><div id="guided-drawing">${stepDrawing(0)}</div><p class="figure-caption">The drawing shows the state after the selected instruction. Numbers on the path give the order of the segments; the newest segment is darker, and a dashed ring marks a turn in place.</p></div><div><label class="field controls">Instruction <output id="step-label">0 of ${guided.steps}</output><input id="program-step" type="range" min="0" max="${last}" value="0" aria-label="Instruction step" aria-valuetext="${escape(instructionText(0))}"></label><pre id="active-instruction" role="status">${escape(instructionText(0))}</pre><p class="small" id="step-limit">${committed ? "You can now step to the last instruction." : `The slider stops at instruction ${last}. Commit your prediction to run instruction ${guided.steps}.`}</p><fieldset class="answer-group"><legend>Predict: where does instruction ${guided.steps}, ${escape(format(examples.target.at(-1)))}, end?</legend>${posePredictionFields()}</fieldset><div class="controls">${action("predict-endpoint", "Commit prediction & run the last move", !0)}</div><div id="guided-result" role="status">${prediction ? renderGuided(prediction) : ""}</div></div></div>`) + box("Edit and run your own program", "FREE PRACTICE", `<p class="small">After the guided task, edit the JSON array and run it to see its path. Use positive integer moves and double quotes around command names.</p><div class="wide-visual"><div>${editorDrawing()}</div><div>${textArea("programs", "code", "Drawing program (JSON)", code, 'class="code" spellcheck="false"')}<div class="controls">${action("draw", "Run your program", !0)}${action("demo-program", "Show square demonstration")}</div><div id="program-feedback" role="status"></div></div></div>`);
  }
  function editorDrawing() {
    return !guidedCommitted() && !latest("programs") && programPreview.label === "Author corner demonstration" ? '<div id="program-drawing"><p class="empty">Your program’s drawing appears here after you run it.</p></div>' : !guidedCommitted() && guidedEndpoint(programResult) ? '<div id="program-drawing"><p class="empty">Commit your guided prediction before displaying this endpoint. Your recorded program stays in the notebook.</p></div>' : `<div id="program-drawing">${drawing(programResult, { label: "Your program" })}</div><p class="figure-caption"><strong>${escape(programPreview.label)}</strong>. The drawing shows this run, not unsubmitted edits. A program that turns at its end shows the new heading beside its end marker, even when the line stays the same.</p><details><summary>Program behind this drawing</summary><pre>${escape(format(programPreview.program))}</pre></details>`;
  }
  function posePredictionFields() {
    let d = draft("programs-predict"), numberField = (key, label) => `<label class="field">${label}<input type="number" step="1" data-activity="programs-predict" data-field="${key}" value="${escape(d[key] ?? "")}"></label>`;
    return `<div class="controls">${numberField("x", "Final x")}${numberField("y", "Final y")}<label class="field">Final heading<select data-activity="programs-predict" data-field="heading">${[["", "Choose a heading"], ...[0, 1, 2, 3].map((h) => [String(h), headingName(h)])].map(([v, label]) => `<option value="${v}"${String(d.heading ?? "") === v ? " selected" : ""}>${label}</option>`).join("")}</select></label></div>`;
  }
  function renderGuided(prediction) {
    let p2 = prediction.prediction, end = { x: guided.x, y: guided.y, heading: guided.heading }, before = guided.trace.at(-2), lastMove = guided.trace.at(-1), match3 = p2.x === end.x && p2.y === end.y && p2.heading === end.heading, why = `After instruction ${guided.steps - 1} the turtle is at (${before.x}, ${before.y}), heading ${headingName(before.heading)}. move(${lastMove.value}) keeps that heading and adds ${lastMove.value} along it.`, slip = match3 ? "" : p2.heading !== end.heading ? " A move never changes the heading; only turn does." : " Apply the move along the heading the turtle already has.";
    return feedback(match3 ? "Your prediction matches the run." : "Your prediction differs from the run.", `You predicted ${poseText(p2)}. The program ends at ${poseText(end)}. ${why}${slip}`, match3);
  }
  function searchLab() {
    let options = [["corner", "Equal-leg corner"], ["down", "Turn right, then move"]], d = draft("search"), searchResult = savedDecision("search-run", { target: d.target ?? "corner", prediction: d.prediction, budget: numericDraft(d.budget, 1, 5e3, 80) }, measureSearch), target = (d.target ?? "corner") === "corner" ? examples.target : examples.negativeTarget;
    return box("Does a library reduce search work?", "YOUR PREDICTION", `<p class="small">Choose a target and predict which search will test fewer candidate programs. Running both searches shows the candidates tested and the primitive steps executed under the same limits.</p><div class="wide-visual"><div>${drawing(execute(target), { label: "Target behavior" })}<p class="figure-caption">Both searches try shorter sequences first (breadth-first search), using the same ordering and candidate budget. Depth limit 5 means at most five actions in each sequence.</p></div><div><div class="controls">${selectField("search", "target", "Target", options, "corner")}${field("search", "budget", "Candidate budget", 80, "number", 'min="1" max="5000"')}</div><p class="small">Primitives-only search has no library. It uses move(1), move(2), turn(1), and turn(3). Search with corner also has corner(1), corner(2), and corner(3). Each is a call to one definition, a named command sequence that draws forward, turns left, then draws the same distance.</p>${selectField("search", "prediction", "Your prediction", [["", "Choose before running"], ["library", "Search with corner evaluates fewer"], ["baseline", "Primitives-only search evaluates fewer"], ["tie", "Both evaluate the same number"]], "")}<div class="controls">${action("search", "Commit prediction & run", !0)}</div><p class="small">Candidate count measures candidate programs tested. Primitive steps measure the drawing instructions actually executed. Neither is a wall-clock benchmark.</p></div></div><div id="search-results" role="status">${searchResult ? renderSearch(searchResult) : ""}</div>`);
  }
  function candidateNote(sample) {
    let calls = JSON.stringify(sample.program).includes('"call"');
    return `${format(sample.program)}${calls ? " · uses a library call" : ""}${sample.matched ? " · first match: the search stops here" : ""}`;
  }
  function solverCard(label, result, showCount = !0) {
    let samples = result.samples, streamId = `stream-${unique2++}`;
    return `<div><h4>${label} · ${result.solved ? "target found" : "target not found"}</h4>${showCount ? metrics([[result.evaluated, "candidates evaluated"], [result.primitiveSteps, "primitive steps"]]) : `<p class="solver-work"><strong>${result.primitiveSteps}</strong> primitive steps executed</p>`}<pre>${result.solved ? escape(format(result.program)) : "No solution within this budget and depth."}</pre><details><summary>Step through the candidate programs tested</summary><label class="field controls">Candidate <input class="stream-step" type="range" min="0" max="${samples.length - 1}" value="0" data-stream="${streamId}" aria-valuetext="${escape(`Candidate 1: ${candidateNote(samples[0])}`)}" aria-label="Candidate shown"></label><p class="small stream-current" id="${streamId}" role="status">Candidate 1: ${escape(candidateNote(samples[0]))}</p><ol class="small stream-list" data-stream-list="${streamId}">${samples.map((sample, i) => `<li${i === 0 ? ' aria-current="true"' : ""}>${escape(candidateNote(sample))}</li>`).join("")}</ol><p class="small">The first twelve candidates in order${result.solved ? ", then the solution" : ""}.</p></details></div>`;
  }
  var unique2 = 0, searchOutcomes = { library: "search with corner needs fewer candidates", baseline: "primitives-only search needs fewer candidates", tie: "both need the same number" };
  function searchOutcome(plain5, library) {
    return !plain5.solved && !library.solved ? null : plain5.solved ? library.solved ? plain5.evaluated === library.evaluated ? "tie" : plain5.evaluated < library.evaluated ? "baseline" : "library" : "baseline" : "library";
  }
  function searchExplanation(plain5, library) {
    if (!plain5.solved && !library.solved) return `Both searches stopped at the budget without the target: primitives-only search after ${plain5.evaluated} candidates, search with corner after ${library.evaluated}. A capped count is only a lower bound, so these counts cannot rank the searches. Raise the budget to compare.`;
    if (!plain5.solved || !library.solved) {
      let [found, missed] = plain5.solved ? [["Primitives-only search", plain5], ["search with corner", library]] : [["Search with corner", library], ["primitives-only search", plain5]];
      return `${found[0]} found the target after ${found[1].evaluated} candidates. ${missed[0][0].toUpperCase() + missed[0].slice(1)} stopped at its limit after ${missed[1].evaluated} without it, so it needs more than ${missed[1].evaluated}.`;
    }
    return library.evaluated < plain5.evaluated ? `Both found the target. The corner call made the solution shorter, so it sat at a shallower depth: ${library.evaluated} candidates against ${plain5.evaluated}.` : plain5.evaluated < library.evaluated ? `Both found the target. The corner calls added choices at every depth before the short primitive solution: ${plain5.evaluated} candidates against ${library.evaluated}.` : `Both found the target after ${plain5.evaluated} candidates.`;
  }
  function renderSearch(result) {
    let { plain: plain5, library, prediction } = result, actual = searchOutcome(plain5, library), cards = `${searchBars([["Primitives only", plain5], ["With corner", library]])}<div class="result-grid">${solverCard("Primitives-only search", plain5, !1)}${solverCard("Search with corner", library, !1)}</div>`;
    if (!actual) return `${cards}${feedback("This run cannot settle your prediction.", searchExplanation(plain5, library))}`;
    let matched = prediction === actual, stated = `You predicted that ${searchOutcomes[prediction] ?? "nothing"}; this run shows that ${searchOutcomes[actual]}.`;
    return `${cards}${feedback(matched ? "Prediction matches this run." : "Prediction differs from this run.", `${stated} ${searchExplanation(plain5, library)}`, matched)}`;
  }
  function patterns() {
    let left = examples.corner(2), right = examples.corner(5), patternResult = savedDecision("patterns", { prediction: draft("patterns").prediction }, (inputs) => ({ ...antiUnify(left, right), ...inputs }));
    return box("Predict the shared pattern", "YOUR PREDICTION", `<p class="small">Decide which values should vary together in these two programs. After you commit, the supplied algorithm shows its pattern and the values that reconstruct each input.</p><div class="split"><div>${drawing(execute(left), { label: "Example A · size 2", extent: execute(right) })}<pre>${escape(format(left))}</pre></div><div>${drawing(execute(right), { label: "Example B · size 5" })}<pre>${escape(format(right))}</pre></div></div><p class="small">Both panels use the same coordinate scale. The program shape is shared; the length changes.</p>${selectField("patterns", "prediction", "What should vary?", [["", "Choose a generalization"], ["one", "One shared size parameter, used twice"], ["two", "Two independent size parameters"], ["whole", "The whole program becomes one parameter"]], "")}<div class="controls">${action("pattern", "Commit & inspect generalization", !0)}</div><div id="pattern-result" role="status">${patternResult ? renderPattern(patternResult) : ""}</div>`);
  }
  var patternChoices = { one: "one shared size parameter, used twice", two: "two independent size parameters", whole: "the whole program becomes one parameter" }, labPair = antiUnify(examples.corner(2), examples.corner(5)).parameters[0], pairText = `(${labPair.left}, ${labPair.right})`, patternFeedback = {
    one: ["One relationship preserved.", `Both sizes saw the same pair ${pairText}, so one binding fills both sites and the corner keeps equal legs.`],
    two: ["Too general: the relationship is lost.", `Two independent parameters reconstruct both programs, but they also allow a corner with unequal legs. Both sites saw the same pair ${pairText}, so they share p0.`],
    whole: ["Too general: the structure is lost.", "A whole-program parameter reconstructs anything and keeps nothing shared. The seq, the turn and both move operators match, so keep them and generalize only the sizes."]
  };
  function renderPattern(result) {
    let bindings = Object.fromEntries(Object.keys(result.leftBindings).map((name) => [name, `A: ${JSON.stringify(result.leftBindings[name])} · B: ${JSON.stringify(result.rightBindings[name])}`])), legs = examples.corner(2).slice(1).filter((node) => node[0] === "move").map(() => "p0");
    return `<div class="tree" role="img" aria-label="Generalized tree: ${escape(format(result.pattern))}. ${escape(Object.entries(bindings).map(([name, text]) => `${name} is ${text}`).join("; "))}.">${tree(result.pattern, bindings)}</div><div class="split"><div>${drawing(execute(examples.corner(2)), { label: "Example A · legs bound to p0", extent: execute(examples.corner(5)), legs })}</div><div>${drawing(execute(examples.corner(5)), { label: "Example B · legs bound to p0", legs })}</div></div><pre>${escape(format(result.pattern))}</pre><p class="small">The two size positions saw the same ordered mismatch ${pairText}, so both use p0. A binds p0 = ${labPair.left}; B binds p0 = ${labPair.right}.</p>${feedback(patternFeedback[result.prediction]?.[0] ?? "Choose a generalization.", `${patternChoices[result.prediction] ? `You chose: ${patternChoices[result.prediction]}. ` : ""}${patternFeedback[result.prediction]?.[1] ?? ""}`, result.prediction === "one")}`;
  }
  function costLab() {
    let d = draft("cost"), costResult = savedDecision("cost", { copies: numericDraft(d.copies, 1, 12, 4), prediction: numericDraft(d.prediction, 0, 1e3) }, measureCost);
    return box("Count the definition and its calls", "YOUR CALCULATION", `<p class="small">Choose how many programs to store and predict their total cost with a corner definition. The result separates the definition cost from the rewritten programs so you can check your calculation.</p><div class="controls">${field("cost", "copies", "Programs in the corpus", 4, "number", 'min="1" max="12"')}${field("cost", "prediction", "Predict total cost with corner (whole number of cost units)", "", "number", 'min="0" max="1000" step="1"')}${action("cost", "Commit & price the library", !0)}</div><p class="small">Programs are corner(1), corner(2), corner(3), repeated as needed. The candidate abstraction is the shared corner(size) definition. Count every operator and numeric/parameter argument as one. A call costs its name plus arguments; a definition costs its name, declared parameters, and body.</p><div id="cost-result" role="status">${costResult ? renderCost(costResult) : ""}</div>`);
  }
  function costFeedback(prediction, score) {
    let sum = `You predicted ${prediction}. ${score.definitionCost} + ${score.programCost} = ${score.after}. ${score.savings > 0 ? "This corpus pays back the definition." : "This corpus does not pay back the definition; keep the original programs."}`;
    return prediction === score.after ? ["Your total matches.", sum, !0] : prediction === score.programCost ? ["Add the definition.", `${prediction} counts only the rewritten calls. The corner definition is stored once as well. ${sum}`, !1] : prediction === score.definitionCost ? ["Add the calls.", `${prediction} is the definition alone. Each rewritten program still stores a call. ${sum}`, !1] : prediction === score.before ? ["That is the total without the library.", `${prediction} is the cost of the original programs. With the library, count the definition once plus every call. ${sum}`, !1] : ["Recount the definition and the calls.", `Your total differs from the definition plus the rewritten programs. ${sum}`, !1];
  }
  function renderCost(result) {
    let { score, candidates: candidates2, prediction } = result;
    return `${costBars(score)}<p class="cost-summary"><strong>${Math.abs(score.savings)}</strong> cost units ${score.savings >= 0 ? "saved" : "more than without a library"}</p><pre>${escape(score.rewritten.map(format).join(`
`))}</pre>${feedback(...costFeedback(Number(prediction), score))}<details><summary>What does the discovery algorithm propose?</summary><p class="small">Generated now from this corpus: pairwise subtree anti-unification, bounded to 32 distinct subtrees and 256 pairs. Candidates must retain fixed drawing structure. Each is scored alone; this is not a globally optimal library.</p>${candidates2.length ? candidates2.slice(0, 5).map((c) => `<pre>${escape(c.name)}(${escape(c.parameters.join(", "))}) = ${escape(format(c.body))}
${c.score.savings} cost units saved</pre>`).join("") : '<p class="small">No profitable candidate survives this bounded discovery policy.</p>'}</details>`;
  }
  var semanticsPair = { left: ["seq", ["move", 2], ["turn", 1]], right: ["move", 2] };
  function semanticsInputs(pose2) {
    let { left, right } = semanticsPair;
    return `<div class="split" id="semantics-inputs"><div>${drawing(execute(left), { label: "Program A", pose: pose2 })}<pre>${escape(format(left))}</pre></div><div>${drawing(execute(right), { label: "Program B", pose: pose2 })}<pre>${escape(format(right))}</pre></div></div>`;
  }
  function semantics() {
    let previous = latest("semantics"), result = previous?.prediction === draft("semantics").prediction && previous?.recordedBuild === build ? previous : null;
    return box("Compare the next move", "YOUR PREDICTION", `<p class="small">Decide whether these programs can be used interchangeably when another move follows. Committing your prediction runs that move and shows both paths.</p>${semanticsInputs(!!result)}${selectField("semantics", "prediction", "Append move(1) to each. Are they interchangeable?", [["", "Choose before checking"], ["no", "Not interchangeable"], ["yes", "Interchangeable"]], "")}<div class="controls">${action("semantics", "Commit & continue both", !0)}</div><div id="semantics-result" role="status">${result ? renderSemantics(result) : ""}</div>`);
  }
  function renderSemantics(result) {
    let right = result.prediction === "no", { left, right: other } = semanticsPair, a = execute(left), b = execute(other), aNext = execute(["seq", left, ["move", 1]]), bNext = execute(["seq", other, ["move", 1]]), at = (r) => `(${r.x}, ${r.y})`, reason = right ? `After move(1), A ends at ${at(aNext)} and B at ${at(bNext)}. A’s turn(1) left it facing ${headingName(a.heading)}; B still faced ${headingName(b.heading)}.` : `The two lines matched, but A finished facing ${headingName(a.heading)} after its turn(1) and B still faced ${headingName(b.heading)}. The same move(1) took A to ${at(aNext)} and B to ${at(bNext)}.`, extent = { ...aNext, segments: [...aNext.segments, ...bNext.segments] };
    return `<div class="split semantics-continuation"><div>${drawing(aNext, { label: "A then move(1)", extent })}</div><div>${drawing(bNext, { label: "B then move(1)", extent })}</div></div>${feedback(right ? "Correct: they are not interchangeable." : "Not interchangeable: the matching line hid a heading difference.", `You predicted that they ${right ? "are not" : "are"} interchangeable. ${reason} The checker below compares traces: ordered segments and the final x, y and heading. It ignores counters and the debug log.`, right)}`;
  }
  function currentCode(exercise) {
    let d = draft(`code-${exercise.id}`);
    return typeof d.code == "string" ? d.code : notebook.attempts[`code-${exercise.id}`].length ? exercise.starter : exercise.completions[0].code;
  }
  var scaffoldLabel = { "completion-1": "started from completion 1", "completion-2": "started from completion 2", blank: "started from the blank function" };
  function starterFor(exercise, id) {
    return id === "blank" ? exercise.starter : exercise.completions.find((item2) => item2.id === id)?.code;
  }
  var hintKey = (id, level) => `${id}:hint-${level}`;
  function hintsSeen(id) {
    return [1, 2, 3].filter((level) => notebook.assistance.hints.includes(hintKey(id, level)));
  }
  var labAssisted = (id, hints) => hints.some((hint) => hint === id || hint.startsWith(`${id}:`) || hint === "author-engine"), freshAttempted = (id) => codeSubmissions(notebook, `code-${id}`).some((entry) => entry.payload?.phase === "fresh" && currentAttempt(`code-${id}`, entry));
  function hintLadder(exercise) {
    let seen = hintsSeen(exercise.id), next = seen.length + 1, shown = seen.map((level) => `<p class="callout"><strong>Hint ${level} of 3.</strong> ${escape(exercise.hints[level - 1])}</p>`).join(""), button = next > 3 ? "" : freshAttempted(exercise.id) ? action("hint", `Show hint ${next} of 3`, !1, `data-id="${exercise.id}"`) : '<p class="small">Hints open after your first attempt at the fresh cases. Until then, use the worked procedure and the completions.</p>';
    return `${shown}<div class="controls">${button}</div>`;
  }
  function codeLab(id) {
    let exercise = exercises.find((item2) => item2.id === id), activity = `code-${id}`, result = codeResults.get(id) ?? latest(activity), practice = casesFor(id, "practice").length, fresh = casesFor(id, "fresh").length, d = draft(activity), scaffold = d.scaffold ?? (notebook.attempts[activity].length ? "blank" : "completion-1"), starters = [...exercise.completions.map((item2) => [item2.id, item2.label]), ["blank", "Blank function"]];
    return box(exercise.title, "IMPLEMENT IT YOURSELF", `<p class="small">${escape(exercise.brief)}</p><pre>${escape(exercise.signature)}</pre><p class="mono-label">Input shape · author example</p><pre class="input-example">${escape(exercise.inputExample)}</pre><details class="procedure" open><summary>Worked procedure · ${escape(exercise.functionName)} on a sibling case</summary><pre>${escape(exercise.walkthrough)}</pre></details><p class="small">Recommended order: finish completion 1, then completion 2, then write the blank function yourself. Loading another starter replaces the editor; the code you replace stays restorable below, and every run stays in your notebook.</p><div class="controls starter-choice">${starters.map(([starterId, label]) => action("load-starter", label, starterId === scaffold, `data-id="${id}" data-starter="${starterId}" aria-pressed="${starterId === scaffold}"`)).join("")}${typeof d.replaced == "string" ? action("restore-code", "Restore the code you replaced", !1, `data-id="${id}"`) : ""}</div>${textArea(activity, "code", "Your JavaScript", currentCode(exercise), `class="code${d.expanded ? " expanded" : ""}" id="editor-${id}" spellcheck="false" maxlength="20000"`)}<div class="controls">${action("run-code", "Run practice checks", !0, `data-id="${id}" data-phase="practice" ${running.has(id) ? "disabled" : ""}`)}${action("run-code", freshAttempted(id) ? "Retry revealed cases" : "Attempt fresh cases", !1, `data-id="${id}" data-phase="fresh" ${running.has(id) ? "disabled" : ""}`)}${action("expand-code", d.expanded ? "Shrink editor" : "Expand editor", !1, `data-id="${id}" aria-controls="editor-${id}" aria-expanded="${!!d.expanded}"`)}</div><p class="small">Practice has ${practice} cases and the fresh set has ${fresh} changed cases; passing them shows agreement with those cases only. Hints open after your first attempt at the fresh cases. There is one fresh set. Later runs reuse those cases as revealed-case practice; they are revisions, not new fresh evidence. Runs after a hint are recorded as assisted.</p><div id="hint-${id}">${hintLadder(exercise)}</div><div id="code-result-${id}" role="status">${result ? renderCodeResult(id, result) : ""}</div>`);
  }
  var labPointers = { "anti-unify": ["patterns", 2], cost: ["cost", 2], equivalence: ["semantics", 3] }, rowParagraphs = Object.fromEntries([
    "au-p-sharing",
    "au-p-distinct",
    "au-f-repeat",
    "au-f-independent",
    "au-f-subtree-sharing",
    "cost-p-corner",
    "cost-p-unused",
    "cost-f-two-defs",
    "cost-f-tree-arg",
    "cost-f-mixed"
  ].map((id) => [id, 3]));
  function rowPointer(id, row) {
    let [unitId, fallback] = labPointers[id], number = rowParagraphs[row.id] ?? fallback;
    return `<span class="check-detail"><a href="#${unitId}-p${number}">Paragraph ${number} teaches this</a></span>`;
  }
  function freshHistory(id, result) {
    let runs = codeSubmissions(notebook, `code-${id}`).filter((entry) => entry.payload?.phase === "fresh" && currentAttempt(`code-${id}`, entry)), index = runs.findIndex((entry) => entry.payload === result || (result.submissionId ? entry.payload.submissionId === result.submissionId : entry.payload.code === result.code && JSON.stringify(entry.payload.verdict) === JSON.stringify(result.verdict)));
    return { repair: runs.slice(0, index < 0 ? runs.length : index).some((entry) => entry.payload.verdict?.passed !== !0), hinted: labAssisted(id, result.helpAtRun?.hints ?? []) };
  }
  function failingDetail(id, result, row) {
    let test = casesFor(id, result.phase).find((item2) => item2.id === row.id);
    if (!test) return "";
    let returned = row.returned === void 0 ? "no value (the function threw)" : row.returned;
    return `<pre class="check-io">input:    ${escape(JSON.stringify(test.input))}
expected: ${escape(JSON.stringify(test.expected))}
returned: ${escape(returned)}</pre>`;
  }
  function renderCodeResult(id, result) {
    let exercise = exercises.find((x) => x.id === id), current = currentCode(exercise), olderBuild = result.recordedBuild && result.recordedBuild !== build, stale = result.code !== current || olderBuild, output = result.verdict;
    if (result.status === "pending") {
      let live = running.has(id);
      return `<p class="code-status" id="code-status-${id}">${result.exposure === "revealed-case-practice" ? "REVEALED-CASE PRACTICE" : escape(result.phase).toUpperCase()} · ${live ? "SUBMISSION SAVED" : "INTERRUPTED SUBMISSION"} · ${escape(result.submissionId)}</p><p class="callout"><strong>${live ? "Your submission is saved; checks are running." : "Your submitted code is saved; no result was recorded."}</strong> ${live ? "Reloading will preserve this attempt." : "This run was interrupted before a result was saved. Your first submission remains in the notebook; another submission will be a revision."}</p><details><summary>Inspect the saved submission</summary><pre>${escape(result.code)}</pre></details>`;
    }
    if (!output) return "";
    if (result.recordedBuild && !currentAttempt(`code-${id}`, { build: result.recordedBuild, payload: result })) return `<p class="code-status" id="code-status-${id}">EARLIER BUILD · historical contract</p>${feedback("Historical run; current cases not attempted.", "Your earlier code and result stay in the notebook. Attempt this course version’s cases to see their inputs, expected values and feedback.")}`;
    let verdict = output.error ? "No verdict produced." : output.passed ? "All selected checks passed." : "A counterexample to repair.", pointers = !output.passed && !stale, pointer = pointers ? '<p class="small">Each failing row names the requirement it checks, shows what your code returned and links the paragraph that teaches it.</p>' : "", history2 = result.phase === "fresh" ? freshHistory(id, result) : {}, assisted = result.helpAtRun?.hints?.includes("author-engine") ? "after the author engine (assisted)" : "after a hint (assisted)", label = `${result.exposure === "revealed-case-practice" ? "REVEALED-CASE PRACTICE" : escape(result.phase).toUpperCase()}${history2.repair ? " · revision after an earlier fresh submission (repair)" : ""}${history2.hinted ? ` · ${assisted}` : ""}${result.scaffold ? ` · ${scaffoldLabel[result.scaffold] ?? ""}` : ""} · recorded code snapshot · ${codeSubmissions(notebook, `code-${id}`).length} attempt${codeSubmissions(notebook, `code-${id}`).length === 1 ? "" : "s"}`;
    return `<p class="code-status" id="code-status-${id}">${olderBuild ? "EARLIER BUILD · rerun your code against this course version." : stale ? "EDITED SINCE RUN · this result belongs to your earlier code." : label}</p>${feedback(verdict, output.error ?? `${output.results.filter((x) => x.passed).length} of ${output.results.length} checks passed.${stale ? " Run your current code to test it." : ""}`, output.passed && !stale)}<ul class="checks">${output.results.map((row) => `<li><span class="${row.passed ? "yes" : "no"}">${row.passed ? "Pass" : "Revisit"}</span> ${escape(row.label)}${row.error ? `<span class="check-detail">${escape(row.error)}</span>` : ""}${pointers && !row.passed ? failingDetail(id, result, row) + rowPointer(id, row) : ""}</li>`).join("")}</ul>${pointer}<details><summary>Inspect this run’s inputs and expected results</summary>${casesFor(id, result.phase).map((test) => `<p class="small">${escape(test.label)}</p><pre>input: ${escape(JSON.stringify(test.input))}
expected: ${escape(JSON.stringify(test.expected))}</pre>`).join("")}</details>`;
  }
  var jobNames = ["A", "B", "C"], transferChoices = [["", "Choose"], ["plain", "Primitives only"], ["step", "Primitives + stair"]], jobNotes = () => {
    let [a, b, c] = transferRuns, actions2 = 7;
    return [
      `Job A is exactly one stair(2) call, so search with stair finds it at depth 1. With primitives it needs four actions, beyond what ${a.plain.evaluated} candidates reach.`,
      `With stair, search finds a shorter program, ${format(b.step.program)}, but later: ${actions2} actions per position make ${actions2 ** 2} two-action candidates, against 16 with the four primitives. Primitives-only search finds ${format(b.plain.program)} after ${b.plain.evaluated} candidates, against ${b.step.evaluated}.`,
      `Job C is stair(1) followed by stair(2): two calls with stair (found after ${c.step.evaluated} candidates), but eight primitive actions, beyond the depth limit of five.`
    ];
  };
  function transferInputs(d) {
    return { choiceA: d.choiceA, choiceB: d.choiceB, choiceC: d.choiceC, countB: numericDraft(d.countB, 1, 1e3), reason: d.reason ?? "" };
  }
  function transfer() {
    let transferResult = savedDecision("transfer-run", transferInputs(draft("transfer")), measureTransfer);
    return box("A new corpus, three new jobs", "INDEPENDENT ATTEMPT", `<p class="small">Choose a library for each job and predict one count. A written reason is optional. Nothing is revealed until you commit. Each search allows 80 candidates and at most five actions per sequence.</p><p class="small">The existing corpus contains ${[1, 3, 4].map((n) => `stair(${n})`).join(", ")}; its proposed definition is below. For calls to stair, the searcher tries only stair(1), stair(2), and stair(3).</p><pre>stair(height) = ${escape(format(stairLibrary.stair.body))}</pre><div class="split">${transferTargets.map((p2, i) => `<div>${drawing(execute(p2), { label: `Job ${jobNames[i]}` })}</div>`).join("")}</div><p class="small">The drawing contract is still ordered segments plus final pose. Use the coordinates and the end label beside each end marker; fitting each drawing to its panel changes the screen scale.</p><div class="controls">${jobNames.map((name) => selectField("transfer", `choice${name}`, `Library for job ${name}`, transferChoices, "")).join("")}${field("transfer", "countB", "Predict: candidates primitives-only search evaluates for job B", "", "number", 'min="1" max="1000"')}</div>${textArea("transfer", "reason", "Optional: why? Note the tradeoff you expect.", "", 'maxlength="3000"')}<div class="controls">${action("transfer", "Commit choices & test all jobs", !0)}</div><p class="small">No guided solution is shown before your first attempt. Feedback reveals every comparison; your original choices and any reason stay recorded.</p><div id="transfer-result" role="status">${transferResult ? renderTransfer(transferResult) : ""}</div>`);
  }
  var preferredLibrary = (job) => job.plain.evaluated <= job.step.evaluated ? "plain" : "step", choiceLabel = (id) => transferChoices.find(([value]) => value === id)?.[1] ?? id;
  function countFeedback(predicted, evaluated) {
    let breakdown = evaluated > 21 && evaluated <= 85 ? ` That is 1 empty program, 4 one-action programs, 16 two-action programs, then ${evaluated - 21} three-action programs, in the order move(1), move(2), turn(1), turn(3).` : "";
    return `You predicted ${predicted} candidates for job B with primitives only; it evaluated ${evaluated}.${breakdown}`;
  }
  function renderTransfer(result) {
    let choices = jobNames.map((name) => result[`choice${name}`]), rows = result.jobs.map((job, i) => `<section class="transfer-comparison"><h4>Job ${jobNames[i]}</h4>${searchBars([["Primitives only", job.plain], ["With stair", job.step]], 80)}<p class="transfer-choice">Your choice: ${escape(choiceLabel(choices[i]))} · <strong>${choices[i] === preferredLibrary(job) ? "fewer candidates" : "revise choice"}</strong></p></section>`).join(""), choicesMatch = result.jobs.every((job, i) => choices[i] === preferredLibrary(job)), notes2 = result.jobs.map((job, i) => `<li>${choices[i] === preferredLibrary(job) ? "" : `You chose ${escape(choiceLabel(choices[i]).toLowerCase())}; ${escape(choiceLabel(preferredLibrary(job)).toLowerCase())} evaluated fewer candidates. `}${escape(jobNotes()[i])}</li>`).join("");
    return `<p class="small">Measured candidate evaluations · budget 80 per search</p><div class="transfer-comparisons">${rows}</div>${feedback(choicesMatch ? "Your choices match these measured results." : "Use the result to revise your decision.", `${countFeedback(result.countB, result.jobs[1].plain.evaluated)} A capped run is only a lower bound on the candidates needed to find its target.`, choicesMatch)}<ul class="small">${notes2}</ul><details><summary>Inspect programs and primitive work</summary>${result.jobs.map((j, i) => `<h4>Job ${jobNames[i]}</h4><div class="result-grid">${solverCard("Primitives only", j.plain)}${solverCard("With stair", j.step)}</div>`).join("")}</details>`;
  }
  var routeNeeds = {
    selection: "Needs chapters 1, 3 and 4: commands, matching a pattern with its parameters, and complete cost.",
    download: "Needs your lab work from chapters 3, 4 and 5: generalize, totalCost and sameTrace."
  };
  function projectStatus() {
    return exercises.map((exercise) => {
      let attempts = codeSubmissions(notebook, `code-${exercise.id}`), last = attempts.at(-1)?.payload, current = currentCode(exercise), fresh = attempts.findLast((entry) => entry.build === build && entry.payload.code === current && entry.payload.phase === "fresh"), freshPass = fresh?.payload.verdict?.passed === !0, repair = freshPass && freshHistory(exercise.id, fresh.payload).repair ? " after a repair" : "";
      return `<tr><th scope="row"><code>${escape(exercise.functionName)}</code></th><td data-label="Your evidence"><strong>${attempts.length ? `${attempts.length} committed runs` : "Not attempted"}</strong></td><td data-label="Current draft"><span>${freshPass ? `${fresh.payload.exposure === "revealed-case-practice" ? "Latest code passed revealed-case practice" : "Latest code passed fresh finite checks"}${repair}` : last?.code !== current && last ? "Edited since last run" : "Fresh checks not yet passed on latest code"}</span></td></tr>`;
    }).join("");
  }
  function projectRoutes() {
    let status = projectStatus();
    return box("Route A: select and rewrite a library", "APPLICATION PROJECT", `<p>Take a corpus you have not seen before, choose whether a reusable function is worth adding, and implement the rewrite yourself.</p><p class="small needs">${escape(routeNeeds.selection)}</p><div class="controls">${action("open-selection", "Open the library decision project", !0)}</div><p class="small">Feedback checks the total cost and preserved behavior. Your first code, and any prediction and reasoning you give, stay separate from later revisions.</p>`) + box("Route B: run your three lab functions together", "DOWNLOADABLE PROJECT", `<p class="small needs">${escape(routeNeeds.download)}</p><p class="small">Your implementation consists of generalize, totalCost, and sameTrace. The drawing interpreter, searcher, and discovery UI are supplied teaching tools. The project download contains your latest explicitly run code for each function, or TODOs where you have not run one. It includes the finite checks and a complete experiment: propose a corner definition, rewrite four programs, compare total cost and exact traces, then try a size the proposal did not use. Matching, rewriting and the small interpreter are clearly labeled supplied glue.</p><table class="project-evidence"><thead><tr><th scope="col">Function</th><th scope="col">Your evidence</th><th scope="col">Current draft</th></tr></thead><tbody id="project-code-status">${status}</tbody></table><div class="controls">${action("download-project", "Download your project", !0)}${action("download-starter", "Download blank starter")}${action("author-demo", "Download author engine")}</div><p class="small">Run <code>node my-library-project.mjs</code> after inspecting the downloaded code. It runs with ordinary Node permissions. The author engine includes working versions of generalize, the cost count and the behavior comparison. It unlocks after you attempt the fresh cases for all three functions; downloading it marks your later attempts as assisted. It is never inserted as your solution.</p><p class="callout">Once the three functions pass, the downloaded experiment runs them together. Then replace the corner corpus with your own examples and add a counterexample before adding a new feature. The experiment establishes only its finite checks.</p>`);
  }
  function projectDesign() {
    let savedDesign = latest("project-design");
    return box("Optional: transfer the mechanism to your own problem", "DESIGN, COUNTEREXAMPLE, TEST", `<p class="small">Design a library learner for a small domain, such as text edits, arithmetic expressions or deterministic repair commands. Specify the commands, required behavior, and a counterexample; this written design is saved for independent review, not automatically graded.</p>${textArea("project-design", "domain", "1. Domain and starting primitives", "", 'maxlength="3000"')}${textArea("project-design", "examples", "2. Two solved examples and one genuinely new task", "", 'maxlength="3000"')}${textArea("project-design", "contract", "3. What must remain exactly true? Give a counterexample.", "", 'maxlength="3000"')}${textArea("project-design", "measurement", "4. Compare against no library. What will you measure?", "", 'maxlength="3000"')}${textArea("project-design", "team", "5. Optional: separate proposer and checker responsibilities", "", 'maxlength="3000"')}<div class="controls">${action("save-project", "Commit project design", !0)}${action("export", "Export all your work")}</div><div id="project-result" role="status">${savedDesign ? feedback("Design recorded for review.", designSaved) : ""}</div>`);
  }
  var evidenceFields = [
    ["abstraction", "1. The candidate abstraction you accept: name, parameters and body"],
    ["sources", "2. Its source programs and the bindings that reconstruct each one"],
    ["accounting", "3. The rewritten programs and the full accounting: original, definition and rewritten costs"],
    ["behavior", "4. The behavior check: sameTrace on every rewritten program"],
    ["rejected", "5. A rejected candidate abstraction and the cost that rules it out"],
    ["search", "6. A fixed-budget search on a fresh target: the budget and both candidate counts"],
    ["hurts", "7. A case where the library hurts or does not help, and why"]
  ];
  function projectEvidence() {
    let saved2 = latest("project-evidence");
    return box("Your evidence record", "SAVED FOR REVIEW", `<p class="small">Fill in the record for the route you chose. Each field matches one part of the paragraph above. It is saved in your notebook for a reviewer and is not graded; empty fields stay empty.</p>${evidenceFields.map(([key, label]) => textArea("project-evidence", key, label, "", 'maxlength="3000"')).join("")}<div class="controls">${action("save-evidence", "Save evidence record", !0)}</div><div id="evidence-result" role="status">${saved2 ? feedback("Evidence record saved.", evidenceSaved) : ""}</div>`);
  }
  var evidenceSaved = "Your record is in your notebook for a reviewer. The course does not grade it; a reviewer checks that each claim has its measurement.", designSaved = "Your design is in your notebook for a reviewer. The course does not grade it; ask a reviewer to challenge its contract, counterexample and comparison.";
  function researchExample(unit) {
    if (!unit.research) return "";
    let body = unit.research.cycle ? `<div class="figure-scroll">${cycleFigure(unit.research.cycle)}</div>` : `<pre>${escape(unit.research.code)}</pre>`;
    return `<div id="research-${unit.id}">${box(escape(unit.research.title), "RESEARCH CONNECTION", `${body}<p class="small">${escape(unit.research.explanation)}</p>`)}</div>`;
  }
  function workedFigure(unit) {
    if (unit.id === "programs")
      return drawingStudy();
    if (unit.id !== "search") return "";
    let primitives = ["move(1)", "move(2)", "turn(1)", "turn(3)"], calls = [1, 2, 3].map((n) => `corner(${n})`), route = format(examples.target).replace(/^seq\(|\)$/g, "").split(", "), figure = candidateTree([{ title: "Primitives only", actions: primitives, path: route, macro: [] }, { title: "With corner", actions: [...primitives, ...calls], path: ["corner(2)"], macro: calls }]), wide = primitives.length + calls.length;
    return `<div class="figure-scroll">${figure}</div><p class="figure-caption">With corner, the corner target is one call deep instead of ${route.length}, but every level offers ${wide} actions instead of ${primitives.length}.</p>`;
  }
  function applicationWorkshop() {
    let d = draft("project"), item2 = changeCases.find((item3) => item3.id === d.caseId) ?? changeCases[0], before = execute(item2.before), after = execute(item2.after), extent = { ...before, segments: [...before.segments, ...after.segments] }, cards = [[before, item2.before, "Before"], [after, item2.after, "Proposed change"]], result = latest("project"), current = result?.recordedBuild === build && result.caseId === item2.id && result.choice === d.classification && ["refactor", "repair", "neither"].includes(result.choice);
    return `<div id="application-workshop">${box("Is this a refactoring, a repair, or neither?", "CLASSIFY → CHECK → REVISE", `<p class="small">Classify each supplied change as a valid refactoring, a valid repair, or neither under its stated requirements. Commit to reveal the executed checks of segment order and final pose, then revise if needed. Try all three cases.</p>${selectField("project", "caseId", "Transformation case", changeCases.map((item3) => [item3.id, item3.title]), item2.id)}<p class="callout"><strong>Required behavior.</strong> ${escape(item2.contract)}</p><div class="split">${cards.map(([trace, program2, label]) => `<div>${drawing(trace, { label, extent })}<pre>${escape(format(program2))}</pre></div>`).join("")}</div><p class="figure-caption">Numbers on each path give the segment order. Both drawings share a scale. Refactoring preserves the required behavior; a repair changes faulty behavior to meet the task.</p><div class="controls">${selectField("project", "classification", "Classify this change", [["", "Choose before checking"], ["refactor", "Valid refactoring"], ["repair", "Valid repair"], ["neither", "Neither under this contract"]], "")}${action("classify-change", "Commit classification & check", !0)}</div><div id="application-result" role="status">${current ? renderChange(reviewChange(item2.id, result.choice)) : ""}</div><p class="small">This is interpretation practice with finite authored cases, not a repair engine or an unseen programming assessment. Revisions keep your original choice in the notebook.</p>`)}</div>`;
  }
  function renderChange(result) {
    let item2 = changeCase(result.caseId), labels = { refactor: "Valid refactoring", repair: "Valid repair", neither: "Neither under this contract" };
    return `<table class="change-evidence"><caption>Executed evidence for this change</caption><thead><tr><th>Check</th><th>Result</th></tr></thead><tbody><tr><th>Before meets the task</th><td>${result.passedBefore ? "Yes" : "No"}</td></tr><tr><th>After meets the task</th><td>${result.passedAfter ? "Yes" : "No"}</td></tr><tr><th>Original observation preserved</th><td>${result.preserved ? "Yes" : "No"}</td></tr></tbody></table>${feedback(result.correct ? `Your classification fits: ${labels[result.actual]}.` : `Revisit your classification: ${labels[result.actual]}.`, result.correct ? item2.explanation : item2.wrong[result.choice], result.correct)}`;
  }
  function currentSelectionTask() {
    return selectionTasks.find((task) => task.id === draft("selection-project").taskId) ?? selectionTasks[0];
  }
  function selectionStart(task) {
    let session = selectionSessions.get(task.id);
    return session ? session.start : notebook.attempts["selection-project"].filter((entry) => entry.payload.status === "pending" && entry.payload.taskId === task.id).at(-1);
  }
  function selectionTerminal(start) {
    if (!start) return null;
    let session = selectionSessions.get(start.payload.taskId);
    return session?.start === start ? session.done : notebook.attempts["selection-project"].find((entry) => entry.payload.status !== "pending" && entry.payload.submissionId === start.payload.submissionId);
  }
  function selectionCurrent(start, task) {
    if (!start || start.build !== build || start.payload.contractVersion !== contractVersion) return !1;
    let d = draft("selection-project");
    return start.payload.taskId === task.id && start.payload.code === (d.code ?? selectionStarter) && start.payload.prediction === (d.prediction ?? "") && start.payload.reasoning === (d.reasoning ?? "");
  }
  function selectionObserved(task, index) {
    let before = execute(task.corpus[index]), start = selectionStart(task), done = selectionTerminal(start);
    if (!selectionCurrent(start, task) || done?.payload.status !== "complete") return { before, after: null };
    let feedback2 = judgeSelection(task, done.payload.output);
    return { before, after: feedback2.traces[index]?.after ?? null };
  }
  function selectionPreview(task) {
    let selected = Number(draft("selection-project").inspectIndex ?? 0), index = Number.isInteger(selected) && selected >= 0 && selected < task.corpus.length ? selected : 0, { before, after } = selectionObserved(task, index), extent = { x: before.x, y: before.y, segments: [...before.segments, ...after?.segments ?? []] };
    return `<div class="selection-preview"><div class="controls">${selectField("selection-project", "inspectIndex", "Inspect a corpus program", task.corpus.map((_, i) => [String(i), `Program ${i + 1} of ${task.corpus.length}`]), "0")}</div><div class="selection-drawings"><div>${drawing(before, { label: "Required behavior", extent })}</div>${after ? `<div>${drawing(after, { label: "Your rewrite", extent })}</div>` : '<div class="selection-observation"><span class="mono-label">REQUIRED BEHAVIOR</span><h4>Preserve the segments and final pose</h4><p>Keep each segment in order and finish at the same position, facing the same direction.</p><p class="small">After a legal submission, your rewritten program appears here on the same scale.</p></div>'}</div><p class="figure-caption">Numbers on each path give the segment order. Each program starts at (0, 0), facing east.</p><details><summary>Original program ${index + 1}</summary><pre>${escape(JSON.stringify(task.corpus[index]))}</pre></details></div>`;
  }
  function selectionInput(task) {
    let rows = (values) => values.map((value) => `    ${JSON.stringify(value)}`).join(`,
`);
    return `{
  "id": ${JSON.stringify(task.id)},
  "corpus": [
${rows(task.corpus)}
  ],
  "candidates": [
${rows(task.candidates)}
  ]
}`;
  }
  function refreshSelectionFeedback() {
    let result = $("#selection-results");
    result && (result.innerHTML = renderSelectionResult());
    let preview = $(".selection-preview");
    preview && (preview.outerHTML = selectionPreview(currentSelectionTask()));
  }
  function renderSelectionPage(focus = !1) {
    let task = currentSelectionTask(), starts = notebook.attempts["selection-project"].filter((entry) => entry.payload.status === "pending" && entry.payload.taskId === task.id);
    $("#main").innerHTML = `<p class="kicker">LIBRARY LEARNING / APPLICATION PROJECT</p><h2 id="lesson-title" class="lesson-heading" tabindex="-1">${escape(selectionLesson.title)}</h2><p class="lead">${escape(selectionLesson.lead)}</p><p class="small needs">${escape(routeNeeds.selection)}</p><ol class="selection-sequence"><li>Optional: predict the decision</li><li>Write the rewrite</li><li>Inspect and repair</li><li>Try a changed corpus</li></ol>${box("Inspect the programs and candidate functions", "SUPPLIED INPUTS", `<div class="controls">${selectField("selection-project", "taskId", "Project task", [["workshop", "First corpus"], ["transfer", "Changed corpus"]], task.id)}</div>${selectionPreview(task)}<details><summary>Candidate definitions and complete input</summary><p class="small">Your function receives this object. Choose at most one definition. Names, parameters and bodies are fixed; only your choice and legal rewrites change.</p><pre>${escape(selectionInput(task))}</pre></details>`)}${box("Write the selection and rewrite", "YOUR IMPLEMENTATION", `<div class="selection-brief"><ol>${selectionLesson.steps.map((step) => `<li>${escape(step)}</li>`).join("")}</ol><details><summary>Language, matching and cost rules</summary><p>Programs use <code>move(n)</code>, <code>turn(n)</code> and <code>seq(...)</code>. Moves are 1–9; turns are quarter-turns from −4 through 4. Candidate parameters occur in numeric positions. Repeated parameters must bind to the same number.</p><p>A legal rewrite replaces an exactly matching original subtree with <code>["call", name, ...arguments]</code>, or retains its operator and rewrites children. Replacing a parent consumes that whole subtree; do not count its children again. Keep the corpus order and every program.</p><p>Return exactly <code>{choice, programs}</code>. Choice is a supplied name or <code>null</code>; none means the original corpus unchanged. Minimize total cost over zero or one candidate. Any tied minimum is valid.</p><p>${escape(selectionLesson.costExample)}</p><p>Every operator costs 1 and each numeric or parameter occurrence costs 1. A call costs 1 plus its number of arguments. A definition costs 1 for its name, 1 per declared parameter, plus its body. Pay the definition once, even when unused.</p><p class="small">Synchronous self-contained JavaScript; no imports. Inputs are frozen. Execution stops after 2 seconds. This bounded exercise uses no recursion in definitions and at most two numeric parameters. ${escape(programLimits)}</p></details><details class="procedure"><summary>Worked example: choose and rewrite a third corpus</summary><pre>${escape(workedSelection().text)}</pre><p class="small">The starter supplies match(body, subtree), the matcher from chapter 4: it returns the bindings, or null when the subtree does not match.</p></details></div><div class="controls">${selectField("selection-project", "prediction", "Optional: before running, which library do you predict?", [["", "No prediction recorded"], ["none", "No added definition"], ...task.candidates.map((candidate) => [candidate.name, candidate.name])], "")}</div>${textArea("selection-project", "reasoning", "Optional: why this choice? Include definition cost and what must stay unchanged.", "", 'maxlength="3000"')}${textArea("selection-project", "code", "Your selection and rewrite code", selectionStarter, 'class="code selection-code" spellcheck="false"')}<div class="controls">${action("run-selection", "Commit code & check", !0, running.has("selection-project") ? "disabled" : "")}${action("selection-reset", "Restore blank starter")}${action("export", "Export your work")}</div><p class="small">${starts.length} recorded submission${starts.length === 1 ? "" : "s"} for this task. Code, and any prediction and reasoning you give, are recorded before feedback. Editing never changes a previous submission.</p><div id="selection-results" role="status" tabindex="-1">${renderSelectionResult()}</div>`)}<p class="callout">${escape(selectionLesson.limits)} Any argument you give is recorded for independent review.</p><div class="chapter-footer">${action("navigate", "← Back to Your project", !1, 'data-unit="project"')}${action("export", "Export notebook", !0)}</div>`, focus && ($("#lesson-title").focus(), window.scrollTo({ top: 0, behavior: "instant" }));
  }
  function renderSelectionResult() {
    let task = currentSelectionTask(), start = selectionStart(task), done = selectionTerminal(start);
    if (!start) return '<p class="small">Your first decision has not been submitted. Feedback appears after you commit it.</p>';
    if (!selectionCurrent(start, task)) return '<p class="small" role="status">Draft or task changed. Your earlier submission stays in the notebook; commit again to check this version.</p>';
    if (!done) return feedback("Submission preserved; no result yet.", "The run is still pending or was interrupted. Export it for independent assessment; no successful verdict is inferred.");
    if (done.payload.status === "error") return feedback("The submission did not finish successfully.", done.payload.feedback.message);
    let result = judgeSelection(task, done.payload.output), costs = result.costs, chart = costs ? `<div class="selection-cost">${costBars({ before: costs.before, after: costs.total, definitionCost: costs.definitions, programCost: costs.programs }).replaceAll("Without library", "Original corpus").replaceAll("With library", "Your decision")}<p class="small">Your total: ${costs.definitions} definition units + ${costs.programs} program units = <strong>${costs.total}</strong>. Best legal total for this corpus: <strong>${costs.best}</strong>.</p></div>` : "";
    return `${feedback(result.passed ? "This submission meets the practice contract." : "Use the evidence to repair your submission.", result.message, result.passed)}${chart}<ul class="checks">${result.checks.map((check) => `<li><span class="${check.passed ? "yes" : check.notRun ? "" : "no"}">${check.passed ? "Pass" : check.notRun ? "Not run" : "Revisit"} · ${escape(check.id)}</span><span class="check-detail">${escape(check.detail)}</span></li>`).join("")}</ul><details><summary>Recorded function output</summary><pre>${escape(JSON.stringify(done.payload.output, null, 2))}</pre></details><p class="small">This is feedback for ${escape(start.payload.submissionId)}. Your first work is retained; later submissions are repairs after exposure to feedback.</p>`;
  }
  function canonicalJSON(value) {
    return Array.isArray(value) ? `[${value.map(canonicalJSON).join(",")}]` : value !== null && typeof value == "object" ? `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJSON(value[key])}`).join(",")}}` : JSON.stringify(value);
  }
  async function sha256(value) {
    let bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  async function runSelectionProject() {
    if (location.protocol === "file:") {
      document.querySelector(".file-note").focus();
      return;
    }
    let id = "selection-project";
    if (running.has(id)) return;
    if (notebook.attempts[id].length > attemptLimit - 2) throw Error("Saved work is full. Export your work before starting over.");
    let task = structuredClone(currentSelectionTask()), d = { ...draft(id) }, code = d.code ?? selectionStarter, epoch = notebookEpoch, assistance = structuredClone(notebook.assistance);
    running.add(id), document.querySelectorAll('[data-action="run-selection"]').forEach((button) => button.disabled = !0);
    try {
      let sourceSha256 = await sha256(code), taskSha256 = await sha256(canonicalJSON(task));
      if (epoch !== notebookEpoch) return;
      let payload = {
        submissionId: `selection-${notebook.attempts[id].length + 1}`,
        contractVersion,
        taskId: task.id,
        code,
        prediction: d.prediction ?? "",
        reasoning: d.reasoning ?? "",
        sourceSha256,
        taskSha256,
        status: "pending",
        output: null,
        feedback: null
      }, session = { start: { build, assistance, payload }, done: null };
      if (await record(id, payload, assistance), epoch !== notebookEpoch) return;
      selectionSessions.set(task.id, session), selectionMode && $("#selection-results") && ($("#selection-results").innerHTML = renderSelectionResult());
      let run = await runSelection(code, task);
      if (epoch !== notebookEpoch) return;
      let result = run.error ? { message: run.error } : judgeSelection(task, run.output), completion = { ...payload, status: run.error ? "error" : "complete", output: run.output, feedback: result };
      try {
        appendAttempt({ ...notebook, assistance }, id, completion);
      } catch (error) {
        completion = { ...payload, status: "error", output: null, feedback: { message: `The result could not be stored as notebook evidence: ${String(error.message).slice(0, 250)} ${String(result.message ?? "").slice(0, 300)} Your code is preserved for independent re-execution.` } };
      }
      try {
        await record(id, completion, assistance);
      } catch (error) {
        if (epoch !== notebookEpoch) return;
        let failed = { ...payload, status: "error", output: null, feedback: { message: "The result could not be saved. The submitted code is preserved; export this notebook before closing.", observedOutput: completion.output, observedFeedback: completion.feedback } };
        try {
          notebook = { ...appendAttempt({ ...notebook, assistance }, id, failed), assistance: notebook.assistance }, session.done = { build, assistance, payload: failed };
        } catch {
        }
        throw selectionMode && render(), error;
      }
      if (epoch !== notebookEpoch || (session.done = { build, assistance, payload: completion }, !selectionMode)) return;
      render();
      let target = $("#selection-results");
      target.focus(), target.scrollIntoView({ block: "center", behavior: "instant" });
    } finally {
      running.delete(id), document.querySelectorAll('[data-action="run-selection"]').forEach((button) => button.disabled = !1);
    }
  }
  function resetViewState() {
    activeUnit = selectionMode ? "project" : notebook.unit, codeResults.clear(), selectionSessions.clear(), sessionDrafts.clear(), sessionPrediction = null, programPreview = { program: examples.target, label: "Author corner demonstration" }, programResult = execute(examples.target);
    let previous = latest("programs");
    if (previous?.program)
      try {
        programResult = execute(previous.program), programPreview = { program: previous.program, label: "Your recorded program, replayed" };
      } catch {
        programPreview.label = "Saved program could not replay; author corner demonstration shown";
      }
  }
  function recoveredNotebook() {
    try {
      let value = JSON.parse(recovery);
      return validNotebook(value) ? migrateNotebook(value) : null;
    } catch {
      return null;
    }
  }
  function notebookEntryStatus(entry) {
    return entry.id !== "selection-project" && !entry.id.startsWith("code-") ? "" : entry.payload.status ? entry.payload.status === "pending" ? " · Submission started" : " · Result recorded" : " · Legacy completed run";
  }
  function recordedQuestion(entry) {
    if (!entry.id.endsWith("-quiz") && !entry.id.endsWith("-items")) return "";
    let q = entry.payload.question;
    return !q || typeof q.prompt != "string" || !Array.isArray(q.options) || q.options.some((option) => typeof option?.text != "string") ? '<p class="small">Original wording unavailable in this record. The saved answer and version are unchanged.</p>' : `<details><summary>Original question · ${escape(q.version)}</summary><p>${escape(q.prompt)}</p>${q.options.length ? `<ul>${q.options.map((option) => `<li>${escape(option.text)}</li>`).join("")}</ul>` : ""}<p>Your answer: ${escape(q.selectedText)}</p><p>${escape(q.feedback)}</p></details>`;
  }
  function renderNotebook() {
    let attempts = Object.entries(notebook.attempts).flatMap(([id, entries]) => entries.map((entry) => ({ id, ...entry })));
    $("#notebook-panel").innerHTML = `<h2>Your notebook</h2><p class="small">Answers, code and revisions stay on this device. The export is a portable JSON record, not a certificate. It may contain anything you typed. Keep your backup private when appropriate.</p><p class="small">${attempts.length} saved entries · ${writable ? "browser saving active" : "memory only"} · build ${build.slice(0, 12)}</p><label class="field">Help label for new attempts<select id="ai-assistance" aria-label="Help label for new attempts">${[["null", "Not labeled"], ["false", "Without outside help"], ["true", "With AI or another person"]].map(([value, label]) => `<option value="${value}"${String(notebook.assistance.ai) === value ? " selected" : ""}>${label}</option>`).join("")}</select></label><div class="controls">${action("export", "Export notebook", !0)}${recovery !== null ? action("recovery", "Export previously saved copy") : ""}${recoveredNotebook() ? action("adopt-saved", "Continue saved work in this build") : ""}${action("fresh-notebook", "Export & start a fresh notebook")}</div><div class="controls"><label class="field">Import a Library learning notebook<input id="import-notebook" type="file" accept="application/json,.json"></label>${pendingImport ? action("apply-import", "Back up current work & import", !0) : ""}</div><p id="import-status" class="small" role="status">${pendingImport ? "Valid import ready. Importing first downloads your current notebook. Earlier build attempts keep their identity and need rerunning." : "Choose a file to validate it before replacing anything."}</p><details><summary>Saved entries (${attempts.length})</summary><p class="small">Code submissions save the original code before running and append a separate result. A start without a result is an interrupted submission, not an unattempted task.</p><ol class="notebook-history">${attempts.map((a) => `<li>${escape(a.id)} · entry ${a.index}${notebookEntryStatus(a)} · build ${escape(a.build.slice(0, 12))} · ${helpLabel(a.assistance.ai)}${a.assistance.hints.length ? ` · hints: ${escape(a.assistance.hints.join(", "))}` : ""}${recordedQuestion(a)}</li>`).join("")}</ol></details>`;
  }
  function selectUnit(unit) {
    activeUnit = unit;
    let next = { ...notebook, unit };
    validNotebook(next) && (notebook = next, persist());
  }
  function navigate(unit, anchor) {
    if (!course.units.some((item2) => item2.id === unit)) throw Error("Unknown chapter.");
    selectionMode = !1;
    let url = new URL(location.href);
    url.searchParams.delete("activity"), history.replaceState(null, "", url), selectUnit(unit), render(!0);
    let target = anchor && document.getElementById(anchor);
    target && (target.scrollIntoView({ block: "start", behavior: "instant" }), target.setAttribute("tabindex", "-1"), target.focus({ preventScroll: !0 }));
  }
  function requireChoice(value, message) {
    if (!value) throw Error(message);
    return value;
  }
  function integer2(value, min, max, label) {
    if (value === "" || !Number.isInteger(Number(value)) || Number(value) < min || Number(value) > max) throw Error(`${label} must be an integer from ${min} to ${max}.`);
    return Number(value);
  }
  var actions = {
    "open-selection": () => {
      selectionMode = !0, selectUnit("project");
      let url = new URL(location.href);
      url.searchParams.set("activity", "selection"), history.replaceState(null, "", url), render(!0);
    },
    "run-selection": () => runSelectionProject(),
    "selection-reset": () => {
      setDraft("selection-project", "code", selectionStarter), render();
    },
    "declare-help": (button) => {
      replaceAssistance({ ...notebook.assistance, ai: button.dataset.ai === "true" }) && (setDraft("project", "helpDeclared", !0), renderAssistance(), $("#notebook-panel").hidden || renderNotebook(), $("#lesson-title").focus({ preventScroll: !0 }));
    },
    "expand-code": (button) => {
      let id = button.dataset.id, expanded = !draft(`code-${id}`).expanded;
      setDraft(`code-${id}`, "expanded", expanded), $(`#editor-${id}`).classList.toggle("expanded", expanded), button.textContent = expanded ? "Shrink editor" : "Expand editor", button.setAttribute("aria-expanded", String(expanded));
    },
    navigate: (button) => navigate(button.dataset.unit, button.dataset.anchor),
    export: () => download("library-learning-notebook.json", exportNotebook(notebook), "application/json"),
    recovery: () => download("library-learning-saved-backup.json", recovery ?? "", "application/json"),
    "fresh-notebook": () => {
      download("library-learning-before-restart.json", exportNotebook(notebook), "application/json"), notebookEpoch++, notebook = freshNotebook(build), resetViewState(), persist(), render(), renderNotebook();
    },
    "adopt-saved": () => {
      let previous = recoveredNotebook();
      if (!previous) throw Error("The saved copy is not a compatible notebook. Export it for recovery.");
      if (localStorage.getItem(STORAGE) !== recovery) throw Error("The saved copy changed again. Reload after exporting your current work.");
      download("library-learning-before-migration.json", recovery, "application/json"), download("library-learning-current-backup.json", exportNotebook(notebook), "application/json"), saved = recovery, recovery = null, writable = !0, notebookEpoch++, notebook = { ...previous, build }, resetViewState(), $("#storage-status").innerHTML = "", persist(), render(), renderNotebook();
    },
    "apply-import": () => {
      pendingImport && (download("library-learning-before-import.json", exportNotebook(notebook), "application/json"), notebookEpoch++, notebook = { ...migrateNotebook(pendingImport), build }, pendingImport = null, resetViewState(), persist(), render(), renderNotebook());
    },
    draw: async () => {
      let code = draft("programs").code ?? editorDefault(), program2;
      try {
        program2 = JSON.parse(code);
      } catch {
        throw Error('This editor accepts JSON. Use double quotes around commands, and check brackets and commas. Example: ["move", 2].');
      }
      let result = execute(program2);
      if (!guidedCommitted() && guidedEndpoint(result)) throw Error("This program ends where the guided program ends. Commit your prediction for the guided program’s last move above first; this run would show that endpoint.");
      await record("programs", { code, program: program2, final: { x: result.x, y: result.y, heading: result.heading }, steps: result.steps }), programResult = result, programPreview = { program: program2, label: "Your recorded program" }, render(), $("#program-feedback").textContent = `${result.steps} instruction${result.steps === 1 ? "" : "s"} executed.`;
    },
    "predict-endpoint": async () => {
      let d = draft("programs-predict"), prediction = { x: numericDraft(d.x, -1e3, 1e3), y: numericDraft(d.y, -1e3, 1e3), heading: numericDraft(d.heading, 0, 3) };
      if (![prediction.x, prediction.y, prediction.heading].every(Number.isInteger)) throw Error("Enter whole numbers for x and y and choose a heading before committing.");
      let payload = { prediction, program: examples.target };
      await record("programs-predict", payload), sessionPrediction = payload, render(), $("#program-step").value = String(guided.steps), $("#program-step").dispatchEvent(new Event("input", { bubbles: !0 })), $("#guided-result").scrollIntoView({ block: "nearest", behavior: "instant" });
    },
    "demo-program": () => {
      programPreview = { program: ["repeat", 4, ["seq", ["move", 2], ["turn", 1]]], label: "Author square demonstration" }, programResult = execute(programPreview.program), render(), $("#program-feedback").textContent = "Author square demonstration. Your editor and recorded work were not changed.";
    },
    search: async () => {
      let d = draft("search"), budget = integer2(d.budget ?? 80, 1, 5e3, "Budget"), prediction = requireChoice(d.prediction, "Choose a prediction before running."), target = d.target ?? "corner", searchResult = measureSearch({ prediction, target, budget });
      await record("search-run", searchResult), $("#search-results").innerHTML = renderSearch(searchResult);
    },
    pattern: async () => {
      let prediction = requireChoice(draft("patterns").prediction, "Choose a generalization first."), patternResult = { ...antiUnify(examples.corner(2), examples.corner(5)), prediction };
      await record("patterns", patternResult), $("#pattern-result").innerHTML = renderPattern(patternResult);
    },
    cost: async () => {
      let copies = integer2(draft("cost").copies ?? 4, 1, 12, "Corpus size"), prediction = integer2(draft("cost").prediction ?? "", 0, 1e3, "Your predicted total"), costResult = measureCost({ copies, prediction });
      await record("cost", costResult), $("#cost-result").innerHTML = renderCost(costResult);
    },
    semantics: async () => {
      let prediction = requireChoice(draft("semantics").prediction, "Choose a prediction first.");
      await record("semantics", { prediction }), $("#semantics-inputs").outerHTML = semanticsInputs(!0), $("#semantics-result").innerHTML = renderSemantics({ prediction }), $("#worked-semantics").outerHTML = workedBlock(course.units.find((unit) => unit.id === "semantics"));
    },
    "classify-change": async () => {
      let d = draft("project"), result = reviewChange(d.caseId ?? changeCases[0].id, d.classification);
      await record("project", { ...result, contract: labContracts.project }), $("#application-result").innerHTML = renderChange(result);
    },
    transfer: async () => {
      let d = draft("transfer");
      for (let name of jobNames) requireChoice(d[`choice${name}`], `Choose a library for job ${name}.`);
      integer2(d.countB ?? "", 1, 1e3, "Your predicted count for job B");
      let transferResult = measureTransfer(transferInputs(d));
      await record("transfer-run", { ...transferResult, contract: labContracts["transfer-run"] }), $("#transfer-result").innerHTML = renderTransfer(transferResult);
    },
    quiz: async (button) => {
      let unit = course.units.find((item2) => item2.id === button.dataset.unit), id = `${unit.id}-quiz`, q = quizVariant(unit), choice = requireChoice(draft(id).choice, "Choose an answer before committing.");
      if (!Object.hasOwn(q.feedback, choice)) throw Error("Choose one of the listed answers.");
      if (missedVersion(unit, q)) throw Error("This version’s answer is already shown. Try the other version of the question.");
      let last = quizAttempts(unit).at(-1)?.payload;
      last?.variant === q.id && last.choice === choice || await record(id, { variant: q.id, choice, correct: choice === q.correct, question: { version: q.id, type: "choice", prompt: q.prompt, options: q.options, selectedText: q.options.find((option) => option.id === choice).text, correctText: q.options.find((option) => option.id === q.correct).text, feedback: q.feedback[choice] } }), button.parentElement.querySelector(".attempt-count").textContent = attemptLine(unit), $("#quiz-feedback").innerHTML = quizFeedback(unit, q, choice);
      let result = $(`#check-result-${unit.id}`);
      result && (result.innerHTML = checkResult(unit)), choice !== q.correct && (button.disabled = !0, $("#quiz-feedback button")?.focus());
    },
    item: async (button) => {
      let unit = course.units.find((entry) => entry.id === button.dataset.unit), item2 = unitItems(unit).find((entry) => entry.id === button.dataset.item), version = itemVersion(unit, item2), value = itemValue(unit, item2, version);
      if (version.type === "choice" && !version.options.some((option) => option.id === value)) throw Error("Choose one of the listed answers before committing.");
      if (version.type === "number" && !Number.isInteger(value)) throw Error("Enter a whole number before committing.");
      if (version.type === "pose" && ![value.x, value.y, value.heading].every(Number.isInteger)) throw Error("Enter whole numbers for x and y and choose a heading before committing.");
      if (missedItem(unit, item2, version)) throw Error("This version’s answer is already shown. Try the other version of this item.");
      let correct = itemCorrect(version, value), last = itemAttempts(unit, item2).at(-1)?.payload;
      last?.variant === version.id && JSON.stringify(last.choice ?? last.value) === JSON.stringify(value) || await record(itemActivity(unit), { item: item2.id, variant: version.id, [version.type === "choice" ? "choice" : "value"]: value, correct, question: { version: version.id, type: version.type, prompt: version.prompt, options: version.options ?? [], unit: version.unit ?? null, selectedText: chosenText(version, value), correctText: answerText(version), feedback: itemReason(version, value) } });
      let section = $(`#item-${item2.id}`);
      section.querySelector(".attempt-count").textContent = `${itemAttempts(unit, item2).length} recorded attempt${itemAttempts(unit, item2).length === 1 ? "" : "s"}.`, section.querySelector(".item-feedback").innerHTML = itemFeedback(unit, item2, version, value);
      let result = $(`#check-result-${unit.id}`);
      result && (result.innerHTML = checkResult(unit)), !correct && (button.disabled = !0, section.querySelector(".item-feedback button")?.focus());
    },
    "item-variant": (button) => {
      let unit = course.units.find((entry) => entry.id === button.dataset.unit), item2 = unitItems(unit).find((entry) => entry.id === button.dataset.item);
      if (!item2?.versions.some((version) => version.id === button.dataset.variant)) throw Error("Unknown item version.");
      let activity = itemActivity(unit), next = { ...draft(activity), [itemKey(item2, "variant")]: button.dataset.variant };
      for (let field2 of ["choice", "value", "x", "y", "heading"]) delete next[itemKey(item2, field2)];
      replaceDraft(activity, next), $(`#item-${item2.id}`).outerHTML = itemBody(unit, item2, itemLabel(unit, item2)), $(`#item-${item2.id} legend`).scrollIntoView({ block: "center", behavior: "instant" }), $(`#item-${item2.id} input, #item-${item2.id} select`)?.focus();
    },
    "quiz-variant": (button) => {
      let unit = course.units.find((item2) => item2.id === button.dataset.unit), id = `${unit.id}-quiz`;
      if (!unit.quiz.some((variant) => variant.id === button.dataset.variant)) throw Error("Unknown question version.");
      setDraft(id, "variant", button.dataset.variant), setDraft(id, "choice", ""), $("#quiz-box").outerHTML = quiz(unit), $("#quiz-box legend").scrollIntoView({ block: "center", behavior: "instant" }), $("#quiz-box input").focus();
    },
    // S-17, IC-20 (feedback-11): one level at a time, and only after the first fresh run is recorded.
    hint: (button) => {
      let exercise = exercises.find((x) => x.id === button.dataset.id), level = hintsSeen(exercise.id).length + 1;
      if (!(level > 3)) {
        if (!freshAttempted(exercise.id)) throw Error("Hints open after your first attempt at the fresh cases.");
        replaceAssistance({ ...notebook.assistance, hints: [...notebook.assistance.hints, hintKey(exercise.id, level)] }) && ($(`#hint-${exercise.id}`).innerHTML = hintLadder(exercise), $(`#hint-${exercise.id} .callout:last-of-type`)?.setAttribute("tabindex", "-1"), $(`#hint-${exercise.id} .callout:last-of-type`)?.focus());
      }
    },
    "load-starter": (button) => {
      let exercise = exercises.find((x) => x.id === button.dataset.id), code = starterFor(exercise, button.dataset.starter);
      if (code === void 0) throw Error("Unknown starter.");
      let activity = `code-${exercise.id}`, current = currentCode(exercise), next = { ...draft(activity), code, scaffold: button.dataset.starter };
      current !== code && !exercise.completions.some((item2) => item2.code === current) && current !== exercise.starter && (next.replaced = current), replaceDraft(activity, next), render(), $(`#editor-${exercise.id}`)?.focus();
    },
    "restore-code": (button) => {
      let exercise = exercises.find((x) => x.id === button.dataset.id), activity = `code-${exercise.id}`, { replaced, ...rest } = draft(activity);
      typeof replaced == "string" && (replaceDraft(activity, { ...rest, code: replaced, scaffold: "blank" }), render(), $(`#editor-${exercise.id}`)?.focus());
    },
    "run-code": (button) => runExercise(button.dataset.id, button.dataset.phase),
    "save-evidence": async () => {
      let d = draft("project-evidence"), record_ = Object.fromEntries(evidenceFields.map(([key]) => [key, (d[key] ?? "").trim()]));
      if (!Object.values(record_).some(Boolean)) throw Error("Fill in at least one field before saving the record.");
      await record("project-evidence", record_), $("#evidence-result").innerHTML = feedback("Evidence record saved.", evidenceSaved);
    },
    "save-project": async () => {
      let d = draft("project-design");
      if (["domain", "examples", "contract", "measurement"].some((key) => (d[key] ?? "").trim().length < 20)) throw Error("Give each of the four required project fields at least 20 characters. The team extension is optional.");
      await record("project-design", d), $("#project-result").innerHTML = feedback("Design recorded for review.", designSaved);
    },
    "download-project": () => {
      let solutions = Object.fromEntries(exercises.flatMap((exercise) => {
        let last = latest(`code-${exercise.id}`);
        return last?.code ? [[exercise.id, last.code]] : [];
      })), freshFor = exercises.filter((exercise) => freshAttempted(exercise.id)).map((exercise) => exercise.id);
      download("my-library-project.mjs", starterProject(solutions, { freshFor }));
    },
    "download-starter": () => download("my-library-project.mjs", starterProject()),
    "author-demo": () => {
      let missing = exercises.filter((exercise) => !freshAttempted(exercise.id));
      if (missing.length) throw Error(`The author engine includes working versions of the lab functions. First attempt the fresh cases for ${missing.map((exercise) => exercise.functionName).join(", ")}.`);
      if (!notebook.assistance.hints.includes("author-engine") && !replaceAssistance({ ...notebook.assistance, hints: [...notebook.assistance.hints, "author-engine"] })) return;
      let link = document.createElement("a");
      link.href = "author-demo.mjs", link.download = "author-library-engine.mjs", link.click();
    }
  };
  async function runExercise(id, phase) {
    if (location.protocol === "file:") {
      document.querySelector(".file-note").focus();
      return;
    }
    if (running.has(id)) return;
    if (!writable) throw Error("Checks were not started: browser saving is unavailable. Export your work and restore browser saving before submitting.");
    let activity = `code-${id}`, exercise = exercises.find((x) => x.id === id), code = currentCode(exercise), cases = casesFor(id, phase), scaffold = draft(activity).scaffold ?? (notebook.attempts[activity].length ? "blank" : "completion-1"), assistance = structuredClone(notebook.assistance), startedEpoch = notebookEpoch, payload = {
      code,
      phase,
      exposure: phase === "fresh" && freshAttempted(id) ? "revealed-case-practice" : phase,
      helpAtRun: assistance,
      scaffold,
      contract: labContracts[activity],
      question: { title: exercise.title, signature: exercise.signature, brief: exercise.brief, inputExample: exercise.inputExample, cases }
    }, next;
    try {
      next = startCodeSubmission({ ...notebook, assistance }, activity, payload);
    } catch (error) {
      throw Error(`This submission could not be saved: ${error.message} Your earlier work is preserved. Export your work before starting over.`, { cause: error });
    }
    let start = next.attempts[activity].at(-1).payload, pinned = { ...next, drafts: { ...next.drafts, [activity]: { ...draft(activity), code } } };
    if (!validNotebook(pinned)) throw Error("This submission could not be saved: notebook evidence limit reached. Your earlier work is preserved.");
    notebook = pinned, running.add(id), document.querySelectorAll(`[data-action="run-code"][data-id="${id}"]`).forEach((button) => button.disabled = !0);
    try {
      let savedStart = await persist();
      if (startedEpoch !== notebookEpoch) return;
      if (!savedStart)
        throw notebook = { ...notebook, attempts: { ...notebook.attempts, [activity]: notebook.attempts[activity].filter((entry) => entry.payload.submissionId !== start.submissionId) } }, Error("Checks were not started because this submission could not be saved. Your earlier work is preserved; export it before closing.");
      renderCodeProgress(id), renderNav(), renderAssistance();
      let verdict = await runCode(id, code, cases);
      if (startedEpoch !== notebookEpoch) return;
      try {
        notebook = finishCodeSubmission(notebook, activity, start.submissionId, verdict);
      } catch {
        try {
          notebook = finishCodeSubmission(notebook, activity, start.submissionId, { passed: !1, results: [], error: "The result exceeded the notebook evidence limit. Original submitted code is preserved." });
        } catch {
          throw Error("The submitted code is saved, but its result could not fit in the notebook. Export your work; the submission remains unfinished.");
        }
      }
      let savedResult = await persist();
      if (startedEpoch !== notebookEpoch) return;
      if (renderCodeProgress(id), renderNav(), !savedResult) throw Error("The submission is saved, but its result could not be saved to this browser. Export your notebook to retain the result before closing.");
      let savedSubmission = codeSubmissions(notebook, activity).find((entry) => entry.payload.submissionId === start.submissionId);
      observeAnalyticsCheck(activity, start, savedSubmission?.payload.verdict);
    } finally {
      running.delete(id), document.querySelectorAll(`[data-action="run-code"][data-id="${id}"]`).forEach((button) => button.disabled = !1);
    }
  }
  function renderCodeProgress(id) {
    let result = latest(`code-${id}`), resultNode = $(`#code-result-${id}`);
    resultNode && (resultNode.innerHTML = renderCodeResult(id, result));
    let statusTable = $("#project-code-status");
    statusTable && (statusTable.innerHTML = projectStatus());
    let freshButton = document.querySelector(`[data-action="run-code"][data-id="${id}"][data-phase="fresh"]`);
    freshButton && (freshButton.textContent = freshAttempted(id) ? "Retry revealed cases" : "Attempt fresh cases");
    let hints = $(`#hint-${id}`);
    hints && (hints.innerHTML = hintLadder(exercises.find((exercise) => exercise.id === id)));
  }
  installDrawingStudy();
  document.addEventListener("click", async (event) => {
    let button = event.target.closest("button[data-action]");
    if (!button) return;
    let handler = actions[button.dataset.action];
    if (handler) {
      if (commitInProgress && !["export", "recovery"].includes(button.dataset.action)) {
        warning("A submission is being saved. Wait for it to finish before another action.");
        return;
      }
      button.closest(".workspace-body")?.querySelector(".action-error")?.remove();
      try {
        await handler(button);
      } catch (error) {
        let container = button.isConnected && button.closest(".workspace-body") || $("#main"), status = container.querySelector(".action-error");
        status || (status = document.createElement("p"), status.className = "error-message action-error", status.setAttribute("role", "alert"), container.append(status)), status.textContent = error.message;
      }
    }
  });
  document.addEventListener("input", (event) => {
    let input = event.target;
    if (input.dataset.activity && input.dataset.field) {
      if (setDraft(input.dataset.activity, input.dataset.field, input.value), input.dataset.activity === "selection-project" && ["code", "prediction", "reasoning"].includes(input.dataset.field) && refreshSelectionFeedback(), input.dataset.activity.startsWith("code-")) {
        let id = input.dataset.activity.slice(5), result = codeResults.get(id) ?? latest(input.dataset.activity), target = $(`#code-result-${id}`);
        result && target && (target.innerHTML = renderCodeResult(id, result));
      }
      let resultId = { "project-evidence": "evidence-result", "programs-predict": "guided-result", search: "search-results", cost: "cost-result", patterns: "pattern-result", transfer: "transfer-result", semantics: "semantics-result", project: "application-result" }[input.dataset.activity];
      if (resultId && $(`#${resultId}`)?.textContent && ($(`#${resultId}`).innerHTML = '<p class="small" role="status">Inputs changed. Commit again to test this choice; earlier results are kept in your notebook.</p>'), input.dataset.activity.endsWith("-quiz") && ($("#quiz-feedback").innerHTML = ""), input.dataset.activity.endsWith("-items")) {
        let node = $(`#feedback-${input.dataset.field.split("--")[0]}`);
        node && (node.innerHTML = "");
      }
    }
    if (input.classList.contains("stream-step")) {
      let items2 = [...$(`[data-stream-list="${input.dataset.stream}"]`).children], index = Number(input.value);
      items2.forEach((item2, i) => item2.toggleAttribute("aria-current", i === index));
      let label = `Candidate ${index + 1}: ${items2[index].textContent}`;
      $(`#${input.dataset.stream}`).textContent = label, input.setAttribute("aria-valuetext", label);
    }
    if (input.id === "program-step") {
      let step = Number(input.value);
      $("#guided-drawing").innerHTML = stepDrawing(step), $("#step-label").textContent = `${step} of ${guided.steps}`, $("#active-instruction").textContent = instructionText(step), input.setAttribute("aria-valuetext", instructionText(step));
    }
    if (input.id === "ai-assistance") {
      if (!replaceAssistance({ ...notebook.assistance, ai: JSON.parse(input.value) })) {
        input.value = String(notebook.assistance.ai);
        return;
      }
      setDraft("project", "helpDeclared", input.value !== "null"), renderAssistance();
    }
  });
  document.addEventListener("change", async (event) => {
    if (event.target.dataset.activity === "selection-project" && event.target.dataset.field === "inspectIndex" && render(), event.target.dataset.activity === "selection-project" && event.target.dataset.field === "taskId" && (setDraft("selection-project", "prediction", ""), setDraft("selection-project", "reasoning", ""), render()), event.target.dataset.activity === "search" && event.target.dataset.field === "target" && render(), event.target.dataset.activity === "project" && event.target.dataset.field === "caseId" && (setDraft("project", "classification", ""), render()), event.target.id !== "import-notebook") return;
    let file = event.target.files[0];
    if (file)
      try {
        if (file.size > 15e5) throw Error("Notebook file exceeds 1.5 MB.");
        let value = JSON.parse(await file.text());
        if (!validNotebook(value)) throw Error("This file is not a valid Library learning notebook. The existing notebook is unchanged. Keep the file as a backup.");
        pendingImport = value, renderNotebook();
      } catch (error) {
        pendingImport = null, $("#import-status").textContent = error.message;
      }
  });
  $("#notebook-toggle").addEventListener("click", () => {
    let panel = $("#notebook-panel");
    panel.hidden = !panel.hidden, $("#notebook-toggle").setAttribute("aria-expanded", String(!panel.hidden)), panel.hidden || (renderNotebook(), panel.scrollIntoView({ block: "start", behavior: "instant" }), panel.querySelector("h2").setAttribute("tabindex", "-1"), panel.querySelector("h2").focus({ preventScroll: !0 }));
  });
  resetViewState();
  render();
  renderSaveStatus();
})();
