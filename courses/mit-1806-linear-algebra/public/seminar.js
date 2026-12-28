window.__SEMINAR_CONFIG__ = {"courseId":"mit-1806-class-01","key":"1806_01","boardMode":"matrix_lab","parts":[{"id":"part_01","keyframes":[{"cue_index":0,"formula":"2 × (1, 0) + 1 × (0, 1) = (2, 1)","view":"columns","a1":[1,0],"a2":[0,1],"x":[2,1],"b":[2,1],"note":"Each pair is a vector, a step right and up. A matrix is a table with those steps as its two columns. Two copies of the first step plus one of the second give (2, 1).","time":0},{"cue_index":3,"formula":"2(2, 1) + 1(1, 2) = (5, 4)","view":"columns","a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"note":"Blue now moves 2 right and 1 up. Green moves 1 right and 2 up. Follow two blue steps, then one green step.","time":12.56},{"cue_index":5,"formula":"2u + v = 5\n u + 2v = 4","view":"columns","a1":[2,1],"a2":[1,2],"x":[1,1],"b":[5,4],"note":"A blue step adds (2, 1). A green step adds (1, 2). The input (u, v) counts blue and green steps. The first equation adds horizontal moves and the second adds vertical moves. Which step is missing?","time":23.445},{"cue_index":6,"formula":"2u + v = 5\n u + 2v = 4","view":"rows","a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"note":"Both lines show possible inputs. Set u = 0 in the blue equation to get v = 5. Set v = 0 in the green one to get u = 4. The lines cross at (2, 1), which satisfies both equations.","scene":"Inputs · horizontal u and vertical v","time":26.49},{"cue_index":8,"formula":"A(2, 1) = (5, 4)","view":"columns","a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"note":"A names the matrix. The same input (2, 1) now gives the orange output (5, 4). Drag either column tip to change a step. Choose View rows to check the crossing again.","scene":"Output · horizontal and vertical motion","time":32.895}],"opening":{"example":2,"instruction":"Each model axis is a direction you can move. One blue step and one green step put the orange tip at (3, 3). Drag it to (5, 4). Play starts on an ordinary grid."},"title":"Rows and columns in a 3D editor","reasoning":"The input x = (u, v) counts steps. For x = (2, 1), two blue steps give (4, 2). Add one green step (1, 2) to reach (5, 4). A negative count means going backwards. For v = −1, subtract the green arrow once.","check":{"prompt":"The columns are (1, 2) and (0, 1). What move does x = (2, −1) produce?","options":[{"label":"(0, −1)","why":"That uses the rows as arrows. Each step along the first column moves one unit right."},{"label":"(2, 3)","why":"Two copies of (1, 2) give (2, 4). One backward step along (0, 1) takes you down to (2, 3)."},{"label":"(2, 5)","why":"The second weight is negative. Reverse that arrow before adding it."}],"correct_index":1,"board":{"a1":[1,2],"a2":[0,1],"x":[2,0],"b":null,"note":"Lower the second weight from 0 to −1. Watch which coordinate changes."}}},{"id":"part_02","keyframes":[{"cue_index":0,"formula":"Unit square · area 1","view":"columns","a1":[1,0],"a2":[0,1],"x":[1,1],"b":null,"note":"The shaded square has one unit of area. Track its four corners.","show_area":true,"time":0},{"cue_index":1,"formula":"Blue (2, 1)   Green (1, 2)\ndet A = 2 × 2 − 1 × 1 = 3","view":"columns","a1":[2,1],"a2":[1,2],"x":[1,1],"b":null,"note":"For blue (2, 1) and green (1, 2), multiply the first blue number by the last green number. Subtract the product of the other two. This signed area is the determinant.","show_area":true,"time":5.715},{"cue_index":7,"formula":"Blue (2, 0)   Green (1, 1)\ndet A = 2 × 1 − 1 × 0 = 2","view":"columns","a1":[2,0],"a2":[1,1],"x":[1,1],"b":null,"note":"Handedness describes the turn from blue to green. Counterclockwise gives positive area. Neither arrow lies along the other, so each goal has one input.","show_area":true,"time":28.17},{"cue_index":10,"formula":"Blue (2, 0)   Green (1, 0.5)\ndet A = 2 × 0.5 − 1 × 0 = 1","view":"columns","a1":[2,0],"a2":[1,0.5],"x":[1,1],"b":null,"note":"Drag green below blue. Any nonzero area means the arrows give two independent directions. The sign tells you which way the arrows turn.","show_area":true,"time":40.445}],"opening":{"example":0,"instruction":"Drag the green tip through the horizontal axis. The shaded square becomes a slanted cell, then a line. Which change takes away a direction?"},"title":"Signed area","reasoning":"Why exactly one input? Through any goal draw a line parallel to green. It crosses the blue line once when the area is nonzero. That crossing fixes u. The rest of the trip along green fixes v. A clockwise turn changes the sign, but the crossing is still unique.","check":{"prompt":"With columns (2, 0) and (1, −1), how many inputs reach (1, 2)?","options":[{"label":"None","why":"A negative second weight moves upward. Try v = −2."},{"label":"Two","why":"The magnitude 2 measures area. The two grid directions still cross just once."},{"label":"One","why":"The determinant is −2. The vertical move forces v = −2, then 2u − 2 = 1 gives u = 1.5."}],"correct_index":2,"board":{"a1":[2,0],"a2":[1,-1],"x":[1,0],"b":[1,2],"note":"Match the target height with the second weight. Then adjust the first."}}},{"id":"part_03","keyframes":[{"cue_index":0,"formula":"det A = 3","view":"columns","a1":[2,1],"a2":[1,2],"x":[1,1],"b":[6,3],"note":"Watch Green approach the line through Blue. The other grid direction shrinks.","show_area":true,"time":0},{"cue_index":1,"formula":"det A = 1","view":"columns","a1":[2,1],"a2":[3,2],"x":[1,1],"b":[6,3],"note":"The arrows still span the plane, meaning their combinations reach every point. The shaded cell now has just one unit of area.","show_area":true,"time":5.331},{"cue_index":2,"formula":"2(2, 1) = (4, 2)   ·   det A = 0","view":"columns","a1":[2,1],"a2":[4,2],"x":[1,1],"b":[1,3],"note":"Both arrows now point along the same line. The target (1, 3) is off it. Try to reach it.","time":9.07},{"cue_index":4,"formula":"(2, 1) + (4, 2) = (6, 3)","view":"columns","a1":[2,1],"a2":[4,2],"x":[1,1],"b":[6,3],"note":"Now the target is on the line. Try (1, 1) and then (3, 0). The line is the column space, the set of reachable outputs.","time":16.425},{"cue_index":6,"formula":"A(3, 0) = A(1, 1)","view":"columns","a1":[2,1],"a2":[4,2],"x":[3,0],"b":[6,3],"note":"The column space contains all reachable outputs. Here it is a line.","time":22.32},{"cue_index":8,"formula":"A(−2, 1) = (0, 0)","view":"dual","a1":[2,1],"a2":[4,2],"x":[1,1],"b":[6,3],"note":"The red line on the left shows all inputs giving zero, the nullspace. Shift that line to pass through (3, 0). Each input on this dotted line gives (6, 3). Move the slider to trade two blue steps for a green one.","time":32.8},{"cue_index":12,"formula":"A(−2t, t) = (0, 0)","view":"dual","a1":[2,1],"a2":[4,2],"x":[-2,1],"b":[0,0],"note":"For any number t, the input (−2t, t) gives zero output. This red line of inputs is the nullspace.","time":48.275}],"opening":{"example":0,"instruction":"Start with two different directions. Drag the green arrow onto the blue line. Which points can you still reach? Press Play to compare the inputs side by side."},"title":"Collapsed grids and the nullspace","reasoning":"All inputs that make the arrows cancel form the nullspace. Here one green step equals two blue steps. Trade two blue steps for one green and (3, 0) becomes (1, 1). Both give (6, 3). No input gives (1, 3) because the horizontal change is always twice the vertical one.","check":{"prompt":"The columns are (2, 1) and (−2, −1). Which inputs give zero motion?","options":[{"label":"Every pair with u = v","why":"The weighted arrows add to (u − v) times (2, 1). They cancel whenever the weights match."},{"label":"Only (0, 0)","why":"Try (1, 1). One copy of each arrow returns the point to its starting position."},{"label":"Every input","why":"Try (1, 0). The first arrow alone moves the point. Every input would work if both columns were zero."}],"correct_index":0,"board":{"a1":[2,1],"a2":[-2,-1],"x":[1,1],"b":[0,0],"note":"Change one weight. Then make the other weight match it."}}}],"upstream":[],"problemSet":{"title":"Move a vector","fn_name":"applyMatrix","arg_names":["rows","x"],"imports":[],"max_lines":6,"prompt":"Build the first function in a linear solver. Each row of the matrix has one entry per input. Multiply matching entries and add them to get one output per row. Handle any row length. For [[2, 1], [1, 2]] and [2, 1] the result is [5, 4].","hint":"map visits each row. reduce adds the contributions. In its callback, a is the current entry and j is its column index. The starter uses the same input for every column. Which input should match a?","starter_code":"return rows.map(row =>\n  row.reduce((sum, a, j) =>\n    sum + a * x[0], 0)\n);","unit_cases":[{"id":"case_1","label":"Identity","args":[[[1,0],[0,1]],[1,2]],"expected":[1,2],"board_preview":{"a1":[1,0],"a2":[0,1],"x":[1,2],"b":[1,2],"note":"Read the two rows. Each row produces one coordinate. Do both weighted columns reach the ring?"}},{"id":"case_2","label":"Model coordinates","args":[[[2,1],[1,2]],[2,1]],"expected":[5,4],"board_preview":{"a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"note":"Read the two rows. Each row produces one coordinate. Do both weighted columns reach the ring?"}},{"id":"case_3","label":"Reverse the orientation","args":[[[2,1],[0,-1]],[1,1]],"expected":[3,-1],"board_preview":{"a1":[2,0],"a2":[1,-1],"x":[1,1],"b":[3,-1],"note":"Read the two rows. Each row produces one coordinate. Do both weighted columns reach the ring?"}},{"id":"case_4","label":"One column, zero input","args":[[[1],[2]],[0]],"expected":[0,0],"board_preview":{"a1":[1,2],"a2":[0,0],"x":[0,0],"b":[0,0],"note":"This matrix has only the blue column (1, 2). Its one input is zero. Move u to test what one step would do."}},{"id":"case_5","label":"Cancel both steps","args":[[[2,4],[1,2]],[-2,1]],"expected":[0,0],"board_preview":{"a1":[2,1],"a2":[4,2],"x":[-2,1],"b":[0,0],"note":"Read the two rows. Each row produces one coordinate. Do both weighted columns reach the ring?"}},{"id":"case_6","label":"Three columns, half a step","args":[[[1,0,2.5],[0,1,1]],[1,0,0.5]],"expected":[2.25,0.5],"board_preview":{"a1":[1,0],"a2":[2.5,1],"x":[1,0.5],"b":[2.25,0.5],"note":"Hold the middle input at zero. The board shows columns one and three. Take a full blue step and half a green step. Check both coordinates."}}],"example":"For the first row [2, 1], multiply matching entries of [2, 1] and add. That gives 2 × 2 + 1 × 1 = 5. In JavaScript, index 0 is the first entry and 1 is the second."},"oralViva":{"questions":[{"id":"viva_q1_measure","salt":"c11444eefc0cb883f8e1f47647a234b2","optionCount":3,"expectedHash":"0fc11325287500585432fd650364f20f00a9740ef12d1cd049da0a2a13f62e39","sealed":["ba40334479c68f7018396d6a8dba1776b76f13783877409dbe27aff9bb8ece1b9d43606da81a8293b31dc18c2cb74f3349fd135f612cc1b881bdb8e86e046436e65b93576baee87662a287deda0d57345c4817bc7d4c25dbe6c981d55b392626f7118563eb78567df6","bbcd61c3a32786aa922f676bf9f1f2653f87d631a6bdcb023143c60810d29be204d35a102c324839cb0bb92ccde378f92c13c701e7ba96fce32e4b314c1f2cf0469e3042afe5eb4e770f015a9b25072cd469b27c18def979327e0c2b943684ca2b05","8461d4ec0000792cdd434753c30b193bd6899f620af207b4c6f1260fe86ab87649865be995ae369b65de2bd2bce6c3956be5434a966d101c7de687ac9856b3673afca238fa1ae62fdd8ec297955f42459142fdd7c67f16501a6735"],"boardPreview":{"a1":[1,-1],"a2":[4,1],"x":[1,1],"b":[4,1],"note":"Test the programmer’s proposed matrix against the second measurement."}},{"id":"viva_q2_area","salt":"b3b542459c7ef8ce98c39716707fce96","optionCount":3,"expectedHash":"5589e9204f445ce53cd915e5a1ebd9624467231fc16a55425a7001a02af334f3","sealed":["a11ed32fee20d88d549b02d033fd9d6712d4f89ed36f2844e94cea7a79ddf2f4a009e47bc8ddcece7a4340284cfdb883527abee6440af1a066da71f7a86e7214e7857f4184b9c9fc571047bcc8d731df6a44bb","81102c5d178a5e98c7be6337e404bd0fadd08964ef3caca813d5c7ae0504768c6a504a6e076eecf75b48104c752d418371bcfa136e44baf6446f0752e4ab8df8caa42cc737d664c213d92dd6138bb8b903","3c04d9272efc8323ed795885b2c2cfa3f8d304e57f204c3dcf07f8b31ccc583cb806e1b28a7f646429d37cf7af0a0961d90bb721bb44e6d620efe0c7f65e8aecd6fa67d27dea3ab1dc7d0dbdeaf48752be2183ae24e8ad746f"],"boardPreview":{"a1":[1,0],"a2":[3,1],"x":[1,1],"b":null,"note":"Compare the height of one transformed cell with its width at the base."}},{"id":"viva_q3_height","salt":"90765e8fd2cc5e0333136f9f2bec5776","optionCount":3,"expectedHash":"c42aa9e33d55af5babba6f25a12cc6097c29d9821cb7eb13e6978e68d3b5b487","sealed":["76d6ea91e6a64ddc2fa17876725cb15a33e264e4c0e7a36d9af605145878448798a1e5873b0b2029401d0528f794f3e67b72c65fd61c47fd15db62b3e50bb79f26e36d974b4e3bb1b24f","cf6badf73c0576195d020060e345e2cfaae9aa2604d195121309ab40035131170ff3f300109e6d3d5e15946ec75ac05ccddef1051b4ef7cd91b59a6cf623f8d3a488f6a8c3505b1b59","8aeb33ee0d6d0250358f3bc3b144c363d048151d48688a7a782c7e1e83ac883d7a71ddfd1d1f0f199a0cc9cd0ffbabc8c00af0ff9bb85f20daf26ca12a642075e49636679c8e409621a38fd407e8b85eb212fd29d7c610b31223"],"boardPreview":{"kind":"three_d_collapsed","columns":[[1,0,0],[0,1,0],[0,0,0]],"targets":[[2,1,0],[2,1,1]],"note":"Trace the effect of changing only the third input."}}],"rcSalt":"d7a0fc507f34cf58ca8be8a43709d644","rcSealed":"2591140328443c6feb282b18baa7bdc5b06ca36d943a1f870b3dda67d7769f5bad453b87a488c91ef2bc18145fdf7e968d8fbf777b980d649f3979463ddf7cdcc0abf9b1ceea3e5e377093432d6a339af579b890e299ef0bbe4d613b5b1e1858b371df190bf78568b59969f1e763c62e08c42c623af3a0a510942840b34c21570eef88e1e8a56ff9024131df6f1e87d8d837ed1147507024c54ba39bca3ce5606b621c7f5b09939098b4b67b4cbe4992faab73fd4443b323f97979ef1e1287311e5c761ed0e8f66fc53e1c5178becf1eee031e18a920184a73919d94180d90fbf9300b2a260dadecff52b9dad1fd6aad8cc4a39ec1ece3854c2ebfc78bd4edeff2b04f80c17b067102f3cdcf46f03c3178d0be69878c2e81a5776a0ac47a3820c02e4c8ed7bc874f503dca239c479132a562835ddca2466a90e62e246ff14b0ed4c1d60dbdecd8f4f597fe75817b"},"audioManifest":{"course_id":"mit-1806-class-01","voice":"charon","voice_style":"Explain the operation clearly, with a short pause for each change on the board.","provider":"Google AI Studio","model":"gemini-3.8-flash-tts","target_lufs":-16.0,"status":"recorded","timing_source":"audio_manifest","clip_count":3,"lecture_total_duration_s":137.47,"lecture_total_minutes":2.29,"lecture_vtt_file":"lecture.vtt","clips":{"part_01":{"id":"part_01","kind":"lecture_beat","title":"Rows and columns in a 3D editor","transcript_sha256":"2327d1faf376bba8d7a1fe5d6c9d981412779524d43f6a0846ceb5079833de1c","audio_file":"guides/part_01.m4a","vtt_file":"captions/part_01.vtt","caption_text":"On an ordinary sheet of graph paper, walking two steps east and one step north lands on coordinates two and one because your two unit grid arrows follow the horizontal and vertical axes. Now watch the whole sheet of paper transform at once as our matrix grabs those two unit arrows and stretches them into our blue and green columns. Every straight line on the paper stays straight. Multiplying a matrix by any input pair simply reads off that same grid address on the warped sheet. Go ahead and tug either arrow tip on the canvas whenever you want to feel the entire grid flex under your hand.","duration_s":39.92,"cues":[{"start":0.0,"end":5.335,"text":"On an ordinary sheet of graph paper, walking two steps east and one step north"},{"start":5.335,"end":9.049,"text":"lands on coordinates two and one because your two unit"},{"start":9.049,"end":12.56,"text":"grid arrows follow the horizontal and vertical axes."},{"start":12.56,"end":18.45,"text":"Now watch the whole sheet of paper transform at once as our matrix grabs those"},{"start":18.45,"end":23.445,"text":"two unit arrows and stretches them into our blue and green columns."},{"start":23.445,"end":26.49,"text":"Every straight line on the paper stays straight."},{"start":26.49,"end":29.854,"text":"Multiplying a matrix by any input pair simply reads"},{"start":29.854,"end":32.895,"text":"off that same grid address on the warped sheet."},{"start":32.895,"end":37.833,"text":"Go ahead and tug either arrow tip on the canvas whenever you want to feel the"},{"start":37.833,"end":39.9,"text":"entire grid flex under your hand."}],"lecture_start_ms":0},"part_02":{"id":"part_02","kind":"lecture_beat","title":"Signed area","transcript_sha256":"7c073d4ad15edf83f8650cff4918217b4ab8e5207de92faf9b1a122ddd7ff9eb","audio_file":"guides/part_02.m4a","vtt_file":"captions/part_02.vtt","caption_text":"Focus on the single unit square tucked next to the origin before the warp. As our matrix stretches the plane, that little square balloons into a shaded parallelogram framed by our blue and green arrows. Every other region anywhere on the board scales its area by that exact same factor. In textbooks, this area scaling factor is called the determinant, often taught as a dry cross-multiplication recipe. Here on the board, notice it carries a sign too, positive or negative, tracking handedness. Start with green sitting counterclockwise from blue. Signed area is positive. Sweep green closer to blue and area shrinks.","duration_s":44.05,"cues":[{"start":0.0,"end":5.715,"text":"Focus on the single unit square tucked next to the origin before the warp."},{"start":5.715,"end":10.723,"text":"As our matrix stretches the plane, that little square balloons into a shaded"},{"start":10.723,"end":13.975,"text":"parallelogram framed by our blue and green arrows."},{"start":13.975,"end":17.144,"text":"Every other region anywhere on the board"},{"start":17.144,"end":20.39,"text":"scales its area by that exact same factor."},{"start":20.39,"end":25.688,"text":"In textbooks, this area scaling factor is called the determinant, often taught"},{"start":25.688,"end":28.17,"text":"as a dry cross-multiplication recipe."},{"start":28.17,"end":31.677,"text":"Here on the board, notice it carries a sign too,"},{"start":31.677,"end":34.965,"text":"positive or negative, tracking handedness."},{"start":34.965,"end":40.445,"text":"Start with green sitting counterclockwise from blue. Signed area is positive."},{"start":40.445,"end":44.03,"text":"Sweep green closer to blue and area shrinks."}],"lecture_start_ms":39920},"part_03":{"id":"part_03","kind":"lecture_beat","title":"Collapsed grids and the nullspace","transcript_sha256":"bc713d620e5b21f99398009d88e7e8c731b19dc78a2bbe326c0f8077023bd69f","audio_file":"guides/part_03.m4a","vtt_file":"captions/part_03.vtt","caption_text":"Watch the diamonds narrow as our green second-column arrow swings closer and closer toward the line of our blue first-column arrow. The instant green lands on blue's line, green stops offering any independent sideways push at all. Every combination of blue and green can only slide back and forth along that single tilted track. When area was non-zero, column space filled the entire board. When area hit zero, column space collapsed into that single tilted line. Now look on the left in crimson. Mathematicians call that canceling drift direction the nullspace. Whenever an entire sheet crushes down onto one line, a whole canceling family of input directions must crush straight into the origin. Any vector on that crimson nullspace line produces zero movement at the output.","duration_s":53.5,"cues":[{"start":0.0,"end":5.331,"text":"Watch the diamonds narrow as our green second-column arrow swings closer and"},{"start":5.331,"end":9.07,"text":"closer toward the line of our blue first-column arrow."},{"start":9.07,"end":12.973,"text":"The instant green lands on blue's line, green stops"},{"start":12.973,"end":16.425,"text":"offering any independent sideways push at all."},{"start":16.425,"end":19.524,"text":"Every combination of blue and green can only slide"},{"start":19.524,"end":22.32,"text":"back and forth along that single tilted track."},{"start":22.32,"end":28.264,"text":"When area was non-zero, column space filled the entire board. When area hit"},{"start":28.264,"end":32.8,"text":"zero, column space collapsed into that single tilted line."},{"start":32.8,"end":36.373,"text":"Now look on the left in crimson. Mathematicians"},{"start":36.373,"end":40.095,"text":"call that canceling drift direction the nullspace."},{"start":40.095,"end":44.856,"text":"Whenever an entire sheet crushes down onto one line, a whole canceling family"},{"start":44.856,"end":48.275,"text":"of input directions must crush straight into the origin."},{"start":48.275,"end":53.48,"text":"Any vector on that crimson nullspace line produces zero movement at the output."}],"lecture_start_ms":83970}}}};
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
