(() => {
  // lessons.js
  var startHere = {
    navLabel: "Start Here: What & Why",
    title: "Lose Two Drives, Keep Every File",
    subtitle: "A big website keeps its files on hard drives, and hard drives die. Three full copies of every file are safe but triple the bill. The cheaper trick adds two check slices worked out from the data, so survivors rebuild any two dead drives.",
    names: "Engineers’ names for these parts: a slice is a shard, and a check slice is parity. A group of drives that shares the work is a RAID; RAID-5 keeps one check drive and RAID-6 keeps two. Large cloud stores, such as Amazon S3, use the same idea.",
    modes: [
      {
        id: "3x",
        label: "Three full copies",
        overhead: "200% (3 drives of space for every drive of files)",
        survives: "Up to 2 dead drives",
        verdict: "Safe and simple, but expensive at cloud scale: two of every three drives you buy hold duplicate copies.",
        diagram: {
          caption: "Every file fills three drives",
          cells: [["Copy 1", "Full file", "ok"], ["Copy 2", "Full file", "ok"], ["Copy 3", "Full file", "ok"]],
          note: "Two of every three drives hold duplicates.",
          noteTone: "bad"
        }
      },
      {
        id: "raid5",
        label: "One check drive",
        overhead: "25% (5 drives of space for 4 drives of files)",
        survives: "Only 1 failure (fails on a 2nd error)",
        verdict: "Each file is cut into four data slices on drives D0–D3, plus one check slice on a fifth drive. Danger: rebuilding a dead drive takes hours, and one unreadable spot on a survivor leaves two unknowns and only one clue.",
        diagram: {
          caption: "Data drives D0–D3 + 1 check drive",
          cells: [["D0", "Dead", "bad"], ["D1", "Read error", "bad"], ["D2", "OK", "ok"], ["D3", "OK", "ok"], ["Check 1", "OK", "check"]],
          note: "A dead drive plus a read error: one clue, two unknowns.",
          noteTone: "bad"
        }
      },
      {
        id: "rs",
        label: "Two check drives",
        overhead: "50% (6 drives of space for 4 drives of files)",
        survives: "Any 2 dead drives, and catches silent bit flips",
        verdict: "Each file is cut into four data slices (D0–D3) plus two check slices (Check 1 and Check 2), worked out with arithmetic on whole numbers from 0 to 255. The math behind the two checks is called Reed-Solomon coding. Any two drives can die at once, for a quarter of the extra space three copies need: 50% extra instead of 200%.",
        diagram: {
          caption: "Data drives D0–D3 + 2 check drives",
          cells: [["D0", "Dead", "bad"], ["D1", "OK", "ok"], ["D2", "Dead", "bad"], ["D3", "OK", "ok"], ["Check 1", "OK", "check"], ["Check 2", "OK", "check"]],
          note: "Any 4 survivors rebuild D0–D3.",
          noteTone: "ok"
        }
      }
    ],
    ureNote: "A big hard drive today holds about 20 terabytes (TB), the unit for how much a drive stores. Drive makers expect roughly one small block that refuses to read, an unrecoverable read error (URE), for about every 12 TB read. Rebuilding a dead drive means reading every survivor for hours, so a URE is likely. With one check drive, that turns one loss into two; a second, different check drive covers it.",
    glossary: [
      { term: "Byte & Hex (0x31)", desc: "One byte is 8 on/off switches (0–255). Base-16 hexadecimal writes each byte as two compact digits (0–9 and A–F), prefixed with 0x (such as 0x31 or 0xFF)." },
      { term: "Sector & Shard", desc: "A sector is a small block on one hard drive. A shard is one drive’s piece of a stored file (e.g., Data drives D0–D3)." },
      { term: "Stripe", desc: "The matching slice across all drives at the same position (e.g., byte 0 of Data drives D0–D3 plus checks P and Q)." },
      { term: "Parity (P and Q)", desc: "The two check slices. P records, for each switch position, whether an odd or even number of data switches are on; engineers call that XOR. Q uses 0–255 byte arithmetic, so two missing pieces solve like two equations." }
    ]
  }, lessons = [
    {
      short: "The failed rebuild",
      title: "Can this file be rebuilt?",
      teach: [
        "Imagine splitting a photo across three data hard drives (<strong>A</strong>, <strong>B</strong>, and <strong>C</strong>). Each small block on a drive is called a <strong>sector</strong>, and the matching slice across all drives is a <strong>stripe</strong> (each drive’s piece is a <strong>shard</strong>).",
        "To protect against one dead drive without storing full copies, single-check <strong>RAID-5</strong> adds one check drive <strong>P</strong> holding <strong>parity</strong> computed with <strong>exclusive OR (XOR)</strong>: for every bit switch, P writes <code>1</code> if an odd number of data drives have <code>1</code>, or <code>0</code> if even. (Later lessons expand this into <strong>GF(2⁸)</strong>, 256-value byte arithmetic.)",
        "If Drive A dies, P + B + C gives you one algebra equation with one unknown (A). But if a surviving drive hits an <strong>Unrecoverable Read Error (URE)</strong> on a sector of B during rebuild, you now have <em>two</em> unknowns (A and B) and only <em>one</em> equation (P)!"
      ],
      workedExample: {
        title: "Worked Byte Example: 1 Equation Cannot Solve 2 Unknowns",
        steps: [
          "Write each 8-bit byte in base-16 hexadecimal using the <code>0x</code> prefix: suppose drives hold <code>A = 0x31</code>, <code>B = 0x52</code>, <code>C = 0x63</code>. XOR check <code>P = 0x31 XOR 0x52 XOR 0x63 = 0x00</code>.",
          "If only A is missing: <code>A = P XOR B XOR C = 0x00 XOR 0x52 XOR 0x63 = 0x31</code>. Unique solution!",
          "Now suppose A is dead AND one sector on B fails to read (<code>??</code>). Knowing <code>C = 0x63</code> and <code>P = 0x00</code> only tells us <code>A XOR B = 0x63</code>.",
          "Both <code>(A=0x31, B=0x52)</code> AND <code>(A=0x00, B=0x63)</code> satisfy <code>A XOR B = 0x63</code>—256 pairs fit!"
        ],
        result: "To survive two missing shards in the same stripe, you need a second independent check equation (Q)!"
      },
      intro: "Cloud stores keep files on drives that fail every day, so instead of three full copies they split each file into pieces plus a few check pieces that can rebuild a lost one. Here a photo sits on drives A, B and C, and drive P records whether an odd or even number of matching switches are on. A dies. While its replacement fills, one small block on B will not read. Decide what you can promise the customer.",
      plate: "Drive bay during rebuild",
      caption: "For the same part of the photo, A is missing, B will not read, and C and the check on P still read.",
      prompt: "Can the spare drive restore the whole photo?",
      choices: ["Yes, the check on P covers a failed drive.", "No, two pieces of this part are unknown.", "Yes, the rest of drive B still reads."],
      correct: 1,
      finding: "Two missing pieces, one check",
      detail: "The spare has space for A, but it holds no new evidence. For this part of the photo, you need both A and B. P gives just one relation between them. Many original pairs fit it. Other parts of B may rebuild just fine.",
      principle: "A sector is a small block on a drive. A failed read that retries cannot fix is an unrecoverable read error (URE). The pieces at matching positions form a stripe. A piece stored on one drive is a shard. The odd-or-even check is exclusive OR (XOR). RAID-5 spreads data and one such check, called parity, across drives. Later you will build two standard number grids of weights, named Vandermonde and Cauchy after the mathematicians who described them. With two check drives either grid recovers any two known losses. With three it recovers any three. The grids use 256-value byte arithmetic, called GF(2⁸): every byte from 0 to 255 can be added, multiplied and divided back out without leaving that range. You will try it in lesson 3.",
      task: "The display groups eight switches into a byte. Each byte uses two digits from 0–9 and A–F. ?? marks a failed read. P combines the switches using odd or even, written XOR. Try B readable. Then try both losses with a second check, Q. It mixes B’s switches in different positions."
    },
    {
      short: "Two copies, one clue",
      title: "Does a second copy help?",
      teach: [
        "A <strong>byte</strong> holds 8 on/off switches representing a number from <code>0</code> to <code>255</code> (<code>0x00</code> to <code>0xFF</code> in hexadecimal). <strong>XOR</strong> compares each bit switch: <code>1</code> if different, <code>0</code> if identical.",
        "To survive two missing drives, you might try adding a second drive holding the exact same XOR check (<code>P′ = A XOR B</code>). That gives you two check drives—but mathematically, both hold the <em>exact same equation</em>.",
        "To get a second <em>independent</em> equation, check drive <strong>Q</strong> must multiply B by a different weight (such as <code>2</code>): <code>Q = A XOR (2 × B)</code>. Now flipping both A and B leaves P unchanged while changing Q!"
      ],
      workedExample: {
        title: "Worked Byte Example: Identical P′ vs. Weighted Q = A XOR (2 × B)",
        steps: [
          "Compare Pair 1 (<code>A=0x01, B=0x02</code>) vs. Pair 2 (<code>A=0x00, B=0x03</code>).",
          "Check P (<code>A XOR B</code>): <code>01 XOR 02 = 03</code>, and <code>00 XOR 03 = 03</code>. Identical! A duplicate copy P′ still reads <code>03</code>.",
          "Now compute weighted Q (<code>A XOR (2 × B)</code>): for Pair 1, <code>01 XOR (2 × 02) = 01 XOR 04 = 0x05</code>.",
          "For Pair 2, <code>00 XOR (2 × 03) = 00 XOR 06 = 0x06</code>. Different values!"
        ],
        result: "Giving each drive a distinct weight in Q breaks the tie and lets algebra solve both A and B uniquely."
      },
      intro: "Two missing pieces held numbers from 0 to 255. Each number fits in a byte, eight switches that can be on or off. Our check compares matching switches. It writes 1 where they differ and 0 where they match. This is exclusive OR (XOR). Compare two possible pairs below.",
      plate: "Two possible originals",
      caption: "The check columns P and P′ both apply the same rule. Compare their values across the two rows.",
      prompt: "Both checks read 03. Which original can you rule out?",
      choices: ["01 and 02", "00 and 03", "Neither pair"],
      correct: 2,
      finding: "A copied equation has the same blind spot",
      detail: "01 XOR 02 and 00 XOR 03 both give 03. Copying that answer preserves the same ambiguity. Flip the same switch in both originals and their XOR stays fixed. A second check must distinguish pairs that P treats alike.",
      principle: "With one missing byte, XOR works backwards. If A XOR B = P, then A = P XOR B because B XOR B = 0. With two missing bytes, each possible A gives a matching B. That leaves 256 possible pairs.",
      task: "Try different pairs. Flipping both rightmost switches leaves P fixed. Compare Q, which doubles B before mixing it with A. That factor of two is B’s weight."
    },
    {
      short: "Arithmetic in a byte",
      title: "When a byte spills over",
      teach: [
        "Why can’t RAID-6 just use normal integer multiplication like <code>2 × 200 = 400</code>? Because an 8-bit byte holds only <code>2⁸ = 256</code> possible values (<code>0..255</code>)—throwing away the 9th bit throws away data, so you could never divide backward during a rebuild!",
        "Instead, erasure coding uses <strong>256-value Galois Field byte arithmetic</strong>, written <strong>GF(2⁸)</strong> or <strong>GF(256)</strong>. Addition is simply <strong>XOR</strong> (so adding a byte to itself cancels to 0). Multiplication doubles by shifting bits left by 1 position (written <code>&lt;&lt; 1</code>). Whenever a 9th bit spills out (<code>&gt;= 256</code>), we fold it back in by XORing with the special 9-bit rule <code>0x11D</code>—where <code>x</code> is a bit-position placeholder spelling <code>x⁸ + x⁴ + x³ + x² + 1</code> (positions 8, 4, 3, 2, 0), called a <strong>primitive polynomial</strong>.",
        "Because <code>0x11D</code> is primitive, multiplying by <code>2</code> repeatedly visits all <code>255</code> nonzero bytes in one loop before wrapping back to <code>1</code>. Using <code>log</code> (the step-number lookup table) and <code>exp</code> (the byte-at-step lookup table) turns any byte multiplication into addition <code>mod 255</code> (wrapping around back to 0 after 255)!"
      ],
      workedExample: {
        title: "Worked Byte Example: Shifting Left (&lt;&lt; 1) and Folding With 0x11D",
        steps: [
          "Start with byte <code>0x80</code> (binary <code>10000000</code> = 128). Double it by shifting all 8 bits left by 1 position (<code>0x80 &lt;&lt; 1</code>) → <code>1 00000000</code> (9 bits, written <code>0x100</code>).",
          "Instead of dropping the spilled 9th bit, XOR with the reduction rule <code>0x11D</code> (binary <code>1 00011101</code>).",
          "The 9th bits cancel (<code>1 XOR 1 = 0</code>), leaving 8 bits: <code>00011101</code> = <code>0x1D</code>!",
          "Verify with the lookup tables: <code>log(0x80) = 7</code>, <code>log(0x02) = 1</code> → <code>(7 + 1) mod 255 = 8</code> → <code>exp(8) = 0x1D</code>."
        ],
        result: "Every nonzero byte in GF(256) has an exact inverse, so no byte multiplication ever loses data or divides by zero."
      },
      intro: "Trace a doubling by shifting each switch one place left. The leftmost switch alone means 128, written 0x80 in base sixteen (hexadecimal). Another shift would spill into a ninth place. Find out what information our doubling rule needs to keep.",
      plate: "One byte, eight switches",
      caption: "Each box holds one switch. In base sixteen, the two digits 80 stand for the whole row. A–F stand for ten through fifteen.",
      prompt: "What happens if we just throw away the ninth switch?",
      choices: ["We can still undo every doubling.", "Both 80 and 00 now double to 00."],
      correct: 1,
      finding: "Keep a trace of the switch that spilled",
      detail: "Write the spill as 1 00000000. XOR it with the rule 1 00011101 (0x11D). The two leading ones cancel. The eight switches left are 00011101, or 0x1D. To name the rule in algebra, use x as a place marker. Read the set switches from positions 8, 4, 3, 2 and 0. They spell x⁸ + x⁴ + x³ + x² + 1, a polynomial.",
      principle: "This byte arithmetic forms a finite field, GF(2⁸). Addition is XOR. Repeated doubling from 1 visits all 255 nonzero bytes before it repeats. That makes 0x11D a primitive polynomial here. The exp table lists each byte by step number. The log table gives the step number for a nonzero byte. To multiply, add the two step numbers, wrap at 255, then look up the byte. For example, steps 254 and 1 wrap to 0. Step 0 holds 01. These two bytes, 8E and 02, undo each other when multiplied. Each is the other’s inverse. Zero times anything is zero.",
      task: "Multiply two bytes below. Log gives a byte’s step on the doubling list and exp looks up a byte by step. Try 8E times 02, then try zero."
    },
    {
      short: "Independent checks",
      title: "Which four drives will do?",
      teach: [
        "A <strong>Reed-Solomon</strong> code takes <code>k</code> data drives (say <code>k = 4</code>) and computes <code>m</code> check drives (say <code>m = 2</code>), storing <code>k + m = 6</code> shards total. Each check drive uses a row of byte weights called a <strong>coding matrix</strong>.",
        "When any <code>m</code> drives fail (called <strong>erasures</strong> because we know which slots went offline), <code>k</code> surviving rows remain. To guarantee recovery for <em>every</em> possible pair of dead drives, every <code>k × k</code> square made from any <code>k</code> surviving rows must be <strong>invertible</strong> (undoable)!",
        "Two famous recipes guarantee this in <code>GF(256)</code>: <strong>Vandermonde</strong> matrices (powers of distinct drive labels <code>x⁰, x¹, x², …</code>, like evaluating a <strong>polynomial</strong> at distinct points) and <strong>Cauchy</strong> matrices (reciprocals <code>1 / (row XOR col)</code>, where every square sub-grid is always invertible)."
      ],
      workedExample: {
        title: "Worked Matrix Example: Systematic 4+2 Coding Matrix",
        steps: [
          "Rows 0–3 are the identity matrix (each copies one data shard unchanged: <code>D0, D1, D2, D3</code>).",
          "Rows 4–5 are math check recipes combining <code>D0..D3</code> with independent <code>GF(256)</code> weights.",
          "Suppose drives <code>D0</code> and <code>D2</code> die! Keep surviving rows <code>[1, 3, 4, 5]</code> and stack their 4×4 weight grid.",
          "Invert that 4×4 grid in <code>GF(256)</code> and multiply by the 4 surviving shards → exact <code>D0, D1, D2, D3</code> restored!"
        ],
        result: "Any k surviving shards out of k + m rebuild the file—whether the dead drives held data, checks, or one of each."
      },
      intro: "Four drives hold original pieces. Two more hold checks. Each row below is a recipe. Its four numbers, written in decimal, are weights for the four originals. Multiply each original byte by its weight, then XOR the products. Decide whether two surviving check rows can replace two original rows.",
      plate: "Rows as recipes",
      caption: "The top rows each copy one original. Each bottom row mixes the originals. A set of rows is independent if none can be made from the others.",
      prompt: "What must be true to survive every pair of drive losses?",
      choices: ["The two check rows look different.", "Every four surviving rows can be undone.", "Each drive holds a different byte value."],
      correct: 1,
      finding: "Test the rows you will actually have",
      detail: "A matrix is a rectangular grid of weights. Its inverse undoes its mix. In a systematic code, the original rows copy the data unchanged. A Reed–Solomon code with k original rows and m check rows lets any k surviving rows recover the data. That covers any m known missing rows, called erasures.",
      principle: "Start with two unknown bytes a and b. A drive labeled x stores a XOR (b × x). Drive 0 reads a. Drive 1 reads a XOR b. XOR those two readings to get b. For k unknown bytes, the row weights continue with x², x³ and higher powers until there are k weights. Give each drive a distinct x. This is a Vandermonde matrix. Two different lists of k original bytes cannot give the same readings at k distinct labels. Multiply every row by the inverse of the first k rows to put the originals on the first k drives unchanged. For Cauchy, give the four columns labels 0 to 3 and the two check rows labels 4 and 5. XOR the two labels, then take the field inverse. Row 4 and column 0 give weight 47 in hexadecimal because 04 × 47 = 01. Pick equally many rows and columns of that check grid. Their little square of weights can always be undone. Either construction gives the required guarantee.",
      worked: `Two-drive example · turn a recipe into weights on the stored originals.
Before changing the recipes, drive x has row [1, x]. Drives 0 and 1 have rows [1, 0] and [1, 1]. Their inverse happens to be the same grid. For drive 2, multiply row [1, 2] by
[1, 0]
[1, 1]
For each column, multiply its top entry by 1 and its bottom entry by 2, then XOR.
First column: (1 × 1) XOR (2 × 1) = 3.
Second column: (1 × 0) XOR (2 × 1) = 2.
The new row is [3, 2].`,
      task: "Change the recipe and the two lost drives. Inspect the actual weights and the inverse for the four survivors."
    },
    {
      short: "Locate a bad byte",
      title: "Which drive changed?",
      teach: [
        'So far we assumed a dead drive announces itself by stopping. What if every drive says "OK", yet one byte silently flipped on disk (<strong>bit rot</strong>)?',
        "With RAID-6, check <strong>P</strong> gives every data drive weight <code>1</code> (<code>A XOR B XOR C</code>), while check <strong>Q</strong> gives data drives powers-of-two weights (<code>1×A XOR 2×B XOR 4×C</code>).",
        "Recompute P and Q from the bytes you read, and XOR them with the saved P and Q. Each difference is called a <strong>syndrome</strong> (<code>ΔP</code> and <code>ΔQ</code>). Because P has weight 1, <code>ΔP</code> equals the exact byte change! Dividing <code>ΔQ / ΔP</code> in <code>GF(256)</code> reveals the drive’s unique weight (1, 2, or 4)—pinpointing the exact guilty drive!"
      ],
      workedExample: {
        title: "Worked Bit-Rot Example: Pinpointing Drive B From P & Q Syndromes",
        steps: [
          "Suppose one byte on Drive B (weight <code>2</code>) silently flips by <code>0x03</code>.",
          "Recomputed P differs from saved P by <code>ΔP = 0x03</code> (the flip mask itself).",
          "Recomputed Q differs from saved Q by <code>ΔQ = 2 × 0x03 = 0x06</code>.",
          "Divide in <code>GF(256)</code>: <code>ΔQ ÷ ΔP = 0x06 × inv(0x03) = 0x02</code> → weight 2 belongs to Drive B! XOR <code>0x03</code> back into Drive B to fix it."
        ],
        result: "Two syndromes (ΔP, ΔQ) act like GPS coordinates: ΔP tells you WHAT flipped, and ΔQ ÷ ΔP tells you WHERE."
      },
      intro: "Find a changed byte with two checks. P gives each data drive weight 1. Q gives drives A, B and C weights 1, 2 and 4. These two checks make RAID-6. Suppose exactly one data byte changes and both saved checks are sound. XOR each saved check with its newly computed value. Each difference is called a syndrome.",
      plate: "Two checks point to one drive",
      caption: "P differs by 03. Q differs by 06. The drive weights run from left to right.",
      prompt: "Which drive turned a change of 03 into 06 in Q?",
      choices: ["A, with weight 1", "B, with weight 2", "C, with weight 4"],
      correct: 1,
      finding: "The ratio reveals the weight",
      detail: "P’s difference is the change itself. Q’s difference is the same change times the drive’s weight. To divide by a nonzero byte, multiply by its field inverse. Multiply Q’s difference by the inverse of P’s difference. Here 06 divided by 03 gives weight 02, which names B. XOR 03 into B to undo its change.",
      principle: "This location rule assumes a single error. With only P wrong, the single-error model points to P. With only Q wrong, it points to Q. Several bad bytes can imitate another fault or cancel. Before handing back the file, compare each rebuilt piece with a fingerprint computed from that piece before damage. You will try this in lesson 7.",
      task: "Choose a drive to damage. Compute both differences, locate its weight and watch the changed byte return to its original value."
    },
    {
      short: "Undo the mix",
      title: "Run the repair backwards",
      teach: [
        "When both data drives A and B die, only check drives P (<code>[1, 1]</code>) and Q (<code>[1, 2]</code>) survive. How does the storage engine invert that 2×2 matrix to solve for A and B?",
        "It uses <strong>Gaussian elimination</strong> in <code>GF(256)</code>—the exact row-reduction steps from high-school algebra, except addition is XOR and division multiplies by the <code>GF(256)</code> inverse!",
        "Write the surviving weight grid on the left and an identity grid (1s on diagonal) on the right: <code>[1 1 | 1 0]</code> and <code>[1 2 | 0 1]</code>. Every reversible row move you apply to turn the left grid into <code>[1 0; 0 1]</code> simultaneously builds the exact decoder inverse on the right!"
      ],
      workedExample: {
        title: "Worked Inversion: Turning [1 1; 1 2] Into the Decoder Inverse",
        steps: [
          "Start: Row 1 = <code>[1, 1 | 1, 0]</code>, Row 2 = <code>[1, 2 | 0, 1]</code>.",
          "Step 1: XOR Row 1 into Row 2 to clear column 1 → Row 2 becomes <code>[0, 3 | 1, 1]</code> (since <code>2 XOR 1 = 3</code>).",
          "Step 2: Multiply Row 2 by <code>inv(3) = 0xF6</code> in <code>GF(256)</code> so the pivot becomes <code>1</code> → <code>[0, 1 | F6, F6]</code>.",
          "Step 3: XOR Row 2 into Row 1 to clear column 2 → Row 1 becomes <code>[1, 0 | F7, F6]</code>. Right side is now the inverse!"
        ],
        result: "Multiplying the right-side inverse matrix by [P, Q] recovers A and B byte-for-byte."
      },
      intro: "Both original drives have gone missing. Two check drives still read. Their rows tell how to mix A and B. You will turn those rows into a recipe for getting A and B back.",
      plate: "Undo one row at a time",
      caption: "The vertical line separates two grids. The right grid starts with 1 on its diagonal and 0 elsewhere. It records what you do to the left grid.",
      prompt: "Which move removes A from the second row?",
      choices: ["XOR the first row into the second.", "Erase the first column on both sides.", "Replace the second row with the first."],
      correct: 0,
      finding: "Do each reversible move on both sides",
      detail: "The first entry in each row is 1. XORing the rows clears that entry in the second row and leaves its B weight equal to 03. Multiply that row by the inverse of 03 to make the B weight 1. Use it to clear B above it.",
      principle: "This is Gaussian elimination. Choose a nonzero entry, called a pivot. Swap rows when needed, scale the pivot to 1, then clear its column in the other rows. Once the left grid copies every input unchanged, the right grid holds the inverse. Multiply it by the surviving bytes. Use the recovered originals to compute missing parity too.",
      task: "Step through the actual row moves. Follow the dividing line and read the recovered byte pair at the last step."
    },
    {
      short: "Catch silent damage",
      title: "When every drive says “OK”",
      teach: [
        'A single-error syndrome check breaks if <em>two</em> readable drives silently flip bits at once—two matching flips can even cancel out in XOR check P, fooling a parity scrub into reporting "everything looks fine!"',
        "To catch silent <strong>bit rot</strong> reliably before rebuilding, storage systems store an independent 32-bit fingerprint called <strong>CRC-32</strong> (a <strong>checksum</strong>) for every single shard when it is first written.",
        "Before trusting any surviving drive in a matrix rebuild, recompute its CRC-32 and compare against the saved reference. Any drive that mismatches is <strong>quarantined</strong> (treated as an erasure!) so corrupt bytes never poison the algebra."
      ],
      workedExample: {
        title: "Worked Integrity Gate: Quarantine Before Rebuilding",
        steps: [
          "Two data drives silently flip bit <code>0x01</code> in the same byte position. Their XOR parity <code>P</code> stays unchanged (<code>01 XOR 01 = 00</code>)!",
          "A parity-only scrub sees zero discrepancy and trusts the corrupt drives.",
          "Checking each shard’s saved <code>CRC-32</code> fingerprint catches BOTH mismatched shards immediately.",
          "Mark both corrupted shards as missing (quarantined) and rebuild them cleanly from remaining verified data + parity checks."
        ],
        result: "Never feed unverified shards into a rebuild—CRC-32 turns silent corruption into a clean, solvable erasure."
      },
      intro: "A drive can return the wrong byte without a read error. This silent damage is called bit rot. Here the same switch flips in two data bytes. The stored XOR check still reads 03. Decide what to compare before using these drives in a rebuild.",
      plate: "Two flips hide in the check",
      caption: "The two original bytes each change by 01. P once again reads 03.",
      prompt: "Which evidence can identify the changed pieces?",
      choices: ["A second read that returns the same values.", "A fresh XOR of the two readable bytes.", "A trusted fingerprint saved for each piece before damage."],
      correct: 2,
      finding: "Check the pieces before believing the rebuild",
      detail: "A scrub reads stored data and recomputes its checks. Parity scrubbing can flag a disagreement, but these two flips cancel in P. Even a disagreement alone may leave the culprit unknown. A fingerprint, also called a checksum, is a small value computed from the bytes. Compare it with a trusted copy from before damage.",
      principle: "CRC-32 is a 32-bit checksum for accidental damage. Different inputs can share one result. A cryptographic hash makes a deliberate match much harder, but its saved reference must still be protected. Exclude every known bad piece, count the remaining good rows, rebuild, then verify the result against the saved fingerprints.",
      task: "Compare a parity-only scrub with CRC-32, the fingerprint saved separately for each piece. Then try rebuilding the two bad pieces using a second independent parity row."
    },
    {
      short: "Transfer exam",
      title: "Sign off on the rebuild",
      teach: [
        "In this final sign-off exam, combine everything from Lessons 1–7 on two real <code>(k = 6, m = 3)</code> incidents (6 data shards + 3 check shards = 9 total).",
        "Rule 1: Always inspect every readable shard’s <strong>CRC-32</strong> fingerprint first. Any shard whose CRC-32 mismatches must be <strong>quarantined</strong> alongside the offline drives.",
        "Rule 2: Count how many <em>verified</em> shards remain. You need at least <code>k = 6</code> verified shards to rebuild. If <code>>= 6</code> remain, repair and verify all 9 CRC-32s match; if <code>&lt; 6</code> remain, <strong>hold the release</strong> instead of returning corrupted data!"
      ],
      workedExample: {
        title: "Worked Triage Checklist: Count Verified Shards Before Signing Off",
        steps: [
          "A <code>(6, 3)</code> stripe can tolerate at most <code>m = 3</code> total lost or quarantined shards (leaving at least <code>6</code> verified).",
          "Incident check: 2 drives offline + 1 readable drive fails CRC-32 = <code>3</code> bad shards → <code>6</code> verified remain → <strong>Recover &amp; Verify!</strong>",
          "If 3 drives are offline + 1 readable drive fails CRC-32 = <code>4</code> bad shards → only <code>5 &lt; 6</code> verified remain!",
          "Trying to rebuild with that corrupt readable drive would fail CRC-32—so the only safe engineering call is <strong>Hold release</strong>."
        ],
        result: "Quarantine silent mismatches first, count >= k verified survivors, and refuse any release that fails post-rebuild CRC-32."
      },
      intro: "Two customers need a decision. Drives are missing and a readable piece may have changed. You will inspect the evidence, choose which pieces to trust and decide whether to return the rebuilt file.",
      plate: "The repair decision",
      caption: "Each drive report leads to a choice. A missing piece is already excluded. Check the readable pieces before selecting inputs.",
      prompt: "Predict whether each case can be repaired, then test your decision.",
      task: "Commit your prediction before inspecting the saved checks. Select the damaged readable rows and choose a repair or a hold. A successful repair must match the saved fingerprints."
    }
  ];

  // rs-engine.js
  var powers = new Uint8Array(510), logs = new Uint8Array(256), power = 1;
  for (let i = 0; i < 255; i++)
    powers[i] = power, powers[i + 255] = power, logs[power] = i, power <<= 1, power & 256 && (power ^= 285);
  function byte(value) {
    if (!Number.isInteger(value) || value < 0 || value > 255)
      throw new RangeError("A field element must be an integer from 0 to 255.");
    return value;
  }
  function product(a, b) {
    return a === 0 || b === 0 ? 0 : powers[logs[a] + logs[b]];
  }
  function add(a, b) {
    return byte(a) ^ byte(b);
  }
  function mul(a, b) {
    return product(byte(a), byte(b));
  }
  function log(a) {
    if (byte(a) === 0) throw new RangeError("Zero has no field logarithm.");
    return logs[a];
  }
  function exp(n) {
    if (!Number.isSafeInteger(n)) throw new RangeError("Expected an integer exponent.");
    return powers[(n % 255 + 255) % 255];
  }
  function inv(a) {
    if (byte(a) === 0) throw new RangeError("Zero has no multiplicative inverse.");
    return powers[255 - logs[a]];
  }
  function pow(a, n) {
    if (byte(a), !Number.isSafeInteger(n)) throw new RangeError("Expected an integer exponent.");
    if (n === 0) return 1;
    if (a !== 0) return exp(logs[a] * (n % 255));
    if (n < 0) throw new RangeError("Zero has no negative power.");
    return 0;
  }
  function byteRow(row) {
    if (row instanceof Uint8Array) return row;
    if (!Array.isArray(row)) throw new TypeError("Expected a row of bytes.");
    return Uint8Array.from(row, byte);
  }
  function identity(size) {
    return Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_2, c) => +(r === c)));
  }
  function addScaled(target, source, coefficient) {
    if (coefficient !== 0)
      for (let i = 0; i < target.length; i++)
        target[i] ^= product(coefficient, source[i]);
  }
  function elimination(matrix, steps) {
    let size = matrix.length, unit = identity(size), rows = Array.from(matrix, (row, i) => {
      let values = byteRow(row);
      if (values.length !== size) throw new RangeError("The matrix must be square.");
      return [...values, ...unit[i]];
    });
    function record2(label) {
      steps && steps.push({ label, matrix: rows.map((row) => row.slice()) });
    }
    record2("Start with the surviving rows on the left and the identity on the right.");
    for (let col = 0; col < size; col++) {
      let pivot = rows.findIndex((row, i) => i >= col && row[col] !== 0);
      if (pivot < 0) throw new RangeError("Singular matrix: the surviving rows do not give enough independent equations.");
      pivot !== col && ([rows[col], rows[pivot]] = [rows[pivot], rows[col]], record2(`Swap rows ${col + 1} and ${pivot + 1}.`));
      let scale = inv(rows[col][col]);
      scale !== 1 && (rows[col] = rows[col].map((value) => product(value, scale)), record2(`Multiply row ${col + 1} by ${scale} to make its pivot 1.`)), rows.forEach((row, i) => {
        let coefficient = row[col];
        i === col || coefficient === 0 || (addScaled(row, rows[col], coefficient), record2(`Add ${coefficient} times row ${col + 1} to row ${i + 1} to clear column ${col + 1}.`));
      });
    }
    return record2("Left side is the identity. Read the inverse on the right."), rows.map((row) => row.slice(size));
  }
  function invert(matrix) {
    if (!Array.isArray(matrix) || matrix.length === 0)
      throw new RangeError("Expected a nonempty square matrix.");
    return elimination(matrix);
  }
  function dimensions(k, m, kind) {
    if (!Number.isInteger(k) || !Number.isInteger(m) || k < 1 || m < 1 || k + m > 256)
      throw new RangeError("Use at least one data and one parity shard, up to 256 total.");
    if (kind === "xor" && m !== 1) throw new RangeError("Single XOR parity uses m = 1.");
    if ((kind === "raid6" || kind === "duplicate") && m !== 2)
      throw new RangeError("This example uses two parity shards.");
  }
  function combine(coefficients, inputs) {
    let output = new Uint8Array(inputs[0].length);
    return coefficients.forEach((weight, i) => addScaled(output, inputs[i], weight)), output;
  }
  function generator(k, m, kind = "vandermonde") {
    dimensions(k, m, kind);
    let top = identity(k), parity = Array.from({ length: m }, () => Array(k).fill(1));
    switch (kind) {
      case "xor":
      case "duplicate":
        return top.concat(parity);
      case "raid6":
        return parity[1] = parity[1].map((_, c) => exp(c)), top.concat(parity);
      case "cauchy":
        return top.concat(parity.map((row, r) => row.map((_, c) => inv(k + r ^ c))));
      case "vandermonde": {
        let evaluation = (point) => Array.from({ length: k }, (_, c) => pow(point, c)), basis = invert(top.map((_, r) => evaluation(r)));
        return top.concat(parity.map((_, r) => Array.from(combine(evaluation(k + r), basis))));
      }
      default:
        throw new RangeError(`Unknown generator: ${kind}.`);
    }
  }
  function sameWidth(rows) {
    if (rows.some((row) => row.length !== rows[0].length))
      throw new RangeError("All present shards must have equal byte length.");
  }
  function encodeRows(data2, matrix) {
    let parity = matrix.slice(data2.length).map((row) => combine(row, data2));
    return data2.map((row) => Uint8Array.from(row)).concat(parity);
  }
  function encode(data2, m, kind = "vandermonde") {
    if (!Array.isArray(data2)) throw new TypeError("Expected an array of data shards.");
    let matrix = generator(data2.length, m, kind), rows = Array.from(data2, byteRow);
    return sameWidth(rows), encodeRows(rows, matrix);
  }
  function recover(shards, k, m, kind = "vandermonde", trace = !1) {
    let matrix = generator(k, m, kind);
    if (!Array.isArray(shards) || shards.length !== k + m)
      throw new RangeError("Expected one shard or null for every generator row.");
    let rows = Array.from(shards, (row) => row === null ? null : byteRow(row)), present = rows.flatMap((row, i) => row === null ? [] : [i]);
    if (present.length < k)
      throw new RangeError(`Only ${present.length} readable shards. Need at least ${k} to recover uniquely.`);
    let selected = present.slice(0, k);
    sameWidth(present.map((i) => rows[i]));
    let steps = [], inverse = elimination(selected.map((i) => matrix[i]), trace ? steps : null), survivors = selected.map((i) => rows[i]), data2 = inverse.map((row) => combine(row, survivors)), rebuilt = encodeRows(data2, matrix);
    for (let i of present)
      if (rows[i].some((value, j) => value !== rebuilt[i][j]))
        throw new Error("Surviving shards disagree with the rebuilt codeword. Check trusted checksums.");
    return { shards: rebuilt, selected, inverse, steps };
  }
  function crc32(bytes3) {
    let crc = 4294967295;
    for (let value of byteRow(bytes3)) {
      crc ^= value;
      for (let bit = 0; bit < 8; bit++)
        crc = crc >>> 1 ^ (crc & 1 ? 3988292384 : 0);
    }
    return (crc ^ 4294967295) >>> 0;
  }
  function verify(shards, checksums) {
    if (!Array.isArray(shards) || !checksums || checksums.length !== shards.length)
      throw new RangeError("Expected one trusted checksum per shard.");
    let mismatches = [];
    for (let i = 0; i < shards.length; i++) {
      let checksum = checksums[i];
      if (!Number.isInteger(checksum) || checksum < 0 || checksum > 4294967295)
        throw new RangeError("Expected an unsigned 32-bit checksum.");
      shards[i] !== null && crc32(shards[i]) !== checksum && mismatches.push(i);
    }
    return mismatches;
  }
  function syndromes(shards, k) {
    let matrix = generator(k, 2, "raid6");
    if (!Array.isArray(shards) || shards.length !== k + 2)
      throw new RangeError("Expected all k data shards and both RAID-6 parity shards.");
    let rows = Array.from(shards, byteRow);
    sameWidth(rows);
    let data2 = rows.slice(0, k), p = combine(matrix[k], data2), q = combine(matrix[k + 1], data2);
    return addScaled(p, rows[k], 1), addScaled(q, rows[k + 1], 1), { p, q };
  }

  // experiments.js
  var hex = (n) => n.toString(16).toUpperCase().padStart(2, "0"), bytes = (values) => values.map((n) => Uint8Array.of(n)), data = bytes([49, 82, 99, 116]), names = ["A", "B", "C", "D", "Check 1", "Check 2"];
  function node(tag, text, cls) {
    let el3 = document.createElement(tag);
    return text !== void 0 && (el3.textContent = text), cls && (el3.className = cls), el3;
  }
  function button(title, action) {
    let b = node("button", title, "minor");
    return b.type = "button", b.addEventListener("click", action), b;
  }
  function selector(label, options, update) {
    let field = node("label", void 0, "field"), control = node("select");
    return control.append(...options.map((title, i) => {
      let option = node("option", title);
      return option.value = i, option;
    })), field.append(node("span", label), control), control.addEventListener("change", update), { field, control };
  }
  function choice(values) {
    return Number(values.control.value);
  }
  function hexField(label, value, update) {
    let field = node("label", void 0, "field"), control = node("input");
    return control.value = value, control.maxLength = 2, control.spellcheck = !1, control.autocomplete = "off", field.append(node("span", label), control), control.addEventListener("input", update), { field, control };
  }
  function hexValue(field) {
    let s = field.control.value;
    return /^[\da-f]{1,2}$/i.test(s) ? parseInt(s, 16) : null;
  }
  function shownPairs() {
    let pairs = [];
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) pairs.push([a, b]);
    return pairs;
  }
  function mountExperiment(host, lesson) {
    let controls = node("div", void 0, "controls"), screen = node("pre", void 0, "readout");
    if (screen.setAttribute("aria-live", "polite"), host.append(controls, screen), lesson === 1) {
      let run = function() {
        let m = choice(model) + 1, kind = m === 1 ? "xor" : "raid6", encoded = encode(data.slice(0, 3), m, kind), read = encoded.map((s, i) => i === 0 || i === 1 && choice(b) === 0 ? null : s), observed = read.map((s, i) => "ABCPQ"[i] + " " + (s ? hex(s[0]) : "??")).join("   ");
        try {
          let result = recover(read, 3, m, kind);
          screen.textContent = observed + `

Restored photo bytes   ` + result.shards.slice(0, 3).map((s) => hex(s[0])).join("  ");
        } catch {
          let rem = add(encoded[3][0], encoded[2][0]);
          screen.textContent = observed + `

A XOR B = ` + hex(rem) + ". Both 00 / " + hex(rem) + " and 01 / " + hex(rem ^ 1) + ` fit.
The photo cannot be uniquely restored.`;
        }
      }, model = selector("Check drives", ["One check (P)", "Two checks (P and Q)"], run), b = selector("Drive B", ["One block unreadable", "All blocks readable"], run);
      controls.append(model.field, b.field), run();
      return;
    }
    if (lesson === 2 || lesson === 3) {
      let run = function() {
        let x = hexValue(a), y = hexValue(b);
        if (x === null || y === null) {
          screen.textContent = "Enter one or two hexadecimal digits (0–9 or A–F) in each box.";
          return;
        }
        if (lesson === 2) {
          screen.textContent = "A  " + x.toString(2).padStart(8, "0") + "    B  " + y.toString(2).padStart(8, "0") + `
2 × B  ` + mul(2, y).toString(2).padStart(8, "0") + `

P      A XOR B       = ` + hex(x ^ y) + `
Copy   A XOR B       = ` + hex(x ^ y) + `
Q      A XOR (2 × B) = ` + hex(x ^ mul(2, y));
          return;
        }
        if (!x || !y) {
          screen.textContent = `Product = 00. Zero has no entry in the log table.
Addition (A XOR B) = ` + hex(x ^ y);
          return;
        }
        let steps = log(x) + log(y);
        screen.textContent = "Log steps (decimal)   " + log(x) + " + " + log(y) + " = " + steps + `
Wrapped step          ` + steps + " mod 255 = " + steps % 255 + `
Exp at that step      ` + hex(exp(steps)) + `

Product (A × B)       ` + hex(mul(x, y)) + `
Addition (A XOR B)    ` + hex(add(x, y));
      }, a = hexField("Byte A", lesson === 2 ? "01" : "80", run), b = hexField("Byte B", "02", run);
      if (controls.append(a.field, b.field), lesson === 2 && controls.append(button("Flip both low switches", () => {
        let x = hexValue(a), y = hexValue(b);
        if (x === null || y === null) return run();
        a.control.value = hex(x ^ 1), b.control.value = hex(y ^ 1), run();
      })), lesson === 3) {
        let table = node("details", void 0, "code-detail"), sample = [0, 1, 2, 6, 7, 8, 9, 254].map((n) => String(n).padStart(3) + "     " + hex(exp(n))).join(`
`);
        table.append(node("summary", "Inspect the doubling list"), node("pre", `Step   Byte
` + sample + `
255     01 (wraps to step 0)`)), host.append(table);
      }
      run();
      return;
    }
    if (lesson === 4) {
      let run = function() {
        let kind = choice(family) ? "cauchy" : "vandermonde", pair = pairs[choice(lost)], rows = generator(4, 2, kind), encoded = encode(data, 2, kind), r = recover(encoded.map((s, i) => pair.includes(i) ? null : s), 4, 2, kind);
        screen.textContent = "Survivors     " + r.selected.map((i) => names[i]).join("  ") + `

Their rows       Inverse (hex)
` + r.inverse.map((row, i) => rows[r.selected[i]].map(hex).join(" ") + "      " + row.map(hex).join(" ")).join(`
`) + `

Restored      ` + r.shards.slice(0, 4).map((s) => hex(s[0])).join("  ");
      }, pairs = shownPairs(), family = selector("Matrix family", ["Vandermonde", "Cauchy"], run), lost = selector("Missing drives", pairs.map(([a, b]) => names[a] + " and " + names[b]), run);
      controls.append(family.field, lost.field), run();
      return;
    }
    if (lesson === 5) {
      let run = function() {
        let saved = encode(data.slice(0, 3), 2, "raid6"), idx = choice(drive), mask = [3, 23, 128][choice(damage)], rows = saved.map((s) => s.slice());
        rows[idx][0] ^= mask;
        let { p, q } = syndromes(rows, 3), sp = p[0], sq = q[0], weight = sp && sq ? mul(sq, inv(sp)) : 0, found = sp && sq ? [1, 2, 4].indexOf(weight) : sp ? 3 : 4, delta = sp || sq;
        screen.textContent = "P difference = " + hex(sp) + "     Q difference = " + hex(sq) + `
` + (weight ? "Q ÷ P = " + hex(weight) + " → drive " : "Only one check differs → ") + "ABCPQ"[found] + `

Read ` + hex(rows[found][0]) + " XOR change " + hex(delta) + " = repaired " + hex(rows[found][0] ^ delta);
      }, drive = selector("Change one byte on", ["Drive A", "Drive B", "Drive C", "Check P", "Check Q"], run), damage = selector("Change (XOR mask)", ["03", "17", "80"], run);
      controls.append(drive.field, damage.field), run();
      return;
    }
    if (lesson === 6) {
      let run = function() {
        prev.disabled = step === 0, next.disabled = step === r.steps.length - 1;
        let s = r.steps[step], lines = s.matrix.map((row) => row.slice(0, 2).map(hex).join("  ") + "  │  " + row.slice(2).map(hex).join("  ")), last = next.disabled ? `

Inverse × [P, Q] gives A = ` + hex(r.shards[0][0]) + " and B = " + hex(r.shards[1][0]) + "." : "";
        screen.textContent = "Move " + (step + 1) + " of " + r.steps.length + "    P = " + hex(encoded[2][0]) + "   Q = " + hex(encoded[3][0]) + `

` + lines.join(`
`) + `

` + s.label + last;
      }, encoded = encode(data.slice(0, 2), 2, "raid6"), r = recover([null, null, ...encoded.slice(2)], 2, 2, "raid6", !0), step = 0, prev = button("← Previous move", () => {
        step--, run();
      }), next = button("Next move →", () => {
        step++, run();
      });
      controls.append(prev, next), run();
      return;
    }
    if (lesson === 7) {
      let run = function() {
        let saved = encode(bytes([1, 2]), 2, "raid6"), fingerprints = saved.map(crc32), read = saved.map((s) => s.slice());
        if (read[0][0] ^= 1, read[1][0] ^= 1, choice(mode) === 0) {
          screen.textContent = `Read A 00   Read B 03   Stored P 03
00 XOR 03 = 03. P agrees even with two changed bytes.`;
          return;
        }
        let bad = verify(read, fingerprints), rows = bad.map((i) => "AB"[i] + "   saved " + fingerprints[i].toString(16).padStart(8, "0") + "   read " + crc32(read[i]).toString(16).padStart(8, "0"));
        if (choice(mode) === 2) {
          let r = recover(read.map((s, i) => bad.includes(i) ? null : s), 2, 2, "raid6");
          rows.push("", "Rebuilt A / B   " + r.shards.slice(0, 2).map((s) => hex(s[0])).join(" / "), verify(r.shards, fingerprints).length ? "Verification failed." : "All four fingerprints match.");
        }
        screen.textContent = rows.join(`
`);
      }, mode = selector("Inspect with", ["XOR parity only", "Trusted CRC-32 per piece", "CRC-32 and RAID-6 repair"], run);
      controls.append(mode.field), run();
    }
  }

  // exam.js
  var cases = {
    invoice: {
      kind: "cauchy",
      records: ["INV/0042", "ROW/A105", "ROW/B206", "QTY/0007", "DUE/1830", "END/0042"],
      missing: [0, 6],
      changed: 4,
      title: "Invoice restore",
      ticket: "An invoice spans six data drives and three check drives. Two drives are offline. A rushed rebuild also changed one byte on a readable drive. Can you return the complete invoice?"
    },
    archive: {
      kind: "vandermonde",
      records: ["BOX/1084", "SHELF/04", "FLOOR/02", "OWNER/LM", "ITEM/715", "SEAL/731"],
      missing: [1, 5, 7],
      changed: 2,
      title: "Archive handoff",
      ticket: "The next archive also has six data drives and three check drives. Three drives are offline. A fourth drive came back from a rebuild with one changed byte. Decide whether to release the archive."
    }
  };
  function examCase(id) {
    if (!Object.hasOwn(cases, id)) throw new RangeError("Unknown repair case");
    let { kind, records, missing, changed, title, ticket } = cases[id], original = encode(records.map((s) => Uint8Array.from(s, (c) => c.charCodeAt(0))), 3, kind), checksums = original.map(crc32), observed = original.map((row, i) => missing.includes(i) ? null : row.slice());
    return observed[changed][3] ^= 4, { id, title, ticket, kind, k: 6, m: 3, names: ["D0", "D1", "D2", "D3", "D4", "D5", "C0", "C1", "C2"], observed, checksums };
  }
  var reject = (feedback2) => ({ passed: !1, verified: !1, shards: null, feedback: feedback2 });
  function gradeExam(id, submission = {}) {
    let { k, m, kind, observed, checksums } = examCase(id), { prediction, quarantine, action } = submission ?? {}, mismatches = verify(observed, checksums);
    if (!Array.isArray(quarantine) || quarantine.length !== mismatches.length || new Set(quarantine).size !== quarantine.length || quarantine.some((i) => !mismatches.includes(i)))
      return reject("Compare the two check values on every readable drive. Set aside each drive whose values differ. The offline drives are already excluded.");
    let sources = observed.map((shard, i) => quarantine.includes(i) ? null : shard), available = sources.filter((shard) => shard !== null).length, canRecover = available >= k, count = available + " verified sources remain. This stripe needs " + k + ".";
    if (prediction !== (canRecover ? "recover" : "stop"))
      return reject(count + " Revisit your prediction with that count.");
    if (action !== (canRecover ? "repair" : "hold"))
      return reject(count + (canRecover ? " Try a repair and verify its output." : " Hold the release and request an independent copy."));
    if (!canRecover)
      return { passed: !0, verified: !1, shards: null, feedback: count + " Release held. Retrieve a sound copy of at least one more shard." };
    let { shards } = recover(sources, k, m, kind);
    return verify(shards, checksums).length ? reject("A reconstructed shard failed its saved check. Hold the release.") : { passed: !0, verified: !0, shards, feedback: "All nine reconstructed or surviving shards match their saved check values. The invoice is ready to return." };
  }

  // simulator.js
  var hex2 = (value) => value.toString(16).toUpperCase().padStart(2, "0"), bytes2 = (row) => Array.from(row, hex2).join(" "), check = (value) => value.toString(16).toUpperCase().padStart(8, "0"), configs = [
    { text: "RAID-6 · 4 data + 2 check", kind: "raid6", k: 4, m: 2 },
    { text: "RAID-5 · 4 data + 1 check", kind: "xor", k: 4, m: 1 },
    { text: "Vandermonde · 4 data + 2 check", kind: "vandermonde", k: 4, m: 2 },
    { text: "Cauchy · 4 data + 2 check", kind: "cauchy", k: 4, m: 2 },
    { text: "Vandermonde · 6 data + 3 check", kind: "vandermonde", k: 6, m: 3 },
    { text: "Cauchy · 6 data + 3 check", kind: "cauchy", k: 6, m: 3 }
  ];
  function el(tag, className, content) {
    let node2 = document.createElement(tag);
    return className && (node2.className = className), content !== void 0 && (node2.textContent = content), node2;
  }
  function button2(label, act, css = "bench-button") {
    let b = el("button", css, label);
    return b.type = "button", b.addEventListener("click", act), b;
  }
  function selector2(label, choices, current, onChange) {
    let wrap = el("label", "bench-select"), control = el("select");
    return choices.forEach((choice2, i) => {
      let option = el("option", "", choice2);
      option.value = String(i), control.append(option);
    }), control.selectedIndex = current, control.addEventListener("change", () => onChange(control.selectedIndex)), wrap.append(el("span", "", label), control), wrap;
  }
  function message(content, warn = !1) {
    let p = el("p", "bench-message" + (warn ? " bench-warning" : ""), content);
    return p.setAttribute("role", "status"), p;
  }
  function fresh(config) {
    let { k, m, kind } = config, stripes = Array.from({ length: 3 }, (_, sector) => {
      let rows = Array.from({ length: k }, (_2, drive) => Uint8Array.from({ length: 4 }, (_3, offset) => 29 + sector * 67 + drive * 53 + offset * 31 & 255));
      return encode(rows, m, kind);
    });
    return {
      stripes,
      checks: stripes.map((stripe) => stripe.map(crc32)),
      down: /* @__PURE__ */ new Set(),
      unreadable: stripes.map(() => /* @__PURE__ */ new Set()),
      changed: stripes.map(() => /* @__PURE__ */ new Set()),
      scanned: !1,
      results: null,
      step: 0,
      drive: 0,
      sector: 0
    };
  }
  function shardName(config, i) {
    return i < config.k ? "D" + i : config.kind === "raid6" ? i === config.k ? "P" : "Q" : config.kind === "xor" ? "P" : "C" + (i - config.k);
  }
  function readSector(state, sector) {
    return state.stripes[sector].map((saved, i) => {
      if (state.down.has(i) || state.unreadable[sector].has(i)) return null;
      let read = saved.slice();
      return state.changed[sector].has(i) && (read[0] ^= 1), read;
    });
  }
  function solve(state, config, sector) {
    let observed = readSector(state, sector), bad = verify(observed, state.checks[sector]), sources = observed.map((row, i) => bad.includes(i) ? null : row), lost = sources.flatMap((row, i) => row === null ? [i] : []);
    if (sources.length - lost.length < config.k)
      return { lost, sources, error: sources.length - lost.length + " verified sources remain. Recovery needs " + config.k + "." };
    if (!lost.length) return { lost, sources, clean: !0 };
    let proof = recover(sources, config.k, config.m, config.kind, !0);
    return verify(proof.shards, state.checks[sector]).length ? { lost, sources, error: "A rebuilt value failed its saved check." } : { ...proof, sources, lost };
  }
  function matrixView(matrix, label) {
    let tab = el("table", "bench-matrix");
    tab.append(el("caption", "", label));
    let body = el("tbody");
    for (let row of matrix) {
      let tr = el("tr");
      for (let value of row) tr.append(el("td", value ? "bench-nonzero" : "", hex2(value)));
      body.append(tr);
    }
    return tab.append(body), tab;
  }
  function renderTrace(parent, state, config, result) {
    let step = result.steps[state.step], group = el("div", "bench-trace");
    group.append(
      el("h4", "", "How the bytes came back"),
      el("p", "", "Read the source rows in this order: " + result.selected.map((i) => shardName(config, i)).join(", ") + ". The grids show bytes in base 16. Row numbers start at one. Apply each operation to both grids. When the left grid has ones down its diagonal and zeros elsewhere, the right grid gives the recovery weights.")
    );
    let frames = el("div", "bench-matrices");
    frames.append(
      matrixView(step.matrix.map((row) => row.slice(0, config.k)), "Source weights"),
      matrixView(step.matrix.map((row) => row.slice(config.k)), "Recovery weights")
    );
    let status = el("p", "bench-operation", state.step + 1 + " / " + result.steps.length + " · " + step.label);
    status.setAttribute("aria-live", "polite");
    let buttons = el("div", "bench-actions");
    function move(amount) {
      state.step += amount;
      let now = result.steps[state.step];
      frames.replaceChildren(
        matrixView(now.matrix.map((row) => row.slice(0, config.k)), "Source weights"),
        matrixView(now.matrix.map((row) => row.slice(config.k)), "Recovery weights")
      ), status.textContent = state.step + 1 + " / " + result.steps.length + " · " + now.label, previous.disabled = state.step === 0, next.disabled = state.step === result.steps.length - 1, document.activeElement === previous && previous.disabled && next.focus(), document.activeElement === next && next.disabled && previous.focus(), calculation.hidden = !next.disabled;
    }
    let previous = button2("Previous step", () => move(-1)), next = button2("Next step", () => move(1));
    previous.disabled = state.step === 0, next.disabled = state.step === result.steps.length - 1, buttons.append(previous, next);
    let target = result.lost.find((i) => i < config.k) ?? 0, products = Array.from(result.inverse[target], (weight, j) => {
      let input = result.sources[result.selected[j]][0];
      return { weight, input, product: mul(weight, input) };
    }), calculation = el("div", "bench-equation");
    calculation.append(
      el("h5", "", "First byte of " + shardName(config, target)),
      el("p", "", "Multiply each source byte by its weight. XOR the products to recover the data byte."),
      el("code", "", products.map((x) => "(" + hex2(x.weight) + " × " + hex2(x.input) + ")").join(" ⊕ ")),
      el("code", "", products.map((x) => hex2(x.product)).join(" ⊕ ") + " = " + hex2(result.shards[target][0]))
    ), result.lost.every((i) => i >= config.k) && calculation.append(el("p", "", "Only check rows were lost. Encoding the recovered data again restores those rows.")), calculation.hidden = !next.disabled, group.append(status, frames, buttons, calculation), parent.append(group);
  }
  function renderResult(parent, state, config) {
    if (!state.results) return;
    let result = state.results[state.sector], blocked = state.results.flatMap((r, i) => r.error ? ["S" + i] : []), touched = state.results.some((r) => r.lost.length), summary = blocked.length ? "Cannot release this file. " + blocked.join(", ") + " could not be verified." : touched ? "Repair verified. Every sector now matches its saved check." : "Clean read. Every sector matches its saved check.";
    if (parent.append(message(summary + " Faults stay in place so you can inspect the run.", blocked.length > 0)), parent.append(el("h4", "", "Sector S" + state.sector + " result")), result.error) {
      parent.append(el("p", "", result.error + " Restore one of the missing sources or obtain another copy."));
      return;
    }
    if (result.clean) {
      parent.append(el("p", "", "All drives supplied matching bytes here. This sector needs no repair."));
      return;
    }
    for (let i of result.lost)
      parent.append(el("p", "bench-recovered", shardName(config, i) + "  →  " + bytes2(result.shards[i]) + "   ·   check " + check(crc32(result.shards[i]))));
    renderTrace(parent, state, config, result);
  }
  function mountSimulator(container) {
    let configIndex = 0, state = fresh(configs[0]), panel = el("section", "bench"), choices = el("div", "bench-choices"), rack = el("div", "bench-rack");
    rack.setAttribute("role", "group"), rack.setAttribute("aria-label", "Select a drive to inspect or change");
    let detail = el("section", "bench-detail"), actions = el("div", "bench-actions"), output = el("div", "bench-output"), layout = selector2("Array layout", configs.map((c) => c.text), 0, (i) => {
      configIndex = i, state = fresh(configs[i]), sectorSelect.querySelector("select").selectedIndex = 0, draw();
    }), sectorSelect = selector2("Inspect sector", ["S0 · first sector", "S1 · second sector", "S2 · third sector"], 0, (i) => {
      state.sector = i, state.step = 0, draw();
    });
    choices.append(layout, sectorSelect);
    let scan = button2("Scan saved checks", () => {
      state.scanned = !0, draw();
    }), repair = button2("Run verified repair", () => {
      state.scanned = !0, state.step = 0, state.results = state.stripes.map((_, i) => solve(state, configs[configIndex], i)), draw();
    }, "bench-button bench-primary");
    actions.append(scan, repair, button2("Clear faults", () => {
      let oldSector = state.sector;
      state = fresh(configs[configIndex]), state.sector = oldSector, draw();
    })), panel.append(el("p", "", "Each drive stores three small sectors, labeled S0 to S2. Select a drive, change a fault, then try a repair. A dead drive loses all three sectors. An unreadable sector loses just one."), choices, rack, detail, actions, output), container.replaceChildren(panel);
    function draw(focusKey) {
      let config = configs[configIndex], s = state.sector, observation = readSector(state, s);
      rack.replaceChildren(), observation.forEach((row, i) => {
        let tile = button2("", () => {
          state.drive = i, draw("tile-" + i);
        }, "bench-tile"), name2 = shardName(config, i), isDown = state.down.has(i), mismatch = row && state.scanned && crc32(row) !== state.checks[s][i], status = isDown ? "Offline" : row ? mismatch ? "Mismatch" : state.scanned ? "Checked" : "Readable" : "Unreadable";
        tile.setAttribute("aria-pressed", String(i === state.drive)), tile.setAttribute("aria-label", name2 + ", S" + s + ", " + status), tile.dataset.focus = "tile-" + i, (!row || mismatch) && tile.classList.add("bench-fault"), tile.append(el("strong", "", name2), el("span", "bench-drive-type", i < config.k ? "DATA" : "CHECK"), el("span", "bench-drive-status", status)), rack.append(tile);
      });
      let d = state.drive, observed = observation[d], name = shardName(config, d);
      detail.replaceChildren(
        el("h4", "", name + " · sector S" + s),
        el("p", "bench-read", "Bytes read   " + (observed ? bytes2(observed) : "—"))
      ), state.scanned && detail.append(el(
        "p",
        "bench-checks",
        "Saved check " + check(state.checks[s][d]) + "   /   read check " + (observed ? check(crc32(observed)) : "unavailable")
      ));
      let edit = el("div", "bench-actions");
      function toggle3(key2, label, set, disabled = !1) {
        let b = button2(label, () => {
          set.has(d) ? set.delete(d) : set.add(d), state.scanned = !1, state.results = null, state.step = 0, draw(key2);
        });
        b.setAttribute("aria-pressed", String(set.has(d))), b.disabled = disabled, b.dataset.focus = key2, edit.append(b);
      }
      if (toggle3("drive", "Drive offline", state.down), toggle3("ure", "Sector unreadable", state.unreadable[s], state.down.has(d)), toggle3("rot", "Flip one bit", state.changed[s], !observed), detail.append(edit), output.replaceChildren(), state.scanned && !state.results) {
        let bad = verify(observation, state.checks[s]), missing = observation.flatMap((x, i) => x === null ? [shardName(config, i)] : []);
        output.append(message("Sector S" + s + " scan. Unreadable: " + (missing.join(", ") || "none") + ". Changed: " + (bad.map((i) => shardName(config, i)).join(", ") || "none") + ". Repair sets both groups aside.", bad.length + missing.length > 0));
      }
      renderResult(output, state, config), focusKey && panel.querySelector('[data-focus="' + focusKey + '"]')?.focus();
    }
    draw();
  }
  var caseIds = ["invoice", "archive"], examStorage = "ftl.erasure.exam.v1", predictionLabels = { recover: "Enough to recover", stop: "Need another copy" }, actionLabels = { repair: "Repair and verify", hold: "Hold the release" };
  function readExamLog() {
    try {
      let saved = JSON.parse(localStorage.getItem(examStorage) || "[]");
      return Array.isArray(saved) ? saved.filter((entry) => entry && caseIds.includes(entry.id) && Object.hasOwn(predictionLabels, entry.prediction) && (entry.type === "prediction" || entry.type === "submission" && Object.hasOwn(actionLabels, entry.action) && Array.isArray(entry.quarantine))) : [];
    } catch {
      return [];
    }
  }
  function renderEvidence(c, selections, toggleSelection) {
    let evidence = el("div", "bench-evidence");
    evidence.append(
      el("h4", "", "Compare the saved and read checks"),
      el("p", "", "A check is a short value computed from the bytes. The saved value comes from a separate trusted manifest. Mark each readable drive whose two values differ.")
    );
    let table = el("table", "bench-crcs"), head = el("thead"), header = el("tr");
    for (let title of ["Drive", "Saved", "Read", "Set aside"]) header.append(el("th", "", title));
    head.append(header);
    let body = el("tbody");
    return c.observed.forEach((row, i) => {
      let tr = el("tr"), name = el("th", "", c.names[i]);
      name.scope = "row";
      let inputCell = el("td");
      if (row) {
        let flag = el("input");
        flag.type = "checkbox", flag.checked = selections.includes(i), flag.setAttribute("aria-label", "Set aside " + c.names[i]), flag.addEventListener("change", () => toggleSelection(i, flag.checked)), inputCell.append(flag);
      } else inputCell.textContent = "Offline";
      tr.append(name, el("td", "", check(c.checksums[i])), el("td", "", row ? check(crc32(row)) : "—"), inputCell), body.append(tr);
    }), table.append(head, body), evidence.append(table), evidence;
  }
  function mountExam(container, onPass = () => {
  }) {
    let log2 = readExamLog(), saveWarning = !1;
    function savedPass(id) {
      return log2.some((entry) => entry.id === id && entry.type === "submission" && gradeExam(id, entry).passed);
    }
    let index = Math.max(0, caseIds.findIndex((id) => !savedPass(id))), choice2 = "", quarantine = [], status = null, everPassed = !1, panel = el("section", "bench bench-exam");
    container.replaceChildren(panel);
    function record2(entry) {
      log2.push(entry);
      try {
        localStorage.setItem(examStorage, JSON.stringify(log2));
      } catch {
        saveWarning = !0;
      }
    }
    function open(i) {
      index = i;
      let id = caseIds[index], prior = log2.filter((e) => e.id === id), latest = prior.at(-1), completed = prior.find((e) => e.type === "submission" && gradeExam(id, e).passed);
      choice2 = latest?.prediction || "", quarantine = latest?.quarantine ? [...latest.quarantine] : [], status = completed ? gradeExam(id, completed) : null, everPassed = !!completed, draw();
    }
    function draw(focusTarget) {
      let c = examCase(caseIds[index]), prior = log2.filter((e) => e.id === c.id), outcomes = el("div", "bench-actions");
      panel.replaceChildren(el("h3", "", "Case " + (index + 1) + " of 2 · " + c.title), el("p", "", c.ticket));
      let rack = el("div", "bench-exam-rack");
      c.observed.forEach((row, i) => {
        let item = el("div", "bench-small-drive" + (row ? "" : " bench-offline"));
        item.append(el("b", "", c.names[i]), el("small", "", row ? "Reads" : "Offline")), rack.append(item);
      }), panel.append(rack, el("p", "bench-caption", "D holds data. C holds check bytes. A readable drive may still return changed bytes.")), panel.append(el("h4", "", prior.length ? "Your prediction" : "Can you recover every data byte?"));
      for (let [id, label] of Object.entries(predictionLabels)) {
        let b = button2(label, () => {
          choice2 = id, status = null, record2({ id: c.id, type: "prediction", prediction: choice2, question: c.ticket }), draw("inspect");
        });
        b.setAttribute("aria-pressed", String(choice2 === id)), b.disabled = everPassed, outcomes.append(b);
      }
      if (panel.append(outcomes), prior.length) {
        let evidence = renderEvidence(c, quarantine, (i, selected) => {
          quarantine = quarantine.filter((x) => x !== i), selected && quarantine.push(i), status = null;
          let feedback2 = panel.querySelector(".bench-verdict");
          feedback2 && feedback2.replaceChildren();
        });
        evidence.tabIndex = -1, evidence.dataset.examFocus = "inspect", everPassed && evidence.querySelectorAll("input").forEach((input) => {
          input.disabled = !0;
        }), panel.append(evidence, el("h4", "", "Choose the release decision"));
        let actions = el("div", "bench-actions");
        for (let [action, label] of Object.entries(actionLabels)) {
          let b = button2(label, () => {
            let entry = { id: c.id, type: "submission", prediction: choice2, quarantine: [...quarantine], action, question: c.ticket };
            status = gradeExam(c.id, entry), everPassed = status.passed, record2(entry), draw("verdict"), everPassed && caseIds.every(savedPass) && onPass();
          }, "bench-button" + (action === "repair" ? " bench-primary" : ""));
          b.disabled = everPassed, actions.append(b);
        }
        panel.append(actions);
      }
      let verdict = el("div", "bench-verdict");
      if (verdict.tabIndex = -1, verdict.dataset.examFocus = "verdict", status && (verdict.append(message(status.feedback, !status.passed)), status.verified)) {
        let data2 = status.shards.slice(0, c.k).map((row) => String.fromCharCode(...row));
        verdict.append(el("p", "bench-equation", data2.join("   ")));
      }
      panel.append(verdict), everPassed && index === 0 && panel.append(button2("Open archive handoff", () => {
        open(1);
        let heading = panel.querySelector("h3");
        heading.tabIndex = -1, heading.focus();
      }, "bench-button bench-primary")), caseIds.every(savedPass) && (panel.append(message("Transfer exam passed. You released the verified invoice and held the incomplete archive.")), index === 1 && panel.append(button2("Review invoice restore", () => open(0))));
      let attempts2 = log2.filter((e) => e.id === c.id);
      if (attempts2.length) {
        let history = el("details", "bench-history");
        history.append(el("summary", "", "Your attempts (" + attempts2.length + ")"));
        let entries = el("ol");
        for (let entry of attempts2) {
          let guess = predictionLabels[entry.prediction], outcome = entry.type === "submission" ? gradeExam(c.id, entry) : null, names2 = entry.quarantine?.map((i) => c.names[i]).join(", "), line = outcome ? guess + " · Set aside " + (names2 || "none") + " · " + actionLabels[entry.action] + " · " + (outcome.passed ? "Passed" : "Revise") : "Prediction · " + guess;
          entries.append(el("li", "", line));
        }
        history.append(entries), panel.append(history);
      }
      saveWarning && panel.append(message("This browser could not save your attempts. They are available here until you leave this lesson.", !0)), focusTarget && panel.querySelector('[data-exam-focus="' + focusTarget + '"]')?.focus();
    }
    open(index);
  }

  // 3d-stage.js
  var TAU = Math.PI * 2, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp = (a, b, t) => a + (b - a) * t;
  function mat4Multiply(a, b) {
    let o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      let b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      o[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3, o[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3, o[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3, o[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return o;
  }
  function mat4Perspective(fovRad, aspect, near, far) {
    let f = 1 / Math.tan(fovRad / 2), nf = 1 / (near - far), o = new Float32Array(16);
    return o[0] = f / Math.max(0.1, aspect), o[5] = f, o[10] = (far + near) * nf, o[11] = -1, o[14] = 2 * far * near * nf, o;
  }
  function mat4LookAt(eye, target) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2], zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl, zy /= zl, zz /= zl;
    let xx = zz, xy = 0, xz = -zx, xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl, xz /= xl;
    let yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx, o = new Float32Array(16);
    return o[0] = xx, o[4] = xy, o[8] = xz, o[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]), o[1] = yx, o[5] = yy, o[9] = yz, o[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]), o[2] = zx, o[6] = zy, o[10] = zz, o[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]), o[15] = 1, o;
  }
  function mat4TRS(pos, rot, scale) {
    let [tx, ty, tz] = pos, [rx, ry, rz] = rot, [sx, sy, sz] = scale, cx = Math.cos(rx), sxr = Math.sin(rx), cy = Math.cos(ry), syr = Math.sin(ry), cz = Math.cos(rz), szr = Math.sin(rz), o = new Float32Array(16);
    return o[0] = cy * cz * sx, o[1] = cy * szr * sx, o[2] = -syr * sx, o[4] = (sxr * syr * cz - cx * szr) * sy, o[5] = (sxr * syr * szr + cx * cz) * sy, o[6] = sxr * cy * sy, o[8] = (cx * syr * cz + sxr * szr) * sz, o[9] = (cx * syr * szr - sxr * cz) * sz, o[10] = cx * cy * sz, o[12] = tx, o[13] = ty, o[14] = tz, o[15] = 1, o;
  }
  function projectPoint(vp, p, w, h) {
    let x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], z = vp[2] * p[0] + vp[6] * p[1] + vp[10] * p[2] + vp[14], pw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
    if (pw <= 0.05) return { sx: 0, sy: 0, z: -1, visible: !1 };
    let nx = x / pw, ny = y / pw;
    return { sx: (nx * 0.5 + 0.5) * w, sy: (1 - (ny * 0.5 + 0.5)) * h, z: z / pw, visible: nx >= -1.35 && nx <= 1.35 && ny >= -1.35 && ny <= 1.35 };
  }
  function buildBox() {
    let faces = [
      [[0, 0, 1], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]],
      [[0, 0, -1], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]],
      [[0, 1, 0], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]],
      [[0, -1, 0], [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]],
      [[1, 0, 0], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]],
      [[-1, 0, 0], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]]
    ], tri = [];
    for (let [n, a, b, c, d] of faces) for (let v of [a, b, c, a, c, d]) tri.push(...v, ...n);
    let corners = [
      [-0.5, -0.5, -0.5],
      [0.5, -0.5, -0.5],
      [0.5, 0.5, -0.5],
      [-0.5, 0.5, -0.5],
      [-0.5, -0.5, 0.5],
      [0.5, -0.5, 0.5],
      [0.5, 0.5, 0.5],
      [-0.5, 0.5, 0.5]
    ], wire = [];
    for (let [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]])
      wire.push(...corners[i], 0, 1, 0, ...corners[j], 0, 1, 0);
    return { tri: new Float32Array(tri), wire: new Float32Array(wire) };
  }
  function buildSphere(latBands = 12, lonBands = 18) {
    let pts = [];
    for (let lat = 0; lat <= latBands; lat++) {
      let t = lat * Math.PI / latBands, st = Math.sin(t), ct = Math.cos(t);
      for (let lon = 0; lon <= lonBands; lon++) {
        let p = lon * TAU / lonBands, x = Math.cos(p) * st, y = ct, z = Math.sin(p) * st;
        pts.push([x * 0.5, y * 0.5, z * 0.5, x, y, z]);
      }
    }
    let v = [], s = lonBands + 1;
    for (let lat = 0; lat < latBands; lat++)
      for (let lon = 0; lon < lonBands; lon++) {
        let a = pts[lat * s + lon], b = pts[(lat + 1) * s + lon], c = pts[(lat + 1) * s + lon + 1], d = pts[lat * s + lon + 1];
        v.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    return new Float32Array(v);
  }
  var VS = `
attribute vec3 aPos;
attribute vec3 aNorm;
uniform mat4 uModel;
uniform mat4 uVP;
varying vec3 vWP;
varying vec3 vWN;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWP = wp.xyz;
  vWN = mat3(uModel) * aNorm;
  gl_Position = uVP * wp;
}`, FS = `
precision mediump float;
uniform vec4 uColor;
uniform vec3 uEmissive;
uniform vec3 uEye;
uniform float uUnlit;
varying vec3 vWP;
varying vec3 vWN;
void main() {
  if (uUnlit > 0.5) { gl_FragColor = vec4(uColor.rgb + uEmissive, uColor.a); return; }
  vec3 N = normalize(vWN);
  vec3 V = normalize(uEye - vWP);
  vec3 L = normalize(vec3(5.0, 9.0, 6.0));
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 34.0) * 0.65;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6) * 0.45;
  vec3 col = uColor.rgb * (0.3 + 0.7 * diff) + vec3(0.95, 0.98, 1.0) * spec + (uColor.rgb + 0.3) * rim + uEmissive;
  gl_FragColor = vec4(col, uColor.a);
}`, BOX_CORNERS = [
    [-0.5, -0.5, -0.5],
    [0.5, -0.5, -0.5],
    [0.5, 0.5, -0.5],
    [-0.5, 0.5, -0.5],
    [-0.5, -0.5, 0.5],
    [0.5, -0.5, 0.5],
    [0.5, 0.5, 0.5],
    [-0.5, 0.5, 0.5]
  ], BOX_FACES = [
    [[4, 5, 6, 7], [0, 0, 1]],
    [[1, 0, 3, 2], [0, 0, -1]],
    [[3, 7, 6, 2], [0, 1, 0]],
    [[0, 1, 5, 4], [0, -1, 0]],
    [[5, 1, 2, 6], [1, 0, 0]],
    [[0, 4, 7, 3], [-1, 0, 0]]
  ], LIGHT = (() => {
    let l = Math.hypot(5, 9, 6);
    return [5 / l, 9 / l, 6 / l];
  })();
  function applyMat(m, p) {
    return [
      m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
      m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
      m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]
    ];
  }
  function rgba(c, k, a) {
    let ch = (v) => Math.round(clamp(v * k, 0, 1) * 255);
    return `rgba(${ch(c[0])},${ch(c[1])},${ch(c[2])},${a})`;
  }
  function paintFallback(ctx, draws, vp, w, h) {
    ctx.fillStyle = PAPER, ctx.fillRect(0, 0, w, h);
    let polys = [];
    for (let d of draws) {
      let a = d.color[3] ?? 1;
      if (d.mesh === "sphere") {
        let c = projectPoint(vp, d.pos, w, h), e = projectPoint(vp, [d.pos[0], d.pos[1] + d.scale[1] / 2, d.pos[2]], w, h);
        if (c.z < -1) continue;
        polys.push({ z: c.z, circle: [c.sx, c.sy, Math.max(1.5, Math.hypot(e.sx - c.sx, e.sy - c.sy))], fill: rgba(d.color, 1, a) });
        continue;
      }
      if (d.mesh !== "box" && d.mesh !== "boxWire") continue;
      let m = mat4TRS(d.pos, d.rot, d.scale), pts = BOX_CORNERS.map((p) => projectPoint(vp, applyMat(m, p), w, h));
      if (!pts.some((p) => p.z < -1))
        for (let [idx, n] of BOX_FACES) {
          let q = idx.map((i) => pts[i]);
          if ((q[1].sx - q[0].sx) * (q[2].sy - q[0].sy) - (q[1].sy - q[0].sy) * (q[2].sx - q[0].sx) > 0 && d.mesh === "box") continue;
          let wn = applyMat(m, n).map((v, i) => v - m[12 + i]), nl = Math.hypot(...wn) || 1, shade = d.unlit ? 1 : 0.35 + 0.65 * Math.max(0, (wn[0] * LIGHT[0] + wn[1] * LIGHT[1] + wn[2] * LIGHT[2]) / nl), z = d.under ? 1 / 0 : q.reduce((s, p) => s + p.z, 0) / 4;
          d.mesh === "boxWire" ? polys.push({ z, pts: q, stroke: rgba(d.color, 1, a) }) : polys.push({ z, pts: q, fill: rgba(d.color, shade, a) });
        }
    }
    polys.sort((p, q) => q.z - p.z);
    for (let p of polys) {
      if (ctx.beginPath(), p.circle) ctx.arc(p.circle[0], p.circle[1], p.circle[2], 0, TAU);
      else {
        ctx.moveTo(p.pts[0].sx, p.pts[0].sy);
        for (let v of p.pts.slice(1)) ctx.lineTo(v.sx, v.sy);
        ctx.closePath();
      }
      p.fill && (ctx.fillStyle = p.fill, ctx.fill()), p.stroke && (ctx.strokeStyle = p.stroke, ctx.lineWidth = 1, ctx.stroke());
    }
  }
  var PAPER = "#FAF8F4", PILL = "#ffffff", INK = "#1f2328", GAP = 6, EDGE = 8;
  function laneLayout(boxes, w, h, fromBottom) {
    let rows = [], placed = [];
    for (let b of [...boxes].sort((a, c) => a.ax - c.ax)) {
      let x = clamp(b.ax - b.bw / 2, EDGE, w - b.bw - EDGE), r = rows.findIndex((right) => x >= right + GAP);
      r < 0 && (r = rows.length, rows.push(-1 / 0));
      let y = fromBottom ? h - EDGE - b.bh - r * (b.bh + GAP) : EDGE + r * (b.bh + GAP);
      y < EDGE || y + b.bh > h - EDGE || (rows[r] = x + b.bw, placed.push({ ...b, x, y }));
    }
    return placed;
  }
  var overlaps = (r1, r2) => r1.x < r2.x + r2.bw + GAP && r1.x + r1.bw + GAP > r2.x && r1.y < r2.y + r2.bh + GAP && r1.y + r1.bh + GAP > r2.y;
  function nearLayout(boxes, placed, w, h) {
    let cands = [[0, 0]];
    for (let s = 1; s <= 8; s++) {
      let dy = s * (boxes[0]?.bh + GAP);
      cands.push([0, -dy], [0, dy]), s <= 4 && cands.push([-s * 30, -dy / 2], [s * 30, -dy / 2], [-s * 30, dy / 2], [s * 30, dy / 2]);
    }
    for (let b of boxes) {
      let free = cands.map(([ox, oy]) => ({ x: clamp(b.x + ox, EDGE, w - b.bw - EDGE), y: clamp(b.y + oy, EDGE, h - b.bh - EDGE), bw: b.bw, bh: b.bh })).find((c) => !placed.some((p) => overlaps(c, p)));
      free && placed.push({ ...b, x: free.x, y: free.y });
    }
    return placed;
  }
  function drawPill(hctx, lb, padX) {
    let cx = lb.x + lb.bw / 2, ey = lb.ay < lb.y ? lb.y : lb.ay > lb.y + lb.bh ? lb.y + lb.bh : lb.y + lb.bh / 2;
    Math.hypot(cx - lb.ax, ey - lb.ay) > 10 && (hctx.strokeStyle = lb.b, hctx.lineWidth = 1.2, hctx.beginPath(), hctx.moveTo(lb.ax, lb.ay), hctx.lineTo(cx, ey), hctx.stroke(), hctx.fillStyle = lb.b, hctx.beginPath(), hctx.arc(lb.ax, lb.ay, 2.5, 0, TAU), hctx.fill()), hctx.fillStyle = PILL, hctx.strokeStyle = lb.b, hctx.lineWidth = 1.5, hctx.beginPath(), hctx.roundRect ? hctx.roundRect(lb.x, lb.y, lb.bw, lb.bh, 6) : hctx.rect(lb.x, lb.y, lb.bw, lb.bh), hctx.fill(), hctx.stroke(), hctx.fillStyle = INK, hctx.fillText(lb.text, lb.x + padX, lb.y + lb.bh / 2 + 0.5, lb.bw - padX * 2);
  }
  function paintLabels(hctx, labels, vp, w, h) {
    let compact = w < 460;
    hctx.font = compact ? "700 10px Menlo, Consolas, monospace" : "700 11px Menlo, Consolas, monospace", hctx.textBaseline = "middle";
    let padX = compact ? 6 : 8, bh = compact ? 18 : 20, boxes = labels.map((lb) => ({ ...lb, pt: projectPoint(vp, lb.p, w, h) })).filter((x) => x.pt.visible).map((lb) => {
      let bw = Math.min(w - EDGE * 2, hctx.measureText(lb.text).width + padX * 2), ax = clamp(lb.pt.sx, 10, w - 10), ay = clamp(lb.pt.sy, 10, h - 10);
      return { ...lb, ax, ay, x: clamp(ax - bw / 2, EDGE, w - bw - EDGE), y: clamp(ay - bh / 2, EDGE, h - bh - EDGE), bw, bh };
    }), placed = [
      ...laneLayout(boxes.filter((b) => b.lane === "top"), w, h, !1),
      ...laneLayout(boxes.filter((b) => b.lane === "bottom"), w, h, !0)
    ].reduce((acc, b) => acc.some((p) => overlaps(b, p)) ? acc : [...acc, b], []), loose = boxes.filter((b) => !b.lane).sort((a, b) => a.ay - b.ay || a.ax - b.ax);
    nearLayout(loose, placed, w, h);
    for (let lb of placed) drawPill(hctx, lb, padX);
    return placed.length;
  }
  function initGl(gl) {
    let compile = (type, src) => {
      let s = gl.createShader(type);
      return gl.shaderSource(s, src), gl.compileShader(s), s;
    }, prog = gl.createProgram();
    if (gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)), gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS)), gl.linkProgram(prog), !gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    let loc = {};
    for (let a of ["aPos", "aNorm"]) loc[a] = gl.getAttribLocation(prog, a);
    for (let u of ["uModel", "uVP", "uColor", "uEmissive", "uEye", "uUnlit"]) loc[u] = gl.getUniformLocation(prog, u);
    let mk = (arr) => {
      let buf = gl.createBuffer();
      return gl.bindBuffer(gl.ARRAY_BUFFER, buf), gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW), { buf, count: arr.length / 6 };
    }, box = buildBox(), meshes = { box: mk(box.tri), boxWire: mk(box.wire), sphere: mk(buildSphere()) };
    return gl.enable(gl.DEPTH_TEST), gl.enable(gl.BLEND), { prog, loc, meshes };
  }
  function paintGl(gl, g, draws, vp, eye, canvas) {
    let { prog, loc, meshes } = g;
    gl.viewport(0, 0, canvas.width, canvas.height), gl.clearColor(0.98, 0.973, 0.957, 1), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.useProgram(prog), gl.uniformMatrix4fv(loc.uVP, !1, vp), gl.uniform3fv(loc.uEye, new Float32Array(eye));
    let pass = (items, mask, add2) => {
      gl.depthMask(mask), gl.blendFunc(gl.SRC_ALPHA, add2 ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      for (let d of items) {
        let m = meshes[d.mesh];
        gl.bindBuffer(gl.ARRAY_BUFFER, m.buf), gl.enableVertexAttribArray(loc.aPos), gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, !1, 24, 0), gl.enableVertexAttribArray(loc.aNorm), gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, !1, 24, 12), gl.uniformMatrix4fv(loc.uModel, !1, mat4TRS(d.pos, d.rot, d.scale)), gl.uniform4f(loc.uColor, d.color[0], d.color[1], d.color[2], d.color[3] ?? 1);
        let em = d.emissive || [0, 0, 0];
        gl.uniform3f(loc.uEmissive, em[0], em[1], em[2]), gl.uniform1f(loc.uUnlit, d.unlit ? 1 : 0), gl.drawArrays(d.mode === "lines" ? gl.LINES : gl.TRIANGLES, 0, m.count);
      }
    };
    pass(draws.filter((d) => !d.additive && (d.color[3] ?? 1) >= 0.99), !0, !1), pass(draws.filter((d) => d.additive || (d.color[3] ?? 1) < 0.99), !1, !1), gl.depthMask(!0);
  }
  function sceneApi() {
    let draws = [], labels = [];
    return {
      draws,
      labels,
      box: (pos, scale, color, o = {}) => draws.push({ mesh: "box", pos, rot: o.rot || [0, 0, 0], scale, color, ...o }),
      wire: (pos, scale, color, o = {}) => draws.push({ mesh: "boxWire", mode: "lines", pos, rot: [0, 0, 0], scale, color, unlit: !0, ...o }),
      sphere: (pos, r, color, o = {}) => draws.push({ mesh: "sphere", pos, rot: [0, 0, 0], scale: [r * 2, r * 2, r * 2], color, ...o }),
      label: (p, text, b, lane) => labels.push({ p, text, b, lane })
    };
  }
  function createStage(hostEl, cfg) {
    let el3 = (tag, cls, text) => {
      let n = document.createElement(tag);
      return cls && (n.className = cls), text && (n.textContent = text), n;
    }, P = cfg.prefix, wrap = el3("div", "ivy3d-wrap " + P + "-wrap"), viewport = el3("div", "ivy3d-viewport"), glCanvas = el3("canvas", "ivy3d-gl");
    glCanvas.setAttribute("role", "img"), glCanvas.setAttribute("aria-label", cfg.ariaLabel);
    let hudCanvas = el3("canvas", "ivy3d-hud");
    hudCanvas.setAttribute("aria-hidden", "true"), viewport.append(glCanvas, hudCanvas);
    let controls = el3("div", "ivy3d-bar");
    controls.setAttribute("role", "group"), controls.setAttribute("aria-label", cfg.ariaLabel + " controls");
    let viewBar = el3("div", "ivy3d-bar ivy3d-viewbar"), readout = el3("p", "ivy3d-readout");
    readout.setAttribute("aria-live", "polite"), wrap.append(viewport, controls, viewBar, readout), hostEl.append(wrap);
    let home = { ...cfg.cam, target: [...cfg.cam.target] }, cam = { ...home, target: [...home.target] }, goal = { ...home, target: [...home.target] }, state = { ...cfg.state }, playing = !(typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches), clock = 0, last = 0, ctlButtons = cfg.controls.map((c) => {
      let b = el3("button", "ivy3d-btn", c.label);
      return b.type = "button", b.addEventListener("click", () => {
        state = { ...state, ...c.apply(state) }, sync();
      }), controls.append(b), [b, c];
    }), playBtn = el3("button", "ivy3d-btn", playing ? "Pause" : "Play");
    playBtn.type = "button", playBtn.addEventListener("click", () => {
      playing = !playing, playBtn.textContent = playing ? "Pause" : "Play";
    });
    let resetBtn = el3("button", "ivy3d-btn", "Reset view");
    resetBtn.type = "button", resetBtn.addEventListener("click", () => {
      goal = { ...home, target: [...home.target] };
    });
    let hint = el3("span", "ivy3d-hint", "Drag to orbit · scroll to zoom");
    viewBar.append(playBtn, resetBtn, hint);
    function sync() {
      for (let [b, c] of ctlButtons) c.pressed && b.setAttribute("aria-pressed", String(!!c.pressed(state)));
      readout.textContent = cfg.describe(state);
    }
    sync();
    let gl = /[?&]renderer=2d(&|$)/.test(location.search) ? null : glCanvas.getContext("webgl", { antialias: !0, alpha: !1 }), g = gl ? initGl(gl) : null, fallbackCtx = g ? null : glCanvas.getContext("2d");
    wrap.dataset.renderer = g ? "webgl" : "canvas2d";
    let hctx = hudCanvas.getContext("2d"), dragging = !1, lx = 0, ly = 0;
    glCanvas.addEventListener("pointerdown", (ev) => {
      dragging = !0, lx = ev.clientX, ly = ev.clientY, glCanvas.setPointerCapture(ev.pointerId);
    }), glCanvas.addEventListener("pointermove", (ev) => {
      dragging && (goal.yaw -= (ev.clientX - lx) * 85e-4, goal.pitch = clamp(goal.pitch + (ev.clientY - ly) * 7e-3, 0.08, 1.45), lx = ev.clientX, ly = ev.clientY);
    });
    let end = () => {
      dragging = !1;
    };
    glCanvas.addEventListener("pointerup", end), glCanvas.addEventListener("pointercancel", end), glCanvas.addEventListener("wheel", (ev) => {
      ev.preventDefault(), goal.dist = clamp(goal.dist + ev.deltaY * 6e-3, home.dist * 0.55, home.dist * 1.6);
    }, { passive: !1 });
    let raf = 0, frame = (now) => {
      let dt = last ? Math.min(0.1, (now - last) / 1e3) : 0;
      last = now, playing && (clock += dt);
      let rect = viewport.getBoundingClientRect(), w = Math.max(240, Math.round(rect.width || 560)), h = Math.max(200, Math.round(rect.height || 300)), dpr = Math.min(2, window.devicePixelRatio || 1);
      (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) && (glCanvas.width = hudCanvas.width = Math.round(w * dpr), glCanvas.height = hudCanvas.height = Math.round(h * dpr)), cam.yaw = lerp(cam.yaw, goal.yaw, 0.12), cam.pitch = lerp(cam.pitch, goal.pitch, 0.12), cam.dist = lerp(cam.dist, goal.dist, 0.12);
      let cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), eye = [cam.target[0] + cam.dist * cp * Math.sin(cam.yaw), cam.target[1] + cam.dist * sp, cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)], fit = w / h < 1.25 ? 1.25 / (w / h) : 1, vp = mat4Multiply(mat4Perspective(Math.min(80, 40 * fit) * Math.PI / 180, w / h, 0.1, 80), mat4LookAt(eye, cam.target)), api = sceneApi(), next = cfg.scene(clock, state, api, playing ? dt : 0);
      next && (state = { ...state, ...next }), g ? paintGl(gl, g, api.draws, vp, eye, glCanvas) : fallbackCtx && (fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0), paintFallback(fallbackCtx, api.draws, vp, w, h)), hctx && (hctx.setTransform(dpr, 0, 0, dpr, 0, 0), hctx.clearRect(0, 0, w, h), wrap.dataset.labels = String(paintLabels(hctx, api.labels, vp, w, h)), wrap.dataset.labelsWanted = String(api.labels.length)), raf = requestAnimationFrame(frame);
    };
    return raf = requestAnimationFrame(frame), {
      element: wrap,
      get state() {
        return { ...state };
      },
      update(partial) {
        state = { ...state, ...partial }, sync();
      },
      destroy() {
        raf && cancelAnimationFrame(raf), raf = 0, wrap.remove();
      }
    };
  }
  var K = 4, M = 2, NAMES = ["D0", "D1", "D2", "D3", "P", "Q"], DATA = ["Phot", "o of", " a c", "at!!"].map((s) => Array.from(s, (ch) => ch.charCodeAt(0))), SHARDS = encode(DATA, M).map((row) => Array.from(row)), hex3 = (v) => "0x" + v.toString(16).padStart(2, "0").toUpperCase(), COL = {
    data: [0.23, 0.51, 0.96],
    check: [0.92, 0.58, 0.06],
    ok: [0.06, 0.72, 0.51],
    bad: [0.88, 0.17, 0.18],
    deck: [0.86, 0.84, 0.8],
    ghost: [0.55, 0.6, 0.68]
  }, CSS = { data: "#2563eb", check: "#d97706", ok: "#059669", bad: "#dc2626" };
  function rebuildPlan(down) {
    let shards = SHARDS.map((row, i) => down.includes(i) ? null : row);
    try {
      let r = recover(shards, K, M);
      return { ok: !0, selected: r.selected, rebuilt: r.shards.map((row) => Array.from(row)) };
    } catch (err) {
      return { ok: !1, error: err.message };
    }
  }
  function toggle(i) {
    return (s) => {
      let down = s.down.includes(i) ? s.down.filter((x) => x !== i) : [...s.down, i].sort();
      return { down, plan: rebuildPlan(down), since: 0 };
    };
  }
  function drawRack(t, s, api, dt) {
    let since = s.since + dt, grow = clamp(since / 1.6, 0, 1), { plan } = s;
    api.box([0, -1.45, 0], [10.2, 0.14, 2.6], [...COL.deck, 1], { under: !0 }), api.wire([0, -1.38, 0], [10.25, 0.02, 2.65], [0.55, 0.52, 0.47, 0.6]);
    for (let i = 0; i < K + M; i++) {
      let x = -3.75 + i * 1.5, base = i < K ? COL.data : COL.check, lost = s.down.includes(i), frame = lost ? plan.ok ? COL.ok : COL.bad : base;
      api.wire([x, 0, 0], [1.16, 2.6, 1.3], [...frame, 0.95]), lost || api.box([x, 0, 0], [1.08, 2.52, 1.22], [0.93, 0.92, 0.89, 1]);
      for (let r = 0; r < 4; r++) {
        let y = -0.85 + r * 0.58;
        if (!lost) {
          api.box([x, y, 0.02], [0.9, 0.34, 1.26], [...base, 1]);
          continue;
        }
        if (!plan.ok) {
          api.box([x, y, 0], [0.9, 0.34, 1.2], [...COL.bad, 0.25 + 0.15 * Math.sin(t * 6)], { additive: !0 });
          continue;
        }
        let k = clamp(grow * 4 - r, 0, 1);
        k > 0 ? api.box([x, y, 0], [0.9 * k, 0.34, 1.2 * k], [...COL.ok, 0.9], { emissive: [0.02, 0.3, 0.15] }) : api.wire([x, y, 0], [0.9, 0.34, 1.2], [...COL.ghost, 0.6]);
      }
      let shown = lost && plan.ok ? plan.rebuilt[i][0] : SHARDS[i][0], text = NAMES[i] + " " + hex3(shown), color = i < K ? CSS.data : CSS.check;
      lost && (text = plan.ok ? NAMES[i] + " rebuilt " + hex3(shown) : NAMES[i] + " lost", color = plan.ok ? CSS.ok : CSS.bad), api.label([x, 1.32, 0], text, color, "top");
    }
    if (plan.ok && s.down.length)
      for (let src of plan.selected)
        for (let dst of s.down)
          for (let j = 0; j < 3; j++) {
            let ph = (t * 0.9 + j / 3 + src * 0.07) % 1, x = lerp(-3.75 + src * 1.5, -3.75 + dst * 1.5, ph);
            api.sphere([x, 1.45 + Math.sin(ph * Math.PI) * 0.35, 0.75], 0.07, [...COL.ok, 1], { emissive: [0.05, 0.3, 0.15] });
          }
    return plan.ok ? s.down.length ? api.label([0, -1.2, 1.4], `Solved from ${plan.selected.map((i) => NAMES[i]).join(" ")}`, CSS.ok, "bottom") : api.label([0, -1.2, 1.4], "All 6 drives read · pull any 2", CSS.data, "bottom") : api.label([0, -1.2, 1.4], `${s.down.length} lost, only 2 checks: unrecoverable`, CSS.bad, "bottom"), { since };
  }
  function mountErasure3dStage(hostEl, opts = {}) {
    let down = opts.down || [];
    return createStage(hostEl, {
      prefix: "ec3d",
      ariaLabel: "3D drive rack: four data drives D0 to D3 and two check drives P and Q",
      cam: { yaw: 0.32, pitch: 0.3, dist: 10.5, target: [0, 0.35, 0] },
      state: { down, plan: rebuildPlan(down), since: 0 },
      controls: [
        ...NAMES.map((n, i) => ({ label: "Pull " + n, pressed: (s) => s.down.includes(i), apply: toggle(i) })),
        { label: "Put all back", apply: () => ({ down: [], plan: rebuildPlan([]), since: 0 }) }
      ],
      scene: drawRack,
      describe(s) {
        let lost = s.down.map((i) => NAMES[i]);
        return lost.length ? s.plan.ok ? `${lost.join(" and ")} offline. Any four surviving drives give four equations for four unknowns, so ${lost.join(" and ")} ${lost.length === 1 ? "is" : "are"} rebuilt byte for byte from ${s.plan.selected.map((i) => NAMES[i]).join(", ")}.` : `${lost.join(", ")} are offline. Three unknowns and only two check sums: the missing pieces cannot be worked out, so the photo is lost.` : "All six drives read. The photo is split across D0 to D3, and P and Q hold two different check sums of those four. Pull drives to see what can be rebuilt.";
      }
    });
  }

  // <stdin>
  var stage3d = null;
  function mountRack(parent, opts) {
    let host = el2("div");
    parent.append(host), stage3d = mountErasure3dStage(host, opts);
  }
  var main = document.querySelector("main"), nav = document.querySelector("#lesson-list"), toggle2 = document.querySelector("#outline-toggle"), key = "ftl.storage-repair.attempts.v1", svgNS = "http://www.w3.org/2000/svg", attempts = [], saveIssue = "";
  try {
    let saved = JSON.parse(localStorage.getItem(key) ?? "[]");
    Array.isArray(saved) && (attempts = saved.filter((a) => a && Number.isInteger(a.lesson) && a.lesson >= 1 && a.lesson <= 8));
  } catch {
    saveIssue = "Progress is available for this visit only.";
  }
  function el2(tag, content, cls) {
    let item = document.createElement(tag);
    return cls && (item.className = cls), content !== void 0 && (item.textContent = content), item;
  }
  function elHtml(tag, html, cls) {
    let item = document.createElement(tag);
    return cls && (item.className = cls), html !== void 0 && (item.innerHTML = html), item;
  }
  function svgEl(tag, attrs = {}, text) {
    let node2 = document.createElementNS(svgNS, tag);
    for (let [k, v] of Object.entries(attrs)) node2.setAttribute(k, v);
    return text !== void 0 && (node2.textContent = text), node2;
  }
  function link(label, href, cls) {
    let a = el2("a", label, cls);
    return a.href = href, a;
  }
  var num = (n) => String(n).padStart(2, "0");
  function successful(i) {
    let l = lessons[i - 1];
    return attempts.some((a) => a.lesson === i && (i === 8 ? a.examPassed : a.question === l.prompt && a.answer === l.choices[l.correct]));
  }
  function record(entry) {
    attempts.push(entry);
    try {
      localStorage.setItem(key, JSON.stringify(attempts));
    } catch {
      saveIssue = "Your browser could not save this attempt. It is still available for this visit.";
    }
  }
  function outline(current) {
    nav.replaceChildren();
    let segments = document.querySelector("#segments");
    segments.replaceChildren();
    let startLink = link("", "#start-here", "lesson-link");
    current === -1 && startLink.setAttribute("aria-current", "step"), startLink.append(el2("span", "00", "lesson-number"), el2("span", startHere.navLabel)), nav.append(startLink);
    let completed = 0;
    lessons.forEach((l, i) => {
      let done = successful(i + 1), a = link("", "#lesson-" + (i + 1), "lesson-link");
      done && completed++, i + 1 === current && a.setAttribute("aria-current", "step"), a.append(el2("span", done ? "✓" : num(i + 1), "lesson-number"), el2("span", l.short)), done && a.setAttribute("aria-label", "Lesson " + (i + 1) + ", " + l.short + ", passed"), nav.append(a), segments.append(el2("i", void 0, done ? "filled" : ""));
    }), document.querySelector("#progress-label").textContent = completed + " / 8";
  }
  function openMenu(open) {
    nav.classList.toggle("expanded", open), toggle2.setAttribute("aria-expanded", String(open)), toggle2.firstChild.textContent = open ? "Hide lessons " : "Show lessons ";
  }
  toggle2.addEventListener("click", () => openMenu(toggle2.getAttribute("aria-expanded") === "false"));
  nav.addEventListener("click", () => openMenu(!1));
  var sourceLines = [
    ["Build the stripe", `const data = [0x31, 0x52, 0x63].map(n => Uint8Array.of(n));
const stripe = encode(data, 1, "xor");
stripe[0] = null;
const repaired = recover(stripe, 3, 1, "xor");`],
    ["Compare two check recipes", `const p = add(a, b);
const copy = p;
const q = add(a, mul(2, b));`],
    ["Multiply two nonzero bytes", `const step = (log(a) + log(b)) % 255;
const product = exp(step);`],
    ["Build an encoding matrix", `const rows = generator(4, 2, "cauchy");
const survivorRows = [0, 2, 4, 5].map(i => rows[i]);
const decoder = invert(survivorRows);`],
    ["Locate one changed data byte", `const { p, q } = syndromes(read, 3);
const weight = mul(q[0], inv(p[0]));
const drive = [1, 2, 4].indexOf(weight);
const restoredByte = add(read[drive][0], p[0]);`],
    ["Inspect the inverse", `const repair = recover([null, null, p, q], 2, 2, "raid6", true);
const moves = repair.steps;
const restored = repair.shards.slice(0, 2);`],
    ["Rebuild from verified inputs", `const bad = verify(read, savedChecks);
const safe = read.map((s, i) => bad.includes(i) ? null : s);
const { shards } = recover(safe, 2, 2, "raid6");
const matches = verify(shards, savedChecks).length === 0;`]
  ];
  function figure(l, n) {
    let fig = el2("figure", void 0, "plate"), bar = el2("div", void 0, "plate-head");
    bar.append(el2("strong", l.plate), el2("span", "FIG. " + num(n)));
    let img = el2("img");
    return img.src = "figures/" + n + ".svg", img.alt = l.caption, img.width = 660, img.height = 210, fig.append(bar, img, el2("figcaption", l.caption)), fig;
  }
  function workedDiagram(n) {
    let pic = svgEl("svg", { viewBox: "0 0 640 150", role: "img", "aria-label": "Worked example diagram for lesson " + n });
    return n === 1 ? pic.append(
      svgEl("text", { x: 18, y: 24, class: "svg-lbl" }, "RAID-5 Stripe: A=??, B=??, C=63, P=00 -> A XOR B = 63"),
      svgEl("rect", { x: 18, y: 40, width: 136, height: 54, rx: 5, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svgEl("text", { x: 86, y: 72, "text-anchor": "middle", class: "svg-lbl bad" }, "A = ?? (dead)"),
      svgEl("rect", { x: 172, y: 40, width: 136, height: 54, rx: 5, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svgEl("text", { x: 240, y: 72, "text-anchor": "middle", class: "svg-lbl bad" }, "B = ?? (URE)"),
      svgEl("rect", { x: 326, y: 40, width: 136, height: 54, rx: 5, fill: "#eef6ef", stroke: "#215749" }),
      svgEl("text", { x: 394, y: 72, "text-anchor": "middle", class: "svg-lbl ok" }, "C = 0x63"),
      svgEl("rect", { x: 480, y: 40, width: 142, height: 54, rx: 5, fill: "#eef4ff", stroke: "#1d4ed8" }),
      svgEl("text", { x: 551, y: 72, "text-anchor": "middle", class: "svg-lbl cobalt" }, "P = 0x00"),
      svgEl("text", { x: 18, y: 126, class: "svg-lbl muted" }, "Both (31, 52) and (00, 63) give A XOR B = 63 -> 1 check cannot solve 2 unknowns.")
    ) : n === 2 ? pic.append(
      svgEl("text", { x: 18, y: 24, class: "svg-lbl" }, "Identical P' Sees a Tie (03 == 03); Weighted Q Breaks It (05 != 06)"),
      svgEl("rect", { x: 18, y: 40, width: 290, height: 64, rx: 5, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svgEl("text", { x: 32, y: 64, class: "svg-lbl mono" }, "Pair (01, 02): P = 03, P' = 03"),
      svgEl("text", { x: 32, y: 88, class: "svg-lbl ok" }, "Weighted Q = 01 XOR (2x02) = 05"),
      svgEl("rect", { x: 332, y: 40, width: 290, height: 64, rx: 5, fill: "#eef6ef", stroke: "#215749" }),
      svgEl("text", { x: 346, y: 64, class: "svg-lbl mono" }, "Pair (00, 03): P = 03, P' = 03"),
      svgEl("text", { x: 346, y: 88, class: "svg-lbl cobalt" }, "Weighted Q = 00 XOR (2x03) = 06"),
      svgEl("text", { x: 18, y: 132, class: "svg-lbl muted" }, "Giving B a weight of 2 in Q turns 1 equation into 2 independent equations.")
    ) : n === 3 ? pic.append(
      svgEl("text", { x: 18, y: 24, class: "svg-lbl" }, "GF(256) Overflow Fold: Shift 0x80 Left 1 Bit -> 0x100 XOR 0x11D = 0x1D"),
      svgEl("rect", { x: 18, y: 42, width: 186, height: 52, rx: 5, fill: "#eef4ff", stroke: "#1d4ed8" }),
      svgEl("text", { x: 111, y: 73, "text-anchor": "middle", class: "svg-lbl mono" }, "0x80 shift << 1 = 0x100"),
      svgEl("rect", { x: 220, y: 42, width: 196, height: 52, rx: 5, fill: "#fef3c7", stroke: "#b45309" }),
      svgEl("text", { x: 318, y: 73, "text-anchor": "middle", class: "svg-lbl mono" }, "XOR 0x11D (9-bit rule)"),
      svgEl("rect", { x: 432, y: 42, width: 190, height: 52, rx: 5, fill: "#eef6ef", stroke: "#215749" }),
      svgEl("text", { x: 527, y: 73, "text-anchor": "middle", class: "svg-lbl ok" }, "= 0x1D (8 bits!)"),
      svgEl("text", { x: 18, y: 126, class: "svg-lbl muted" }, "All 255 nonzero bytes form 1 loop: log(0x80)=7, +1 mod 255 = 8 -> exp(8)=0x1D.")
    ) : n === 4 ? pic.append(
      svgEl("text", { x: 18, y: 24, class: "svg-lbl" }, "4+2 Systematic Code: Any 4 Surviving Rows Invert to Rebuild D0..D3"),
      svgEl("rect", { x: 18, y: 40, width: 280, height: 66, rx: 5, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svgEl("text", { x: 32, y: 65, class: "svg-lbl bad" }, "Lost: D0 and D2"),
      svgEl("text", { x: 32, y: 89, class: "svg-lbl muted" }, "Survivors: [D1, D3, C0, C1] (4 rows)"),
      svgEl("rect", { x: 324, y: 40, width: 298, height: 66, rx: 5, fill: "#eef6ef", stroke: "#215749" }),
      svgEl("text", { x: 338, y: 65, class: "svg-lbl ok" }, "Invert 4x4 sub-matrix in GF(256)"),
      svgEl("text", { x: 338, y: 89, class: "svg-lbl mono" }, "Inverse x [D1, D3, C0, C1] = D0..D3"),
      svgEl("text", { x: 18, y: 132, class: "svg-lbl muted" }, "Vandermonde and Cauchy guarantee every k x k survivor square is invertible.")
    ) : n === 5 ? pic.append(
      svgEl("text", { x: 18, y: 24, class: "svg-lbl" }, "Bit-Rot GPS: dP = 0x03, dQ = 0x06 -> dQ / dP = 0x02 (Drive B)"),
      svgEl("rect", { x: 18, y: 40, width: 190, height: 56, rx: 5, fill: "#eef4ff", stroke: "#1d4ed8" }),
      svgEl("text", { x: 113, y: 73, "text-anchor": "middle", class: "svg-lbl mono" }, "dP = 0x03 (delta)"),
      svgEl("rect", { x: 226, y: 40, width: 190, height: 56, rx: 5, fill: "#fef3c7", stroke: "#b45309" }),
      svgEl("text", { x: 321, y: 73, "text-anchor": "middle", class: "svg-lbl mono" }, "dQ = 2 x 03 = 06"),
      svgEl("rect", { x: 434, y: 40, width: 188, height: 56, rx: 5, fill: "#eef6ef", stroke: "#215749" }),
      svgEl("text", { x: 528, y: 73, "text-anchor": "middle", class: "svg-lbl ok" }, "06 / 03 = 2 (Drive B)"),
      svgEl("text", { x: 18, y: 126, class: "svg-lbl muted" }, "Drive weights [1, 2, 4] let Q / P pinpoint the exact modified drive.")
    ) : n === 6 ? pic.append(
      svgEl("text", { x: 18, y: 24, class: "svg-lbl" }, "Gaussian Elimination: Reduce Left [1 1; 1 2] -> Identity, Read Inverse on Right"),
      svgEl("rect", { x: 18, y: 40, width: 180, height: 64, rx: 5, fill: "#fff", stroke: "#d5d6c9" }),
      svgEl("text", { x: 108, y: 65, "text-anchor": "middle", class: "svg-lbl mono" }, "1 1 | 1 0"),
      svgEl("text", { x: 108, y: 89, "text-anchor": "middle", class: "svg-lbl mono" }, "1 2 | 0 1"),
      svgEl("rect", { x: 220, y: 40, width: 190, height: 64, rx: 5, fill: "#fef3c7", stroke: "#b45309" }),
      svgEl("text", { x: 315, y: 65, "text-anchor": "middle", class: "svg-lbl mono" }, "R2 <- R2 XOR R1"),
      svgEl("text", { x: 315, y: 89, "text-anchor": "middle", class: "svg-lbl mono" }, "0 3 | 1 1"),
      svgEl("rect", { x: 432, y: 40, width: 190, height: 64, rx: 5, fill: "#eef6ef", stroke: "#215749" }),
      svgEl("text", { x: 527, y: 65, "text-anchor": "middle", class: "svg-lbl ok" }, "1 0 | F7 F6"),
      svgEl("text", { x: 527, y: 89, "text-anchor": "middle", class: "svg-lbl ok" }, "0 1 | F6 F6"),
      svgEl("text", { x: 18, y: 132, class: "svg-lbl muted" }, "Multiply [F7 F6; F6 F6] by [P, Q] to reconstruct A and B byte-for-byte.")
    ) : n === 7 ? pic.append(
      svgEl("text", { x: 18, y: 24, class: "svg-lbl" }, "Parity Blind Spot vs. CRC-32 Per-Shard Fingerprint"),
      svgEl("rect", { x: 18, y: 40, width: 290, height: 64, rx: 5, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svgEl("text", { x: 32, y: 64, class: "svg-lbl bad" }, "Two +0x01 flips cancel in XOR P"),
      svgEl("text", { x: 32, y: 88, class: "svg-lbl muted" }, 'Parity scrub says: "OK" (WRONG!)'),
      svgEl("rect", { x: 332, y: 40, width: 290, height: 64, rx: 5, fill: "#eef6ef", stroke: "#215749" }),
      svgEl("text", { x: 346, y: 64, class: "svg-lbl ok" }, "CRC-32 catches BOTH bad shards"),
      svgEl("text", { x: 346, y: 88, class: "svg-lbl ok" }, "Quarantine both -> rebuild cleanly"),
      svgEl("text", { x: 18, y: 132, class: "svg-lbl muted" }, "Verify every shard with CRC-32 before feeding it into a matrix rebuild.")
    ) : pic.append(
      svgEl("text", { x: 18, y: 24, class: "svg-lbl" }, "Sign-Off Triage Rule for (k=6, m=3): Need >= 6 Verified Shards"),
      svgEl("rect", { x: 18, y: 40, width: 290, height: 64, rx: 5, fill: "#eef6ef", stroke: "#215749" }),
      svgEl("text", { x: 32, y: 64, class: "svg-lbl ok" }, "Case A: 2 offline + 1 bad CRC = 6 ok"),
      svgEl("text", { x: 32, y: 88, class: "svg-lbl ok" }, "Quarantine 1 -> Rebuild & Verify!"),
      svgEl("rect", { x: 332, y: 40, width: 290, height: 64, rx: 5, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svgEl("text", { x: 346, y: 64, class: "svg-lbl bad" }, "Case B: 3 offline + 1 bad CRC = 5 ok"),
      svgEl("text", { x: 346, y: 88, class: "svg-lbl bad" }, "5 < 6 -> Hold Release!"),
      svgEl("text", { x: 18, y: 132, class: "svg-lbl muted" }, "Never release bytes that fail their saved CRC-32 fingerprints.")
    ), pic;
  }
  function feedback(l, n, entry, region) {
    let correct = entry.answer === l.choices[l.correct];
    region.replaceChildren();
    let summary = el2("div", void 0, correct ? "feedback" : "feedback revisit");
    summary.append(el2("p", correct ? "Prediction confirmed" : "Compare your prediction", "eyebrow"), el2("h3", l.finding), el2("p", l.detail)), correct || summary.append(el2("p", "Use the interactive lab above to test this case, then update your prediction."));
    let method = el2("section", void 0, "method");
    method.append(el2("h2", "How the repair works"), el2("p", l.principle));
    let details = el2("details", void 0, "code-detail");
    details.append(el2("summary", "See the JavaScript"), el2("pre", sourceLines[n - 1][1]), link("Read the complete engine ↗", "rs-engine.js"));
    let history = el2("details", void 0, "code-detail");
    history.append(el2("summary", "Prediction history"));
    let list = el2("ol");
    for (let a of attempts.filter((x) => x.lesson === n && x.question === l.prompt)) list.append(el2("li", a.answer));
    history.append(list), region.append(summary, method, details, history), saveIssue && region.append(el2("p", saveIssue));
  }
  function quiz(l, n) {
    let box = el2("section", void 0, "quiz");
    box.append(el2("p", "4 · Make a prediction", "eyebrow"));
    let form = el2("form"), fieldset = el2("fieldset"), legend = el2("legend", l.prompt), send = el2("button", "Check prediction →", "primary");
    send.type = "submit", send.disabled = !0;
    let log2 = attempts.filter((a) => a.lesson === n && a.question === l.prompt), prior = log2.at(-1);
    fieldset.append(legend);
    let picked = prior?.answer;
    for (let [i, answer] of l.choices.entries()) {
      let label = el2("label", void 0, "option"), radio = el2("input");
      radio.type = "radio", radio.name = "prediction", radio.value = String(i), radio.checked = picked === answer, radio.addEventListener("change", () => {
        picked = answer, send.disabled = !1;
      }), label.append(radio, el2("span", answer)), fieldset.append(label);
    }
    form.append(fieldset, send), box.append(form);
    let region = el2("div");
    return region.tabIndex = -1, form.addEventListener("submit", (e) => {
      if (e.preventDefault(), !l.choices.includes(picked)) return;
      let entry = { lesson: n, question: l.prompt, answer: picked };
      record(entry), outline(n), feedback(l, n, entry, region), send.disabled = !0, region.focus();
    }), prior && feedback(l, n, prior, region), [box, region];
  }
  function renderStartHere() {
    outline(-1), openMenu(!1), main.replaceChildren();
    let modeId = "rs", compareFigure = el2("figure", void 0, "drive-figure"), compareCaption = el2("figcaption", void 0, "drive-caption"), compareGrid = el2("div", void 0, "drive-grid"), compareNote = el2("p", void 0, "drive-note");
    compareFigure.append(compareCaption, compareGrid, compareNote);
    let modeVerdict = el2("div", void 0, "primer-verdict"), toggleGroup = el2("div", void 0, "primer-toggles");
    toggleGroup.setAttribute("role", "group"), toggleGroup.setAttribute("aria-label", "Storage strategy");
    let buttons = startHere.modes.map((m) => {
      let b = el2("button", m.label, "minor");
      return b.type = "button", b.addEventListener("click", () => {
        modeId = m.id, drawCompare();
      }), [m.id, b];
    });
    toggleGroup.append(...buttons.map(([, b]) => b));
    function driveCell([name, status, tone]) {
      let cell = el2("div", void 0, "drive-cell " + tone);
      return cell.append(el2("strong", name), el2("span", status)), cell;
    }
    function drawCompare() {
      for (let [id, b] of buttons) b.setAttribute("aria-pressed", String(id === modeId));
      let m = startHere.modes.find((x) => x.id === modeId);
      compareCaption.textContent = m.diagram.caption, compareGrid.replaceChildren(...m.diagram.cells.map(driveCell)), compareNote.textContent = m.diagram.note, compareNote.className = "drive-note " + m.diagram.noteTone, modeVerdict.replaceChildren(
        el2("p", "Extra space: " + m.overhead + " · Survives: " + m.survives, "primer-stats"),
        el2("p", m.verdict)
      );
    }
    drawCompare();
    let part1 = el2("section", void 0, "primer-section");
    part1.append(
      el2("p", "Part 1 · Cost versus safety", "eyebrow"),
      el2("h2", "Copies or Check Drives?"),
      compareFigure,
      toggleGroup,
      modeVerdict
    );
    let part2 = el2("section", void 0, "primer-section"), ureSvg = svgEl("svg", { viewBox: "0 0 640 110", role: "img", "aria-label": "20 TB drive rebuild hitting an unreadable sector mid-copy" });
    ureSvg.append(
      svgEl("text", { x: 18, y: 24, class: "svg-lbl" }, "Rebuilding a dead 20 TB drive: one unreadable block at 12 TB"),
      svgEl("rect", { x: 18, y: 40, width: 604, height: 26, rx: 4, fill: "#eef6ef", stroke: "#215749" }),
      svgEl("rect", { x: 396, y: 40, width: 28, height: 26, fill: "#8a1c1c" }),
      svgEl("text", { x: 410, y: 86, "text-anchor": "middle", class: "svg-lbl bad" }, "Unreadable block (URE) at 12 TB"),
      svgEl("text", { x: 18, y: 86, class: "svg-lbl muted" }, "0 TB read"),
      svgEl("text", { x: 622, y: 86, "text-anchor": "end", class: "svg-lbl muted" }, "20 TB")
    ), part2.append(
      el2("p", "Part 2 · Why Big Drives Need Second Math Checks", "eyebrow"),
      el2("h2", "Why 20 TB Drives Hit Silent Read Errors During Rebuilds"),
      el2("p", startHere.ureNote),
      ureSvg
    );
    let part3 = el2("section", void 0, "primer-section"), glossary = el2("div", void 0, "primer-grid");
    for (let g of startHere.glossary) {
      let card = el2("div", void 0, "primer-card");
      card.append(el2("strong", g.term), el2("p", g.desc)), glossary.append(card);
    }
    let cta = link("Start Lesson 1: Can this file be rebuilt? →", "#lesson-1", "primary cta-link");
    part3.append(
      el2("p", "Part 3 · Plain-English Glossary", "eyebrow"),
      el2("h2", "Four Words You Will See in Lesson 1"),
      glossary,
      el2("div", void 0, "cta-row")
    ), part3.lastChild.append(cta), main.append(
      el2("p", "Start Here · 3-Minute Visual Primer", "eyebrow location"),
      el2("h1", startHere.title),
      el2("p", startHere.subtitle, "lede"),
      part1,
      part2,
      part3,
      el2("p", startHere.names, "lede-names")
    );
  }
  function render(focus = !1) {
    stage3d && (stage3d.destroy(), stage3d = null);
    let match = /^#lesson-([1-8])$/.exec(location.hash), sim = location.hash === "#simulator", start = location.hash === "" || location.hash === "#start-here";
    if (sim) {
      outline(0), openMenu(!1), main.replaceChildren(), main.append(el2("p", "Open workbench", "eyebrow"), el2("h1", "Shard-drop simulator"), el2("p", "A shard is one drive’s piece of a file. Take a drive offline, make one block unreadable or flip a switch in a readable byte. See which parts you can recover.", "lede")), mountRack(main, { down: [] });
      let holder = el2("div");
      main.append(holder), mountSimulator(holder), main.append(link("← Return to lessons", "#lesson-" + lastLesson, "backlink"));
    } else if (start || !match)
      renderStartHere();
    else {
      let n = Number(match[1]), l = lessons[n - 1];
      lastLesson = n, outline(n), openMenu(!1), main.replaceChildren(), main.append(el2("p", "Lesson " + num(n) + " / 08", "eyebrow location"), el2("h1", l.title), el2("p", l.intro, "lede"));
      let teachBox = el2("section", void 0, "teach-card");
      teachBox.append(el2("p", "1 · The Big Idea (Zero Undefined Terms)", "eyebrow"));
      for (let p of l.teach) teachBox.append(elHtml("p", p));
      if (main.append(teachBox), n === 1) {
        let rack = el2("section", void 0, "teach-card");
        rack.append(el2("p", "Drive rack in 3D: pull up to two drives", "eyebrow"), el2("p", "This lesson’s idea of three data drives plus one check drive scales up here to four data drives (D0 to D3) plus two check drives (P and Q), so any two drives can fail. Pull any two drives and the survivors rebuild them; pull a third and the photo is gone. The lesson below asks why a single check drive is not enough.")), mountRack(rack, { down: [] }), main.append(rack);
      }
      let workedBox = el2("section", void 0, "worked-card");
      workedBox.append(el2("p", "2 · Worked Step-by-Step Example", "eyebrow"), workedDiagram(n), el2("h2", l.workedExample.title));
      let wList = el2("ol", void 0, "worked-steps");
      for (let s of l.workedExample.steps) wList.append(elHtml("li", s));
      if (workedBox.append(wList, elHtml("p", "<strong>Result:</strong> " + l.workedExample.result, "worked-result")), main.append(workedBox), n < 8) {
        main.append(figure(l, n));
        let explore = el2("section", void 0, "experiment");
        explore.append(el2("p", "3 · Explore Live Before Predicting", "eyebrow"), el2("h2", sourceLines[n - 1][0]), el2("p", l.task)), l.worked && explore.append(el2("pre", l.worked, "readout")), mountExperiment(explore, n), main.append(explore), main.append(...quiz(l, n));
      } else {
        main.append(figure(l, n));
        let holder = el2("div");
        main.append(holder), mountExam(holder, () => {
          successful(8) || record({ lesson: 8, examPassed: !0 }), outline(8);
        });
      }
      let foot = el2("div", void 0, "steps-nav");
      n === 1 ? foot.append(link("← Back to Start Here", "#start-here")) : foot.append(link("← Previous lesson", "#lesson-" + (n - 1))), n < 8 ? foot.append(link("Next lesson →", "#lesson-" + (n + 1), "next")) : foot.append(link("Open simulator →", "#simulator", "next")), main.append(foot);
    }
    focus && (main.focus({ preventScroll: !0 }), window.scrollTo(0, 0));
  }
  var lastLesson = 1;
  window.addEventListener("hashchange", () => {
    location.hash !== "#workspace" && render(!0);
  });
  render();
})();
