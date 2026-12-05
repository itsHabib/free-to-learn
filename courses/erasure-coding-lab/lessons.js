// From-zero visual primer + 8 progressive Erasure-Coding & RAID-6 lessons.
export const startHere = {
  navLabel: 'Start Here: What & Why',
  title: 'Lose Two Drives, Keep Every File',
  subtitle: 'A big website keeps its files on hard drives, and hard drives die. Three full copies of every file are safe but triple the bill. The cheaper trick adds two check slices worked out from the data, so survivors rebuild any two dead drives.',
  names: 'Engineers’ names for these parts: a slice is a shard, and a check slice is parity. A group of drives that shares the work is a RAID; RAID-5 keeps one check drive and RAID-6 keeps two. Large cloud stores, such as Amazon S3, use the same idea.',
  modes: [
    {
      id: '3x',
      label: 'Three full copies',
      overhead: '200% (3 drives of space for every drive of files)',
      survives: 'Up to 2 dead drives',
      verdict: 'Safe and simple, but expensive at cloud scale: two of every three drives you buy hold duplicate copies.',
      diagram: {
        caption: 'Every file fills three drives',
        cells: [['Copy 1', 'Full file', 'ok'], ['Copy 2', 'Full file', 'ok'], ['Copy 3', 'Full file', 'ok']],
        note: 'Two of every three drives hold duplicates.', noteTone: 'bad'
      }
    },
    {
      id: 'raid5',
      label: 'One check drive',
      overhead: '25% (5 drives of space for 4 drives of files)',
      survives: 'Only 1 failure (fails on a 2nd error)',
      verdict: 'Each file is cut into four data slices on drives D0–D3, plus one check slice on a fifth drive. Danger: rebuilding a dead drive takes hours, and one unreadable spot on a survivor leaves two unknowns and only one clue.',
      diagram: {
        caption: 'Data drives D0–D3 + 1 check drive',
        cells: [['D0', 'Dead', 'bad'], ['D1', 'Read error', 'bad'], ['D2', 'OK', 'ok'], ['D3', 'OK', 'ok'], ['Check 1', 'OK', 'check']],
        note: 'A dead drive plus a read error: one clue, two unknowns.', noteTone: 'bad'
      }
    },
    {
      id: 'rs',
      label: 'Two check drives',
      overhead: '50% (6 drives of space for 4 drives of files)',
      survives: 'Any 2 dead drives, and catches silent bit flips',
      verdict: 'Each file is cut into four data slices (D0–D3) plus two check slices (Check 1 and Check 2), worked out with arithmetic on whole numbers from 0 to 255. The math behind the two checks is called Reed-Solomon coding. Any two drives can die at once, for a quarter of the extra space three copies need: 50% extra instead of 200%.',
      diagram: {
        caption: 'Data drives D0–D3 + 2 check drives',
        cells: [['D0', 'Dead', 'bad'], ['D1', 'OK', 'ok'], ['D2', 'Dead', 'bad'], ['D3', 'OK', 'ok'], ['Check 1', 'OK', 'check'], ['Check 2', 'OK', 'check']],
        note: 'Any 4 survivors rebuild D0–D3.', noteTone: 'ok'
      }
    }
  ],
  ureNote: 'A big hard drive today holds about 20 terabytes (TB), the unit for how much a drive stores. Drive makers expect roughly one small block that refuses to read, an unrecoverable read error (URE), for about every 12 TB read. Rebuilding a dead drive means reading every survivor for hours, so a URE is likely. With one check drive, that turns one loss into two; a second, different check drive covers it.',
  glossary: [
    { term: 'Byte & Hex (0x31)', desc: 'One byte is 8 on/off switches (0–255). Base-16 hexadecimal writes each byte as two compact digits (0–9 and A–F), prefixed with 0x (such as 0x31 or 0xFF).' },
    { term: 'Sector & Shard', desc: 'A sector is a small block on one hard drive. A shard is one drive’s piece of a stored file (e.g., Data drives D0–D3).' },
    { term: 'Stripe', desc: 'The matching slice across all drives at the same position (e.g., byte 0 of Data drives D0–D3 plus checks P and Q).' },
    { term: 'Parity (P and Q)', desc: 'The two check slices. P records, for each switch position, whether an odd or even number of data switches are on; engineers call that XOR. Q uses 0–255 byte arithmetic, so two missing pieces solve like two equations.' }
  ]
};

export const lessons = [
  {
    short: 'The failed rebuild', title: 'Can this file be rebuilt?',
    teach: [
      'Imagine splitting a photo across three data hard drives (<strong>A</strong>, <strong>B</strong>, and <strong>C</strong>). Each small block on a drive is called a <strong>sector</strong>, and the matching slice across all drives is a <strong>stripe</strong> (each drive’s piece is a <strong>shard</strong>).',
      'To protect against one dead drive without storing full copies, single-check <strong>RAID-5</strong> adds one check drive <strong>P</strong> holding <strong>parity</strong> computed with <strong>exclusive OR (XOR)</strong>: for every bit switch, P writes <code>1</code> if an odd number of data drives have <code>1</code>, or <code>0</code> if even. (Later lessons expand this into <strong>GF(2⁸)</strong>, 256-value byte arithmetic.)',
      'If Drive A dies, P + B + C gives you one algebra equation with one unknown (A). But if a surviving drive hits an <strong>Unrecoverable Read Error (URE)</strong> on a sector of B during rebuild, you now have <em>two</em> unknowns (A and B) and only <em>one</em> equation (P)!'
    ],
    workedExample: {
      title: 'Worked Byte Example: 1 Equation Cannot Solve 2 Unknowns',
      steps: [
        'Write each 8-bit byte in base-16 hexadecimal using the <code>0x</code> prefix: suppose drives hold <code>A = 0x31</code>, <code>B = 0x52</code>, <code>C = 0x63</code>. XOR check <code>P = 0x31 XOR 0x52 XOR 0x63 = 0x00</code>.',
        'If only A is missing: <code>A = P XOR B XOR C = 0x00 XOR 0x52 XOR 0x63 = 0x31</code>. Unique solution!',
        'Now suppose A is dead AND one sector on B fails to read (<code>??</code>). Knowing <code>C = 0x63</code> and <code>P = 0x00</code> only tells us <code>A XOR B = 0x63</code>.',
        'Both <code>(A=0x31, B=0x52)</code> AND <code>(A=0x00, B=0x63)</code> satisfy <code>A XOR B = 0x63</code>—256 pairs fit!'
      ],
      result: 'To survive two missing shards in the same stripe, you need a second independent check equation (Q)!'
    },
    intro: 'Cloud stores keep files on drives that fail every day, so instead of three full copies they split each file into pieces plus a few check pieces that can rebuild a lost one. Here a photo sits on drives A, B and C, and drive P records whether an odd or even number of matching switches are on. A dies. While its replacement fills, one small block on B will not read. Decide what you can promise the customer.',
    plate: 'Drive bay during rebuild', caption: 'For the same part of the photo, A is missing, B will not read, and C and the check on P still read.',
    prompt: 'Can the spare drive restore the whole photo?',
    choices: ['Yes, the check on P covers a failed drive.', 'No, two pieces of this part are unknown.', 'Yes, the rest of drive B still reads.'], correct: 1,
    finding: 'Two missing pieces, one check',
    detail: 'The spare has space for A, but it holds no new evidence. For this part of the photo, you need both A and B. P gives just one relation between them. Many original pairs fit it. Other parts of B may rebuild just fine.',
    principle: 'A sector is a small block on a drive. A failed read that retries cannot fix is an unrecoverable read error (URE). The pieces at matching positions form a stripe. A piece stored on one drive is a shard. The odd-or-even check is exclusive OR (XOR). RAID-5 spreads data and one such check, called parity, across drives. Later you will build two standard number grids of weights, named Vandermonde and Cauchy after the mathematicians who described them. With two check drives either grid recovers any two known losses. With three it recovers any three. The grids use 256-value byte arithmetic, called GF(2⁸): every byte from 0 to 255 can be added, multiplied and divided back out without leaving that range. You will try it in lesson 3.',
    task: 'The display groups eight switches into a byte. Each byte uses two digits from 0–9 and A–F. ?? marks a failed read. P combines the switches using odd or even, written XOR. Try B readable. Then try both losses with a second check, Q. It mixes B’s switches in different positions.'
  },
  {
    short: 'Two copies, one clue', title: 'Does a second copy help?',
    teach: [
      'A <strong>byte</strong> holds 8 on/off switches representing a number from <code>0</code> to <code>255</code> (<code>0x00</code> to <code>0xFF</code> in hexadecimal). <strong>XOR</strong> compares each bit switch: <code>1</code> if different, <code>0</code> if identical.',
      'To survive two missing drives, you might try adding a second drive holding the exact same XOR check (<code>P′ = A XOR B</code>). That gives you two check drives—but mathematically, both hold the <em>exact same equation</em>.',
      'To get a second <em>independent</em> equation, check drive <strong>Q</strong> must multiply B by a different weight (such as <code>2</code>): <code>Q = A XOR (2 × B)</code>. Now flipping both A and B leaves P unchanged while changing Q!'
    ],
    workedExample: {
      title: 'Worked Byte Example: Identical P′ vs. Weighted Q = A XOR (2 × B)',
      steps: [
        'Compare Pair 1 (<code>A=0x01, B=0x02</code>) vs. Pair 2 (<code>A=0x00, B=0x03</code>).',
        'Check P (<code>A XOR B</code>): <code>01 XOR 02 = 03</code>, and <code>00 XOR 03 = 03</code>. Identical! A duplicate copy P′ still reads <code>03</code>.',
        'Now compute weighted Q (<code>A XOR (2 × B)</code>): for Pair 1, <code>01 XOR (2 × 02) = 01 XOR 04 = 0x05</code>.',
        'For Pair 2, <code>00 XOR (2 × 03) = 00 XOR 06 = 0x06</code>. Different values!'
      ],
      result: 'Giving each drive a distinct weight in Q breaks the tie and lets algebra solve both A and B uniquely.'
    },
    intro: 'Two missing pieces held numbers from 0 to 255. Each number fits in a byte, eight switches that can be on or off. Our check compares matching switches. It writes 1 where they differ and 0 where they match. This is exclusive OR (XOR). Compare two possible pairs below.',
    plate: 'Two possible originals', caption: 'The check columns P and P′ both apply the same rule. Compare their values across the two rows.',
    prompt: 'Both checks read 03. Which original can you rule out?',
    choices: ['01 and 02', '00 and 03', 'Neither pair'], correct: 2,
    finding: 'A copied equation has the same blind spot',
    detail: '01 XOR 02 and 00 XOR 03 both give 03. Copying that answer preserves the same ambiguity. Flip the same switch in both originals and their XOR stays fixed. A second check must distinguish pairs that P treats alike.',
    principle: 'With one missing byte, XOR works backwards. If A XOR B = P, then A = P XOR B because B XOR B = 0. With two missing bytes, each possible A gives a matching B. That leaves 256 possible pairs.',
    task: 'Try different pairs. Flipping both rightmost switches leaves P fixed. Compare Q, which doubles B before mixing it with A. That factor of two is B’s weight.'
  },
  {
    short: 'Arithmetic in a byte', title: 'When a byte spills over',
    teach: [
      'Why can’t RAID-6 just use normal integer multiplication like <code>2 × 200 = 400</code>? Because an 8-bit byte holds only <code>2⁸ = 256</code> possible values (<code>0..255</code>)—throwing away the 9th bit throws away data, so you could never divide backward during a rebuild!',
      'Instead, erasure coding uses <strong>256-value Galois Field byte arithmetic</strong>, written <strong>GF(2⁸)</strong> or <strong>GF(256)</strong>. Addition is simply <strong>XOR</strong> (so adding a byte to itself cancels to 0). Multiplication doubles by shifting bits left by 1 position (written <code>&lt;&lt; 1</code>). Whenever a 9th bit spills out (<code>&gt;= 256</code>), we fold it back in by XORing with the special 9-bit rule <code>0x11D</code>—where <code>x</code> is a bit-position placeholder spelling <code>x⁸ + x⁴ + x³ + x² + 1</code> (positions 8, 4, 3, 2, 0), called a <strong>primitive polynomial</strong>.',
      'Because <code>0x11D</code> is primitive, multiplying by <code>2</code> repeatedly visits all <code>255</code> nonzero bytes in one loop before wrapping back to <code>1</code>. Using <code>log</code> (the step-number lookup table) and <code>exp</code> (the byte-at-step lookup table) turns any byte multiplication into addition <code>mod 255</code> (wrapping around back to 0 after 255)!'
    ],
    workedExample: {
      title: 'Worked Byte Example: Shifting Left (&lt;&lt; 1) and Folding With 0x11D',
      steps: [
        'Start with byte <code>0x80</code> (binary <code>10000000</code> = 128). Double it by shifting all 8 bits left by 1 position (<code>0x80 &lt;&lt; 1</code>) → <code>1 00000000</code> (9 bits, written <code>0x100</code>).',
        'Instead of dropping the spilled 9th bit, XOR with the reduction rule <code>0x11D</code> (binary <code>1 00011101</code>).',
        'The 9th bits cancel (<code>1 XOR 1 = 0</code>), leaving 8 bits: <code>00011101</code> = <code>0x1D</code>!',
        'Verify with the lookup tables: <code>log(0x80) = 7</code>, <code>log(0x02) = 1</code> → <code>(7 + 1) mod 255 = 8</code> → <code>exp(8) = 0x1D</code>.'
      ],
      result: 'Every nonzero byte in GF(256) has an exact inverse, so no byte multiplication ever loses data or divides by zero.'
    },
    intro: 'Trace a doubling by shifting each switch one place left. The leftmost switch alone means 128, written 0x80 in base sixteen (hexadecimal). Another shift would spill into a ninth place. Find out what information our doubling rule needs to keep.',
    plate: 'One byte, eight switches', caption: 'Each box holds one switch. In base sixteen, the two digits 80 stand for the whole row. A–F stand for ten through fifteen.',
    prompt: 'What happens if we just throw away the ninth switch?',
    choices: ['We can still undo every doubling.', 'Both 80 and 00 now double to 00.'], correct: 1,
    finding: 'Keep a trace of the switch that spilled',
    detail: 'Write the spill as 1 00000000. XOR it with the rule 1 00011101 (0x11D). The two leading ones cancel. The eight switches left are 00011101, or 0x1D. To name the rule in algebra, use x as a place marker. Read the set switches from positions 8, 4, 3, 2 and 0. They spell x⁸ + x⁴ + x³ + x² + 1, a polynomial.',
    principle: 'This byte arithmetic forms a finite field, GF(2⁸). Addition is XOR. Repeated doubling from 1 visits all 255 nonzero bytes before it repeats. That makes 0x11D a primitive polynomial here. The exp table lists each byte by step number. The log table gives the step number for a nonzero byte. To multiply, add the two step numbers, wrap at 255, then look up the byte. For example, steps 254 and 1 wrap to 0. Step 0 holds 01. These two bytes, 8E and 02, undo each other when multiplied. Each is the other’s inverse. Zero times anything is zero.',
    task: 'Multiply two bytes below. Log gives a byte’s step on the doubling list and exp looks up a byte by step. Try 8E times 02, then try zero.'
  },
  {
    short: 'Independent checks', title: 'Which four drives will do?',
    teach: [
      'A <strong>Reed-Solomon</strong> code takes <code>k</code> data drives (say <code>k = 4</code>) and computes <code>m</code> check drives (say <code>m = 2</code>), storing <code>k + m = 6</code> shards total. Each check drive uses a row of byte weights called a <strong>coding matrix</strong>.',
      'When any <code>m</code> drives fail (called <strong>erasures</strong> because we know which slots went offline), <code>k</code> surviving rows remain. To guarantee recovery for <em>every</em> possible pair of dead drives, every <code>k × k</code> square made from any <code>k</code> surviving rows must be <strong>invertible</strong> (undoable)!',
      'Two famous recipes guarantee this in <code>GF(256)</code>: <strong>Vandermonde</strong> matrices (powers of distinct drive labels <code>x⁰, x¹, x², …</code>, like evaluating a <strong>polynomial</strong> at distinct points) and <strong>Cauchy</strong> matrices (reciprocals <code>1 / (row XOR col)</code>, where every square sub-grid is always invertible).'
    ],
    workedExample: {
      title: 'Worked Matrix Example: Systematic 4+2 Coding Matrix',
      steps: [
        'Rows 0–3 are the identity matrix (each copies one data shard unchanged: <code>D0, D1, D2, D3</code>).',
        'Rows 4–5 are math check recipes combining <code>D0..D3</code> with independent <code>GF(256)</code> weights.',
        'Suppose drives <code>D0</code> and <code>D2</code> die! Keep surviving rows <code>[1, 3, 4, 5]</code> and stack their 4×4 weight grid.',
        'Invert that 4×4 grid in <code>GF(256)</code> and multiply by the 4 surviving shards → exact <code>D0, D1, D2, D3</code> restored!'
      ],
      result: 'Any k surviving shards out of k + m rebuild the file—whether the dead drives held data, checks, or one of each.'
    },
    intro: 'Four drives hold original pieces. Two more hold checks. Each row below is a recipe. Its four numbers, written in decimal, are weights for the four originals. Multiply each original byte by its weight, then XOR the products. Decide whether two surviving check rows can replace two original rows.',
    plate: 'Rows as recipes', caption: 'The top rows each copy one original. Each bottom row mixes the originals. A set of rows is independent if none can be made from the others.',
    prompt: 'What must be true to survive every pair of drive losses?',
    choices: ['The two check rows look different.', 'Every four surviving rows can be undone.', 'Each drive holds a different byte value.'], correct: 1,
    finding: 'Test the rows you will actually have',
    detail: 'A matrix is a rectangular grid of weights. Its inverse undoes its mix. In a systematic code, the original rows copy the data unchanged. A Reed–Solomon code with k original rows and m check rows lets any k surviving rows recover the data. That covers any m known missing rows, called erasures.',
    principle: 'Start with two unknown bytes a and b. A drive labeled x stores a XOR (b × x). Drive 0 reads a. Drive 1 reads a XOR b. XOR those two readings to get b. For k unknown bytes, the row weights continue with x², x³ and higher powers until there are k weights. Give each drive a distinct x. This is a Vandermonde matrix. Two different lists of k original bytes cannot give the same readings at k distinct labels. Multiply every row by the inverse of the first k rows to put the originals on the first k drives unchanged. For Cauchy, give the four columns labels 0 to 3 and the two check rows labels 4 and 5. XOR the two labels, then take the field inverse. Row 4 and column 0 give weight 47 in hexadecimal because 04 × 47 = 01. Pick equally many rows and columns of that check grid. Their little square of weights can always be undone. Either construction gives the required guarantee.',
    worked: 'Two-drive example · turn a recipe into weights on the stored originals.\nBefore changing the recipes, drive x has row [1, x]. Drives 0 and 1 have rows [1, 0] and [1, 1]. Their inverse happens to be the same grid. For drive 2, multiply row [1, 2] by\n[1, 0]\n[1, 1]\nFor each column, multiply its top entry by 1 and its bottom entry by 2, then XOR.\nFirst column: (1 × 1) XOR (2 × 1) = 3.\nSecond column: (1 × 0) XOR (2 × 1) = 2.\nThe new row is [3, 2].',
    task: 'Change the recipe and the two lost drives. Inspect the actual weights and the inverse for the four survivors.'
  },
  {
    short: 'Locate a bad byte', title: 'Which drive changed?',
    teach: [
      'So far we assumed a dead drive announces itself by stopping. What if every drive says "OK", yet one byte silently flipped on disk (<strong>bit rot</strong>)?',
      'With RAID-6, check <strong>P</strong> gives every data drive weight <code>1</code> (<code>A XOR B XOR C</code>), while check <strong>Q</strong> gives data drives powers-of-two weights (<code>1×A XOR 2×B XOR 4×C</code>).',
      'Recompute P and Q from the bytes you read, and XOR them with the saved P and Q. Each difference is called a <strong>syndrome</strong> (<code>ΔP</code> and <code>ΔQ</code>). Because P has weight 1, <code>ΔP</code> equals the exact byte change! Dividing <code>ΔQ / ΔP</code> in <code>GF(256)</code> reveals the drive’s unique weight (1, 2, or 4)—pinpointing the exact guilty drive!'
    ],
    workedExample: {
      title: 'Worked Bit-Rot Example: Pinpointing Drive B From P & Q Syndromes',
      steps: [
        'Suppose one byte on Drive B (weight <code>2</code>) silently flips by <code>0x03</code>.',
        'Recomputed P differs from saved P by <code>ΔP = 0x03</code> (the flip mask itself).',
        'Recomputed Q differs from saved Q by <code>ΔQ = 2 × 0x03 = 0x06</code>.',
        'Divide in <code>GF(256)</code>: <code>ΔQ ÷ ΔP = 0x06 × inv(0x03) = 0x02</code> → weight 2 belongs to Drive B! XOR <code>0x03</code> back into Drive B to fix it.'
      ],
      result: 'Two syndromes (ΔP, ΔQ) act like GPS coordinates: ΔP tells you WHAT flipped, and ΔQ ÷ ΔP tells you WHERE.'
    },
    intro: 'Find a changed byte with two checks. P gives each data drive weight 1. Q gives drives A, B and C weights 1, 2 and 4. These two checks make RAID-6. Suppose exactly one data byte changes and both saved checks are sound. XOR each saved check with its newly computed value. Each difference is called a syndrome.',
    plate: 'Two checks point to one drive', caption: 'P differs by 03. Q differs by 06. The drive weights run from left to right.',
    prompt: 'Which drive turned a change of 03 into 06 in Q?',
    choices: ['A, with weight 1', 'B, with weight 2', 'C, with weight 4'], correct: 1,
    finding: 'The ratio reveals the weight',
    detail: 'P’s difference is the change itself. Q’s difference is the same change times the drive’s weight. To divide by a nonzero byte, multiply by its field inverse. Multiply Q’s difference by the inverse of P’s difference. Here 06 divided by 03 gives weight 02, which names B. XOR 03 into B to undo its change.',
    principle: 'This location rule assumes a single error. With only P wrong, the single-error model points to P. With only Q wrong, it points to Q. Several bad bytes can imitate another fault or cancel. Before handing back the file, compare each rebuilt piece with a fingerprint computed from that piece before damage. You will try this in lesson 7.',
    task: 'Choose a drive to damage. Compute both differences, locate its weight and watch the changed byte return to its original value.'
  },
  {
    short: 'Undo the mix', title: 'Run the repair backwards',
    teach: [
      'When both data drives A and B die, only check drives P (<code>[1, 1]</code>) and Q (<code>[1, 2]</code>) survive. How does the storage engine invert that 2×2 matrix to solve for A and B?',
      'It uses <strong>Gaussian elimination</strong> in <code>GF(256)</code>—the exact row-reduction steps from high-school algebra, except addition is XOR and division multiplies by the <code>GF(256)</code> inverse!',
      'Write the surviving weight grid on the left and an identity grid (1s on diagonal) on the right: <code>[1 1 | 1 0]</code> and <code>[1 2 | 0 1]</code>. Every reversible row move you apply to turn the left grid into <code>[1 0; 0 1]</code> simultaneously builds the exact decoder inverse on the right!'
    ],
    workedExample: {
      title: 'Worked Inversion: Turning [1 1; 1 2] Into the Decoder Inverse',
      steps: [
        'Start: Row 1 = <code>[1, 1 | 1, 0]</code>, Row 2 = <code>[1, 2 | 0, 1]</code>.',
        'Step 1: XOR Row 1 into Row 2 to clear column 1 → Row 2 becomes <code>[0, 3 | 1, 1]</code> (since <code>2 XOR 1 = 3</code>).',
        'Step 2: Multiply Row 2 by <code>inv(3) = 0xF6</code> in <code>GF(256)</code> so the pivot becomes <code>1</code> → <code>[0, 1 | F6, F6]</code>.',
        'Step 3: XOR Row 2 into Row 1 to clear column 2 → Row 1 becomes <code>[1, 0 | F7, F6]</code>. Right side is now the inverse!'
      ],
      result: 'Multiplying the right-side inverse matrix by [P, Q] recovers A and B byte-for-byte.'
    },
    intro: 'Both original drives have gone missing. Two check drives still read. Their rows tell how to mix A and B. You will turn those rows into a recipe for getting A and B back.',
    plate: 'Undo one row at a time', caption: 'The vertical line separates two grids. The right grid starts with 1 on its diagonal and 0 elsewhere. It records what you do to the left grid.',
    prompt: 'Which move removes A from the second row?',
    choices: ['XOR the first row into the second.', 'Erase the first column on both sides.', 'Replace the second row with the first.'], correct: 0,
    finding: 'Do each reversible move on both sides',
    detail: 'The first entry in each row is 1. XORing the rows clears that entry in the second row and leaves its B weight equal to 03. Multiply that row by the inverse of 03 to make the B weight 1. Use it to clear B above it.',
    principle: 'This is Gaussian elimination. Choose a nonzero entry, called a pivot. Swap rows when needed, scale the pivot to 1, then clear its column in the other rows. Once the left grid copies every input unchanged, the right grid holds the inverse. Multiply it by the surviving bytes. Use the recovered originals to compute missing parity too.',
    task: 'Step through the actual row moves. Follow the dividing line and read the recovered byte pair at the last step.'
  },
  {
    short: 'Catch silent damage', title: 'When every drive says “OK”',
    teach: [
      'A single-error syndrome check breaks if <em>two</em> readable drives silently flip bits at once—two matching flips can even cancel out in XOR check P, fooling a parity scrub into reporting "everything looks fine!"',
      'To catch silent <strong>bit rot</strong> reliably before rebuilding, storage systems store an independent 32-bit fingerprint called <strong>CRC-32</strong> (a <strong>checksum</strong>) for every single shard when it is first written.',
      'Before trusting any surviving drive in a matrix rebuild, recompute its CRC-32 and compare against the saved reference. Any drive that mismatches is <strong>quarantined</strong> (treated as an erasure!) so corrupt bytes never poison the algebra.'
    ],
    workedExample: {
      title: 'Worked Integrity Gate: Quarantine Before Rebuilding',
      steps: [
        'Two data drives silently flip bit <code>0x01</code> in the same byte position. Their XOR parity <code>P</code> stays unchanged (<code>01 XOR 01 = 00</code>)!',
        'A parity-only scrub sees zero discrepancy and trusts the corrupt drives.',
        'Checking each shard’s saved <code>CRC-32</code> fingerprint catches BOTH mismatched shards immediately.',
        'Mark both corrupted shards as missing (quarantined) and rebuild them cleanly from remaining verified data + parity checks.'
      ],
      result: 'Never feed unverified shards into a rebuild—CRC-32 turns silent corruption into a clean, solvable erasure.'
    },
    intro: 'A drive can return the wrong byte without a read error. This silent damage is called bit rot. Here the same switch flips in two data bytes. The stored XOR check still reads 03. Decide what to compare before using these drives in a rebuild.',
    plate: 'Two flips hide in the check', caption: 'The two original bytes each change by 01. P once again reads 03.',
    prompt: 'Which evidence can identify the changed pieces?',
    choices: ['A second read that returns the same values.', 'A fresh XOR of the two readable bytes.', 'A trusted fingerprint saved for each piece before damage.'], correct: 2,
    finding: 'Check the pieces before believing the rebuild',
    detail: 'A scrub reads stored data and recomputes its checks. Parity scrubbing can flag a disagreement, but these two flips cancel in P. Even a disagreement alone may leave the culprit unknown. A fingerprint, also called a checksum, is a small value computed from the bytes. Compare it with a trusted copy from before damage.',
    principle: 'CRC-32 is a 32-bit checksum for accidental damage. Different inputs can share one result. A cryptographic hash makes a deliberate match much harder, but its saved reference must still be protected. Exclude every known bad piece, count the remaining good rows, rebuild, then verify the result against the saved fingerprints.',
    task: 'Compare a parity-only scrub with CRC-32, the fingerprint saved separately for each piece. Then try rebuilding the two bad pieces using a second independent parity row.'
  },
  {
    short: 'Transfer exam', title: 'Sign off on the rebuild',
    teach: [
      'In this final sign-off exam, combine everything from Lessons 1–7 on two real <code>(k = 6, m = 3)</code> incidents (6 data shards + 3 check shards = 9 total).',
      'Rule 1: Always inspect every readable shard’s <strong>CRC-32</strong> fingerprint first. Any shard whose CRC-32 mismatches must be <strong>quarantined</strong> alongside the offline drives.',
      'Rule 2: Count how many <em>verified</em> shards remain. You need at least <code>k = 6</code> verified shards to rebuild. If <code>>= 6</code> remain, repair and verify all 9 CRC-32s match; if <code>&lt; 6</code> remain, <strong>hold the release</strong> instead of returning corrupted data!'
    ],
    workedExample: {
      title: 'Worked Triage Checklist: Count Verified Shards Before Signing Off',
      steps: [
        'A <code>(6, 3)</code> stripe can tolerate at most <code>m = 3</code> total lost or quarantined shards (leaving at least <code>6</code> verified).',
        'Incident check: 2 drives offline + 1 readable drive fails CRC-32 = <code>3</code> bad shards → <code>6</code> verified remain → <strong>Recover &amp; Verify!</strong>',
        'If 3 drives are offline + 1 readable drive fails CRC-32 = <code>4</code> bad shards → only <code>5 &lt; 6</code> verified remain!',
        'Trying to rebuild with that corrupt readable drive would fail CRC-32—so the only safe engineering call is <strong>Hold release</strong>.'
      ],
      result: 'Quarantine silent mismatches first, count >= k verified survivors, and refuse any release that fails post-rebuild CRC-32.'
    },
    intro: 'Two customers need a decision. Drives are missing and a readable piece may have changed. You will inspect the evidence, choose which pieces to trust and decide whether to return the rebuilt file.',
    plate: 'The repair decision', caption: 'Each drive report leads to a choice. A missing piece is already excluded. Check the readable pieces before selecting inputs.',
    prompt: 'Predict whether each case can be repaired, then test your decision.',
    task: 'Commit your prediction before inspecting the saved checks. Select the damaged readable rows and choose a repair or a hold. A successful repair must match the saved fingerprints.'
  }
];
