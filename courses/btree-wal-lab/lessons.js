// lessons.js — From-zero visual primer + 9 progressive B+Tree & WAL crash-recovery lessons.
// Existing hook/predict/interactive/code/flip/transfer fields stay compatible with tests/btree-wal.test.mjs.

export const startHere = {
  id: 'start-here',
  navLabel: '0 · Start Here: What & Why',
  title: 'What Is a Database Storage Engine, and Why Does Pulling the Power Cord Break It?',
  subtitle: 'A 3-minute, zero-jargon guide to how Postgres, SQLite, and MySQL keep millions of rows sorted on disk—and survive sudden power loss.',
  powerStages: [
    {
      id: 'write',
      label: '1. App Inserts Key 50',
      title: 'The page fills up and splits into two pages in memory',
      body: 'Imagine your database stores rows in 4 KB chunks called pages (about one typed sheet of paper). Leaf page #1 (a bottom page holding actual rows) already holds keys [10, 20, 30, 40]. You insert key 50. Page #1 is full, so the engine splits it: [10, 20, 30] stays on page #1, [40, 50] moves to brand-new page #2, and the parent index page (the directory page pointing to leaves) updates to point at page #2.',
      badge: 'All three updates sit in fast RAM first—not yet on the permanent SSD.',
    },
    {
      id: 'crash-no-wal',
      label: '2. Power Cut (No WAL)',
      title: 'Without a Write-Ahead Log, half-finished writes scramble the file',
      body: 'The operating system chooses which memory block reaches the disk first. Suppose it writes the updated parent index to disk—then someone yanks the power cable before page #2 is written! On reboot, the parent points to page #2, which holds all zeros. Keys 40 and 50 vanish with no error message.',
      badge: 'Danger: write() returned 0 ("accepted"), yet 40 and 50 were never saved to disk.',
    },
    {
      id: 'crash-wal',
      label: '3. Power Cut (With WAL)',
      title: 'With a Write-Ahead Log, an append-only notebook rebuilds page #2',
      body: 'Before changing any data page, the engine writes a tiny receipt ("insert 50; full image of page #2") into a separate append-only file called the Write-Ahead Log and forces it to disk. Now if power dies mid-split, startup recovery reads the log notebook, restores page #2 from its receipt, and brings back all 5 keys intact.',
      badge: 'Safe: Write the receipt to the log first; repair any unfinished split at startup.',
    },
  ],
  glossary: [
    {
      title: '1. 4 KB Slotted Page',
      cls: 'info',
      desc: 'A fixed 4,096-byte storage block on disk. Tiny 2-byte address slots grow forward from the front while actual variable-length row bytes grow backward from the back—keeping sorted order without rewriting the whole file.',
    },
    {
      title: '2. B+Tree Page Directory',
      cls: 'info',
      desc: 'A shallow tree of 4 KB pages. Upper guide pages store only boundary keys and child page numbers; bottom leaf pages store the actual rows and link left-to-right for fast range scans.',
    },
    {
      title: '3. Write-Ahead Log (WAL)',
      cls: 'safe',
      desc: 'An append-only crash journal on disk. Before modifying any data page, the engine writes and flushes a numbered log receipt called a Log Sequence Number (LSN). That guarantees every disk byte has an explanation if power fails.',
    },
    {
      title: '4. Crash Recovery (ARIES)',
      cls: 'danger',
      desc: 'ARIES (Algorithms for Recovery and Isolation Exploiting Semantics) is the three-step startup repair pass: scan from the last savepoint to find what was in flight (Analysis), replay missing committed changes forward (Redo), and reverse half-finished uncommitted work backward (Undo).',
    },
  ],
  acts: [
    {
      kicker: 'Act I · Lessons 1–3',
      title: 'Pages, Splits & Why write() Lies',
      desc: 'See how OS memory caching loses keys on power loss, how 4 KB slotted pages pack variable-length rows, and how B+Trees keep millions of rows 3 hops deep.',
    },
    {
      kicker: 'Act II · Lessons 4–6',
      title: 'The Write-Ahead Log & Fast Commits',
      desc: 'Enforce the WAL-before-data guard, balance commit speed vs. crash work (steal & no-force: evicting dirty pages early while skipping page flushes at commit), and trim old log files safely using fuzzy checkpoints (non-blocking background savepoints).',
    },
    {
      kicker: 'Act III · Lessons 7–9',
      title: 'ARIES Recovery & Torn-Page Defense',
      desc: 'Replay history idempotently (safe to replay more than once), survive crashes mid-recovery with Compensation Log Records (undo-progress log notes), and detect half-written pages with checksums (corruption-detecting fingerprints).',
    },
  ],
};

export const lessons = [
  {
    id: 1,
    act: 'Act I · Lesson 1 of 9',
    navLabel: '1 · write() Lies',
    title: 'Why write() returning 0 lies on power loss',
    subtitle: 'See why a successful file write still loses data when power cuts out—and how an append-only log fixes it.',
    hook: [
      'A database keeps rows in fixed 4 KB blocks called <b>pages</b>. One page is the <b>parent</b>: it holds a list of key boundaries and, for each, the number of the child page that holds those keys.',
      'Below, a <b>leaf</b> (a page that holds the rows) holds keys 10, 20, 30, 40. Inserting 50 does not fit, so the engine <b>splits</b> the leaf: keys 40 and 50 move to a new page, and the parent gets a new entry pointing at it.',
      'Three pages are written. Each <code>write()</code> call returns <code>0</code>, which means "accepted". Then the power cable comes out.',
    ],
    teach: `<p>When your code calls <code>write()</code> to save bytes to a file, the operating system does <strong>not</strong> immediately write those bytes onto the physical SSD or hard drive. Instead, it copies them into fast RAM (the operating system's memory buffer) and returns <code>0</code> right away so your program feels fast.</p>
<p>Later, in the background, the operating system flushes modified ("dirty") memory blocks to disk in whatever order its disk scheduler prefers. If you modify three separate <strong>4 KB pages</strong> during one tree split—the old <strong>leaf</strong> (which lost keys 40 and 50), the brand-new child leaf (which received 40 and 50), and the <strong>parent</strong> index page (which now points to that new child)—the OS might flush the parent to disk <em>before</em> the new child arrives.</p>
<p>If power fails right in that window, the parent on disk already points to page #2, while page #2 on disk is still uninitialized zeros. A <strong>Write-Ahead Log (WAL)</strong> prevents this: before touching any page, the engine writes the change to a separate append-only log file and waits for the disk to confirm it landed. On restart, <strong>recovery</strong> reads the log and rebuilds missing page #2.</p>`,
    worked: {
      title: 'Worked Example: Splitting Leaf [10, 20, 30, 40] When Key 50 Arrives',
      steps: [
        'Start with 1 full leaf (page #1) holding 4 keys: <code>[10, 20, 30, 40]</code>.',
        'Insert key <code>50</code>. Page #1 holds at most 4 keys, so it splits: page #1 keeps <code>[10, 20, 30]</code>, new page #2 takes <code>[40, 50]</code>, and parent page #0 adds key boundary (separator) <code>40 → page #2</code>.',
        'All three <code>write()</code> calls return <code>0</code>, but the OS flushes page #0 (parent) and page #1 (old leaf) first—then power cuts before page #2 hits disk.',
        '<strong>Without WAL:</strong> Reboot follows <code>40 → page #2</code> and hits all zeros (keys 40 and 50 lost). <strong>With WAL:</strong> Recovery restores page #2 from its saved full copy (page image) in the log and all 5 keys return.',
      ],
      result: 'A write() return code of 0 only means "copied to OS RAM." Durable storage requires a log written ahead of the data pages.',
    },
    labIntro: 'Toggle the Write-Ahead Log between OFF and ON, then pull the power cord mid-split to inspect every page on disk.',
    labSteps: [
      'Leave <strong>Write-ahead log</strong> on <strong>Log OFF</strong> and click <strong>⚡ Pull power mid-split</strong>. Notice page 2 is all zeros while page 0 already points to it.',
      'Switch <strong>Write-ahead log</strong> to <strong>Log ON</strong> and click <strong>⚡ Pull power mid-split</strong> again.',
      'Inspect the green log entries at the bottom: recovery restores page 2 from its saved image so all 5 keys survive.',
    ],
    predict: {
      question: 'After the restart (with the log OFF), the engine reads key 40 by following the parent. What does it find?',
      options: ['Key 40, because write() returned 0 for every page', 'Key 40, because it was on the old leaf', 'A page of zeros: keys 40 and 50 are gone'],
      answer: 2,
      reveal: '<code>write()</code> returning <code>0</code> means the operating system copied the bytes into its memory. It had not put them on the disk yet. The parent reached the disk first; the new child page did not. The parent now points at a page that was never written.',
    },
    interactive: 'torn',
    code: [
      'write(newChild);   // returns 0: in OS memory, not on disk',
      'write(oldLeaf);    // returns 0',
      'write(parent);     // returns 0, now points at newChild',
      '// OS flushes parent first ... power loss ...',
      '// disk: parent -> child #2 = all zeros',
    ],
    codeWalkthrough: [
      { line: 'write(newChild); write(parent);', note: 'Each call copies 4 KB into OS memory and returns 0 before any physical disk write finishes.' },
      { line: '// disk: parent -> child #2 = all zeros', note: 'The OS may flush parent before newChild, leaving a dangling pointer on disk after a crash.' },
    ],
    flip: 'Flip the <b>log</b> between <b>off</b> and <b>on</b>. The log is a separate file where the engine notes every change before making it (Lesson 4 builds it). Pull the power again and read the three pages. With the log on, the <b>recovery</b> pass that runs at restart rebuilds page 2 from the log before anyone reads it.',
    transfer: {
      question: 'Same split, but this time only the new child reaches the disk: neither the old leaf nor the parent is flushed. After the restart, what does a search for 40 find?',
      options: ['A page of zeros again', 'Key 40 on the old leaf, as if the insert of 50 never happened', 'Key 40 twice'],
      answer: 1,
      explain: 'The old parent on disk still points only at the old leaf, and the old leaf on disk was never rewritten, so it still holds 10 to 40. The orphaned child is wasted space, not corruption. Had the old leaf (now 10, 20, 30) reached disk too, 40 and 50 would be silently missing: no error, just not found. Order of flushing decides which failure you get, and you do not control that order without the log.',
    },
    takeaway: {
      summary: 'OS write() buffers in RAM and reorders disk writes. Only a Write-Ahead Log written to disk first lets recovery repair a crash mid-split.',
      next: 'Now that we know pages are 4 KB blocks on disk, Lesson 2 zooms inside a single 4 KB page to see how variable-length rows fit cleanly.',
    },
  },
  {
    id: 2,
    act: 'Act I · Lesson 2 of 9',
    navLabel: '2 · Slotted Pages',
    title: 'Slotted pages: where 4 KB go',
    subtitle: 'Pack variable-length rows into a fixed 4,096-byte disk block without shuffling bytes on every insert.',
    hook: [
      'A page is 4096 bytes. Rows have different lengths, so the page cannot be a plain array. Instead the first 32 bytes are a <b>header</b> (counts and offsets), then a list of 2-byte <b>slots</b> grows from the front, and the row bytes, called <b>cells</b>, grow from the back.',
      'A slot is just the byte offset of one cell. Keeping the slots sorted by key means the cells can sit anywhere.',
    ],
    teach: `<p>Databases read and write disk in fixed <strong>4,096-byte (4 KB) pages</strong>. If every row were the exact same length, you could treat a page like a simple array. Real rows vary wildly—one username is 5 letters, another is 80.</p>
<p>A <strong>slotted page</strong> solves this by growing from both ends toward the middle. Bytes <code>0..31</code> hold the <strong>header</strong> (page type, number of rows, and where the free gap ends). Right after the header, an array of tiny 2-byte pointers called <strong>slots</strong> grows <em>forward</em> toward higher addresses. Meanwhile, the actual row payloads—called <strong>cells</strong>—are written starting at byte <code>4096</code> and grow <em>backward</em> toward the middle.</p>
<p>Why separate slots from cells? To keep keys sorted for fast binary search, you only shift tiny 2-byte slot numbers instead of sliding hundreds of bytes of row data! When a row is deleted, its 2-byte slot is removed immediately, while its cell bytes stay behind as a dead hole until the page runs <strong>compaction</strong> (rewriting live cells tightly at the back).</p>`,
    worked: {
      title: 'Worked Example: How Many 100-Byte Rows Fit in 4,096 Bytes?',
      steps: [
        'Total page size is <code>4,096</code> bytes. Subtract the <code>32</code>-byte header: <code>4,064</code> bytes free.',
        'Each row cell stores a 4-byte key + 2-byte length + 100-byte value = <code>106</code> bytes, plus its <code>2</code>-byte slot pointer = <code>108</code> bytes total per row.',
        'Divide free space by total cost per row: <code>4,064 ÷ 108 = 37</code> rows with <code>68</code> bytes left in the middle gap (<code>37 × 108 = 3,996</code>).',
        'Try inserting a 38th row: it needs <code>108</code> bytes, only <code>68</code> remain—so the page refuses and triggers a split.',
      ],
      result: '37 rows fit (3,996 bytes used, 68 bytes left). Every cell costs cell bytes + 2 slot bytes.',
    },
    labIntro: 'Watch the slots (amber) grow right from the header and the cells (blue) grow left from byte 4096 until they meet in the middle.',
    labSteps: [
      'Keep value size at <strong>100 B</strong> and click <strong>Fill until refused</strong>. Confirm 37 cells fit and 68 B remain free.',
      'Click <strong>Delete lowest key</strong> a few times. Notice the free gap barely moves while <strong>holes from deletes</strong> grows.',
      'Click <strong>Compact</strong> to pack the remaining cells tight against byte 4096 and turn all holes back into usable free gap.',
    ],
    predict: {
      question: 'Each cell here is 106 bytes (4-byte key, 2-byte length, 100-byte value). The page starts with 4064 free bytes. How many cells fit?',
      options: ['38, because 4064 ÷ 106 = 38.3', '37, because each cell also costs a 2-byte slot', '40, the header is reused'],
      answer: 1,
      reveal: 'Every cell costs 106 + 2 bytes. 37 × 108 = 3996 bytes, leaving 68. A 38th cell needs 108 and there are only 68. The slot list and the cell area meet in the middle, and that meeting point is the "page is full" signal.',
    },
    interactive: 'slotted',
    code: [
      'const need = 6 + valueBytes.length;',
      'if (freeSpace(page) < need + 2) return false;   // full: caller splits',
      'const off = cellStart(page) - need;             // cells grow down',
      'page.set(valueBytes, off + 6);',
      'slots[pos] = off;                                // slots grow up',
    ],
    codeWalkthrough: [
      { line: 'if (freeSpace(page) < need + 2) return false;', note: 'Checks that the middle gap can pay for both the cell bytes (need) and its 2-byte slot.' },
      { line: 'const off = cellStart(page) - need;', note: 'Allocates the new cell right below the lowest existing cell, growing downward from 4096.' },
      { line: 'slots[pos] = off;', note: 'Inserts the 2-byte offset at sorted key position pos while cells stay unsorted in memory.' },
    ],
    flip: 'Change the value size and add cells until the page refuses. Then delete a cell and watch the hole: the slot goes, the bytes stay until a compaction.',
    transfer: {
      question: 'You delete 10 cells of 100 bytes from a full page, then insert one cell of 500 bytes. Without compaction, what happens?',
      options: ['It fits: 1000 bytes were freed', 'It is refused: the freed bytes are holes, not one gap', 'The page grows past 4 KB'],
      answer: 1,
      explain: 'Deleting removes slots and leaves the cell bytes in place. The gap between slots and cells grows by only 20 bytes (the slots). Compaction rewrites cells tightly and turns the holes into one usable gap.',
    },
    takeaway: {
      summary: 'A 4 KB slotted page grows 2-byte sorted slots from the front and variable-sized cells from the back; deletes create holes until compaction reclaims them.',
      next: 'One slotted page holds only ~37 rows. Lesson 3 connects many pages into a shallow B+Tree that finds any of millions of rows in 3 page reads.',
    },
  },
  {
    id: 3,
    act: 'Act I · Lesson 3 of 9',
    navLabel: '3 · B+Tree Splits',
    title: 'B+Tree search and leaf splits',
    subtitle: 'Stack 4 KB pages into a shallow index tree where millions of rows stay only 3 hops from the root.',
    hook: [
      'One page holds a few dozen rows. A <b>B+Tree</b> stacks pages: <b>leaves</b> at the bottom hold the rows, and pages above them, called <b>internal</b> pages, hold only <b>separators</b>: the smallest key in each child, next to the child page number.',
      'A search starts at the top page (called the root), picks the child whose separator range covers the key, and repeats until it lands on a leaf. The number of children per internal page is the <b>fanout</b>.',
    ],
    teach: `<p>When one 4 KB leaf fills up, how do you organize 100,000 leaves without scanning every single one? You build a <strong>B+Tree</strong>—a multi-level directory of 4 KB pages.</p>
<p>There are two rules that give B+Trees their superpower. First, <strong>only leaves hold row values</strong>, and every leaf keeps a pointer to its right neighbor (<code>rightSibling</code>) so a range query like <code>keys 3..9</code> walks sideways across leaves without climbing back up.</p>
<p>Second, <strong>internal pages</strong> above the leaves hold zero row values—only small <strong>separators</strong> (the smallest key of each child) paired with child page numbers. Because each entry is tiny (12 bytes out of 4,064 usable bytes), one 4 KB internal page has a huge <strong>fanout</strong> (4,064 ÷ 12 ≈ 338 children per page!). With fanout 338, just 3 levels cover <code>338 × 338 × 37 ≈ 4.2 million</code> rows in 3 disk reads.</p>`,
    worked: {
      title: 'Worked Example: Inserting Keys 1..12 with Fanout = 4',
      steps: [
        'Each leaf holds at most <code>4</code> keys. Inserting <code>1, 2, 3, 4</code> fills leaf 1. Inserting <code>5</code> splits it into <code>[1, 2, 3]</code> and <code>[4, 5]</code>, creating a parent root with separator <code>4</code>.',
        'Keep inserting <code>6, 7, 8, 9, 10, 11, 12</code>. Every time a leaf reaches 5 keys, it splits and sends its smallest right-half key up to the parent.',
        'At 12 keys, the bottom level has four linked leaves: <code>[1,2,3] → [4,5,6] → [7,8,9] → [10,11,12]</code>.',
        'The parent root holds 4 pointers (leftmost child + separators <code>4, 7, 10</code>), which fits on one page—so tree height stays <code>2</code>.',
      ],
      result: '12 keys fit in height 2 (1 root + 4 linked leaves). A range scan from 3 to 9 enters leaf [1,2,3] and walks right twice.',
    },
    labIntro: 'Insert keys one by one or in batches of 5 to watch leaves split, separators bubble upward, and range scans glide across linked leaves.',
    labSteps: [
      'Leave fanout at <strong>4</strong> and click <strong>Insert 5</strong> twice, then <strong>Insert next key</strong> twice (12 keys total). Watch height stay at 2 with separators <code>4, 7, 10</code>.',
      'Click <strong>Range scan 3…9</strong> and read the green tag: notice it walks sibling links across leaves without climbing back up.',
      'Switch fanout to <strong>3</strong> and watch how quickly the tree grows to height 3.',
    ],
    predict: {
      question: 'Each page holds at most 4 entries. You insert keys 1 to 12 in order. How tall is the tree (leaf level counts as 1)?',
      options: ['1: it still fits', '2: one parent over several leaves', '3: a parent over parents'],
      answer: 1,
      reveal: 'Each leaf split hands one separator to the parent. Twelve keys inserted in order end up in four leaves (1-3, 4-6, 7-9, 10-12). The parent needs four entries: a pointer to the leftmost leaf plus three separators (4, 7, 10), and that fits. The parent holds no values, so it stays small and the tree stays shallow.',
    },
    interactive: 'btree',
    code: [
      'const mid = Math.ceil(keys.length / 2);',
      'left  = keys.slice(0, mid);                  // old leaf keeps the low half',
      'right = keys.slice(mid);                     // new leaf takes the high half',
      'parent.insert(right[0], newLeafId);          // separator = smallest key on the right',
      'leaf.rightSibling = newLeafId;               // leaves link for range scans',
    ],
    codeWalkthrough: [
      { line: 'left = keys.slice(0, mid); right = keys.slice(mid);', note: 'Splits a full leaf cleanly in half so both resulting leaves stay half-full.' },
      { line: 'parent.insert(right[0], newLeafId);', note: 'Pushes only the smallest right-side key (separator) + page ID up to the parent.' },
      { line: 'leaf.rightSibling = newLeafId;', note: 'Threads leaves into a linked list so range scans move left-to-right in one pass.' },
    ],
    flip: 'Insert keys one at a time and watch which page splits. Then run a range scan and count how many leaves it walks along the sibling links.',
    transfer: {
      question: 'Why do internal pages hold only separators and page numbers, never the row values?',
      options: ['Values would be duplicated in the leaf', 'Smaller entries mean higher fanout, so fewer levels to walk', 'Both'],
      answer: 2,
      explain: 'A separator-plus-pointer is 10 bytes here, 12 with its slot, so an internal page holds about 338 (4064 ÷ 12); a leaf of 100-byte rows holds 37. Three levels then reach 338 × 338 × 37 ≈ 4.2 million rows in three page reads; with values in internal pages, fanout would stay at 37 and the same rows would need five levels. Range scans also stay on the leaf level, following sibling links, and never climb.',
    },
    takeaway: {
      summary: 'Keeping row values exclusively in linked leaves gives internal pages high fanout, keeping millions of rows just 3 page reads deep.',
      next: 'Act II begins: how do we modify pages in RAM for speed while guaranteeing every crash recovers cleanly? Enter the Write-Ahead Log rule.',
    },
  },
  {
    id: 4,
    act: 'Act II · Lesson 4 of 9',
    navLabel: '4 · WAL Rule',
    title: 'Write-ahead logging: the one rule',
    subtitle: 'Why every page carries a sequence stamp (pageLSN) and must wait for the log to reach disk first.',
    hook: [
      'A <b>transaction</b> is a group of changes that must all happen or none; it ends with a <b>commit</b> (keep them) or an abort (throw them away). A <b>write-ahead log</b> is an append-only file. Before the engine changes a page, it appends a record saying what will change. Each record gets a <b>log sequence number</b> (<b>LSN</b>): a counter that only goes up.',
      'Every page stores the LSN of the last record applied to it, called its <b>pageLSN</b>. A log record is <b>durable</b> once it is on the disk and survives a power cut. The rule: a page may be written to disk only when the log is durable up to that page\'s pageLSN.',
    ],
    teach: `<p>Every database modification belongs to a <strong>transaction</strong>—a unit of work that must succeed completely (<strong>commit</strong>) or vanish completely (abort). Before changing any data page in memory, the engine appends a note to the <strong>write-ahead log</strong> and assigns it a strictly increasing ID called a <strong>log sequence number (LSN)</strong>.</p>
<p>Each data page writes down the LSN of the newest log record applied to it right in its header—that stamp is its <strong>pageLSN</strong>. Meanwhile, the log tracks <code>wal.flushedLSN</code>, the highest LSN safely synced to physical disk (<strong>durable</strong>).</p>
<p>This gives us the single iron law of crash recovery: <strong>WAL-before-data</strong>. Never write a data page to disk while <code>pageLSN &gt; wal.flushedLSN</code>. Why? Because if power cuts after the data page lands on disk but before its log record is durable, the disk holds mystery bytes with zero log history to explain or undo them.</p>`,
    worked: {
      title: 'Worked Example: Guarding Page #1 at pageLSN 6 vs. Durable Log 4',
      steps: [
        'Transaction T1 inserts keys <code>1</code> and <code>2</code> (LSNs 1–2), commits (LSN 3), and flushes the log to disk (<code>flushedLSN = 4</code> after root record).',
        'Transaction T2 inserts keys <code>3</code> and <code>4</code> into leaf page #1 in memory. Those log records get LSNs <code>5</code> and <code>6</code>, but the log is <em>not</em> flushed yet—so <code>flushedLSN</code> is still <code>4</code>.',
        'Leaf page #1 now has <code>pageLSN = 6</code>. The buffer pool tries to write page #1 to disk.',
        '<strong>Guard Enforced:</strong> Since <code>6 &gt; 4</code>, the pager refuses! It forces <code>wal.flush()</code> first (raising <code>flushedLSN</code> to <code>6</code>), then safely writes page #1.',
      ],
      result: 'If the guard were off, keys 3 and 4 from uncommitted T2 would survive a crash on disk with no log record to undo them.',
    },
    labIntro: 'Compare what happens when the engine tries to write a page with pageLSN 6 while the durable log only reaches LSN 4.',
    labSteps: [
      'Keep <strong>WAL-before-data rule</strong> on <strong>Enforced</strong> and click <strong>Write the page before its log records are durable</strong>. Watch the pager refuse, flush the log to LSN 6 first, and then write safely.',
      'Switch the rule to <strong>Off</strong> and click the button again.',
      'Inspect disk page 1 after the crash: uncommitted keys <code>3, 4</code> remain on disk forever because no surviving log record mentions them.',
    ],
    predict: {
      question: 'The log is durable up to LSN 6. A page has pageLSN 8. The engine tries to write that page to disk. What should happen?',
      options: ['Allowed: the page is newer, so it is safer on disk', 'Refused until the log reaches LSN 8', 'Allowed if the transaction committed'],
      answer: 1,
      reveal: 'If the page landed first and the power died, the disk would hold a change that no log record explains. Recovery could neither replay nor reverse it. Flushing the log to LSN 8 first makes the page write safe.',
    },
    interactive: 'walrule',
    code: [
      'function writePage(page) {',
      '  if (pageLSN(page) > wal.flushedLSN)',
      '    throw new Error("WAL-before-data violated");',
      '  os.write(page);     // now the log explains every byte',
      '}',
    ],
    codeWalkthrough: [
      { line: 'if (pageLSN(page) > wal.flushedLSN)', note: 'Compares the newest change stamped on the page against the last log record safely on disk.' },
      { line: 'throw new Error("WAL-before-data violated");', note: 'Blocks the page write until wal.flush() advances flushedLSN past pageLSN.' },
    ],
    flip: 'Turn the rule off, write a page ahead of the log, crash, and see what recovery does with a change that has no record.',
    transfer: {
      question: 'Two pages have pageLSN 5 and 9. The log is durable to 7. Which may be written now?',
      options: ['Both', 'Only the page with pageLSN 5', 'Neither'],
      answer: 1,
      explain: 'The rule is per page: compare each pageLSN to the durable LSN. Page 5 is covered. Page 9 waits for one more log flush.',
    },
    takeaway: {
      summary: 'Comparing pageLSN against wal.flushedLSN stops any page from reaching disk before the log can explain or reverse its bytes.',
      next: 'If the log is already safe on disk, do we even need to flush data pages at commit? Lesson 5 explores the speed vs. recovery tradeoffs.',
    },
  },
  {
    id: 5,
    act: 'Act II · Lesson 5 of 9',
    navLabel: '5 · Force & Steal',
    title: 'fsync and the OS page cache',
    subtitle: 'How real databases avoid slow random disk writes at commit—and why that forces recovery to support both Redo and Undo.',
    hook: [
      'Lesson 1 showed that <code>write()</code> stops at the operating system\'s memory, the <b>page cache</b>. The call that pushes it to the disk is <code>fsync()</code>, and it is slow: thousands of times slower than a memory copy.',
      'Pages the engine has changed but not written are <b>dirty</b>. Two knobs decide when dirty pages go out. <b>Force</b>: flush every dirty page at commit. <b>Steal</b>: allow a dirty page to be flushed even while its transaction is still open.',
    ],
    teach: `<p>Calling <code>fsync()</code> forces bytes out of the OS <strong>page cache</strong> onto physical flash or spinning disk, costing microseconds to milliseconds—thousands of times slower than changing memory. A storage engine's speed depends on avoiding unnecessary page flushes.</p>
<p>Pages modified in memory but not yet written to disk are called <strong>dirty</strong> pages. Buffer pool managers face two design choices:</p>
<p><strong>Force vs. No-Force:</strong> Under <em>Force</em>, every dirty page touched by a transaction must be flushed to disk at commit (painfully slow random I/O). Under <em>No-Force</em>, commit only flushes one sequential log record—dirty pages flush lazily later. The cost: after a crash, recovery must <strong>redo</strong> committed changes missing from disk pages.</p>
<p><strong>No-Steal vs. Steal:</strong> Under <em>No-Steal</em>, the engine refuses to evict a dirty page if an open transaction is still using it (risking running out of RAM). Under <em>Steal</em>, it can flush that page to free RAM—meaning uncommitted changes hit disk, so recovery must <strong>undo</strong> them after a crash.</p>`,
    worked: {
      title: 'Worked Example: Commit T1 (3 Keys) While T2 Is Still Open on Page #1',
      steps: [
        'Transaction T1 writes keys <code>1, 2, 3</code> into page #1. Transaction T2 writes key <code>100</code> onto the same page #1 and does <em>not</em> commit.',
        '<strong>No-Force + Steal (Postgres / InnoDB / SQLite WAL mode):</strong> Page #1 can be stolen to disk while T2 is open, and <code>commit(T1)</code> costs just <code>1</code> sequential log flush (<code>0</code> random page fsyncs).',
        'Now power cuts! On restart, page #1 on disk may hold T2\'s uncommitted key <code>100</code>, or lack T1\'s committed keys <code>1, 2, 3</code>.',
        'Recovery runs <strong>Redo</strong> to restore T1\'s missing keys, and <strong>Undo</strong> to erase T2\'s uncommitted key <code>100</code>.',
      ],
      result: 'Steal + No-Force gives fast commits and flexible memory, paid for by having Redo + Undo during crash recovery.',
    },
    labIntro: 'Flip Force and Steal, commit T1 while T2 stays open on the same page, crash, and watch what recovery has to repair.',
    labSteps: [
      'Start with <strong>No-force</strong> + <strong>Steal</strong> and click <strong>Commit T1, leave T2 open, crash, recover</strong>. Notice 0 page fsyncs on commit, followed by Redo + Undo on crash.',
      'Switch to <strong>Force</strong> + <strong>No-steal</strong> and click again: watch <code>No-steal</code> block flushing page 1 while T2 holds it.',
      'Try <strong>Force</strong> + <strong>Steal</strong> to see commit wait for page fsyncs while Undo still has to clean up T2.',
    ],
    predict: {
      question: 'A transaction touches 50 pages and commits. With force on, how much disk work does the commit wait for, and what happens with force off?',
      options: ['Force: 1 fsync; off: 1 fsync too', 'Force: 50 page flushes plus the log; off: 1 log flush, pages go later', 'Force: 0; off: 50'],
      answer: 1,
      reveal: 'Force makes the commit wait for every page. No-force writes only the log record and lets pages trickle out. The price of no-force: after a crash, committed changes may exist only in the log, so recovery must replay them from the log.',
    },
    interactive: 'policy',
    code: [
      'commit(tx) {',
      '  wal.append({ type: "commit", tx }); wal.flush();   // always',
      '  if (policy.force) flushAllDirtyPages();            // slow path',
      '}',
      '// steal: a dirty page may be flushed before commit -> must be reversible',
    ],
    codeWalkthrough: [
      { line: 'wal.append({ type: "commit", tx }); wal.flush();', note: 'Every policy flushes the sequential commit log record so committed work is durable.' },
      { line: 'if (policy.force) flushAllDirtyPages();', note: 'Force stalls commit on slow random page writes; No-force skips this and relies on Redo.' },
    ],
    flip: 'Flip force and steal, commit, then crash. Read what recovery had to do: replay committed work, reverse uncommitted work, both, or nothing.',
    transfer: {
      question: 'An engine runs no-steal and force. What does its recovery pass need?',
      options: ['Replaying committed work only', 'Reversing uncommitted work only', 'Neither: the disk never holds uncommitted data and never lacks committed data'],
      answer: 2,
      explain: 'No-steal means nothing uncommitted reaches disk. Force means everything committed does. Recovery is trivial, and every commit is painfully slow. Real engines pick steal plus no-force and pay with a replay pass and a reversal pass after every crash.',
    },
    takeaway: {
      summary: 'Real databases pick Steal + No-Force so commits stay fast and memory stays free, trading trivial recovery for Redo + Undo passes.',
      next: 'If the log keeps every change forever, startup replay takes hours. Lesson 6 shows how fuzzy checkpoints let you safely cut old log tail.',
    },
  },
  {
    id: 6,
    act: 'Act II · Lesson 6 of 9',
    navLabel: '6 · Checkpoints',
    title: 'Checkpoints and cutting the log',
    subtitle: 'How to truncate gigabytes of old Write-Ahead Log without halting live queries—and why one open transaction pins the log.',
    hook: [
      'The log only grows. Recovery replays it from the start, so an old log means a slow restart. A <b>checkpoint</b> records where recovery may begin.',
      'A <b>fuzzy</b> checkpoint does not stop writers or flush pages. It writes one record listing two tables: the <b>active transaction table</b> (<code>att</code>: open transactions and the LSN of each one\'s first record), and the <b>dirty page table</b> (<code>dpt</code>: dirty pages with the LSN that first dirtied each one, called its <b>recLSN</b>).',
    ],
    teach: `<p>An append-only log grows without bound. Replaying six months of history on restart would take forever, and the log would fill your SSD. Periodically, the database writes a <strong>checkpoint</strong> so old log records can be deleted.</p>
<p>Freezing the whole database to flush every dirty page during a checkpoint would stall users. Instead, modern databases take a <strong>fuzzy checkpoint</strong>: they never stop writers or wait for page flushes. They simply append one tiny checkpoint record holding two snapshots:</p>
<p>1. The <strong>active transaction table (<code>att</code>)</strong>: every still-open transaction and its very first LSN (in case it aborts later and needs Undo).<br>2. The <strong>dirty page table (<code>dpt</code>)</strong>: every dirty page in RAM and its <strong><code>recLSN</code></strong>—the LSN of the earliest un-flushed change on that page.</p>
<p>Anything older than the minimum of <code>ckptLSN</code>, all <code>recLSN</code> values, and all open transaction start LSNs is 100% unneeded and can be cut!</p>`,
    worked: {
      title: 'Worked Example: Computing the Safe Log-Cut Point',
      steps: [
        'Page #3 was dirtied at LSN <code>12</code> and has not been flushed to disk yet (<code>recLSN = 12</code>).',
        'A straggler transaction opened at LSN <code>15</code> and is still running (<code>att.firstLSN = 15</code>).',
        'A fuzzy checkpoint runs at LSN <code>20</code> (<code>ckptLSN = 20</code>).',
        'Compute <code>min(20, 12, 15) = 12</code>. You cannot cut past <code>12</code> until page #3 flushes; after page #3 flushes, the cut point jumps to <code>15</code> (pinned by the open transaction).',
      ],
      result: 'The safe truncate point is min(ckptLSN, oldest recLSN, oldest open transaction LSN).',
    },
    labIntro: 'Take a fuzzy checkpoint, flush dirty pages, commit the straggler transaction, and watch the safe log-cut line jump forward.',
    labSteps: [
      'Click <strong>Take fuzzy checkpoint</strong> and read <code>log may be cut before LSN</code>.',
      'Click <strong>Flush dirty page 1</strong>: watch <code>dpt</code> empty and the cut point jump forward to the straggler\'s first LSN.',
      'Click <strong>Commit the straggler</strong>, then <strong>Cut the log</strong> to watch dimmed old records vanish safely.',
    ],
    predict: {
      question: 'Checkpoint at LSN 20. The dirty page table lists page 3 with recLSN 12. One transaction opened at LSN 15 is still running. Where may the log be cut?',
      options: ['Before 20: the checkpoint covers everything earlier', 'Before 15: the open transaction needs its records', 'Before 12: page 3 may still need its changes replayed from LSN 12'],
      answer: 2,
      reveal: 'Page 3 has not reached the disk since LSN 12. If the power dies, replay must start at 12. The cut point is the smallest of: the oldest recLSN, the oldest open transaction\'s first record, and the checkpoint itself.',
    },
    interactive: 'checkpoint',
    code: [
      'checkpoint() {',
      '  wal.append({ type: "ckpt", active: att, dirty: dpt });   // tables, not pages',
      '  wal.flush(); master = thisLSN;',
      '}',
      'truncateBefore = min(ckptLSN, ...dpt.recLSNs, ...att.firstLSNs);',
    ],
    codeWalkthrough: [
      { line: 'wal.append({ type: "ckpt", active: att, dirty: dpt });', note: 'Writes only tiny metadata tables—zero pages flushed, zero writers paused.' },
      { line: 'truncateBefore = min(ckptLSN, ...dpt.recLSNs, ...att.firstLSNs);', note: 'Finds the oldest log record still needed for Redo (recLSNs) or Undo (att).' },
    ],
    flip: 'Take a checkpoint, then flush a page or commit the straggler and watch the cut point move forward.',
    transfer: {
      question: 'After a checkpoint, the engine flushes every dirty page but one transaction stays open for an hour. What happens to the log?',
      options: ['It can be cut right after the checkpoint', 'It cannot be cut past that transaction\'s first record', 'It is cut automatically at the next commit'],
      answer: 1,
      explain: 'Reversing the open transaction may need every one of its records. One long transaction pins the whole log behind it. This is why long-running transactions fill disks.',
    },
    takeaway: {
      summary: 'Fuzzy checkpoints log only active transactions and dirty-page recLSNs; a single forgotten open transaction pins the entire log behind it.',
      next: 'Act III begins: when a crash actually happens, how does ARIES rebuild the database cleanly—even if power fails again mid-recovery?',
    },
  },
  {
    id: 7,
    act: 'Act III · Lesson 7 of 9',
    navLabel: '7 · ARIES Redo',
    title: 'ARIES analysis and redo: repeat history',
    subtitle: 'Why crash recovery replays every record—even losers—and how pageLSN stops double-applying changes.',
    hook: [
      '<b>ARIES</b> is the standard recovery recipe. Its first pass, <b>analysis</b>, reads from the last checkpoint forward and rebuilds the two tables: which transactions were open and which pages were dirty.',
      'The second pass, <b>redo</b>, starts at the smallest recLSN and reapplies every record in order, committed or not. It repeats history exactly. The pageLSN decides whether a record is already on the page.',
    ],
    teach: `<p>When a database restarts after a power failure, it runs <strong>ARIES</strong> (Algorithms for Recovery and Isolation Exploiting Semantics). Pass 1 is <strong>analysis</strong>: starting from the last checkpoint, it scans forward to the end of the log to discover which transactions never finished (<strong>losers</strong>) and which pages might be missing updates (dirty pages + their <code>recLSN</code>).</p>
<p>Pass 2 is <strong>redo</strong> ("repeat history"). Starting from the smallest <code>recLSN</code>, Redo replays <em>every</em> logged update in order—even updates from transactions that later aborted! Why replay doomed work? Because reconstructing the exact crash state first makes the backward Undo pass completely clean and predictable.</p>
<p>What if a page had already been flushed to disk before the crash, or what if recovery crashes and runs twice? Before touching a page, Redo checks two stamps: if <code>r.lsn &lt; dpt[page]</code> or <code>pageLSN(page) &gt;= r.lsn</code>, the update is already on disk, so Redo skips it cleanly (making Redo <strong>idempotent</strong>).</p>`,
    worked: {
      title: 'Worked Example: Skipping Already-Flushed Updates via pageLSN',
      steps: [
        'Suppose Page #2 received LSN <code>7</code>, was later updated at LSN <code>9</code>, and flushed to disk—so Page #2 on disk has <code>pageLSN = 9</code>.',
        'During crash recovery, Redo walks forward through the log and arrives at LSN <code>7</code> for Page #2.',
        'Redo compares <code>pageLSN (9) &gt;= r.lsn (7)</code>. Since <code>9 &gt;= 7</code>, LSN 7 is already baked into Page #2 on disk.',
        'Redo skips LSN <code>7</code> completely—and if you run recovery a second time, every single record is skipped.',
      ],
      result: 'Because pageLSN only moves forward, Redo never applies the same record twice—even across repeated crashes.',
    },
    labIntro: 'Choose how many pages reached disk before the crash, then crash and run recovery once or twice to inspect every redo/skip decision.',
    labSteps: [
      'Set <strong>Pages that reached disk</strong> to <strong>Every other</strong> and click <strong>Crash and recover</strong>.',
      'Read the numbered trace: pages that reached disk show <code>skip (pageLSN ...)</code>, while un-flushed pages replay missing records.',
      'Click <strong>Crash, recover, recover again</strong> and confirm the second recovery pass applies <code>0</code> records.',
    ],
    predict: {
      question: 'Redo reaches record LSN 7 for page 2. The page on disk has pageLSN 9. What does redo do?',
      options: ['Apply it: redo applies everything', 'Skip it: the page already holds LSN 9, so it holds 7 too', 'Roll the page back to 6 first'],
      answer: 1,
      reveal: 'pageLSN only moves forward, so a page with pageLSN 9 already contains every record up to 9. Applying LSN 7 again could double-insert or clobber a later change. This check is what makes redo safe to run twice.',
    },
    interactive: 'redo',
    code: [
      'for (const r of log.from(minRecLSN)) {',
      '  if (!dpt.has(r.pageId) || dpt.get(r.pageId) > r.lsn) continue;',
      '  const page = read(r.pageId);',
      '  if (pageLSN(page) >= r.lsn) continue;      // already there',
      '  apply(page, r); setPageLSN(page, r.lsn);',
      '}',
    ],
    codeWalkthrough: [
      { line: 'if (!dpt.has(r.pageId) || dpt.get(r.pageId) > r.lsn) continue;', note: 'Skips pages that were clean before this LSN without even reading the page from disk.' },
      { line: 'if (pageLSN(page) >= r.lsn) continue;', note: 'Idempotence guard: never re-apply a change already reflected by the page header stamp.' },
    ],
    flip: 'Crash with some pages flushed and some not, run recovery, and read the trace: every record is either applied or skipped with the pageLSN that justified it. Run it twice.',
    transfer: {
      question: 'A page was changed at LSN 25, flushed to disk, then changed again at LSN 30, and the crash came before the next flush. The dirty page table says its recLSN is 30. Redo reaches the record at LSN 25 for that page. What does it do?',
      options: ['Applies 25', 'Skips 25: the page only became dirty again at 30, so 25 is already on disk', 'Fails'],
      answer: 1,
      explain: 'recLSN 30 means the page was clean just before LSN 30 touched it, so LSN 25 had already been flushed. Only LSN 30 is replayed. The dirty page table lets redo skip without even reading the page.',
    },
    takeaway: {
      summary: 'ARIES Redo repeats history from minRecLSN forward, using recLSN and pageLSN so already-flushed updates are never applied twice.',
      next: 'Now the disk mirrors the exact crash moment—including half-finished loser transactions. Lesson 8 rolls them back safely even if power fails mid-undo.',
    },
  },
  {
    id: 8,
    act: 'Act III · Lesson 8 of 9',
    navLabel: '8 · ARIES Undo & CLR',
    title: 'ARIES undo and compensation records',
    subtitle: 'How backward rollback logs its own progress (CLRs) so crashing halfway through recovery never loops forever.',
    hook: [
      'After redo, the disk looks exactly as it did at the crash, including changes from transactions that never committed. The <b>undo</b> pass walks those <b>loser</b> transactions backward, newest record first, and puts each old value back.',
      'Every undone step is logged as a <b>compensation log record</b> (<b>CLR</b>). It stores the restored value and a pointer called <b>undoNextLSN</b>: the next record still needing undo. A CLR is never undone itself. Every log record also carries <code>prevLSN</code>, the same transaction\'s previous record, so undo can walk one transaction backward.',
    ],
    teach: `<p>Once Redo finishes repeating history, Pass 3—<strong>undo</strong>—cleans up every <strong>loser</strong> transaction that was still open when the crash hit. Undo walks backward through each loser's updates (following each record's <code>prevLSN</code> chain from newest to oldest) and writes the original <code>before</code> value back onto the page.</p>
<p>Here is the subtle trap: what if someone kicks out the power cord <em>while</em> Undo is halfway through rolling back a transaction? If Undo hadn't logged its own progress, Redo on the next reboot would faithfully replay the loser's changes again and Undo would restart from scratch—potentially looping forever across repeated crashes!</p>
<p>ARIES solves this by writing a <strong>compensation log record (CLR)</strong> for every step Undo reverses. Each CLR records the restored value plus a shortcut pointer called <strong><code>undoNextLSN</code></strong> pointing straight to the older record that still needs undoing. On the next crash, Redo replays the CLRs, and Undo jumps right over the already-reversed work via <code>undoNextLSN</code>.</p>`,
    worked: {
      title: 'Worked Example: Crashing After Undoing 2 of 3 Updates',
      steps: [
        'Loser T2 updated keys <code>1, 2, 3</code> (LSNs <code>5, 6, 7</code>) before crashing.',
        'First recovery starts Undo at LSN <code>7</code> (key 3): reverses key 3 and writes CLR1 with <code>undoNextLSN = 6</code>. Next it reverses LSN <code>6</code> (key 2) and writes CLR2 with <code>undoNextLSN = 5</code>—then power dies again!',
        'Second recovery starts: Redo replays CLR1 and CLR2 so keys 3 and 2 are back in their undone state.',
        'Undo sees CLR2, jumps straight to <code>CLR2.undoNextLSN = 5</code>, undoes only key <code>1</code> (writing CLR3 with <code>undoNextLSN = 0</code>), and finishes.',
      ],
      result: '3 loser updates produce exactly 3 CLRs total across 2 crashes—zero duplicated undo work.',
    },
    labIntro: 'Crash halfway through Undo (after 1 or 2 steps), then watch the second recovery replay CLRs and finish only the remaining steps.',
    labSteps: [
      'Keep <strong>Undo steps before the second crash</strong> at <strong>2</strong> and click <strong>Crash, recover, crash during undo, recover</strong>.',
      'Compare <strong>First recovery</strong> (2 undo steps + ⚡ power lost) with <strong>Second recovery</strong> (<code>CLR seen</code> skips straight to the 1 remaining step).',
      'Inspect the log at the bottom: confirm exactly <code>3</code> amber CLR records exist for 3 updates—never duplicates.',
    ],
    predict: {
      question: 'Undo has reversed 2 of a loser\'s 3 updates when the power dies again. On the next recovery, how many updates does undo reverse?',
      options: ['3 again: undo restarts', '1: the two CLRs say where to continue', '0: the first recovery is lost'],
      answer: 1,
      reveal: 'Redo replays the two CLRs, so the two reversals are back on the page. Undo then reads the newest CLR, jumps to its undoNextLSN, and reverses only the one remaining update. No step is done twice.',
    },
    interactive: 'undo',
    code: [
      'const r = wal.get(lsn);',
      'if (r.type === "clr") { lsn = r.undoNextLSN; continue; }   // skip done work',
      'page.put(r.key, r.before);                                   // old value back',
      'wal.append({ type: "clr", key: r.key, after: r.before, undoNextLSN: r.prevLSN });',
      'lsn = r.prevLSN;',
    ],
    codeWalkthrough: [
      { line: 'if (r.type === "clr") { lsn = r.undoNextLSN; continue; }', note: 'Never undo a CLR—jump straight over already-reversed steps using undoNextLSN.' },
      { line: 'wal.append({ type: "clr", ..., undoNextLSN: r.prevLSN });', note: 'Logs the reversal permanently so Redo can replay it if another crash strikes.' },
    ],
    flip: 'Set how many undo steps happen before the second crash. Run recovery again and count the CLRs. Without CLRs, each crash would redo the undone work and undo it again, forever.',
    transfer: {
      question: 'Why does redo replay CLRs at all, instead of leaving undo to redo its own work?',
      options: ['Redo replays everything; CLRs are records too, and the page may not hold the restored value yet', 'It does not; CLRs are ignored by redo', 'To delete the loser transaction'],
      answer: 0,
      explain: 'A CLR is a page change like any other. If the page with the restored value never reached disk, redo brings it back. Then undo trusts the CLR and moves on. Repeat history first, then undo once.',
    },
    takeaway: {
      summary: 'Logging every rollback as a CLR with an undoNextLSN shortcut guarantees recovery converges forward even if power fails mid-recovery.',
      next: 'Final chapter: what if power fails while the disk itself is halfway through writing one 4 KB page? Lesson 9 puts the entire engine under stress.',
    },
  },
  {
    id: 9,
    act: 'Act III · Lesson 9 of 9',
    navLabel: '9 · Torn-Page Lab',
    title: 'Crash lab: two transactions, a torn page, full recovery',
    subtitle: 'Combine full-page checksums, full-page WAL images, Redo, and Undo to survive a half-written disk page.',
    hook: [
      'Everything together. Two transactions insert into the same tree. One commits. One does not. Then the power dies while the disk is halfway through writing one page, so that page is <b>torn</b>: its first half new, its second half old.',
      'Each page carries a <b>checksum</b>: a number computed from its bytes. On read, a mismatch means the page is torn. The log holds a full image of the page from its first change after the last checkpoint, and redo restores that image before replaying.',
    ],
    teach: `<p>Hardware disks write in <code>512</code>-byte sectors, not <code>4,096</code>-byte database pages. If power dies mid-write, the first 2 KB of a page might contain new bytes while the last 2 KB still hold old bytes from last week. That half-written block is a <strong>torn page</strong>.</p>
<p>Replaying tiny byte-level deltas onto a torn page would scramble it silently. That is why production engines like PostgreSQL turn on two shields together:</p>
<p>1. <strong>Page Checksums:</strong> Every page computes a mathematical fingerprint (<strong>checksum</strong>) over its bytes before writing. On read, if the bytes don't match the stamp, the engine immediately knows the page is torn.<br>2. <strong>Full-Page Writes:</strong> The first time a page changes after a checkpoint, the log records a complete 4 KB snapshot of the page. When a checksum flags a torn page, Redo swaps in that clean full-page image first, then replays every newer record cleanly.</p>`,
    worked: {
      title: 'Worked Example: Transaction A Commits, B Aborts, Leaf #3 Tears Mid-Write',
      steps: [
        'Base tree holds keys <code>10, 20, 30</code> and takes a checkpoint.',
        'Transaction A inserts <code>15, 40</code> and commits; Transaction B inserts <code>25, 50</code> and stays open. While flushing, power dies halfway through writing the right leaf—creating a <strong>torn page</strong>.',
        'At startup, <code>pager.read()</code> spots a checksum mismatch (<code>status = "torn"</code>).',
        'Redo restores the full-page image from the WAL, replays A and B forward, and Undo rolls back loser B using CLRs—leaving <code>10, 15, 20, 30, 40</code> intact and every checksum valid.',
      ],
      result: 'With checksums ON, torn pages are caught and rebuilt cleanly. With checksums OFF, half-old/half-new bytes pass silently as corrupt rows.',
    },
    labIntro: 'Pick which transaction commits, tear either a leaf or the root page, and toggle checksums ON vs. OFF to test the complete storage engine.',
    labSteps: [
      'Leave <strong>Checksums</strong> on <strong>On</strong>, tear <strong>A leaf</strong>, and click <strong>⚡ Run the crash lab</strong>. Confirm all 5 verification badges turn green <code>pass</code>.',
      'Switch <strong>Which page tears</strong> to <strong>The root</strong> and run again—verify even a torn root page heals cleanly.',
      'Switch <strong>Checksums</strong> to <strong>Off</strong> and run: watch the structural check fail silently because nothing detected the torn page.',
    ],
    predict: {
      question: 'After recovery (with checksums ON), which rows are present?',
      options: ['Only rows from before the crash sequence', 'The committed transaction\'s rows, no uncommitted rows, torn page rebuilt', 'Everything both transactions wrote'],
      answer: 1,
      reveal: 'The checksum catches the torn page; the full-page image repairs it; redo replays both transactions; undo reverses the loser and logs CLRs. Only committed work survives, and the tree is consistent.',
    },
    interactive: 'capstone',
    code: [
      'const r = pager.read(id);',
      'if (r.status === "torn")',
      '  page = latestFullImage(id); // from the log, after the checkpoint',
      'redoFrom(minRecLSN); undoLosers();',
      'assert(verify(page));',
    ],
    codeWalkthrough: [
      { line: 'if (r.status === "torn") page = latestFullImage(id);', note: 'Replaces a checksum-failed torn page with its clean post-checkpoint full image from the log.' },
      { line: 'redoFrom(minRecLSN); undoLosers();', note: 'Runs full ARIES Redo + Undo on top of the repaired page so committed work survives and losers vanish.' },
    ],
    flip: 'Choose which transaction commits, which page tears, and whether checksums are on. Then verify: every committed key readable, no loser key, every page checksum valid.',
    transfer: {
      question: 'Checksums off. A torn page gets through redo. What is the most likely result?',
      options: ['Recovery reports an error', 'The page passes as valid and holds a mix of old and new cells: silent corruption', 'The page is rebuilt anyway'],
      answer: 1,
      explain: 'Without a checksum, nothing notices that the second half is stale. Slots may point at bytes from the old version. The search returns wrong rows with no error. The checksum turns silent corruption into a detected, repairable one.',
    },
    takeaway: {
      summary: 'Checksums detect half-written pages, full-page log images heal them, and ARIES Redo/Undo guarantee only committed transactions survive any crash.',
      next: 'You now have the complete mental model behind PostgreSQL, SQLite, and InnoDB crash safety—run the 36 local Node crash tests anytime via the course source.',
    },
  },
];
