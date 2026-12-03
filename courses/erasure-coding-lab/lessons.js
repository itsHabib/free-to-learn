// One source for the interactive reader and Ivy's numbered lesson pages.
export const lessons = [
  {
    short: 'The failed rebuild', title: 'Can this file be rebuilt?',
    intro: 'A customer’s photo is spread across drives A, B and C. At each matching spot, drive P keeps one check recording whether an odd or even number of switches were on across A, B and C. A dies. While its replacement is being filled, one small block on B refuses to read. Decide what you can promise the customer.',
    plate: 'Drive bay during rebuild', caption: 'For the same part of the photo, A is missing, B will not read, and C and the check on P still read.',
    prompt: 'Can the spare drive restore the whole photo?',
    choices: ['Yes, the check on P covers a failed drive.', 'No, two pieces of this part are unknown.', 'Yes, the rest of drive B still reads.'], correct: 1,
    finding: 'Two missing pieces, one check',
    detail: 'The spare has space for A, but it holds no new evidence. For this part of the photo, you need both A and B. P gives just one relation between them. Many original pairs fit it. Other parts of B may rebuild just fine.',
    principle: 'A sector is a small block on a drive. A failed read that retries cannot fix is an unrecoverable read error (URE). The pieces at matching positions form a stripe. A piece stored on one drive is a shard. The odd-or-even check is exclusive OR (XOR). RAID-5 spreads data and one such check, called parity, across drives. Later you will build two grids of weights, called Vandermonde and Cauchy. With two check drives either grid recovers any two known losses. With three it recovers any three. The reversible byte arithmetic in those grids is called GF(2⁸). You will try it in lesson 3.',
    task: 'The display groups eight switches into a byte. Each byte uses two digits from 0–9 and A–F. ?? marks a failed read. P combines the switches using odd or even, written XOR. Try B readable. Then try both losses with a second check, Q. It mixes B’s switches in different positions.'
  },
  {
    short: 'Two copies, one clue', title: 'Does a second copy help?',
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
    intro: 'Two customers need a decision. Drives are missing and a readable piece may have changed. You will inspect the evidence, choose which pieces to trust and decide whether to return the rebuilt file.',
    plate: 'The repair decision', caption: 'Each drive report leads to a choice. A missing piece is already excluded. Check the readable pieces before selecting inputs.',
    prompt: 'Predict whether each case can be repaired, then test your decision.',
    task: 'Commit your prediction before inspecting the saved checks. Select the damaged readable rows and choose a repair or a hold. A successful repair must match the saved fingerprints.'
  }
];
