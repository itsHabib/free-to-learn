window.__SEMINAR_CONFIG__ = {"courseId":"mit-65840-class-01","key":"65840_01","boardMode":"network_quorum_board","parts":[{"id":"part_01","keyframes":[{"cue_index":0,"formula":"PUT workers 12   ·   slot 42","size":5,"cut":2,"rule":"majority","phase":"election","missing":0,"note":"PUT sets a value. The log is a numbered list of changes. Slot 42 is the next line. All logs match so far. A and E each vote for themselves. E also gets two green replies from C and D.","time":0},{"cue_index":2,"formula":"Round 8   ·   A B  |  C D E","size":5,"cut":2,"rule":"majority","phase":"election","missing":0,"note":"A and E run for leader in the same election round, called a term. Blue arrows request votes. Each green reply returns one vote. Neither side can send across the red cut.","time":7.18},{"cue_index":4,"formula":"Unsafe experiment · count only reachable voters","size":5,"cut":2,"rule":"local","phase":"election","missing":0,"note":"A and E run in the same term. Counting only reachable votes lets both claim leadership.","time":11.56},{"cue_index":7,"formula":"Unsafe · conflicting writes at slot 42","size":5,"cut":2,"rule":"local","phase":"append","missing":0,"note":"To commit a change is to make its position permanent. Counting only local votes lets each side promise a different change for slot 42. That is split brain.","time":22.01},{"cue_index":9,"formula":"5 voters   ·   3 needed","size":5,"cut":2,"rule":"majority","phase":"election","missing":0,"note":"Divide the whole voter count by two, round down and add one. Only E can collect three votes. Winning an election says nothing about a new write.","time":25.25}],"opening":{"example":0,"instruction":"An operator asks the database to change the worker count from 8 to 12. The servers must elect a leader to put changes in order. Drag the red line to test who can lead."},"title":"Choosing a leader","reasoning":"A write changes a stored value. Replication means keeping a copy on several servers. If A and E can each win using only nearby votes, they could promise different changes to the same value. Count a majority of the full roster, even when the link is down.","check":{"prompt":"Five servers split into groups of two and three. Each group elects its own leader. Which change prevents this?","options":[{"label":"Require unanimous local votes.","why":"Both groups already agree internally."},{"label":"Require three votes to win.","why":"Only E can collect three votes from the five configured servers."},{"label":"Restart both elections in term 9.","why":"The same local rule can produce two winners again."}],"correct_index":1,"board":{"size":5,"cut":2,"rule":"local","phase":"election","missing":0,"note":"Compare the local rule with a majority of all five voters."}}},{"id":"part_02","keyframes":[{"cue_index":0,"formula":"ABC and CDE both contain C","size":5,"cut":2,"rule":"majority","phase":"overlap","missing":0,"note":"We start with five voters. Each bracket contains three. Even with the two groups as far apart as possible, at least one voter belongs to both.","time":0},{"cue_index":5,"formula":"One vote per server per term","size":5,"cut":2,"rule":"majority","phase":"overlap","missing":0,"note":"For both candidates to win, C would have to vote twice. It saves its vote before replying.","time":15.07},{"cue_index":8,"formula":"Four voters · need 3","size":4,"cut":2,"rule":"majority","phase":"election","missing":0,"note":"Switch to four servers. A and D have two votes each. Neither has the three needed to win.","scene":"Four servers · two pairs","time":25.36},{"cue_index":9,"formula":"3 + 3 − 4 = 2 shared voters","size":4,"cut":2,"rule":"majority","phase":"overlap","missing":0,"note":"Neither pair can win. The brackets show two potential majorities. Both would need B and C.","time":29.35},{"cue_index":10,"formula":"Back to 5   ·   A B  |  C D E","size":5,"cut":2,"rule":"majority","phase":"fence","missing":0,"note":"A won term 7 before the break. A and B cannot hear the other three elect E in term 8. A still thinks it leads.","scene":"Five servers again · A and B are isolated","time":31.555},{"cue_index":13,"formula":"A → C   AppendEntries(term=7)\nC → A   reject · term 8","size":5,"cut":5,"rule":"majority","phase":"fence","missing":0,"note":"Reconnect all five. AppendEntries is a request to copy a log entry or check contact. C rejects the older term. A learns term 8 and must step down.","time":43.472}],"opening":{"example":0,"instruction":"Five servers need three votes. Each bracket shows one way to get them. Find the voter who belongs to both. Then try four servers."},"title":"Why majorities overlap","reasoning":"Four servers need three votes. Even the least overlapping choices share two voters. A voter saves one choice for the entire election round. A second candidate in that round cannot win those same votes.","check":{"prompt":"With four voters, move the cut so A can reach B and C. Can A win?","options":[{"label":"No, D must also reply.","why":"Three votes already exceed half of four."},{"label":"Yes, B alone gives A enough votes.","why":"A and B together make exactly half."},{"label":"Yes, A can win with B and C.","why":"A’s own vote brings the total to three."}],"correct_index":2,"board":{"size":4,"cut":2,"rule":"majority","phase":"election","missing":0,"note":"Start with two pairs. Move the cut one place to the right."}}},{"id":"part_03","keyframes":[{"cue_index":0,"formula":"Term 8 · E receives 3 votes","size":5,"cut":2,"rule":"majority","phase":"election","missing":0,"note":"E has three votes, including its own. Votes elect a leader but do not confirm that any copy of a new write exists.","time":0},{"cue_index":4,"formula":"E → C, D · entry 42 · PUT workers 12","size":5,"cut":2,"rule":"majority","phase":"append","missing":0,"note":"The leader saves the command and sends it to the other servers, its followers. Each checks that the previous slot and term match. It saves the command on disk before replying.","time":8.255},{"cue_index":8,"formula":"E, D, C → 3 distinct copies","size":5,"cut":2,"rule":"majority","phase":"append","missing":0,"note":"Storage replies from D and C plus E’s own copy prove that three servers saved the command. It can now commit, making its place in the log permanent.","time":20.845},{"cue_index":11,"formula":"E, D, D → 2 distinct copies","size":5,"cut":2,"rule":"majority","phase":"append","missing":1,"note":"Delay the reply from C. Even if D replies twice, E knows of only two distinct copies. Silence cannot establish what C stored.","time":29.465},{"cue_index":15,"formula":"C → E · term 8 · success","size":5,"cut":2,"rule":"majority","phase":"append","missing":0,"note":"The acknowledgement from C brings the total to three. Try delaying one reply again, then move the cut.","time":42.46}],"opening":{"example":0,"instruction":"Back to five servers. E got three votes. Now send a write. Are there three confirmed copies yet? Play to test what happens when one reply is late."},"title":"Confirming a write","reasoning":"Votes elect a leader. They say nothing about a later write. For a new entry in the leader’s term, count distinct servers known to have saved it, including the leader. A missing reply leaves a copy uncertain. Even an older entry copied to a majority during a later term can be unsafe. A later leader could have a newer, conflicting log.","check":{"prompt":"Five servers split. E stores a new write. D confirms its copy. C voted for E but its storage reply is delayed. The other two servers cannot reply. What can E confirm?","options":[{"label":"Two copies so far.","why":"E knows about its own disk and D’s. It must wait."},{"label":"Three copies including C’s vote.","why":"C voted before entry 42 existed."},{"label":"C failed to store the command.","why":"C may have stored the entry even if its reply is still in transit."}],"correct_index":0,"board":{"size":5,"cut":2,"rule":"majority","phase":"append","missing":1,"note":"Count confirmed copies with one reply delayed. Then set the delay count to zero."}}}],"upstream":[],"problemSet":{"title":"Decide when the leader can confirm a write","fn_name":"mayCommit","arg_names":["total","leaderTerm","knownTerm","reports"],"imports":[],"max_lines":6,"prompt":"Count the distinct servers that stored a new entry from the leader’s term. Check the term before confirming the write. Each report is [integer voter ID, entry term] for the same log slot, including the leader’s own copy. The fixed roster uses IDs 0 through total − 1. Server A is 0.","hint":"The starter uses a set to remove duplicates. Check whether exactly half the roster can win. A leader that has learned of a newer term must step down even if earlier receipts arrive.","starter_code":"const quorum = Math.ceil(total / 2);\nconst copies = new Set();\nfor (const [id, term] of reports)\n  if (id >= 0 && id < total && term === leaderTerm) copies.add(id);\nconst stored = copies.size;\nreturn {quorum, stored, confirm: knownTerm >= leaderTerm && stored >= quorum};","unit_cases":[{"id":"case_1","label":"Three copies","args":[5,8,8,[[4,8],[3,8],[2,8]]],"expected":{"quorum":3,"stored":3,"confirm":true},"board_preview":{"size":5,"cut":2,"rule":"majority","phase":"append","missing":0,"note":"E, D and C have stored the same entry. The leader counts once."}},{"id":"case_2","label":"Late reply","args":[5,8,8,[[4,8],[3,8]]],"expected":{"quorum":3,"stored":2,"confirm":false},"board_preview":{"size":5,"cut":2,"rule":"majority","phase":"append","missing":1,"note":"Only E and D have confirmed. Move the delay slider to deliver the third reply."}},{"id":"case_3","label":"Even split","args":[4,3,3,[[0,3],[1,3]]],"expected":{"quorum":3,"stored":2,"confirm":false},"board_preview":{"size":4,"cut":2,"rule":"majority","phase":"election","missing":0,"note":"A and B are half the voters. If a leader had already won, two stored copies would still fall short."}},{"id":"case_4","label":"Repeated and invalid IDs","args":[5,8,8,[[4,8],[3,8],[3,8],[2,7],[8,8]]],"expected":{"quorum":3,"stored":2,"confirm":false},"board_preview":{"size":5,"cut":2,"rule":"majority","phase":"append","missing":1,"note":"Count E and D. Another reply from D, an older entry and an unknown ID cannot establish a third copy."}},{"id":"case_5","label":"Newer term observed","args":[5,7,8,[[0,7],[1,7],[2,7]]],"expected":{"quorum":3,"stored":3,"confirm":false},"board_preview":{"size":5,"cut":5,"rule":"majority","phase":"fence","missing":0,"note":"Even if three older receipts arrived, seeing term 8 ends the term 7 leader’s authority to confirm a new write."}},{"id":"case_6","label":"Six voters","args":[6,12,12,[[5,12],[4,12],[2,12],[3,12],[3,12],[-1,12]]],"expected":{"quorum":4,"stored":4,"confirm":true},"board_preview":{"size":6,"cut":2,"rule":"majority","phase":"append","missing":0,"note":"Four different members on the right have logged the entry. A repeated receipt and an unknown ID change nothing."}}],"example":"For mayCommit(5, 8, 8, [[4,8],[3,8],[2,8]]), three servers stored the entry from term 8. Change knownTerm, the latest term heard, to 9. The copies still count, but the term 8 leader must step down."},"oralViva":{"questions":[{"id":"viva_q1_outages","salt":"cebf35a7dc66111d19507d4dd6106e7f","optionCount":3,"expectedHash":"e86eeb36dccaf262277d92d66ac55b2397695e15cd8108490d00f1d9be990e34","sealed":["f76e1d087c94fedf772a9d84c3217f7093e4bd38fff545a00a426d65007074ea45739e359df6dfe7a5420b435e4b917bb355cffa07474b83453a697fe62483e11d8b","c1f0e9f073fa422e2cd8d2b6c50d4facaea5fcefe9cfca996809adda8d0a6c1c2d8a7f517d610f696826eab4403e87a12d024519622b55f4abb39fa4606be6adf696c2","adc128ad32315d30cfc99779d875b5b58badefecb3f6ae76adf052f1a8349b4067ce19a7f2f28db88fda2fb29fd34622616d4b6251bc9a0b56876ce47e4185f6"],"boardPreview":{"size":6,"cut":3,"rule":"majority","phase":"election","missing":0,"note":"Count the votes available on the left. Keep three on the left and change the roster to five."}},{"id":"viva_q2_restart","salt":"1bb2ec4f43e33ff6f93a8be80f663870","optionCount":3,"expectedHash":"42486b48eaacb261b7ebb2e4023f597d00824a8c48b1e577e78b67d94725bb48","sealed":["ae711f026298e5ea0bc382bd48400706a0605b023fcda787bc6c2374e5a60e4fb91107794a7f46eca42c8ae8513d75700bac5af0b82ac3bc","99482aad72990eb76e2f7201eea63eca44a7db8e730f12922e25c8e881474979ced409dadb83c82f5f97902c503eb97dec9b1074b87afd7f2e9817fb69b6eb17d222b41b","8a198deb3bceceefc6db8504fb5e1ba1eeccace76e9316c7bc49c4560323e97f5e1750ab537015de3718da70eb7f4beee4232ed2820849e3376346e59e49def3c53c6a13b363f8d958a07e99e6ab597087"],"boardPreview":{"size":5,"cut":5,"rule":"majority","phase":"overlap","missing":0,"note":"Find the voter that appears in both groups of three."}},{"id":"viva_q3_retry","salt":"d0f7e46f6d2e544eaa9b0ab0185b0b03","optionCount":3,"expectedHash":"98e6664820eec4051dc107687840d885e9652954ddbd151feac4308d05c1e524","sealed":["1725accab43c3ce558379fa9b9cdc15c3d06d851c7a30692c8acb5da3c48bb3dbcec6ad9d8ad124de62b0badc1c2caea8cd2f7af351e92b197c70363b355","af304d4eb15ec4a6e5e8a33005cf09fdae872327ac36e817b9d776efe10a30d16d1b95ef3c5794a23642eeb048df4f52e8e599c264917b2cbf04514e05b9b89af8bb5a7def8ec05db9093bb9dc8fa4bcca3ece9651","a75686e3edd81a0af76fd4d1a7f5db8a6fa95c6d78281a8a868f5ec468a7024565ff4fbd30efcbf31412ba2264f37d4b643408022ce472aeedbaf84aa53101e9159d38d7"],"boardPreview":{"size":5,"cut":2,"rule":"majority","phase":"append","missing":0,"note":"Trace the three copies of request 91. The reply to the client happens after this round."}}],"rcSalt":"3d472d942afff1149d2e07d709ae7274","rcSealed":"22eaba4c7dc257a8c21012470b4818c534eca9f99db0e5be85587e954a4283416738addaf124f47afc3ef17f5288e01cde97b9c8346ef61902274bac517e588c7f05b77e7e5d755d8e178695c405fb8414315a98156779a37cd386803aa97312a65c7f05f77d2d81087610b5b03cd5b3fa63804e7b2916e69ddfd45452213306c51ff92a8e048a1b797bfd35cf12c29f5717c21a0a0fdd6a2f06059434cf0d815f444f0916a9545da4b485248f8094b12175e423fe056456b8901813c536954477d54a5a927b319b7857f85acabf8e03c81fac084ef2d2a6f042c1b098858d5f316f92376cd9538fd34af80979c652a1d94a7567f443ec7720a66dd7421e509d172d09ffa7f52998f6080744e0e5831f7c5c819e16480f79fe763923d69275d27e31e1c75f43e6145490ee52df8505bc0b7d1c972003f21353f247aa93f6410adae7da14995da8de4f586eda3ce9e790c859e754222253d6e407d7bca5678e7ab943e36ab0ee45428999505289ed1487ce4d2359425691f3c1a78fef37503c3333e480d96e201d55afd665e38a84ad4c71410bbf0ce367029b1ded7eae234a96bc6260d8f901ba497ced2959a5"},"audioManifest":{"course_id":"mit-65840-class-01","voice":"orus","voice_style":"Explain the operation clearly, with a short pause for each change on the board.","provider":"Google AI Studio","model":"gemini-3.8-flash-lite-tts","target_lufs":-16.0,"status":"recorded","timing_source":"audio_manifest","clip_count":3,"lecture_total_duration_s":150.23,"lecture_total_minutes":2.5,"lecture_vtt_file":"lecture.vtt","clips":{"part_01":{"id":"part_01","kind":"lecture_beat","title":"Choosing a leader","transcript_sha256":"bef660038dc314de03117a73373ddda53e2d3e30e373fafd8af2b66c4818d435","audio_file":"guides/part_01.m4a","vtt_file":"captions/part_01.vtt","caption_text":"Each circle keeps a list of requests, called a log. Normally a leader puts them in order. Drag the red line. This break is a network partition. Let the servers we can reach choose a leader. Each group runs its own election. Assume their logs agree so far and one candidate stands on each side. Both win. We have split brain. A quorum is a set large enough to make a decision. In Raft, a protocol for agreeing on an ordered log, an election needs a majority of the configured voters. That threshold survives a cable break.","duration_s":38.61,"cues":[{"start":0.0,"end":4.465,"text":"Each circle keeps a list of requests, called a log."},{"start":4.465,"end":7.18,"text":"Normally a leader puts them in order."},{"start":7.18,"end":9.02,"text":"Drag the red line."},{"start":9.02,"end":11.56,"text":"This break is a network partition."},{"start":11.56,"end":14.37,"text":"Let the servers we can reach choose a leader."},{"start":14.37,"end":16.805,"text":"Each group runs its own election."},{"start":16.805,"end":22.01,"text":"Assume their logs agree so far and one candidate stands on each side."},{"start":22.01,"end":23.515,"text":"Both win."},{"start":23.515,"end":25.25,"text":"We have split brain."},{"start":25.25,"end":28.215,"text":"A quorum is a set large enough to make a decision."},{"start":28.215,"end":33.472,"text":"In Raft, a protocol for agreeing on an ordered log, an election needs a"},{"start":33.472,"end":35.955,"text":"majority of the configured voters."},{"start":35.955,"end":38.59,"text":"That threshold survives a cable break."}],"lecture_start_ms":0},"part_02":{"id":"part_02","kind":"lecture_beat","title":"Why majorities overlap","transcript_sha256":"3f11368398aa2baca4e57e979d723f1544d9e93917fc74fd0178604cb4c7d9a1","audio_file":"guides/part_02.m4a","vtt_file":"captions/part_02.vtt","caption_text":"Look at the two brackets. Try to pick a winning group on the left and a completely different winning group on the right. You run out of circles. Even with as little overlap as possible, the middle server appears in both. It keeps its vote on disk through a restart and can back only one candidate in a term. For two rivals to win that term, what would the shared voter have to do? Replace the roster with four servers and cut it down the middle. Neither can elect a leader. Imagine the leader on the left was elected while the network was healthy. After the break, the other side starts a later term and elects a replacement. Has the old leader learned any of this? Reconnect the cable. The servers that remembered the newer election reject the stale request and report the higher term. As soon as the old leader learns that term, it must step down.","duration_s":54.84,"cues":[{"start":0.0,"end":2.205,"text":"Look at the two brackets."},{"start":2.205,"end":4.921,"text":"Try to pick a winning group on the left and a"},{"start":4.921,"end":7.755,"text":"completely different winning group on the right."},{"start":7.755,"end":9.41,"text":"You run out of circles."},{"start":9.41,"end":15.07,"text":"Even with as little overlap as possible, the middle server appears in both."},{"start":15.07,"end":17.884,"text":"It keeps its vote on disk through a restart"},{"start":17.884,"end":20.57,"text":"and can back only one candidate in a term."},{"start":20.57,"end":25.36,"text":"For two rivals to win that term, what would the shared voter have to do?"},{"start":25.36,"end":29.35,"text":"Replace the roster with four servers and cut it down the middle."},{"start":29.35,"end":31.555,"text":"Neither can elect a leader."},{"start":31.555,"end":35.67,"text":"Imagine the leader on the left was elected while the network was healthy."},{"start":35.67,"end":40.732,"text":"After the break, the other side starts a later term and elects a replacement."},{"start":40.732,"end":43.472,"text":"Has the old leader learned any of this?"},{"start":43.472,"end":45.222,"text":"Reconnect the cable."},{"start":45.222,"end":48.361,"text":"The servers that remembered the newer election reject"},{"start":48.361,"end":51.077,"text":"the stale request and report the higher term."},{"start":51.077,"end":54.82,"text":"As soon as the old leader learns that term, it must step down."}],"lecture_start_ms":38610},"part_03":{"id":"part_03","kind":"lecture_beat","title":"Confirming a write","transcript_sha256":"0e25b53389ea0064ef106c00e6fc910061aaa7fe4975d0af21c081198f69ff94","audio_file":"guides/part_03.m4a","vtt_file":"captions/part_03.vtt","caption_text":"Back to five servers. Three elect a leader on the right. Look at what those green replies actually said. They backed a candidate. The new leader writes the request in its own log and sends copies to its followers. A follower checks that the preceding history fits, then stores the entry durably before acknowledging it. Each different server supplies at most one piece of evidence. When the leader knows a majority stored this new entry from its term, it can commit it. Freeze the board just before a reply reaches the leader. Did the follower fail before it wrote the request? Or is the acknowledgement simply late? The same silence fits both stories. Deliver the missing reply. The decision can move forward. A duplicate from a server we already counted would not help. Try the delay control. How many different machines can the leader point to, including its own saved copy?","duration_s":56.78,"cues":[{"start":0.0,"end":1.505,"text":"Back to five servers."},{"start":1.505,"end":3.56,"text":"Three elect a leader on the right."},{"start":3.56,"end":6.755,"text":"Look at what those green replies actually said."},{"start":6.755,"end":8.255,"text":"They backed a candidate."},{"start":8.255,"end":11.034,"text":"The new leader writes the request in its"},{"start":11.034,"end":13.88,"text":"own log and sends copies to its followers."},{"start":13.88,"end":18.722,"text":"A follower checks that the preceding history fits, then stores the entry"},{"start":18.722,"end":20.845,"text":"durably before acknowledging it."},{"start":20.845,"end":24.745,"text":"Each different server supplies at most one piece of evidence."},{"start":24.745,"end":27.186,"text":"When the leader knows a majority stored this"},{"start":27.186,"end":29.465,"text":"new entry from its term, it can commit it."},{"start":29.465,"end":33.22,"text":"Freeze the board just before a reply reaches the leader."},{"start":33.22,"end":36.615,"text":"Did the follower fail before it wrote the request?"},{"start":36.615,"end":39.52,"text":"Or is the acknowledgement simply late?"},{"start":39.52,"end":42.46,"text":"The same silence fits both stories."},{"start":42.46,"end":44.6,"text":"Deliver the missing reply."},{"start":44.6,"end":46.52,"text":"The decision can move forward."},{"start":46.52,"end":50.07,"text":"A duplicate from a server we already counted would not help."},{"start":50.07,"end":51.84,"text":"Try the delay control."},{"start":51.84,"end":56.76,"text":"How many different machines can the leader point to, including its own saved copy?"}],"lecture_start_ms":93450}}}};
// The class, checks, lab failures and quiz all use this same manipulable board.
function createChalkboard(network, onEdit) {
  'use strict';
  const byId = id => document.getElementById(id);
  const canvas = byId('chalkboard-canvas');
  const ctx = canvas.getContext('2d');
  const COLORS = { paper: '#FAF8F4', grid: '#e8e4dc', axis: '#ada699', ink: '#222320', inkMuted: '#55554e',
    col1: '#234fc1', col2: '#08745b', target: '#a45108', collapse: '#b12c28' };
  const goalRadius = 11;
  const {col1: blue, col2: green, collapse: red, target: amber} = COLORS;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  const snap = v => clamp(Math.round(v * 2) / 2, -6, 6);
  const fmt = n => String(Number(n.toFixed(3)));
  const pair = v => '(' + v.map(fmt).join(', ') + ')';
  const add = (a,b) => [a[0] + b[0], a[1] + b[1]];
  const scale = (a,t) => [a[0] * t, a[1] * t];
  const det = (a,b) => a[0]*b[1] - a[1]*b[0];
  const state = { network: null, round: null, frame: null, view: 'columns', edited: false };
  let drag, map;
  function output() {
    const {a1, a2, x} = state;
    return add(scale(a1, x[0]), scale(a2, x[1]));
  }

  function segment(a, b, color, width = 1, dash = []) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function dot([x,y], r, color, fill = COLORS.paper) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  function label(str, [x,y], color, maxWidth, size = 13) {
    ctx.fillStyle = color;
    ctx.font = '600 ' + size + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y, maxWidth);
  }

  function plane(w, h, points) {
    const extent = i => {
      const values = points.map(p => p[i]);
      return [Math.min(-1, ...values), Math.max(1, ...values)];
    };
    const [x0, x1] = extent(0), [y0, y1] = extent(1);
    const unit = Math.min((w - 74) / (x1 - x0), (h - 70) / (y1 - y0), 66);
    const cx = (w - (x0+x1)*unit)/2, cy = (h + (y0+y1)*unit)/2;
    return {unit, cx, cy, at: ([u,v]) => [cx + u*unit, cy - v*unit]};
  }

  function grid(w, h, {unit, cx, cy}) {
    const jump = Math.max(1, Math.ceil(15 / unit));
    const d = jump * unit;
    for (let i = -Math.floor(cx/d); i*d+cx < w; ++i) {
      const x = i*d+cx;
      segment([x,0], [x,h], i ? COLORS.grid : COLORS.axis);
      if (i && x > 12 && x < w-12 && i % Math.ceil(38/d) === 0)
        label(fmt(i*jump), [x,cy+13], COLORS.inkMuted, 31, 11);
    }
    for (let i = -Math.floor((h-cy)/d); cy-i*d > 0; ++i) {
      const y = cy-i*d;
      segment([0,y], [w,y], i ? COLORS.grid : COLORS.axis);
      if (i && y > 12 && y < h-12 && i % Math.ceil(27/d) === 0)
        label(fmt(i*jump), [cx-14,y], COLORS.inkMuted, 26, 11);
    }
  }

  function drawColumns(w, h) {
    const {a1, a2, x, b} = state;
    const area = det(a1, a2), sum = output(), step = scale(a1, x[0]);
    if (!drag) map = plane(w, h, [a1, a2, step, sum, add(a1,a2), b || [0,0]]);
    const {at, unit} = map;
    const o = at([0,0]), first = at(a1), second = at(a2), tip = at(sum);
    grid(w,h,map);
    if (area) {
      // Parallel families of transformed grid lines. Skip crowded lines as
      // the determinant approaches zero, while keeping the true unit cell.
      for (const dir of [a1,a2]) {
        const length = Math.hypot(...dir);
        const spacing = Math.abs(area) * unit / length;
        const stride = Math.max(1, Math.ceil(20 / spacing));
        const diagonal = Math.hypot(w,h);
        // Start at the closest point on each parallel line to the origin.
        // Starting at a far grid intersection clips lines under a large shear.
        const reach = scale([dir[0],-dir[1]],diagonal/length);
        const shift = scale([dir[1],dir[0]],stride*spacing/length);
        const count = Math.ceil(diagonal/(stride*spacing));
        for (let k = -count; k <= count; k++) {
          const q = add(o,scale(shift,k));
          segment(add(q,reach), add(q,scale(reach,-1)), 'rgba(56,80,127,.14)');
        }
      }
      ctx.beginPath();
      ctx.moveTo(...o);
      for (const p of [first,at(add(a1,a2)),second]) ctx.lineTo(...p);
      ctx.closePath();
      ctx.fillStyle = area > 0 ? 'rgba(40,83,185,.12)' : 'rgba(177,44,40,.13)';
      ctx.fill();
      ctx.strokeStyle = area > 0 ? 'rgba(40,83,185,.55)' : red;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      const v = Math.hypot(...a1) ? a1 : a2;
      if (Math.hypot(...v)) segment(at(scale(v,-500)), at(scale(v,500)), red, 2, [6,5]);
      else dot(o, 11, red);
    }
    drawArrow(...o,...at(step),blue,2.2,true);
    drawArrow(...at(step),...tip,green,2.2,true);
    drawArrow(...o,...tip,amber,3,false);
    drawArrow(...o,...second,green,3.4,false);
    drawArrow(...o,...first,blue,3.4,false);
    dot(first,6,blue);
    dot(second,6,green);
    dot(tip,3,amber,amber);
    if (b) dot(at(b),goalRadius,amber,'rgba(250,248,244,0)');
    // Place callouts away from one another, including coincident endpoints.
    const anchors = [first, second, tip, ...(b ? [at(b)] : [])];
    const used = [];
    const name = (point, str, ink) => {
      for (const [dx,dy] of [[0,-22],[0,22],[31,0],[-31,0],[28,-22],[-28,22],[28,22],[-28,-22]]) {
        const p = add(point,[dx,dy]);
        if (p[0] < 21 || p[0] > w-21 || p[1] < 12 || p[1] > h-12 ||
            used.some(q => Math.abs(q[0]-p[0]) < 40 && Math.abs(q[1]-p[1]) < 20) ||
            anchors.some(q => Math.abs(q[0]-p[0]) < 25 && Math.abs(q[1]-p[1]) < 18)) continue;
        ctx.fillStyle = COLORS.paper;
        ctx.fillRect(p[0]-17,p[1]-9,34,18);
        label(str,p,ink,34,14);
        used.push(p);
        return;
      }
    };
    name(first,'a₁',blue);
    name(second,'a₂',green);
    const hit = b && b.every((v,i) => v === sum[i]);
    name(tip,'out',amber);
    if (b && !hit) name(at(b),'goal',amber);
  }
  function drawArrow(sx0, sy0, sx1, sy1, color, width, dashed) {
    const dx = sx1 - sx0;
    const dy = sy1 - sy0;
    const len = Math.hypot(dx, dy);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    if (dashed) ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(sx0, sy0);
    ctx.lineTo(sx1, sy1);
    ctx.stroke();
    ctx.setLineDash([]);

    if (len > 8) {
      const ang = Math.atan2(dy, dx);
      const head = Math.min(12, 6 + width * 1.6);
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx1 - head * Math.cos(ang - 0.42), sy1 - head * Math.sin(ang - 0.42));
      ctx.lineTo(sx1 - head * Math.cos(ang + 0.42), sy1 - head * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawProjection(w, h) {
    const {targets} = state.frame;
    const [u,v] = targets[0];
    const level = Math.max(2,Math.abs(state.height),Math.abs(targets[1][2]));
    const unit = Math.min((h-98)/(2*level),w/15);
    const cy = h/2;
    for (const side of [0,1]) {
      const cx = w*(side ? .75 : .25);
      const project = ([a,b,c]) => [cx + (a-b)*unit, cy - ((a+b)*.38 + c)*unit];
      const origin = project([0,0,0]);
      const pos = ([a,b,c]) => project([a-u,b-v,c]);
      for (let i=-2;i<=2;i++) {
        segment(project([i,-2,0]),project([i,2,0]),COLORS.axis);
        segment(project([-2,i,0]),project([2,i,0]),COLORS.axis);
      }
      const point = [u,v,side ? 0 : state.height];
      const away = pos(side ? targets[1] : point);
      segment(origin,away,side ? red : blue,2,[4,3]);
      dot(origin,8,amber);
      if (side) dot(away,6,red);
      dot(pos(point),4,side ? amber : blue,side ? amber : blue);
      label(side ? 'Output' : 'Input', [cx,19], COLORS.ink,w/2-12,15);
      label(pair(point),[cx,h-21],side ? amber : blue,w/2-12,14);
    }
    segment([w/2,8],[w/2,h-8],COLORS.axis);
  }

  // Each cut is a fresh snapshot of a fixed roster. One candidate per
  // component, identical starting logs, and current-term proposals only.
  // An election vote never substitutes for a durable log acknowledgement.
  function quorumRound({ size, cut, rule, phase, missing = 0 }) {
    const majority = Math.floor(size / 2) + 1;
    const members = Array.from({ length: size }, (_, i) => String.fromCharCode(65 + i));
    const messages = [];
    const divided = cut > 0 && cut < size;
    const groups = [members.slice(0, cut), members.slice(cut)];
    const result = { members, majority, messages, divided, sides: [],
      splitBrain: false, conflictingCommits: false, level: 'calm' };
    const newer = members.slice(-majority);
    if (phase === 'overlap') {
      const earlier = members.slice(0, majority);
      const shared = earlier.filter(id => newer.includes(id));
      const summary = 'Both sets need ' + majority + ' of ' + size + '. They share at least '
        + shared.length + (shared.length === 1 ? ' voter' : ' voters') + ' (' + shared.join(', ')
        + ' here). A voter can support only one candidate per term.';
      return { ...result, earlier, newer, shared, summary };
    }

    if (phase === 'fence') {
      // The last majority has already persisted term 8. A still thinks
      // it leads term 7. A disconnected peer cannot know it was replaced.
      const contacts = divided ? groups[0] : members;
      const rejects = contacts.filter(id => newer.includes(id));
      const oldCopies = contacts.length - rejects.length;
      for (const voter of contacts.slice(1)) {
        messages.push({ from: 'A', to: voter, kind: 'write' });
        messages.push({ from: voter, to: 'A', kind: newer.includes(voter) ? 'reject' : 'ack' });
      }
      const summary = rejects.length
        ? 'Term 8 reached ' + rejects.join(', ') + '. They reject the old request. A sees a higher term and steps down.'
        : 'A still believes it leads. Only ' + oldCopies + ' of ' + size
          + ' can store its old request. A needs ' + majority + ' and cannot commit a write.';
      return { ...result, newer, rejects, oldCopies, steppedDown: rejects.length > 0, summary };
    }

    for (const [index, ids] of groups.entries()) {
      if (!ids.length) continue;
      const voters = index ? ids.slice().reverse() : ids;
      const candidate = voters[0];
      const need = rule === 'majority' ? majority : rule === 'local'
        ? Math.floor(ids.length / 2) + 1 : Math.floor(size / 2);
      const elected = voters.length >= need;
      const writing = elected && phase === 'append';
      const replies = writing ? voters.slice(0, Math.max(1, voters.length - missing)) : [];
      // Keep ballots off the replication view. Only a leader can send an entry.
      for (const voter of phase === 'election' || elected ? voters.slice(1) : []) {
        messages.push({ from: candidate, to: voter, kind: writing ? 'write' : 'request' });
        messages.push({ from: voter, to: candidate, kind: !writing ? 'vote' : replies.includes(voter) ? 'ack' : 'lost' });
      }
      result.sides.push({ ids, side: !divided ? 'Joined' : index ? 'Right' : 'Left',
        candidate, need, voters, elected, replies, committed: writing && replies.length >= need });
    }
    const leaders = result.sides.filter(s => s.elected);
    const confirms = leaders.filter(s => s.committed);
    result.splitBrain = leaders.length > 1;
    result.conflictingCommits = confirms.length > 1;
    result.level = result.splitBrain ? 'danger' : rule !== 'majority' ? 'warn' : 'calm';
    const outcome = result.conflictingCommits ? 'Split brain. Both groups could confirm different values at the same log position.'
      : result.splitBrain ? 'Split brain. Both sides claim leadership in the same term.'
      : !leaders.length ? 'No leader. Neither side has enough votes.'
      : phase === 'election' ? leaders[0].candidate + ' wins the election. Votes alone cannot confirm a write.'
      : !confirms.length ? 'A leader won, but it lacks enough storage replies to commit this entry.'
      : confirms[0].candidate + ' can commit this entry. Apply it in log order.';
    const tally = result.sides.map(s => s.side + ' · ' + s.candidate + ' gets ' + s.voters.length
      + (s.voters.length === 1 ? ' vote' : ' votes') + (phase === 'append' && s.elected
        ? ' and ' + s.replies.length + (s.replies.length === 1 ? ' copy' : ' copies') : '') + ' (needs ' + s.need + ').');
    result.summary = (rule === 'majority' ? '' : 'Unsafe rule. ') + outcome + ' ' + tally.join(' ');
    return result;
  }

  function drawQuorumBoard(w, h) {
    const board = state.network;
    const { size, cut, phase } = board;
    const round = state.round;
    const pad = 14, pitch = (w - pad * 2) / size, cy = h / 2;
    const r = Math.min(20, pitch * 0.37);
    const x = id => pad + (round.members.indexOf(id) + 0.5) * pitch;
    const at = pad + cut * pitch;
    const overlap = phase === 'overlap', fence = phase === 'fence';
    function label(text, px, py, color, sizePx = 13, width = w - 14) {
      ctx.fillStyle = color;
      ctx.font = '600 ' + sizePx + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, px, py, width);
    }
    const heading = { election: 'Election · same round', append: 'Write · current term',
      overlap: 'Two possible voting sets', fence: 'Old request · A in term 7' };
    label(heading[phase], w / 2, 19, COLORS.ink, 15);
    const ruleLabel = board.rule === 'local' ? 'Unsafe · each side counts only itself'
      : board.rule === 'minority' ? 'Unsafe · ' + Math.floor(size / 2) + ' of ' + size + ' is enough'
      : size + ' voters   /   ' + round.majority + ' for a majority';
    label(ruleLabel, w / 2, 40, board.rule === 'majority' ? COLORS.inkMuted : COLORS.collapse);

    if (overlap) {
      for (const [ids, direction, color] of [[round.earlier, -1, COLORS.col1], [round.newer, 1, COLORS.col2]]) {
        const y = cy + direction * (r + Math.min(24,cy-64-r));
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x(ids[0]), y);
        ctx.lineTo(x(ids[ids.length - 1]), y);
        for (const id of ids) {
          ctx.moveTo(x(id), y);
          ctx.lineTo(x(id), cy + direction * (r + 3));
        }
        ctx.stroke();
        label(ids.join('   '), (x(ids[0]) + x(ids[ids.length - 1])) / 2, y + direction * 15, color);
      }
      label('Shared · ' + round.shared.join(', '), w / 2, h - 20, COLORS.target, 15);
    } else {
      if (round.divided) {
        ctx.strokeStyle = COLORS.collapse;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(at, 54); ctx.lineTo(at, h - 52); ctx.stroke();
        ctx.setLineDash([]);
        // Wide hit area covers the full board. The small grip marks the active cut.
        ctx.fillStyle = COLORS.collapse;
        ctx.fillRect(at - 9, 53, 18, 6);
        ctx.fillRect(at - 9, h - 59, 18, 6);
      }
      for (const { from, to, kind } of round.messages) {
        const send = kind === 'request' || kind === 'write';
        const sign = send ? -1 : 1;
        const delay = kind === 'lost';
        const color = delay ? COLORS.inkMuted : kind === 'reject' ? COLORS.collapse
          : send ? COLORS.col1 : COLORS.col2;
        const startX = x(from), endX = x(to);
        const y = cy + sign * (r + 3);
        const spread = Math.abs(endX - startX) / ((size - 1) * pitch);
        const dy = 20 + Math.max(0, h / 2 - 84 - r) * spread;
        const elbow = y + sign * dy * 1.28;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        if (delay) ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.bezierCurveTo(startX, elbow, endX, elbow, endX, y);
        ctx.stroke();
        ctx.setLineDash([]);
        // Center the arrowhead on each arc so several replies to one
        // candidate have individually legible directions.
        const mx = (startX + endX) / 2, my = y + (elbow - y) * 0.75;
        if (delay || kind === 'reject') {
          ctx.fillStyle = COLORS.paper;
          ctx.beginPath(); ctx.arc(mx, my, 6, 0, Math.PI * 2); ctx.fill();
          label(delay ? '…' : '×', mx, my - (delay ? 3 : 0), color, 16);
        } else {
          const dir = Math.sign(endX - startX);
          ctx.fillStyle = color;
          ctx.beginPath(); ctx.moveTo(mx + dir * 5, my);
          ctx.lineTo(mx - dir * 4, my - 4); ctx.lineTo(mx - dir * 4, my + 4);
          ctx.closePath(); ctx.fill();
        }
      }
      const left = fence ? 'Term 8 · ' + round.newer.join(' ') :
        round.sides.map(s => s.candidate + ' · ' + (s.committed ? 'committed' : s.elected ? 'leader' : 'waiting')).join('     ');
      label(left, w / 2, h - 34, round.splitBrain ? COLORS.collapse : COLORS.ink, 14);
      label(round.divided ? 'Drag the red cut to change sides' : 'Joined · drag to cut the network', w / 2, h - 14, COLORS.inkMuted, 12);
    }

    for (const id of round.members) {
      const candidate = round.sides.some(s => s.candidate === id);
      const witness = overlap && round.shared.includes(id);
      const current = fence && round.newer.includes(id);
      const color = witness || candidate ? COLORS.target : current ? COLORS.col2
        : fence && id === 'A' ? COLORS.collapse : COLORS.ink;
      ctx.fillStyle = witness || candidate ? '#FEF3E2' : current ? '#E6F5EF' : COLORS.paper;
      ctx.strokeStyle = color;
      ctx.lineWidth = candidate || witness ? 2.8 : 1.6;
      ctx.beginPath(); ctx.arc(x(id), cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      label(id, x(id), cy, color, Math.min(16, r));
    }
  }


  function drawRows(w,h) {
    const {a1,a2,x,b} = state;
    const area = det(a1,a2);
    const solution = area ? [det(b,a2)/area,det(a1,b)/area] : null;
    const intercepts = [];
    for (let i=0;i<2;i++) {
      if (a1[i]) intercepts.push([b[i]/a1[i],0]);
      if (a2[i]) intercepts.push([0,b[i]/a2[i]]);
    }
    const m = plane(w,h,[x,solution || [0,0],...intercepts]);
    grid(w,h,m);
    for (const i of [0,1]) {
      const a = a1[i], c = a2[i], color = i ? green : blue;
      if (a || c) {
        const anchor = a ? [b[i]/a,0] : [0,b[i]/c];
        const dir = [c,-a];
        segment(m.at(add(anchor,scale(dir,-500))),m.at(add(anchor,scale(dir,500))),color,2.5,i ? [8,4] : []);
      }
      if (a) dot(m.at([b[i]/a,0]),3,color);
      if (c) dot(m.at([0,b[i]/c]),3,color);
      label('Row ' + (i+1) + ' · ' + a + 'u ' + (c < 0 ? '− ' : '+ ') + Math.abs(c) +
        'v = ' + b[i], [w/2,i?h-14:14],color,w-20);
    }
    if (solution) dot(m.at(solution),10,amber);
    dot(m.at(x),4,amber,amber);
  }

  function drawDual(w,h) {
    const radius = Math.min(w/2-14,h-74)/2;
    const unit = radius / 7.5;
    for (const col of [0,1]) {
      const x = w*(col ? .75 : .25), y = h/2;
      segment([x-radius,y],[x+radius,y],COLORS.axis);
      segment([x,y-radius],[x,y+radius],COLORS.axis);
      const p = ([u,v]) => [x+u*unit,y-v*unit];
      const line = (offset,sign,color,dash) => segment(p([-7,offset-3.5*sign]),p([7,offset+3.5*sign]),color,2.5,dash);
      if (col) line(0,1,blue);
      else {
        line(0,-1,red);
        if (state.b[0]) {
          line(1.5,-1,COLORS.inkMuted,[4,3]);
          // Trading two blue steps for one green connects these solutions.
          const start = p([3,0]), end = p([1,1]);
          segment(start,end,amber,2.5);
          dot(start,4,amber);
          dot(end,4,amber);
          label('(3, 0)',add(start,[12,17]),amber,42,12);
          label('(1, 1)',add(end,[-10,-17]),amber,42,12);
        }
      }
      const vec = col ? output() : state.x;
      if (col) dot(p(state.b),10,amber);
      dot(p(vec),4,amber,amber);
      label(col ? 'Output' : 'Input',[x,18],COLORS.ink,w/2-20,15);
      label(col ? 'Column space' : 'Nullspace',[x,39],col ? blue : red,w/2-20);
      label(pair(vec),[x,h-20],amber,w/2-16,14);
    }
    segment([w/2,8],[w/2,h-8],COLORS.axis);
  }

  function paint() {
    const {width:w,height:h} = canvas.getBoundingClientRect();
    if (w < 120 || h < 120 || !state.frame) return;
    const dpr = Math.min(3,window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w*dpr)) canvas.width = Math.round(w*dpr);
    if (canvas.height !== Math.round(h*dpr)) canvas.height = Math.round(h*dpr);
    ctx.save();
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0,0,w,h);
    if (network) drawQuorumBoard(w,h);
    else if (state.view === 'plane') drawProjection(w,h);
    else if (state.view === 'dual') drawDual(w,h);
    else if (state.view === 'rows') drawRows(w,h);
    else drawColumns(w,h);
    ctx.restore();
  }

  function setSlider(name, value) {
    byId(name+'-slider').value = String(value);
    byId(name+'-val').textContent = fmt(value);
  }

  function syncMatrix() {
    const {a1,a2,x,b,view} = state;
    const plane = view === 'plane', dual = view === 'dual';
    byId('matrix-controls').hidden = plane;
    byId('height-control').hidden = !plane;
    if (plane) {
      const {targets} = state.frame;
      setSlider('height',state.height);
      byId('formula').textContent = '(u, v, w) → (u, v, 0)';
      return 'Orange ring ' + pair(targets[0]) + ' · Red ring ' + pair(targets[1]);
    }
    byId('input-pair').hidden = dual;
    byId('input-line').hidden = !dual;
    byId('column-controls').hidden = dual;
    byId('change-view').hidden = !b || dual;
    byId('change-view').textContent = view === 'rows' ? 'View columns' : 'View rows';
    for (const i of [0,1]) {
      const name = 'a'+(i+1);
      setSlider('x'+(i+1),x[i]);
      setSlider(name+'x',state[name][0]);
      setSlider(name+'y',state[name][1]);
    }
    if (dual) {
      const slider = byId('null-slider'), base = b[0]/2;
      slider.min = String((base-6)/2);
      slider.max = String((base+6)/2);
      setSlider('null',x[1]);
    }
    const area = det(a1,a2);
    const result = output();
    const hits = b && b.every((v,i) => v === result[i]);
    const summary = 'Input ' + pair(x) + ' → ' + pair(result) + (b ? ' · ' + (hits ? state.frame.result_label || 'Matches goal' : 'Goal '+pair(b)) : '');
    if (state.edited) {
      byId('formula').textContent = x[0] + ' × ' + pair(a1) + ' + ' + x[1] + ' × ' + pair(a2) + ' = ' + pair(result);
      byId('board-note').textContent = dual ? 'Move along the input line. Each offset leaves the output unchanged.'
        : view === 'rows' ? 'The dot marks your input. A solution must satisfy both rows.'
        : area ? 'The cell has signed area ' + fmt(area) + (b ? '. Compare the orange tip with the target ring.' : '. Drag either column tip to change the area.')
        : 'The columns are dependent. Can a change of inputs leave the result unchanged?';
    }
    const columns = view === 'columns' ? 'Blue column a₁ ' + pair(a1) + ' · Green column a₂ ' + pair(a2) + '\n' : '';
    const signed = state.frame.show_area || (state.edited && view === 'columns') ? '\nSigned area · det = ' + fmt(area) : '';
    return columns + summary + signed;
  }

  function possibleDelays({size,cut,phase,rule}) {
    const largest = Math.max(cut,size-cut);
    if (phase !== 'append' || (rule === 'majority' && 2*largest <= size)) return 0;
    return largest - 1; // The leader always knows its own copy.
  }

  function syncNetwork() {
    const {size,cut,phase,rule,missing} = state.network;
    const result = state.round = quorumRound(state.network);
    byId('roster-size').value = String(size);
    byId('quorum-rule').value = rule;
    byId('quorum-rule').disabled = phase === 'fence' || phase === 'overlap';
    byId('round-phase').value = phase;
    byId('cut-controls').hidden = phase === 'overlap';
    byId('network-heal').disabled = phase === 'overlap';
    byId('partition-cut').max = String(size);
    byId('partition-cut').value = String(cut);
    byId('partition-label').textContent = cut + ' left · ' + (size-cut) + ' right';
    byId('ack-controls').hidden = phase !== 'append';
    const limit = possibleDelays(state.network);
    byId('missing-acks').max = String(limit);
    byId('missing-acks').disabled = limit === 0;
    byId('missing-acks').value = String(missing);
    byId('missing-label').textContent = String(missing);
    if (state.edited) {
      byId('formula').textContent = 'Majority of roster = ' + result.majority + ' of ' + size +
        ' · minimum overlap ' + (2*result.majority-size);
      byId('board-note').textContent = phase === 'overlap'
        ? 'Change the roster and count the voters inside both brackets.'
        : phase === 'fence' ? 'Move the cut until A receives a reply from a server that knows the later term.'
        : 'Try a different cut. Does the number of leaders change?';
    }
    byId('readout').classList.toggle('danger',result.splitBrain);
    return result.summary;
  }

  function render() {
    if (!state.frame) return;
    if (!state.edited) {
      byId('formula').textContent = state.frame.formula || 'Test the example';
      byId('board-note').textContent = state.frame.note;
    }
    byId('scene').hidden = !state.frame.scene || state.edited;
    byId('scene').textContent = state.frame.scene || '';
    const description = network ? syncNetwork() : syncMatrix();
    byId('readout').textContent = description;
    canvas.setAttribute('aria-label', description);
    paint();
  }

  function show(frame) {
    drag = null;
    state.frame = frame;
    state.edited = false;
    if (network) {
      state.network = {size:frame.size,cut:frame.cut,phase:frame.phase,rule:frame.rule,missing:frame.missing || 0};
    } else if (frame.kind === 'three_d_collapsed') {
      state.height = frame.targets[1][2];
      state.view = 'plane';
    } else {
      state.view = frame.view || 'columns';
      for (const k of ['a1','a2','x','b']) state[k] = frame[k]?.slice() || null;
    }
    render();
  }

  function changed() {
    const frame = state.frame;
    if (network) {
      state.edited = Object.entries(state.network).some(([k,v]) => v !== (frame[k] ?? 0));
    } else if (state.view === 'plane') {
      state.edited = state.height !== frame.targets[1][2];
    } else {
      state.edited = state.view !== (frame.view || 'columns') || ['a1','a2','x'].some(k=>state[k].some((v,i)=>v!==frame[k][i]));
    }
    onEdit();
    render();
  }

  function changeNetwork(delta) {
    const n = state.network;
    Object.assign(n,delta);
    n.cut = clamp(n.cut,0,n.size);
    n.missing = clamp(n.missing,0,possibleDelays(n));
    if (n.phase === 'fence' || n.phase === 'overlap') n.rule = 'majority';
    changed();
  }

  function weight(axis, setter) {
    const input = byId(axis+'-slider');
    const apply = v => {
      setter(clamp(v, Number(input.min), Number(input.max)));
      changed();
    };
    input.addEventListener('input', () => apply(Number(input.value)));
    byId(axis+'-minus').addEventListener('click', () => apply(Number(input.value)-.5));
    byId(axis+'-plus').addEventListener('click', () => apply(Number(input.value)+.5));
  }

  if (network) {
    for (const [id,key] of [['roster-size','size'],['quorum-rule','rule'],['round-phase','phase'],
      ['partition-cut','cut'],['missing-acks','missing']]) {
      const field = byId(id);
      field.addEventListener(key === 'cut' || key === 'missing' ? 'input' : 'change',
        () => changeNetwork({[key]: key === 'rule' || key === 'phase' ? field.value : Number(field.value)}));
    }
    byId('network-heal').addEventListener('click', () => changeNetwork({cut:state.network.size}));
  } else {
    for (const i of [0,1]) {
      weight('x'+(i+1),v => { state.x[i] = v; });
      for (const axis of ['a1','a2']) weight(axis+'xy'[i],v => { state[axis][i] = v; });
    }
    weight('height',v => { state.height = v; });
    weight('null',t => { state.x = [state.b[0]/2-2*t,t]; });
    byId('change-view').addEventListener('click', () => {
      state.view = state.view === 'rows' ? 'columns' : 'rows';
      changed();
    });
  }

  function move(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX-rect.left, y = event.clientY-rect.top;
    if (network) return changeNetwork({cut:Math.round((x-14)*state.network.size/(rect.width-28))});
    const next = [(x-map.cx)/map.unit,(map.cy-y)/map.unit];
    if (drag.kind === 'output') {
      const {a1,a2,b} = state, area = det(a1,a2);
      if (area) {
        const solve = v => [snap(det(v,a2)/area),snap(det(a1,v)/area)];
        state.x = solve(next);
        // A few pixels near the target can span several half steps when the
        // columns are almost parallel. Only snap if the controls can reach it.
        if (b) {
          const [gx,gy] = map.at(b);
          if (Math.hypot(x-gx,y-gy) <= goalRadius) {
            const [u,v] = solve(b);
            if (b.every((n,i) => u*a1[i]+v*a2[i] === n)) state.x = [u,v];
          }
        }
      }
    } else state[drag.kind] = next.map(snap);
    changed();
  }

  canvas.addEventListener('pointerdown', event => {
    if (drag || (network ? state.network.phase === 'overlap' : state.view !== 'columns')) return;
    let kind = 'cut';
    if (!network) {
      const rect = canvas.getBoundingClientRect();
      const dist = point => {
        const [x,y] = map.at(point);
        return Math.hypot(event.clientX-rect.left-x,event.clientY-rect.top-y);
      };
      const candidates = [['a2',dist(state.a2)],['a1',dist(state.a1)]];
      if (det(state.a1,state.a2)) candidates.push(['output',dist(output())]);
      const best = candidates.sort((a,b) => a[1]-b[1])[0];
      if (best[1] > 26) return;
      kind = best[0];
    }
    event.preventDefault();
    drag = {kind,id:event.pointerId};
    canvas.setPointerCapture?.(event.pointerId);
    onEdit();
    if (network) move(event);
  });
  canvas.addEventListener('pointermove',move);
  for (const name of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(name,event => {
      if (drag && drag.id === event.pointerId) { drag = null; paint(); }
    });
  }
  byId('restore').addEventListener('click',() => { onEdit(); show(state.frame); });
  window.addEventListener('resize',paint);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(paint).observe(canvas);
  return {show,paint,state};
}
// Only a click on Run creates a worker. Source text stays out of the page's
// JavaScript environment, and the worker receives inputs without answer keys.
function attachLab(config, inspect, onCredit) {
  'use strict';
  const byId = id => document.getElementById(id);
  const problem = config.problemSet;
  const prior = config.upstream;
  const programs = [...prior, problem];
  const editor = byId('code');
  const fields = [];
  const deadline = 250;
  const storageKey = p => 'ftl.program.1.' + config.key.split('_')[0] + '.' + p.fn_name;
  let active, download, credited = false;

  function installPsetWorker(stages) {
    const send = self.postMessage.bind(self);
    const stringify = JSON.stringify;
    const keys = Object.keys;
    const forbidden = new Set(['__proto__', 'constructor', 'prototype']);
    for (const name of ['postMessage', 'fetch', 'importScripts', 'XMLHttpRequest', 'Worker',
      'SharedWorker', 'WebSocket', 'EventSource', 'BroadcastChannel', 'indexedDB', 'caches']) {
      Object.defineProperty(self, name, { value: undefined, configurable: false });
    }
    for (const obj of [Object, Array, Number, String, JSON, Reflect]) {
      if (obj.prototype) Object.freeze(obj.prototype);
      Object.freeze(obj);
    }

    function copyAnswer(value, depth, budget) {
      if (--budget.left < 0 || depth > 6) throw Error('Return a smaller result.');
      if (value === null || typeof value === 'boolean') return value;
      if (typeof value === 'number') {
        if (!Number.isFinite(value)) throw Error('A result is not finite. Check the array indices and any divisions.');
        return value;
      }
      if (typeof value === 'string' && value.length <= 256) return value;
      const array = Array.isArray(value);
      if (!value || typeof value !== 'object' ||
          (!array && ![Object.prototype, null].includes(Object.getPrototypeOf(value)))) {
        throw Error('Return plain data from the function.');
      }
      const names = keys(value);
      if (names.length > 128 || (array && names.length !== value.length)) throw Error('Invalid result size.');
      const clean = array ? [] : Object.create(null);
      for (const key of names) {
        const field = Object.getOwnPropertyDescriptor(value, key);
        if (key.length > 64 || forbidden.has(key) || !Object.hasOwn(field, 'value')) {
          throw Error('Use plain fields for the result.');
        }
        clean[key] = copyAnswer(field.value, depth + 1, budget);
      }
      return clean;
    }

    self.onmessage = ({ data }) => {
      self.onmessage = null;
      if (data.type !== 'run' || !Array.isArray(data.cases) || data.cases.length !== stages.length * 6) return;
      const results = [];
      for (const { id, args, stage } of data.cases) {
        try {
          const answer = copyAnswer(stages[stage](...args), 0, { left: 192 });
          if (stringify(answer).length > 4096) throw Error('Return a smaller result.');
          results.push({ id, answer });
        } catch (e) {
          const reason = e && typeof e.message === 'string' ? e.message : 'No result returned.';
          results.push({ id, error: reason.slice(0, 180) });
        }
      }
      send({ type: 'results', results });
    };
  }

  function matchesAnswer(actual, expected) {
    if (typeof expected === 'number') {
      return Number.isFinite(actual) && Math.abs(actual - expected) <= 1e-6 * Math.max(1, Math.abs(expected));
    }
    if (!expected || typeof expected !== 'object') return actual === expected;
    if (!actual || typeof actual !== 'object' || Array.isArray(actual) !== Array.isArray(expected)) return false;
    const names = Object.keys(expected);
    return names.length === Object.keys(actual).length &&
      names.every(key => Object.hasOwn(actual, key) && matchesAnswer(actual[key], expected[key]));
  }

  function node(tag,text) {
    const n = document.createElement(tag);
    n.textContent = text;
    return n;
  }

  function lines(body) {
    return body.split(/\r\n|[\n\r\u2028\u2029]/).filter(v => v.trim()).length;
  }

  function signature(p) {
    return 'function ' + p.fn_name + '(' + p.arg_names.join(', ') + ') {';
  }

  function checkBody(p,code) {
    if (!code.trim() || lines(code) > 6 || new TextEncoder().encode(code).length > 8192)
      throw Error(p.fn_name + ' must fit in six nonempty lines and 8 KiB.');
    if (/\b(?:eval|Function|import)\s*[(\/]/.test(code))
      throw Error('Use the provided inputs and local calculations only.');
  }

  function sourceText() {
    return programs.map((p,i) => {
      const body = fields[i].value;
      checkBody(p,body);
      return signature(p) + '\n' + body + '\n}';
    }).join('\n\n');
  }

  function workerScript(source) {
    const names = programs.map(p => p.fn_name);
    return '"use strict";\n(' + installPsetWorker.toString() + ')([' + names.join(',') + ']);\n' + source;
  }

  function info(text) { byId('result').textContent = text; }

  function cancel() {
    if (active) active('Run canceled. Run again when ready.');
  }

  function invalidate() {
    cancel();
    if (download) URL.revokeObjectURL(download);
    download = null;
    byId('download').removeAttribute('href');
    byId('passed').hidden = true;
    byId('save-status').textContent = '';
    byId('cases').replaceChildren();
    byId('lines').textContent = lines(editor.value) + ' / 6 nonempty lines';
    onCredit(false, 0);
    credited = false;
    info('Predict the first failure, then run.');
  }

  function listCase(unit, result, passed) {
    const row = node('li','');
    row.className = passed ? 'pass' : 'fail';
    const details = node('details','');
    const heading = node('summary',(passed ? 'Pass · ' : 'Review · ') + unit.label);
    details.appendChild(heading);
    details.open = !passed;
    const show = (name,value) => details.appendChild(node('code', name + '  ' + JSON.stringify(value)));
    show('Input',unit.args);
    if (result.error) details.appendChild(node('code',result.error));
    else show('Output',result.answer);
    if (!passed) show('Expected',unit.expected);
    const button = node('button','Inspect on board ↑');
    button.addEventListener('click',() => inspect(unit.board_preview,button,unit.label));
    details.appendChild(button);
    row.appendChild(details);
    byId('cases').appendChild(row);
  }

  const cases = programs.flatMap((p,stage) =>
    p.unit_cases.map(({id,args}) => ({id:p.fn_name+'/'+id,args,stage})));

  function grade(payload,source) {
    const results = payload?.results;
    if (payload?.type !== 'results' || !Array.isArray(results) || results.length !== cases.length ||
        cases.some((test,i) => results[i]?.id !== test.id))
      return info('The worker did not return the requested cases. Check the function body.');
    let passes = 0;
    for (const [i,result] of results.entries()) {
      const stage = cases[i].stage;
      const p = programs[stage], unit = p.unit_cases[i % 6];
      const pass = !result.error && matchesAnswer(result.answer,unit.expected);
      if (p !== problem) {
        if (pass) continue;
        byId('dependencies').open = true;
        info('Check ' + p.fn_name + ' first. Input ' + JSON.stringify(unit.args) +
          ' expected ' + JSON.stringify(unit.expected) + '. ' + (result.error || 'Got ' + JSON.stringify(result.answer)));
        onCredit(false, 0);
        return;
      }
      if (pass) passes++;
      listCase(unit,result,pass);
    }
    info(passes + '/6 passed' + (prior.length ? ' · ' + (6*prior.length) + ' earlier cases passed' : ''));
    if (passes !== 6) { onCredit(false, passes); return; }
    credited = true;
    onCredit(true, 6);
    byId('passed').hidden = false;
    byId('program').textContent = source;
    download = URL.createObjectURL(new Blob([source+'\n'],{type:'text/javascript'}));
    byId('download').setAttribute('href',download);
    byId('download').setAttribute('download',config.key+'-program.js');
  }

  function run() {
    invalidate();
    let source;
    try { source = sourceText(); }
    catch (e) { return info(e.message); }
    const start = performance.now();
    const timeout = 'Stopped after 250 ms. Check for a loop that never finishes.';
    let worker, url, timer, done = false;
    function finish(message, result) {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      worker?.terminate();
      if (url) URL.revokeObjectURL(url);
      active = null;
      byId('run').removeAttribute('aria-busy');
      if (message) info(message);
      else grade(result,source);
    }
    try {
      active = finish;
      const script = workerScript(source);
      url = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }));
      timer = window.setTimeout(() => finish(timeout),Math.max(0,deadline-(performance.now()-start)));
      worker = new Worker(url);
      info('Running in a separate worker…');
      byId('run').setAttribute('aria-busy','true');
      worker.onmessage = e => performance.now()-start >= deadline ? finish(timeout) : finish('',e.data);
      worker.onmessageerror = () => finish('Unreadable worker result.');
      worker.onerror = e => {
        e.preventDefault();
        finish('Check the JavaScript. ' + (e.message || 'The worker stopped.').slice(0,180));
      };
      worker.postMessage({type:'run',cases});
    } catch (e) { finish('Could not run. ' + e.message); }
  }

  function saved(p) {
    try {
      const body = window.localStorage.getItem(storageKey(p));
      if (!body) return null;
      checkBody(p,body);
      return body;
    } catch (_) { return null; }
  }

  for (const p of prior) {
    const id = 'body-' + p.fn_name;
    const label = node('label',signature(p));
    label.setAttribute('for',id);
    const field = node('textarea','');
    field.setAttribute('id',id);
    field.setAttribute('autocomplete','off');
    field.spellcheck = false;
    field.rows = 7;
    field.value = p.code;
    for (const el of [label,field,node('code','}')]) byId('upstream').appendChild(el);
    fields.push(field);
  }
  if (prior.length) {
    byId('dependencies').hidden = false;
    byId('dependency-summary').textContent = 'Earlier functions · ' + prior.map(p => p.fn_name).join(', ');
  }
  editor.value = problem.starter_code;
  fields.push(editor);
  fields.forEach(field => field.addEventListener('input',invalidate));
  byId('reset-code').addEventListener('click',() => { editor.value = problem.starter_code; invalidate(); });
  byId('load-defaults').addEventListener('click',() => {
    prior.forEach((p,i) => { fields[i].value = p.code; });
    invalidate();
    byId('load-status').textContent = 'Using the supplied functions.';
  });
  byId('load-work').addEventListener('click',() => {
    const loaded = [];
    prior.forEach((p,i) => {
      const body = saved(p);
      if (body) { fields[i].value = body; loaded.push(p.fn_name); }
    });
    if (loaded.length) invalidate();
    byId('load-status').textContent = loaded.length ? 'Loaded ' + loaded.join(', ') + '. Review before running.'
      : 'No saved functions here. When local files have separate storage, paste earlier function bodies above.';
  });
  byId('save-work').addEventListener('click',() => {
    if (!credited) return;
    try {
      // Supplied imports may differ from work the learner deliberately saved.
      window.localStorage.setItem(storageKey(problem),editor.value);
      byId('load-current').hidden = false;
      byId('save-status').textContent = 'Saved locally. Only ' + problem.fn_name + ' changed. Download the complete program to keep every function.';
    } catch (_) { byId('save-status').textContent = 'Local storage is unavailable. Download your program to keep it.'; }
  });
  byId('load-current').hidden = !saved(problem);
  byId('load-current').addEventListener('click',() => {
    const body = saved(problem);
    if (body) { editor.value = body; invalidate(); info('Review the saved function before running.'); }
    else info('No saved function is available.');
  });
  byId('run').addEventListener('click',run);
  window.addEventListener('pagehide',cancel);
  invalidate();
  return {cancel};
}
(function () {
  'use strict';
  const CONFIG = window.__SEMINAR_CONFIG__;
  const byId = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const UTF8_ENC = new TextEncoder();
  const UTF8_DEC = new TextDecoder();

  /* ---------------- Pure-JS FIPS 180-4 SHA-256 + SHA-256-CTR (works on HTTP LAN & localhost) ---------------- */
  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function rotr(x, n) {
    return (x >>> n) | (x << (32 - n));
  }

  function sha256Bytes(msg) {
    const len = msg.length;
    const bitLenHi = Math.floor((len * 8) / 0x100000000);
    const bitLenLo = (len * 8) >>> 0;
    const padLen = (len + 9 + 63) & ~63;
    const buf = new Uint8Array(padLen);
    buf.set(msg, 0);
    buf[len] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(padLen - 8, bitLenHi, false);
    dv.setUint32(padLen - 4, bitLenLo, false);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);

    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ ((~e) & g);
        const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }

    const out = new Uint8Array(32);
    const odv = new DataView(out.buffer);
    odv.setUint32(0, h0, false); odv.setUint32(4, h1, false);
    odv.setUint32(8, h2, false); odv.setUint32(12, h3, false);
    odv.setUint32(16, h4, false); odv.setUint32(20, h5, false);
    odv.setUint32(24, h6, false); odv.setUint32(28, h7, false);
    return out;
  }

  function bytesToHex(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, '0');
    return s;
  }

  function hexToBytes(hex) {
    const out = new Uint8Array(hex.length >>> 1);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    return out;
  }

  function sha256Hex(str) {
    return bytesToHex(sha256Bytes(UTF8_ENC.encode(str)));
  }

  function computeChoiceHash(salt, itemId, idx) {
    return sha256Hex(salt + '|' + itemId + '|choice=' + idx);
  }

  function computeUnlockKey(salt, itemId, correctIdx) {
    return sha256Hex('unlock|' + salt + '|' + itemId + '|' + correctIdx);
  }

  function decryptCtrJson(keyHex, cipherHex) {
    const cipher = hexToBytes(cipherHex);
    const plain = new Uint8Array(cipher.length);
    let pos = 0;
    let blk = 0;
    while (pos < cipher.length) {
      const ks = sha256Bytes(UTF8_ENC.encode(keyHex + ':' + blk));
      const take = Math.min(32, cipher.length - pos);
      for (let i = 0; i < take; i++) plain[pos + i] = cipher[pos + i] ^ ks[i];
      pos += take;
      blk += 1;
    }
    return JSON.parse(UTF8_DEC.decode(plain));
  }

  const tabs = all('[role]').filter(el => el.getAttribute('role') === 'tab');
  const parts = all('[data-part]');
  const gates = all('[data-check]');
  const audio = byId('guide');
  const state = {
    tab: 'live', index: 0, frame: -1, time: 0, playing: false, clock: false,
    checks: [false,false,false], chosen: [null,null,null], passed: false, labPassed: 0,
    solved: [null,null,null], returning: null
  };
  const part = () => CONFIG.parts[state.index];
  const clip = () => CONFIG.audioManifest.clips[part().id];
  const board = createChalkboard(CONFIG.boardMode === 'network_quorum_board', pause);
  const lab = attachLab(CONFIG, inspect, (passed, count = 0) => { state.passed = passed; state.labPassed = count; updateProgress(); });
  let request = 0, last = 0, generation = 0;

  function focus(el) {
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'nearest'});
  }

  function selectTab(id) {
    pause();
    if (state.tab === 'lab' && id !== 'lab') lab.cancel();
    state.tab = id;
    for (const button of tabs) {
      const name = button.getAttribute('aria-controls');
      button.setAttribute('aria-selected',String(id === name));
      button.setAttribute('tabindex',id === name ? '0' : '-1');
      byId(name).hidden = id !== name;
    }
    if (id === 'live') board.paint();
  }

  tabs.forEach((tab,index) => {
    tab.addEventListener('click', () => selectTab(tab.getAttribute('aria-controls')));
    tab.addEventListener('keydown', e => {
      const next = {ArrowRight:(index+1)%3,ArrowLeft:(index+2)%3,Home:0,End:2}[e.key];
      if (next === undefined) return;
      e.preventDefault();
      tabs[next].click();
      tabs[next].focus();
    });
  });

  function formatTime(sec) {
    const seconds = Math.floor(sec);
    return Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0');
  }

  function renderTime(t, force = false) {
    const current = clip();
    state.time = Math.min(Math.max(t,0),current.duration_s);
    const frames = part().keyframes;
    const index = frames.findIndex((f,i) => i+1 === frames.length || frames[i+1].time > state.time);
    if (force || index !== state.frame) {
      state.frame = index;
      board.show(frames[index]);
    }
    const cue = current.cues.find(c => c.end > state.time) || current.cues.at(-1);
    if (byId('caption').textContent !== cue.text) byId('caption').textContent = cue.text;
    byId('timeline').value = String(Math.round(1000*state.time/current.duration_s));
    const time = formatTime(state.time) + ' / ' + formatTime(current.duration_s);
    byId('timeline').setAttribute('aria-valuetext',time);
    if (byId('time').textContent !== time) byId('time').textContent = time;
  }

  function controls() {
    const replay = state.time >= clip().duration_s;
    byId('play').textContent = state.playing ? 'Ⅱ Pause' : replay ? '↻ Replay' : '▶ Play';
    byId('play').setAttribute('aria-pressed',String(state.playing));
    byId('sound').hidden = state.clock;
    byId('sound').textContent = audio.muted ? 'Unmute' : 'Mute';
    byId('sound').setAttribute('aria-pressed',String(Boolean(audio.muted)));
    byId('clock-only').hidden = !state.clock;
  }

  function pause() {
    generation++;
    state.playing = false;
    audio.pause();
    if (request) window.cancelAnimationFrame(request);
    request = 0;
    controls();
  }

  function tick(now) {
    request = 0;
    if (!state.playing) return;
    const current = state.clock ? state.time + Math.max(0,now-last)/1000 : audio.currentTime;
    last = now;
    renderTime(current);
    if (current >= clip().duration_s) pause();
    else request = window.requestAnimationFrame(tick);
  }

  function useCaptions() {
    audio.pause();
    state.clock = true;
    last = performance.now();
    controls();
  }

  function returnToGuide() {
    state.returning = null;
    byId('return').hidden = true;
    byId('part-title').textContent = 'Part '+(state.index+1)+' · '+part().title;
    byId('caption').hidden = false;
  }

  function play() {
    if (state.playing) return pause();
    returnToGuide();
    renderTime(state.time >= clip().duration_s ? 0 : state.time,true);
    const canvas = byId('chalkboard-canvas');
    if (window.innerWidth <= 680 && canvas.getBoundingClientRect().bottom + 185 > window.innerHeight) {
      canvas.closest('.board').scrollIntoView({block:'start'});
    }
    const id = ++generation;
    state.playing = true;
    last = performance.now();
    if (!state.clock) {
      try {
        audio.currentTime = state.time;
        audio.play()?.catch(() => { if (generation === id) useCaptions(); });
      } catch (_) { useCaptions(); }
    }
    controls();
    request = window.requestAnimationFrame(tick);
  }

  audio.addEventListener('error',useCaptions);
  audio.addEventListener('ended',() => {
    if (state.playing && !state.clock) {
      renderTime(clip().duration_s);
      pause();
    }
  });
  byId('play').addEventListener('click',play);
  byId('sound').addEventListener('click',() => { audio.muted = !audio.muted; controls(); });
  byId('timeline').addEventListener('input',() => {
    pause();
    returnToGuide();
    renderTime(clip().duration_s * Number(byId('timeline').value)/1000,true);
    controls();
  });

  function openingFrame() {
    const opening = part().opening;
    state.frame = -1;
    board.show(part().keyframes[opening.example]);
    byId('caption').textContent = opening.instruction;
  }

  function selectPart(index, example) {
    pause();
    state.index = index;
    returnToGuide();
    state.clock = !clip().audio_file;
    if (clip().audio_file) audio.src = clip().audio_file;
    byId('transcript').textContent = clip().caption_text;
    parts.forEach((b,i) => b.setAttribute('aria-pressed',String(i === index)));
    renderTime(part().keyframes[example ?? 0].time,true);
    if (example === undefined && part().opening) openingFrame();
    controls();
    renderCheck();
  }

  parts.forEach((btn,i) => btn.addEventListener('click', () => selectPart(i)));
  for (const btn of all('[data-example]')) {
    btn.addEventListener('click',() => {
      selectTab('live');
      selectPart(...btn.getAttribute('data-example').split(',').map(Number));
      focus(byId('chalkboard-canvas'));
    });
  }

  function inspect(frame, origin, title) {
    const tab = state.tab;
    selectTab('live');
    state.returning = {tab,origin};
    byId('return').hidden = false;
    byId('caption').hidden = true;
    byId('part-title').textContent = title;
    board.show(frame);
    focus(byId('chalkboard-canvas'));
  }
  byId('return').addEventListener('click',() => {
    const {tab,origin} = state.returning;
    returnToGuide();
    if (state.frame === -1) openingFrame();
    else renderTime(state.time,true);
    selectTab(tab);
    focus(origin);
  });

  function unlocked() { return state.passed && state.checks.every(Boolean); }
  function updateProgress() {
    state.checks.forEach((done,i) => {
      parts[i].classList.toggle('complete',done);
      gates[i].textContent = 'Part ' + (i+1) + (done ? ' ✓' : '');
    });
    byId('go-lab').textContent = state.passed
      ? 'Problem Set: 6 / 6 passed ✓'
      : 'Problem Set: ' + state.labPassed + ' / 6 passed';
    const ready = unlocked();
    for (const btn of all('.defend')) btn.disabled = !ready;
    const completed = state.solved.filter(answer => answer !== null).length;
    byId('requirements').textContent = ready ? completed + ' of 3 answers verified.'
      : 'Answer the three board checks and pass all six cases to unlock the quiz. Choose an unfinished part above.';
    const end = byId('summary');
    end.hidden = !ready || completed !== 3;
    byId('summary-list').replaceChildren();
    byId('summary-title').textContent = '';
    if (end.hidden) return;
    const quiz = CONFIG.oralViva;
    const key = sha256Hex('runcard|' + quiz.rcSalt + '|' + CONFIG.courseId + '|' + state.solved.join(','));
    const card = decryptCtrJson(key,quiz.rcSealed);
    byId('summary-title').textContent = 'Complete · ' + card.title;
    for (const text of card.invariants) {
      const li = document.createElement('li');
      li.textContent = text;
      byId('summary-list').appendChild(li);
    }
  }

  function feedback(el,pass,why) {
    el.className = 'feedback ' + (pass ? 'pass' : 'fail');
    el.textContent = (pass ? 'Correct. ' : 'Try again. ') + why;
  }

  function renderCheck() {
    const i = state.index, item = part().check;
    byId('reasoning').textContent = part().reasoning;
    byId('check-number').textContent = 'Part ' + (i+1) + ' · Check your reasoning';
    byId('check-prompt').textContent = item.prompt;
    const choices = byId('check-choices');
    choices.replaceChildren();
    const select = index => {
      const correct = index === item.correct_index;
      state.chosen[i] = index;
      state.checks[i] = correct;
      Array.from(choices.children).forEach((el,k) => el.setAttribute('aria-pressed',String(index === k)));
      byId('continue').hidden = !correct;
      byId('continue').textContent = i < 2 ? 'Continue to part ' + (i+2) + ' →' : 'Go to the lab →';
      if (index === null) byId('check-feedback').textContent = '';
      else feedback(byId('check-feedback'),correct,item.options[index].why);
      updateProgress();
    };
    item.options.forEach((item,index) => {
      const option = document.createElement('button');
      option.className = 'answer';
      option.textContent = item.label;
      option.addEventListener('click',() => { pause(); select(index); });
      choices.appendChild(option);
    });
    select(state.chosen[i]);
  }

  byId('read-part').addEventListener('click',() => {
    selectTab('notes');
    const section = byId('written-'+(state.index+1));
    section.focus({preventScroll:true});
    section.scrollIntoView({block:'start'});
  });
  byId('try-check').addEventListener('click',() => inspect(part().check.board,byId('try-check'),'Part '+(state.index+1)+' check'));
  function openLab() {
    selectTab('lab');
    focus(byId('tab-lab'));
  }
  byId('notes-to-lab').addEventListener('click',openLab);
  byId('continue').addEventListener('click',() => {
    if (state.index === 2) return openLab();
    selectPart(state.index+1);
    focus(parts[state.index]);
  });
  [...gates,...all('[data-try]')].forEach(gate => gate.addEventListener('click',() => {
    const i = Number(gate.getAttribute('data-check') ?? gate.getAttribute('data-try'));
    selectTab('live');
    selectPart(i);
    focus(byId('try-check'));
  }));
  byId('go-lab').addEventListener('click',() => focus(byId('code')));

  all('.quiz-item').forEach((card,i) => {
    const meta = CONFIG.oralViva.questions[i];
    const answers = card.querySelectorAll('.answer');
    const box = card.querySelector('.feedback');
    let selected = null;
    answers.forEach((button,j) => button.addEventListener('click', () => {
      if (selected === j) return;
      pause();
      selected = j;
      state.solved[i] = null;
      box.textContent = '';
      answers.forEach((b,k) => b.setAttribute('aria-pressed',String(k === j)));
      updateProgress();
    }));
    const preview = card.querySelector('.quiz-preview');
    preview.addEventListener('click',() => inspect(meta.boardPreview,preview,'Quiz '+(i+1)));
    card.querySelector('.defend').addEventListener('click',() => {
      if (!unlocked()) return;
      if (selected === null) { box.textContent = 'Choose an answer first.'; return; }
      const pass = computeChoiceHash(meta.salt,meta.id,selected) === meta.expectedHash;
      const why = decryptCtrJson(computeUnlockKey(meta.salt,meta.id,selected),meta.sealed[selected]);
      state.solved[i] = pass ? selected : null;
      feedback(box,pass,why);
      updateProgress();
    });
  });

  function suspend() { pause(); lab.cancel(); }
  window.addEventListener('pagehide',suspend);
  document.addEventListener('visibilitychange',() => { if (document.hidden) suspend(); });
  selectPart(0);
})();
