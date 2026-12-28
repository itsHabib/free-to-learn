window.__SEMINAR_CONFIG__ = {"courseId":"mit-1806-class-03","boardMode":"matrix_lab","lectureBeats":[{"id":"beat_01","number":1,"chapter_pill":"01 · Missed cue","title":"Which filter saw the firefly first?","board_formula":"Source (1, 1) → actual (5, 2) · Lantern (3, 4) · Right and up are positive.","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Missed cue","note":"The light at (5, 2) sits right of the lantern and too low.","a1":[3,1],"a2":[2,1],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":5,"mode":"matrix_lab","label":"Raw image","note":"Bypass the filters. The source is one step right and one up.","a1":[1,0],"a2":[0,1],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.30737775854608396},{"cue_index":9,"mode":"matrix_lab","label":"Slide alone","note":"B slides each strip right by twice its height. The source reaches (3, 1).","a1":[1,0],"a2":[2,1],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.635417568152315},{"cue_index":11,"mode":"matrix_lab","label":"Lift alone","note":"A lifts each strip by its horizontal coordinate. The same source reaches (1, 2).","a1":[1,1],"a2":[0,1],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.8198615318044137}],"triggers_cold_call":null},{"id":"beat_02","number":2,"chapter_pill":"02 · Order","title":"Two shears, two landings","board_formula":"Slide B = [[1, 2], [0, 1]] · Lift A = [[1, 0], [1, 1]] · ABp = A(Bp) · BAp = B(Ap)","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Slide first","note":"Start at p = (1, 1). Bp = (3, 1) becomes the input to the lift.","a1":[1,0],"a2":[2,1],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":4,"mode":"matrix_lab","label":"Then lift","note":"AB sends the original point to (3, 4). The lantern catches the light.","a1":[1,1],"a2":[2,3],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.26672657252888315},{"cue_index":7,"mode":"matrix_lab","label":"Lift first","note":"Reset to p = (1, 1). Ap = (1, 2) becomes the input to the slide.","a1":[1,1],"a2":[0,1],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.5557124518613606},{"cue_index":11,"mode":"matrix_lab","label":"Then slide","note":"BA sends the same point to (5, 2). Both products have signed area +1, yet AB ≠ BA.","a1":[3,1],"a2":[2,1],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.7920667522464697}],"triggers_cold_call":"cc1"},{"id":"beat_03","number":3,"chapter_pill":"03 · One entry","title":"How high does an upward step land?","board_formula":"C = AB · C₂₂ = [1, 1] · [2, 1]ᵀ = 2 + 1 = 3 · (m × n)(n × p) → m × p","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Up through B","note":"The input e₂ = (0, 1) picks out the second column of B, giving (2, 1).","a1":[1,0],"a2":[2,1],"x":[0,1],"b":null,"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":4,"mode":"matrix_lab","label":"Height from A","note":"Feed (2, 1) into A. Row 2 uses both coordinates. Read the height 3 in the output (2, 3).","a1":[1,1],"a2":[0,1],"x":[2,1],"b":null,"gridMorph":1,"showArea":true,"t":0.3174616457461646},{"cue_index":9,"mode":"matrix_lab","label":"Check C₂₂","note":"In the combined map C, row 2 selects height and column 2 selects the upward step. Their entry is 3.","a1":[1,1],"a2":[2,3],"x":[0,1],"b":[2,3],"gridMorph":1,"showArea":true,"t":0.808507670850767}],"triggers_cold_call":null},{"id":"beat_04","number":4,"chapter_pill":"04 · Columns","title":"Two test points specify the whole picture","board_formula":"C = [A col₁(B) | A col₂(B)] = [[1, 2], [1, 3]] · Each column of C combines the columns of A.","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Right step","note":"B sends e₁ to (1, 0). A sends that to (1, 1), the blue column of C.","a1":[1,1],"a2":[2,3],"x":[1,0],"b":null,"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":3,"mode":"matrix_lab","label":"Up step","note":"B sends e₂ to (2, 1). A sends that to (2, 3), the green column of C.","a1":[1,1],"a2":[2,3],"x":[0,1],"b":null,"gridMorph":1,"showArea":true,"t":0.2318963006117099},{"cue_index":7,"mode":"matrix_lab","label":"Both steps","note":"Use one of each arrow. The tip reaches (3, 4), the original lantern.","a1":[1,1],"a2":[2,3],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.5670841829303817},{"cue_index":10,"mode":"matrix_lab","label":"Left and up","note":"Select x = (−1, 1). Walk one blue arrow backwards and one green arrow forwards to reach (1, 2).","a1":[1,1],"a2":[2,3],"x":[-1,1],"b":[1,2],"gridMorph":1,"showArea":true,"t":0.8424701427323041}],"triggers_cold_call":null},{"id":"beat_05","number":5,"chapter_pill":"05 · Rows","title":"What controls the height of every point?","board_formula":"row₁(C) = row₁(B) = [1, 2] · row₂(C) = row₁(B) + row₂(B) = [1, 3]","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Horizontal only","note":"Keep the top row of C and cover the bottom row with zeros. The horizontal reading is 3.","a1":[1,0],"a2":[2,0],"x":[1,1],"b":null,"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":4,"mode":"matrix_lab","label":"Height only","note":"Keep the bottom row of C and cover the top row. The vertical reading is 4.","a1":[0,1],"a2":[0,3],"x":[1,1],"b":null,"gridMorph":1,"showArea":true,"t":0.34299163179916314},{"cue_index":10,"mode":"matrix_lab","label":"Both readings","note":"Restore both rows. For x = (1, 1), the horizontal and vertical readings give (3, 4).","a1":[1,1],"a2":[2,3],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.8419456066945605}],"triggers_cold_call":"cc2"},{"id":"beat_06","number":6,"chapter_pill":"06 · Layers","title":"What disappears when a signal goes quiet?","board_formula":"AB = col₁(A) row₁(B) + col₂(A) row₂(B) = [[1, 2], [1, 2]] + [[0, 0], [0, 1]]","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"First signal","note":"[1, 1]ᵀ [1, 2] sends (1, 1) to (3, 3). Adjust either input weight. All outputs lie on the diagonal.","a1":[1,1],"a2":[2,2],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":3,"mode":"matrix_lab","label":"Second signal","note":"[0, 1]ᵀ [0, 1] contributes (0, 1). Its outputs stay on the vertical axis.","a1":[0,0],"a2":[0,1],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.3448872180451128},{"cue_index":8,"mode":"matrix_lab","label":"Both signals","note":"Combine the displacements (3, 3) + (0, 1) = (3, 4). The two layers together cover the plane.","a1":[1,1],"a2":[2,3],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.8438847117794487}],"triggers_cold_call":null},{"id":"beat_07","number":7,"chapter_pill":"07 · Blocks","title":"A third signal for a new lantern position","board_formula":"B′ = [[1, 2], [0, 1], [1, 0]] · A′ = [[1, 0, 1], [1, 1, −1]] · A′B′ = AB + [1, −1]ᵀ [1, 0]","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Old pair","note":"B′ is 3 × 2. A′ is 2 × 3. Take the first two rows of B′ and first two columns of A′. Their contribution is (3, 4).","a1":[1,1],"a2":[2,3],"x":[1,1],"b":[4,3],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":3,"mode":"matrix_lab","label":"Spare cable","note":"The last column of A′ and last row of B′ give [[1, 0], [−1, 0]]. This layer contributes (1, −1).","a1":[1,-1],"a2":[0,0],"x":[1,1],"b":[4,3],"gridMorph":1,"showArea":true,"t":0.3188640973630832},{"cue_index":9,"mode":"matrix_lab","label":"All three","note":"A′B′ = [[2, 2], [0, 3]]. The two contributions put the source (1, 1) on the new target (4, 3).","a1":[2,0],"a2":[2,3],"x":[1,1],"b":[4,3],"gridMorph":1,"showArea":true,"t":0.8147819472616633}],"triggers_cold_call":"cc3"},{"id":"beat_08","number":8,"chapter_pill":"08 · Blind spot","title":"A test that misses a broken cable","board_formula":"Full C = [[1, 2], [1, 3]] · Missing second signal F = [[1, 2], [1, 2]] · Ce₁ = Fe₁ · Ce₂ ≠ Fe₂","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Good, right","note":"With both cables, (1, 0) lands at (1, 1).","a1":[1,1],"a2":[2,3],"x":[1,0],"b":[1,1],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":2,"mode":"matrix_lab","label":"Fault, right","note":"Mute the second cable. Its reading was 0, so the same point still lands at (1, 1).","a1":[1,1],"a2":[2,2],"x":[1,0],"b":[1,1],"gridMorph":1,"showArea":true,"t":0.19307061623909016},{"cue_index":6,"mode":"matrix_lab","label":"Fault, up","note":"Now use (0, 1). The faulty map reaches (2, 2) and misses (2, 3).","a1":[1,1],"a2":[2,2],"x":[0,1],"b":[2,3],"gridMorph":1,"showArea":true,"t":0.5109230362338006},{"cue_index":9,"mode":"matrix_lab","label":"Good, up","note":"Restore the missing layer. The endpoint rises to (2, 3). The green arrow distinguishes the maps.","a1":[1,1],"a2":[2,3],"x":[0,1],"b":[2,3],"gridMorph":1,"showArea":true,"t":0.8043110288283523}],"triggers_cold_call":null},{"id":"beat_09","number":9,"chapter_pill":"09 · Repair","title":"Program the cue and prove the order","board_formula":"For compatible filters, Cᵢⱼ = Σₖ Aᵢₖ Bₖⱼ · Landing = Cx · (2 × n)(n × 2) → 2 × 2","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Starter","note":"The starter keeps one layer. The original firefly reaches (3, 3), below the lantern.","a1":[1,1],"a2":[2,2],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":3,"mode":"matrix_lab","label":"Repair","note":"Use every shared index k. The correct order restores the firefly to (3, 4).","a1":[1,1],"a2":[2,3],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.2730617283950617},{"cue_index":8,"mode":"matrix_lab","label":"Order check","note":"An implementation with the filters reversed would land at (5, 2). Your function must handle either requested order.","a1":[3,1],"a2":[2,1],"x":[1,1],"b":[3,4],"gridMorph":1,"showArea":true,"t":0.7657037037037037}],"triggers_cold_call":null}],"coldCalls":[{"id":"cc1","number":1,"badge":"Cold-Call 1 of 3","title":"A firefly on the other side","question":"Start at (−1, 1). The slide B moves each point right by twice its height. The lift A then raises it by its new horizontal coordinate. The board shows the slide alone. Where should the light finish?","initial_board":{"a1":[1,0],"a2":[2,1],"x":[-1,1],"b":null,"note":"The point starts left of centre. Check which side the slide puts it on."},"choices":[{"label":"(1, 1), because the slide carries it across the centre line.","branch":"trap_stopped"},{"label":"(1, 2), because the lift reads the position after the slide.","branch":"hit"},{"label":"(−1, 0), because the lift first lowers the point to the centre line.","branch":"trap_order"}],"branches":{"trap_stopped":{"clip_id":"cc1_trap_stopped","headline":"One filter is still waiting.","board":{"a1":[1,0],"a2":[2,1],"x":[-1,1],"b":null,"note":"The point is already right of centre. Feed (1, 1) into A."}},"hit":{"clip_id":"cc1_hit","headline":"The lift uses the new horizontal position.","board":{"a1":[1,1],"a2":[2,3],"x":[-1,1],"b":[1,2],"note":"The full trace is (−1, 1) → (1, 1) → (1, 2)."}},"trap_order":{"clip_id":"cc1_trap_order","headline":"That path starts with the lift.","board":{"a1":[3,1],"a2":[2,1],"x":[-1,1],"b":null,"note":"BA gives (−1, 0). Trace AB by applying the rightmost filter first."}}}},{"id":"cc2","number":2,"badge":"Cold-Call 2 of 3","title":"Track one arrow through a changed filter","question":"A new first filter sends the right step to (1, 0) and the up step to (−1, 2). The old lift A keeps the horizontal coordinate and adds it to the height. Which pair is the second column of the whole map?","initial_board":{"a1":[1,0],"a2":[-1,2],"x":[0,1],"b":null,"note":"The board shows only the first filter. Which input selects its second column?"},"choices":[{"label":"(−1, 2), the second column of the first filter.","branch":"trap_unfinished"},{"label":"(1, 1), the weights that determine the final height.","branch":"trap_row"},{"label":"(−1, 1), the image of the up step after both filters.","branch":"hit"}],"branches":{"trap_unfinished":{"clip_id":"cc2_trap_unfinished","headline":"The upward step still needs to pass through the lift.","board":{"a1":[1,0],"a2":[-1,2],"x":[0,1],"b":null,"note":"The first filter sends e₂ to (−1, 2). Apply A to that pair."}},"trap_row":{"clip_id":"cc2_trap_row","headline":"Those weights describe a row.","board":{"a1":[0,1],"a2":[0,1],"x":[0,1],"b":null,"note":"Cover the horizontal output. A height of 1 alone cannot locate the tip."}},"hit":{"clip_id":"cc2_hit","headline":"The whole second column follows the up step.","board":{"a1":[1,1],"a2":[-1,1],"x":[0,1],"b":[-1,1],"note":"The lift takes (−1, 2) to (−1, 1). Check both coordinates of the green arrow."}}}},{"id":"cc3","number":3,"badge":"Cold-Call 3 of 3","title":"Check the cuts before the next cue","question":"Three signals run from B′ (3 × 2) to A′ (2 × 3). The operator groups the columns of A′ as 2 | 1 but groups the rows of B′ as 1 | 2. Which repair preserves the full product A′B′?","initial_board":{"a1":[2,0],"a2":[2,3],"x":[1,1],"b":[4,3],"note":"This is the required landing with all three signals. Keep the cables in their original order."},"choices":[{"label":"Cut B′ after row 2, so the same pair of signals stays together at both ends.","branch":"hit"},{"label":"Keep both cuts. Each filter already has two groups.","branch":"trap_group_count"},{"label":"Drop the spare so that both filters are square again.","branch":"trap_square"}],"branches":{"hit":{"clip_id":"cc3_hit","headline":"Each group uses the same signals at both ends.","board":{"a1":[2,0],"a2":[2,3],"x":[1,1],"b":[4,3],"note":"The 2 × 2 block product and the (2 × 1)(1 × 2) layer both contribute to a 2 × 2 map."}},"trap_group_count":{"clip_id":"cc3_trap_group_count","headline":"Count the signals inside each group.","board":{"a1":[1,1],"a2":[2,3],"x":[1,1],"b":[4,3],"note":"The old pair needs two readings. With the current cuts, the first sender block has only one row."}},"trap_square":{"clip_id":"cc3_trap_square","headline":"Dropping a signal changes the cue.","board":{"a1":[1,1],"a2":[2,3],"x":[1,1],"b":[4,3],"note":"Removing the last channel leaves (3, 4). The required target is (4, 3)."}}}}],"problemSet":{"id":"pset_compose_cue","title":"Restore the missing projector signals","max_lines":14,"fn_name":"composeCue","arg_names":["earlyRows","lateRows","sourcePoint"],"prompt":"Repair the body of composeCue(earlyRows, lateRows, sourcePoint). Matrices are arrays of rows. Apply earlyRows (n × 2) first, then lateRows (2 × m). The source point is [x, y]. All entries are finite numbers, all rows have the stated lengths and n, m are positive. If m ≠ n, return only {status: 'mismatch'}. Otherwise return {status: 'ok', rows: [[a, b], [c, d]], landing: [u, v]} with the full product lateRows · earlyRows and its image of the source point. The starter listens to the first cable only. Run it, inspect a missed cue, then make it work for every shared size in at most 14 nonempty lines.","geometric_hint":"Each cable k pairs column k of lateRows with row k of earlyRows. Their outer product contributes to every entry. In the existing map callbacks, accumulate signalWeights[k] * earlyRows[k][sourceAxis] over all cables. The landing already uses both completed rows.","starter_code":"if (earlyRows.length !== lateRows[0].length) return {status: 'mismatch'};\nconst rows = lateRows.map(signalWeights => [0, 1].map(sourceAxis =>\n  signalWeights[0] * earlyRows[0][sourceAxis]\n));\nconst landing = rows.map(([a, b]) => a * sourcePoint[0] + b * sourcePoint[1]);\nreturn {status: 'ok', rows, landing};","unit_cases":[{"id":"case_1_one_cable","label":"A single cable carries both inputs","args":[[[1,2]],[[1],[1]],[1,1]],"expected":{"status":"ok","rows":[[1,2],[1,2]],"landing":[3,3]},"board_preview":{"a1":[1,1],"a2":[2,2],"x":[1,1],"b":[3,3],"note":"The two columns point along the same diagonal. For this case a single layer is complete."}},{"id":"case_2_slide_lift","label":"Slide then lift to reach the lantern","args":[[[1,2],[0,1]],[[1,0],[1,1]],[1,1]],"expected":{"status":"ok","rows":[[1,2],[1,3]],"landing":[3,4]},"board_preview":{"a1":[1,1],"a2":[2,3],"x":[1,1],"b":[3,4],"note":"The target needs both signals. The first alone reaches (3, 3)."},"is_planted_mutant":true},{"id":"case_3_lift_slide","label":"Lift then slide with the same source","args":[[[1,0],[1,1]],[[1,2],[0,1]],[1,1]],"expected":{"status":"ok","rows":[[3,2],[1,1]],"landing":[5,2]},"board_preview":{"a1":[3,1],"a2":[2,1],"x":[1,1],"b":[5,2],"note":"Exchanging the two matrices changes the order. The first filter in the argument list acts first."}},{"id":"case_4_trim","label":"Three cables with cancellation in the height","args":[[[1,2],[0,1],[1,0]],[[1,0,1],[1,1,-1]],[1,0]],"expected":{"status":"ok","rows":[[2,2],[0,3]],"landing":[2,0]},"board_preview":{"a1":[2,0],"a2":[2,3],"x":[1,0],"b":[2,0],"note":"The original pair contributes (1, 1). The third channel contributes (1, −1). A height of zero is valid."},"is_planted_mutant":true},{"id":"case_5_four","label":"Four cables with fractional weights","args":[[[1,0],[0,1],[1,1],[1,-1]],[[1,0,0.5,-0.5],[0,1,-0.5,-0.5]],[2,1]],"expected":{"status":"ok","rows":[[1,1],[-1,1]],"landing":[3,-1]},"board_preview":{"a1":[1,-1],"a2":[1,1],"x":[2,1],"b":[3,-1],"note":"Compare the two independent directions before checking the landing. Fractional weights can cancel exactly."}},{"id":"case_6_mismatch","label":"Three senders and only two receivers","args":[[[1,2],[0,1],[1,0]],[[1,0],[1,1]],[2,-1]],"expected":{"status":"mismatch"},"board_preview":{"a1":[1,0],"a2":[0,1],"x":[2,-1],"b":null,"note":"No product exists. The board shows the source point alone. The first filter has three rows but the next has only two columns."}}]},"oralViva":{"questions":[{"id":"viva_q1_map","salt":"4c12aec90f06cd546b97d4bc5230b295","optionCount":4,"expectedHash":"ca83b063b6af6c366854001f3e49a8fb7b89778cb3daf313be476f7a1422d545","sealed":["8278bd632daa1fe16b23a6c69e440f8a9f47122c63967d66ed4ba1c3d6458cfde4705674619b8fce753e4593ad26bc007639b88df756879a05e0563295c0ef62d8b72b2e509b3cae5e4f0c307e9a108381c4a97325860fd860c111c9bc6d3f91f111e63f79b026caa2d5def9a1813d197d81bbb486732128","cb36a2674cb4870e09fc5423ec708ec70b6b79feee6ea81e9e28f5c87684d9a1d19b6a0426e58d353cfd1f6b1a30cd9918adc3afb147344e190c22f392a92d074327f314b9bcc86186350c2a5acafcfc63df0751ac35dc25a437bc7466f12bf53a0a38cd0f612e4184c51d9f924426ace24019d378778590e0bcee946d6d25","efaf80a68a6aa6ed7d368a6e426a6b4070f4d1ac34c7274cc9780019225cf0a88ffab7ab40190820222839a20ccfdf12b9e3064c37376faa7ed19dc96a8eaedc06059505adf95747b93dc234018fe0359665fc633c084eb537b4e14cfd45eeb73e9472cf200c181b7f71f2a55e8e39f09ebfa9bba6bb9b2f43b7148b415afeb3671f0f7353e00785f145571598ddf842351d472d76e67ca53b3464657e9cb2e49bb008b5090bbbf6cf0461bdab566d326474ce","5d129707c3e8292f5c5db54af432518ae0ef9da11d9f8f1b93f86444ce7f6e7256e724ecc3d6e40e59c9d8982e5dac04f74700a4451b28f172489f132988caa81117489d6c11fea4cfcf9718eef88451e4be32951a363b2278a58d0eed93d9c53904bb7a37028203cc0e566ca3d3b791f7266de5577904d8d895472df5c3b4ae5a06c0d37d79a1251552155e6e31247eeb17a63dd9bd5b6583ce9a0e196f99eba230492fb87356"],"boardPreview":{"a1":[2,0],"a2":[0,1],"x":[2,1],"b":null,"note":"Start with the stretch alone. Now imagine turning its output about the origin."}},{"id":"viva_q2_signal","salt":"4400071e6449495f54f0dcfb88a0414e","optionCount":4,"expectedHash":"fa1cbd7c97f425e14754b9a0a1574690d4bbfbeeddd13d02a1438ea31110cb3d","sealed":["1925d4f2da24d0ff809cbee533241bf8aa5d01bdcd8bbd7e92a1a4f5babf54c326ea5acff2d2398f3c41022d509f68540e2d6aef9c0640b619cf1b9072db9c58e488e6e54d0a8c8f209bc2bc9210a8282577d9dab91996dde4550e9274d813010643416b40bf6d5004983dea1740b75e82d89439abf5a4ac7f66ddb4aa039e1f28e20be7ef470dfa1591428248a6269d03d6f61dcd4fac5bd0356ce7cac1d0646a9d0b0b92","72f8cd48bdda53e77dcc8d903cf7c2caa6578ffafecac57e062c0b923ea4430d0c57159bba35253f43c05d7be04577c478923f13e5cc3fe991d7542e48a1cf5b6c7db71a2eb72e6e0831cb266ca14086ef88bffd75184781855aa9924cff168fe8e5c0ce68a6b13143b8addcf8da147d89a9aa5a","aee1de5a9d49e27f564e56f24f43ed0dfedfd84bc18d76ec28c550c96444d0feba30d4a796e5887192573d59f6a197ba0c60a4fc9666adf0cc177f4e28877bea38ee514833f4b42b131b1f3035a9f461007642479a6021efe45141398dcd551d2b030cf5f8f66f488795c90f204fe7c837e14c47c86f3a20800e13d2057b53c7ae886a0a88e7c2df6e55b0d31c729a3ace4f","b604c72a3bb7053dbc23eac44985b1ac843e7b40624c9d4b619aea632b0b5b9fc83a9c6d1aeb08f91cf0fc1dd28a2ffa2fb3523a2454d6dd97b4cba576ad684163c356006eef513c8578d5548d3a69b42f254b869ebb29eff47d2495704e7dfeafa9377164f7ca6feb13f95f9d584037df527e340d2a50a48adc08798c1c9ff296c434ab40e30574fa185939f67eae1d293cd66fa0b96180a01ccc61"],"boardPreview":{"a1":[2,-1],"a2":[-2,1],"x":[1,0],"b":null,"note":"Inspect the image of one microphone alone. Then try equal readings at the two microphones."}},{"id":"viva_q3_blocks","salt":"e131d31ab7e3130a9f93fc93dfa64364","optionCount":4,"expectedHash":"2c773c5227581ffeae39f2b23ef5df5377101e977406f65e15e547291e3f5dda","sealed":["2fe214ae8de324f2eb0690fd9ea81fcd4e311cb2f49e64a14e19933080914e4779fb2fdf2fb454e40238a467580052f6fea2fa7905021d1f8a7a21bbdba4d3aa7e419bf3233871fcab256749efad4284723205f76a45d7e8f8c22338338dd9f5e0ba4e08e8922b2d29c4e281c193e0782692971acc994f50d370ff1c6d4938aaa75f9d3b57b58ae77119ac117d","e8e566dd6ce5a9526d918b6484c6f62a5861b62bb135e2d261da38c7404068ed8bca0d2c7ea7fa22432d8b341e5d6a9df1f67e7e31ac2d293425753be92a62599bf59d3583b66aa6ae8c5f051f27752ec1d500a6d89ffff633203e907cb1ad9aabdedc30bab006340bc7c1a271068ea089071d3fb2c21a03e82df30520201305972ce4a1941b3775e999","5869815d2688c7789c620b89d11666bc720809d5fe483ebe32fe1d83f803abe742d361b53ad65e882716fa2dfd427781404d74968ea535d93dac8b7a7bb5e96a62301e1467c9ee8efb55aedae8153c3549b8aa4d8c7277d16909c92fa7935d284a21","1d81f223974e2ee92ed81bb16ffb527194baa7a7f92b3a81adaa5b8914ab028af319925e837da69ec2d05ff2bb01226d1391e9a2494f8ec57403dd4c6239671eb47b369b862741789da8042f19f4109011e2e5e679ea3728f3e323cf5c4c4c01bb3e46a08ce540072cd6a13f05fd08f473ef15643b007b1514093666f5f913707bbbc772f02a95cc0c747bcdd53fd650bd99cbe18354709ee36bb8b10a85934532db3524382b5f9e07"],"boardPreview":{"a1":[2,-1],"a2":[1,0],"x":[1,2],"b":[4,-1],"note":"The original product sends (1, 2) to (4, −1). Decide what would guarantee agreement on the full grid."}}],"rcSalt":"2ff7fc01f66f39d0e0b89d4b9241487f","rcSealed":"ad328155e72da493fc7bf2f07a118298dbb8f60031f6d4d558b4168114bc7e2cd6d5802a7479db62079c04ed70f74485622b716309dc975046be23394ba40ff62b7893c1ad0d8dfda2643cf49ee426e0554e01935ba3b28382bddf567f08d75a1132d9619fd497b1c3dad7fb588cf10d5696fa02b9b64b73404e9d6d97969d3a4f4723f78f951f597e468a015ccfecb0b1b88ec4f36cc241da7286821f56200fd83b84a4b6a3fd119980a9c8d72204e3e5d6f36869acee21db7d49677c426c6bb8633c1d080e030e8c0b297bc21f712eb37432a7c59e149acfbce86b41d81e9807cf2bcd3169106471126fd3f4b7b5948a44446be2093e5d014ecedec990c38568ad72f3cb4ae118df132a3b2c106f1fca43f90e6aca4b0d5910c55bbcb8712f026ffe7e0e56b23b82b3bc106ee230df03e47c037b788166707cd3fe2f9ef67739d62ce2a7fe8e9e738f87bada92e3ea52c5a783d39441db8347cc7a6e3af9852aaec149a46ee52b8088d45adb9cf7f1f5aad4aeaa6b6d541bb1a8dfe59239b6b70e1539e8e0d07cb617ddbc7c52c891e0b0fbc3613682fc9397d54071dad977894e36336f775420a8af9d47a0b516a067fd71f83dfe4d49b0842bc7e1b5157f1696302711b451a3473158a9aea091be9ec79ee361780bccac7e909b056dde0d77bd6f3225ac6582a46effc81f0ed10f3941d6849d25b3c5a250fb1b649b7a6e9176cd229b10f35e2a054c531a70fb37918950d459779b5ea3342e21fb01c8d009f3daf348abc29f251a2ca7ed0ffeccfb066d255ef511b9aa3d11af65fbc04016bc65dcfbd0771ec3f468b932386b542949c11af4482dbfbf4b08b6ce6ecba5fd58ac4425d3e4013a6ca703aa494b36fda52419f1c12b1f5df71c0beaa4e9c58fe00fc0e440eaf3b83b9d435955c97e85c8ab9b085fe378f540521d519b421a17e5935ed2eb03ee5508e57da2096f4f22a8344e9c3f4e00e6b0a85933b3061f53337feb7ba5ed81979861a147d3affbaf7fe8f8df0b02987ffeafdab86e2ed0f818038237a2c7d095bbb1b7a1b25e86afa78fccafe1d6bfda3af5deae4b5408312c5e3af9fec20ff31c299ac687dc2ee35171280b57f45c635b5a2f0747831e7ef9700aa42bb1737a9d62cce8a2050d2660f0d4f4948e594ea8b8c8f3399464a7"},"audioManifest":{"course_id":"mit-1806-class-03","voice":"charon","voice_style":"Warm, precise studio conversation. Let each prediction hang for a moment before following the light.","provider":"Google AI Studio","model":"gemini-3.8-flash-lite-tts","target_lufs":-16.0,"status":"recorded","timing_source":"audio_manifest","clip_count":18,"lecture_total_duration_s":351.24,"lecture_total_minutes":5.85,"lecture_vtt_file":"lecture.vtt","clips":{"beat_01":{"id":"beat_01","kind":"lecture_beat","title":"Which filter saw the firefly first?","transcript_sha256":"9544f1935c0534a744b53cd0ed91e492f9e9f798f0e8dbe7945a6a328ed7e4dc","audio_file":"audio/beat_01.m4a","vtt_file":"captions/beat_01.vtt","caption_text":"The dancer opens a paper lantern. A tiny point of light should fly inside. Instead it lands on her sleeve. You are running the projector. You can adjust the picture before rehearsal. The dancer needs to keep the same mark on stage. The centre of the screen is fixed. Read a point by how far it lies to the right, then how far it lies above the centre. The amber target marks the lantern. Look at the two filters in isolation. The first slides each horizontal strip sideways according to how high it sits. The other lifts each vertical strip according to how far right it sits. Which position will the next filter see?","duration_s":46.22,"cues":[{"start":0.02,"end":2.688,"text":"The dancer opens a paper lantern."},{"start":2.688,"end":5.812,"text":"A tiny point of light should fly inside."},{"start":5.812,"end":8.35,"text":"Instead it lands on her sleeve."},{"start":8.35,"end":10.823,"text":"You are running the projector."},{"start":10.823,"end":14.207,"text":"You can adjust the picture before rehearsal."},{"start":14.207,"end":17.851,"text":"The dancer needs to keep the same mark on stage."},{"start":17.851,"end":20.584,"text":"The centre of the screen is fixed."},{"start":20.584,"end":26.571,"text":"Read a point by how far it lies to the right, then how far it lies above the centre."},{"start":26.571,"end":29.369,"text":"The amber target marks the lantern."},{"start":29.369,"end":32.297,"text":"Look at the two filters in isolation."},{"start":32.297,"end":37.894,"text":"The first slides each horizontal strip sideways according to how high it sits."},{"start":37.894,"end":43.035,"text":"The other lifts each vertical strip according to how far right it sits."},{"start":43.035,"end":46.19,"text":"Which position will the next filter see?"}],"lecture_start_ms":0},"beat_02":{"id":"beat_02","kind":"lecture_beat","title":"Two shears, two landings","transcript_sha256":"37d62b331ba39000bf8122c85f8ff4399ce1be1d268aada46ae814414b3e0ffb","audio_file":"audio/beat_02.m4a","vtt_file":"captions/beat_02.vtt","caption_text":"A sideways slide that grows with height is called a shear. The slide keeps the height fixed. Where is the firefly after this first move? Farther to the right. Now the lift reads that new position and carries the light up to the lantern. We write the first filter closest to the input column. So the order of action reads from right to left. Reset to the source. Try the vertical shear first. The lift keeps the horizontal position fixed. The next filter receives a higher point. Now the slide carries the light too far to the right. Both orders preserve area. Their different landings reveal the error.","duration_s":38.95,"cues":[{"start":0.02,"end":3.68,"text":"A sideways slide that grows with height is called a shear."},{"start":3.68,"end":5.953,"text":"The slide keeps the height fixed."},{"start":5.953,"end":8.781,"text":"Where is the firefly after this first move?"},{"start":8.781,"end":10.389,"text":"Farther to the right."},{"start":10.389,"end":15.102,"text":"Now the lift reads that new position and carries the light up to the lantern."},{"start":15.102,"end":18.54,"text":"We write the first filter closest to the input column."},{"start":18.54,"end":21.645,"text":"So the order of action reads from right to left."},{"start":21.645,"end":23.198,"text":"Reset to the source."},{"start":23.198,"end":25.25,"text":"Try the vertical shear first."},{"start":25.25,"end":28.189,"text":"The lift keeps the horizontal position fixed."},{"start":28.189,"end":30.851,"text":"The next filter receives a higher point."},{"start":30.851,"end":34.233,"text":"Now the slide carries the light too far to the right."},{"start":34.233,"end":36.118,"text":"Both orders preserve area."},{"start":36.118,"end":38.92,"text":"Their different landings reveal the error."}],"lecture_start_ms":46220},"beat_03":{"id":"beat_03","kind":"lecture_beat","title":"How high does an upward step land?","transcript_sha256":"58487ad3b732df976e5020c1ab16078b07bcd6ec493a59126df406d51972708a","audio_file":"audio/beat_03.m4a","vtt_file":"captions/beat_03.vtt","caption_text":"Suppose the dancer raises the lantern. Move the source up one step. How far will the projected light rise? Start at the centre and follow the upward arrow through the slide. Feed that tip into the lift. The bottom row of the lift tells us how to weigh both readings for height. Pair each weight with its reading and collect their contributions. This is a dot product. The first filter must send precisely as many readings as the second filter expects. We can now put that height in a single entry of the combined matrix. Find the bottom of the second column.","duration_s":35.85,"cues":[{"start":0.02,"end":2.607,"text":"Suppose the dancer raises the lantern."},{"start":2.607,"end":4.632,"text":"Move the source up one step."},{"start":4.632,"end":7.219,"text":"How far will the projected light rise?"},{"start":7.219,"end":11.381,"text":"Start at the centre and follow the upward arrow through the slide."},{"start":11.381,"end":13.406,"text":"Feed that tip into the lift."},{"start":13.406,"end":18.018,"text":"The bottom row of the lift tells us how to weigh both readings for height."},{"start":18.018,"end":22.18,"text":"Pair each weight with its reading and collect their contributions."},{"start":22.18,"end":23.867,"text":"This is a dot product."},{"start":23.867,"end":28.985,"text":"The first filter must send precisely as many readings as the second filter expects."},{"start":28.985,"end":33.259,"text":"We can now put that height in a single entry of the combined matrix."},{"start":33.259,"end":35.82,"text":"Find the bottom of the second column."}],"lecture_start_ms":85170},"beat_04":{"id":"beat_04","kind":"lecture_beat","title":"Two test points specify the whole picture","transcript_sha256":"b915b02109b84de4d9e8e9776b72f765c99f35559939abcc87c7f78cb95239cc","audio_file":"audio/beat_04.m4a","vtt_file":"captions/beat_04.vtt","caption_text":"Mark two dots on a clear sheet. The first sits a step right of centre. Follow it through both filters to find the blue arrow. The second dot starts one step above centre. It gives the whole green arrow, including the height we just found. Why can you stop after these two tests? Choose a weight for each arrow. Together those steps can reach any point on the sheet. A linear transformation keeps those weights as it moves the arrows. Try one step along each arrow. Now test a point to the left of centre. How does a leftward step change the landing?","duration_s":34.33,"cues":[{"start":0.02,"end":2.127,"text":"Mark two dots on a clear sheet."},{"start":2.127,"end":4.612,"text":"The first sits a step right of centre."},{"start":4.612,"end":7.961,"text":"Follow it through both filters to find the blue arrow."},{"start":7.961,"end":10.77,"text":"The second dot starts one step above centre."},{"start":10.77,"end":14.822,"text":"It gives the whole green arrow, including the height we just found."},{"start":14.822,"end":17.361,"text":"Why can you stop after these two tests?"},{"start":17.361,"end":19.468,"text":"Choose a weight for each arrow."},{"start":19.468,"end":22.817,"text":"Together those steps can reach any point on the sheet."},{"start":22.817,"end":26.869,"text":"A linear transformation keeps those weights as it moves the arrows."},{"start":26.869,"end":28.922,"text":"Try one step along each arrow."},{"start":28.922,"end":31.461,"text":"Now test a point to the left of centre."},{"start":31.461,"end":34.3,"text":"How does a leftward step change the landing?"}],"lecture_start_ms":121020},"beat_05":{"id":"beat_05","kind":"lecture_beat","title":"What controls the height of every point?","transcript_sha256":"5015a2a40d45032dff392a23cb4de03800395f5d13d3e3d56cb4c009c21e8305","audio_file":"audio/beat_05.m4a","vtt_file":"captions/beat_05.vtt","caption_text":"The director wants to change the height while keeping every horizontal position intact. Cover the height reading for now. The horizontal position survives the lift untouched. The top row stays unchanged. Now cover the horizontal reading instead. The lift combines both readings from the slide to determine final height. Its bottom row tells you how to mix the rows of the earlier filter. It gives the height of any point on the screen. Try a different input. Which row will determine its new height? Read both together. Columns follow input directions. Rows follow output coordinates.","duration_s":38.24,"cues":[{"start":0.02,"end":5.383,"text":"The director wants to change the height while keeping every horizontal position intact."},{"start":5.383,"end":7.697,"text":"Cover the height reading for now."},{"start":7.697,"end":11.084,"text":"The horizontal position survives the lift untouched."},{"start":11.084,"end":13.116,"text":"The top row stays unchanged."},{"start":13.116,"end":15.882,"text":"Now cover the horizontal reading instead."},{"start":15.882,"end":20.454,"text":"The lift combines both readings from the slide to determine final height."},{"start":20.454,"end":24.688,"text":"Its bottom row tells you how to mix the rows of the earlier filter."},{"start":24.688,"end":27.793,"text":"It gives the height of any point on the screen."},{"start":27.793,"end":29.486,"text":"Try a different input."},{"start":29.486,"end":32.196,"text":"Which row will determine its new height?"},{"start":32.196,"end":33.72,"text":"Read both together."},{"start":33.72,"end":35.978,"text":"Columns follow input directions."},{"start":35.978,"end":38.21,"text":"Rows follow output coordinates."}],"lecture_start_ms":155350},"beat_06":{"id":"beat_06","kind":"lecture_beat","title":"What disappears when a signal goes quiet?","transcript_sha256":"3d70f7e242459666b1ddea76ad93201e95a0671f182cadd158a951359b52f4fc","audio_file":"audio/beat_06.m4a","vtt_file":"captions/beat_06.vtt","caption_text":"The technician can mute either cable between the filters. With just the first signal, the picture collapses onto a diagonal. The first row of the slide controls travel along the first column of the lift. Switch to the other cable. Now the second row of the slide controls travel along an arrow pointing straight up. Every landing follows that same line. A column paired with a row this way makes an outer product. Here each layer has rank one, meaning it reaches just one independent direction. Let both signals through. The firefly reaches the lantern and the grid opens up again.","duration_s":39.9,"cues":[{"start":0.02,"end":3.99,"text":"The technician can mute either cable between the filters."},{"start":3.99,"end":8.509,"text":"With just the first signal, the picture collapses onto a diagonal."},{"start":8.509,"end":13.761,"text":"The first row of the slide controls travel along the first column of the lift."},{"start":13.761,"end":15.838,"text":"Switch to the other cable."},{"start":15.838,"end":21.457,"text":"Now the second row of the slide controls travel along an arrow pointing straight up."},{"start":21.457,"end":24.205,"text":"Every landing follows that same line."},{"start":24.205,"end":28.297,"text":"A column paired with a row this way makes an outer product."},{"start":28.297,"end":33.671,"text":"Here each layer has rank one, meaning it reaches just one independent direction."},{"start":33.671,"end":35.686,"text":"Let both signals through."},{"start":35.686,"end":39.87,"text":"The firefly reaches the lantern and the grid opens up again."}],"lecture_start_ms":193590},"beat_07":{"id":"beat_07","kind":"lecture_beat","title":"A third signal for a new lantern position","transcript_sha256":"a9a40f67763867011605ff7a03fbc82b4a1d9df730db6406fe29c2bcd9360c4a","audio_file":"audio/beat_07.m4a","vtt_file":"captions/beat_07.vtt","caption_text":"For the next scene the lantern moves right and down. The technician keeps both original signals and sends a third reading down a spare cable. It carries the original horizontal position. At the far end, that reading moves the light along a downward diagonal. We can keep the old calculation together as a block. Group the first two cables at each end. Leave the spare separate. Each group now describes part of the movement on the screen. Look at the spare on its own. Now restore the old pair of signals alongside it. What must line up if we change how we group the cables?","duration_s":39.44,"cues":[{"start":0.02,"end":3.642,"text":"For the next scene the lantern moves right and down."},{"start":3.642,"end":9.437,"text":"The technician keeps both original signals and sends a third reading down a spare cable."},{"start":9.437,"end":12.576,"text":"It carries the original horizontal position."},{"start":12.576,"end":17.345,"text":"At the far end, that reading moves the light along a downward diagonal."},{"start":17.345,"end":20.967,"text":"We can keep the old calculation together as a block."},{"start":20.967,"end":23.804,"text":"Group the first two cables at each end."},{"start":23.804,"end":25.796,"text":"Leave the spare separate."},{"start":25.796,"end":29.901,"text":"Each group now describes part of the movement on the screen."},{"start":29.901,"end":32.135,"text":"Look at the spare on its own."},{"start":32.135,"end":35.576,"text":"Now restore the old pair of signals alongside it."},{"start":35.576,"end":39.41,"text":"What must line up if we change how we group the cables?"}],"lecture_start_ms":233490},"beat_08":{"id":"beat_08","kind":"lecture_beat","title":"A test that misses a broken cable","transcript_sha256":"87e87e1997e44a5be4a65439b311e9fe2e3173be0471da322f0adeeafcec759b","audio_file":"audio/beat_08.m4a","vtt_file":"captions/beat_08.vtt","caption_text":"Back at the original lantern, check the working projector with one horizontal step. Mark where the light lands. Now mute the second cable. A colleague sees the same landing and declares the equipment ready. Would you sign off? That horizontal step never sent anything down the missing cable. Try a step straight up. Now the faulty picture falls short of the expected height. Seeing the same point in two pictures tells us very little about the rest of the image. Restore the cable. Check two independent arrows. If both agree, the linear maps agree on the whole plane.","duration_s":37.81,"cues":[{"start":0.02,"end":5.278,"text":"Back at the original lantern, check the working projector with one horizontal step."},{"start":5.278,"end":7.3,"text":"Mark where the light lands."},{"start":7.3,"end":9.265,"text":"Now mute the second cable."},{"start":9.265,"end":13.598,"text":"A colleague sees the same landing and declares the equipment ready."},{"start":13.598,"end":15.158,"text":"Would you sign off?"},{"start":15.158,"end":19.318,"text":"That horizontal step never sent anything down the missing cable."},{"start":19.318,"end":21.109,"text":"Try a step straight up."},{"start":21.109,"end":24.922,"text":"Now the faulty picture falls short of the expected height."},{"start":24.922,"end":30.411,"text":"Seeing the same point in two pictures tells us very little about the rest of the image."},{"start":30.411,"end":31.913,"text":"Restore the cable."},{"start":31.913,"end":34.051,"text":"Check two independent arrows."},{"start":34.051,"end":37.78,"text":"If both agree, the linear maps agree on the whole plane."}],"lecture_start_ms":272930},"beat_09":{"id":"beat_09","kind":"lecture_beat","title":"Program the cue and prove the order","transcript_sha256":"e2e853bbd385ea9c02c9b45258239038110d32cb661aff921df666600b9fa669","audio_file":"audio/beat_09.m4a","vtt_file":"captions/beat_09.vtt","caption_text":"The projector software has the same fault. It listens to the first cable and ignores the rest. The first test uses a single cable, so even the broken program can pass it. Restore every signal, keeping each one paired with its own receiving column. Check the complete map and the landing separately. What happens when a cable has no receiver at the other end? Your program should flag that mismatch before trying to place the light. Finally, exchange the filters on the original cue. The firefly should land on the sleeve again. You now have a test for the order itself. Could you work backwards from the sleeve to the source?","duration_s":40.5,"cues":[{"start":0.02,"end":2.895,"text":"The projector software has the same fault."},{"start":2.895,"end":6.287,"text":"It listens to the first cable and ignores the rest."},{"start":6.287,"end":11.059,"text":"The first test uses a single cable, so even the broken program can pass it."},{"start":11.059,"end":15.889,"text":"Restore every signal, keeping each one paired with its own receiving column."},{"start":15.889,"end":19.224,"text":"Check the complete map and the landing separately."},{"start":19.224,"end":23.076,"text":"What happens when a cable has no receiver at the other end?"},{"start":23.076,"end":27.676,"text":"Your program should flag that mismatch before trying to place the light."},{"start":27.676,"end":31.011,"text":"Finally, exchange the filters on the original cue."},{"start":31.011,"end":34.001,"text":"The firefly should land on the sleeve again."},{"start":34.001,"end":36.818,"text":"You now have a test for the order itself."},{"start":36.818,"end":40.47,"text":"Could you work backwards from the sleeve to the source?"}],"lecture_start_ms":310740},"cc1_trap_stopped":{"id":"cc1_trap_stopped","kind":"cold_call:cc1:trap_stopped","title":"A firefly on the other side (trap_stopped)","transcript_sha256":"1a6440e889b9043e316e25dc065eb20f9e2aac7e3029540216977357d341043a","audio_file":"audio/cc1_trap_stopped.m4a","vtt_file":"captions/cc1_trap_stopped.vtt","caption_text":"You have found the point just after the slide. The lift still needs a reading. Which side of centre is the point on now? Will the lift raise it or lower it?","duration_s":10.47,"cues":[{"start":0.02,"end":3.053,"text":"You have found the point just after the slide."},{"start":3.053,"end":5.243,"text":"The lift still needs a reading."},{"start":5.243,"end":7.995,"text":"Which side of centre is the point on now?"},{"start":7.995,"end":10.44,"text":"Will the lift raise it or lower it?"}]},"cc1_hit":{"id":"cc1_hit","kind":"cold_call:cc1:hit","title":"A firefly on the other side (hit)","transcript_sha256":"85de6f053645a07e1a5271ca2e2c6ed3184f7a7eebf36060bc6b24057a99203f","audio_file":"audio/cc1_hit.m4a","vtt_file":"captions/cc1_hit.vtt","caption_text":"The light crosses to the right before the lift acts, so the lift takes it higher. Try tracing the opposite order. Which filter would then see the original position on the left?","duration_s":12.17,"cues":[{"start":0.02,"end":5.454,"text":"The light crosses to the right before the lift acts, so the lift takes it higher."},{"start":5.454,"end":7.835,"text":"Try tracing the opposite order."},{"start":7.835,"end":12.14,"text":"Which filter would then see the original position on the left?"}]},"cc1_trap_order":{"id":"cc1_trap_order","kind":"cold_call:cc1:trap_order","title":"A firefly on the other side (trap_order)","transcript_sha256":"7036debf6ffe056ac2763e65028f70a07bffb068c8bb85c6107dde44607fc007","audio_file":"audio/cc1_trap_order.m4a","vtt_file":"captions/cc1_trap_order.vtt","caption_text":"The lift would lower a point on the left. Here the slide gets the first turn. What happens to the sign of the horizontal reading before the lift receives it?","duration_s":9.85,"cues":[{"start":0.02,"end":2.694,"text":"The lift would lower a point on the left."},{"start":2.694,"end":5.041,"text":"Here the slide gets the first turn."},{"start":5.041,"end":9.82,"text":"What happens to the sign of the horizontal reading before the lift receives it?"}]},"cc2_trap_unfinished":{"id":"cc2_trap_unfinished","kind":"cold_call:cc2:trap_unfinished","title":"Track one arrow through a changed filter (trap_unfinished)","transcript_sha256":"c081b245519dc5710eca04feb8b971e0251a55b95ca31125a7d76ade5bce6eaf","audio_file":"audio/cc2_trap_unfinished.m4a","vtt_file":"captions/cc2_trap_unfinished.vtt","caption_text":"You have the correct intermediate arrow. Now look at its tip. It lies on the left. What will that horizontal reading do to the height as it passes through the lift?","duration_s":9.72,"cues":[{"start":0.02,"end":2.418,"text":"You have the correct intermediate arrow."},{"start":2.418,"end":3.817,"text":"Now look at its tip."},{"start":3.817,"end":5.216,"text":"It lies on the left."},{"start":5.216,"end":9.69,"text":"What will that horizontal reading do to the height as it passes through the lift?"}]},"cc2_trap_row":{"id":"cc2_trap_row","kind":"cold_call:cc2:trap_row","title":"Track one arrow through a changed filter (trap_row)","transcript_sha256":"fc082a582cdfc73cbb4d5a4a8cd57142597e17145a28d12859a0e93d25a5dc05","audio_file":"audio/cc2_trap_row.m4a","vtt_file":"captions/cc2_trap_row.vtt","caption_text":"You have described how the height depends on the source. We need both coordinates for a single input. Which coordinate does the lift always leave alone?","duration_s":9.8,"cues":[{"start":0.02,"end":3.595,"text":"You have described how the height depends on the source."},{"start":3.595,"end":6.5,"text":"We need both coordinates for a single input."},{"start":6.5,"end":9.77,"text":"Which coordinate does the lift always leave alone?"}]},"cc2_hit":{"id":"cc2_hit","kind":"cold_call:cc2:hit","title":"Track one arrow through a changed filter (hit)","transcript_sha256":"d84404c2bb29f0ec16e70bb7d2dba6ca624765d0193cf44995dfe87694d5b311","audio_file":"audio/cc2_hit.m4a","vtt_file":"captions/cc2_hit.vtt","caption_text":"The lift keeps the point on the left and lowers its height. Now try a step to the right. What would its landing tell you about the other column?","duration_s":9.31,"cues":[{"start":0.02,"end":3.745,"text":"The lift keeps the point on the left and lowers its height."},{"start":3.745,"end":5.747,"text":"Now try a step to the right."},{"start":5.747,"end":9.28,"text":"What would its landing tell you about the other column?"}]},"cc3_hit":{"id":"cc3_hit","kind":"cold_call:cc3:hit","title":"Check the cuts before the next cue (hit)","transcript_sha256":"f074fdd52eda00a2be4d1f38e53e0a2b8a83e2937d718a738b7d39bb245b648f","audio_file":"audio/cc3_hit.m4a","vtt_file":"captions/cc3_hit.vtt","caption_text":"The old pair stays together, and the spare contributes separately. Could you keep the first cut and change only the grouping at the receiving end?","duration_s":10.14,"cues":[{"start":0.02,"end":4.644,"text":"The old pair stays together, and the spare contributes separately."},{"start":4.644,"end":10.11,"text":"Could you keep the first cut and change only the grouping at the receiving end?"}]},"cc3_trap_group_count":{"id":"cc3_trap_group_count","kind":"cold_call:cc3:trap_group_count","title":"Check the cuts before the next cue (trap_group_count)","transcript_sha256":"70c30d609869512b930346aed0e5a61c08d60ea8e4110d274aa6659bab4e63ce","audio_file":"audio/cc3_trap_group_count.m4a","vtt_file":"captions/cc3_trap_group_count.vtt","caption_text":"The first receiving group expects a pair of readings. The first sending group supplies just one. Where could you move a cut so that the same cables belong to the first group at both ends?","duration_s":13.75,"cues":[{"start":0.02,"end":4.01,"text":"The first receiving group expects a pair of readings."},{"start":4.01,"end":7.28,"text":"The first sending group supplies just one."},{"start":7.28,"end":13.72,"text":"Where could you move a cut so that the same cables belong to the first group at both ends?"}]},"cc3_trap_square":{"id":"cc3_trap_square","kind":"cold_call:cc3:trap_square","title":"Check the cuts before the next cue (trap_square)","transcript_sha256":"aeb7692fae704763ab950f6ba31f000e36b38910896fa0bb8bdc799a27f870c0","audio_file":"audio/cc3_trap_square.m4a","vtt_file":"captions/cc3_trap_square.vtt","caption_text":"A rectangular filter can still use every cable. Watch where the old pair lands without the spare. What movement would you need to carry that light onto the new target?","duration_s":11.05,"cues":[{"start":0.02,"end":3.212,"text":"A rectangular filter can still use every cable."},{"start":3.212,"end":6.52,"text":"Watch where the old pair lands without the spare."},{"start":6.52,"end":11.02,"text":"What movement would you need to carry that light onto the new target?"}]}}}};
/* University Chalkboard Foundry — 60 fps Living Chalkboard, Socratic Cold-Calls, TA, Worker & Sealed Viva */
(function () {
  'use strict';

  const CONFIG = window.__SEMINAR_CONFIG__;
  if (!CONFIG) {
    throw new Error('Missing __SEMINAR_CONFIG__ payload.');
  }

  const SANDBOX_TIMEOUT_MS = 250;
  const network = CONFIG.boardMode === 'network_quorum_board';
  const legacy = CONFIG.boardMode === 'geometry';
  const recorded = CONFIG.audioManifest.status === 'recorded';
  const byId = id => document.getElementById(id);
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

  /* ---------------- Chalkboard Palette & Seminar State ---------------- */
  const COLORS = {
    paper: '#FAF8F4',
    gridRef: '#EAE4D7',
    axis: '#A19B8E',
    ink: '#18181B',
    inkMuted: '#52525B',
    col1: '#1D4ED8',
    col2: '#047857',
    target: '#B45309',
    collapse: '#B91C1C'
  };

  const state = {
    mode: 'lecture',          // 'lecture' | 'sandbox' | 'cold_call'
    beatIndex: 0,
    beatTime: 0,
    beatDuration: 55,
    isPlaying: false,
    isMuted: false,
    playbackRate: 1.0,
    lastRafTs: 0,
    rafId: 0,

    // Live 2D board state
    renderKind: 'row_only',   // 'row_only' | 'column_intro' | 'column_combo' | 'grid_warp' | 'dual_subspace' | 'three_d' | 'triptych'
    a1: [2, 1],
    a2: [1, 2],
    x: [1, 1],
    b: [5, 4],
    gridMorph: 0.0,
    showArea: false,
    showRowLines: true,
    c3z: 2.2,
    rot3d: 0.35,
    highlightPanel: 0,
    dualNullT: 0,

    // Smooth camera scale (expands automatically when Cold-Call 1 overshoots to (14, 13))
    worldRange: 6.4,
    targetWorldRange: 6.4,

    // Resume tween back from sandbox to professor state
    tween: null,
    savedLectureSnap: null,

    // Dragging handle on canvas
    dragHandle: null,         // 'a1' | 'a2' | 'combo' | null

    // Active Cold-Call state
    activeColdCallId: null,   // 'cc1' | 'cc2' | 'cc3' | null
    ccOverlay: null,          // 'trap_cartesian' | 'trap_swapped' | 'miss' | 'hit_row_inset' | 'cc3_p' | 'cc3_q' | null
    cc3TestedP: false,
    cc3TestedQ: false,
    cc3SlidNullspace: false,
    cc3NullT: 0.0,

    // Completion milestones
    done: {
      cc1: false,
      cc2: false,
      cc3: false,
      pset: false,
      viva: false
    },

    // Viva choices & solved indices
    vivaSelected: {},
    vivaSolvedIdx: {},

    network: null,
    example: null,
    stepIndex: -1,
    boardDirty: true,
    activeWorker: null,
    lastFailedCase: null
  };

  /* ---------------- DOM References ---------------- */
  const canvas = document.getElementById('chalkboard-canvas');
  const ctx = canvas.getContext('2d');
  const lectureAudio = document.getElementById('lecture-audio');
  const feedbackAudio = document.getElementById('feedback-audio');

  const els = {
    progressPill: document.getElementById('course-progress'),
    beatTitle: document.getElementById('stage-beat-title'),
    beatKicker: document.getElementById('stage-beat-kicker'),
    formulaBanner: document.getElementById('formula-banner'),
    beatStrip: document.getElementById('beat-strip'),
    sandboxBanner: document.getElementById('sandbox-banner'),
    resumeProfBtn: document.getElementById('resume-professor-btn'),
    captionSpeaker: document.getElementById('caption-speaker'),
    captionText: document.getElementById('caption-text'),
    playPauseBtn: document.getElementById('play-pause-btn'),
    prevBeatBtn: document.getElementById('prev-beat-btn'),
    nextBeatBtn: document.getElementById('next-beat-btn'),
    muteBtn: document.getElementById('mute-btn'),
    scrubSlider: document.getElementById('scrub-slider'),
    timeReadout: document.getElementById('time-readout'),
    speedBtns: Array.from(document.querySelectorAll('.speed-btn')),

    // Telemetry
    telA1: document.getElementById('tel-a1'),
    telA2: document.getElementById('tel-a2'),
    telAreaCell: document.getElementById('tel-area-cell'),
    telArea: document.getElementById('tel-area'),
    telOutput: document.getElementById('tel-output'),
    eqMirror: document.getElementById('equation-mirror'),

    // Sliders & Steppers
    x1Slider: document.getElementById('x1-slider'),
    x2Slider: document.getElementById('x2-slider'),
    x1Val: document.getElementById('x1-val'),
    x2Val: document.getElementById('x2-val'),
    x1Minus: document.getElementById('x1-minus'),
    x1Plus: document.getElementById('x1-plus'),
    x2Minus: document.getElementById('x2-minus'),
    x2Plus: document.getElementById('x2-plus'),

    a2ControlBlock: document.getElementById('a2-control-block'),
    a2xVal: document.getElementById('a2x-val'),
    a2yVal: document.getElementById('a2y-val'),

    // Cold-Call Panel
    ccCard: document.getElementById('cold-call-card'),
    ccBadge: document.getElementById('cc-badge'),
    ccTitle: document.getElementById('cc-title'),
    ccQuestion: document.getElementById('cc-question'),
    ccCommitBtn: document.getElementById('cc-commit-btn'),
    ccContinueBtn: document.getElementById('cc-continue-btn'),
    cc3Controls: document.getElementById('cc3-controls'),
    cc3TestPBtn: document.getElementById('cc3-test-p-btn'),
    cc3TestQBtn: document.getElementById('cc3-test-q-btn'),
    cc3NullBox: document.getElementById('cc3-nullspace-box'),
    cc3NullSlider: document.getElementById('cc3-null-slider'),
    cc3NullVal: document.getElementById('cc3-null-val'),
    ccFeedback: document.getElementById('cc-feedback'),

    // TA Drawer
    raiseHandBtns: Array.from(document.querySelectorAll('.js-raise-hand')),
    taBackdrop: document.getElementById('ta-backdrop'),
    taCloseBtn: document.getElementById('ta-close-btn'),
    taStatePill: document.getElementById('ta-state-pill'),
    taLog: document.getElementById('ta-log'),
    taForm: document.getElementById('ta-form'),
    taInput: document.getElementById('ta-input'),
    taQuickBtns: Array.from(document.querySelectorAll('.js-ta-quick')),
    steps: byId('board-steps'),
    boardNote: byId('board-note'),
    ccChoices: byId('cc-choices'),
    a1Controls: byId('a1-control-block'),

    // Problem Set
    codeEditor: document.getElementById('pset-code-editor'),
    lineCounter: document.getElementById('pset-line-counter'),
    runWorkerBtn: document.getElementById('pset-run-btn'),
    resetCodeBtn: document.getElementById('pset-reset-btn'),
    plotFailBtn: document.getElementById('pset-plot-fail-btn'),
    caseResults: document.getElementById('pset-case-results'),

    // Viva
    chipCc1: document.getElementById('chip-cc1'),
    chipCc2: document.getElementById('chip-cc2'),
    chipCc3: document.getElementById('chip-cc3'),
    chipPset: document.getElementById('chip-pset'),
    vivaGateNote: document.getElementById('viva-gate-note'),
    runCardBox: document.getElementById('run-card-unlocked'),
    runCardTitle: document.getElementById('run-card-title'),
    runCardList: document.getElementById('run-card-list')
  };

  /* ---------------- Math & Formatting Helpers ---------------- */
  function signedArea(a1, a2) {
    return a1[0] * a2[1] - a1[1] * a2[0];
  }

  function comboOutput(a1, a2, x) {
    return [a1[0] * x[0] + a2[0] * x[1], a1[1] * x[0] + a2[1] * x[1]];
  }

  function fmtNum(v) {
    const clean = Math.abs(v) < 1e-6 ? 0 : v;
    return Number.isInteger(Math.round(clean * 100) / 100)
      ? clean.toFixed(1)
      : clean.toFixed(2).replace(/0$/, '');
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + String(r).padStart(2, '0');
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpVec2(u, v, t) {
    return [lerp(u[0], v[0], t), lerp(u[1], v[1], t)];
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function snapHalf(v) {
    return Math.round(v * 2) / 2;
  }

  function countNonEmptyLines(src) {
    return String(src || '')
      .split(/\r?\n/)
      .map(function (ln) { return ln.trim(); })
      .filter(Boolean).length;
  }

  /* ---------------- Audio & VTT Helpers ---------------- */
  function stopAllAudio() {
    if (!lectureAudio.paused) lectureAudio.pause();
    if (!feedbackAudio.paused) feedbackAudio.pause();
  }

  function getClipMeta(clipId) {
    return (CONFIG.audioManifest && CONFIG.audioManifest.clips && CONFIG.audioManifest.clips[clipId]) || null;
  }

  function playFeedbackClip(clipId, speakerLabel) {
    const meta = getClipMeta(clipId);
    if (!lectureAudio.paused) lectureAudio.pause();
    state.isPlaying = false;
    updatePlayButtonLabel();

    if (!feedbackAudio.paused) feedbackAudio.pause();
    if (meta) {
      els.captionSpeaker.textContent = speakerLabel || 'Professor · Board Coaching';
      els.captionText.textContent = meta.caption_text;
      if (meta.audio_file && !state.isMuted) {
        feedbackAudio.src = meta.audio_file;
        feedbackAudio.playbackRate = state.playbackRate;
        const p = feedbackAudio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {
            // Autoplay restricted before direct gesture; caption strip already displays full spoken feedback.
          });
        }
      }
    }
  }

  function updateCaptionForTime(clipId, tSec, speakerLabel) {
    const meta = getClipMeta(clipId);
    const label = speakerLabel || 'Professor · Synchronized Transcript';
    if (els.captionSpeaker.textContent !== label) els.captionSpeaker.textContent = label;
    if (!meta || !meta.cues || !meta.cues.length) return;
    let chosen = meta.cues[0];
    for (const cue of meta.cues) {
      if (cue.start > tSec + 1e-8) break;
      chosen = cue;
    }
    if (els.captionText.textContent !== chosen.text) {
      els.captionText.textContent = chosen.text;
    }
  }

  // A row exchange is discrete. Blending its two matrices would invent a
  // singular intermediate state. Hold each step until its next caption cue.
  function showBoard(frame) {
    state.boardDirty = true;
    state.example = frame;
    els.boardNote.textContent = frame.note || (network
      ? 'Change the cut or voting rule to start a fresh round.'
      : 'Change a column or input weight and compare the result.');
    if (network) {
      state.network = { size: frame.size, cut: frame.cut, rule: frame.rule,
        phase: frame.phase, missing: frame.missing || 0 };
      state.renderKind = 'network_quorum_board';
    } else {
      state.renderKind = 'grid_warp';
      state.a1 = frame.a1.slice();
      state.a2 = frame.a2.slice();
      state.x = frame.x.slice();
      state.b = frame.b ? frame.b.slice() : null;
      state.gridMorph = 1;
      state.showArea = true;
    }
  }

  function renderSteps(beat) {
    byId('transcript').hidden = false;
    byId('beat-transcript').textContent = getClipMeta(beat.id).caption_text;
    els.steps.replaceChildren();
    els.steps.hidden = legacy;
    if (legacy) return;
    for (const frame of beat.keyframes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn step-choice';
      btn.textContent = frame.label;
      btn.addEventListener('click', function () {
        pausePlayback();
        seekTo(frame.t);
      });
      els.steps.appendChild(btn);
    }
  }

  function setStep(beat, progress) {
    const frames = beat.keyframes;
    const idx = frames.findIndex((frame, i) => i === frames.length - 1 || progress < frames[i + 1].t);
    if (idx === state.stepIndex) return;
    state.stepIndex = idx;
    showBoard(frames[idx]);
    Array.from(els.steps.children).forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === idx)));
  }

  /* ---------------- Keyframe Evaluation for Lecture Beats ---------------- */
  function applyBeatAtProgress(beat, progress01) {
    const p = clamp(progress01, 0, 1);
    if (!legacy) return setStep(beat, p);
    const kfs = beat.keyframes;
    let k0 = kfs[0];
    let k1 = kfs[kfs.length - 1];
    for (let i = 0; i < kfs.length - 1; i++) {
      if (p >= kfs[i].t && p <= kfs[i + 1].t) {
        k0 = kfs[i];
        k1 = kfs[i + 1];
        break;
      }
    }
    const span = Math.max(0.0001, k1.t - k0.t);
    const rawLocal = clamp((p - k0.t) / span, 0, 1);
    const smooth = rawLocal * rawLocal * (3 - 2 * rawLocal);

    state.renderKind = k1.mode === k0.mode ? k0.mode : (rawLocal < 0.5 ? k0.mode : k1.mode);

    if (state.renderKind === 'three_d') {
      state.c3z = lerp(k0.c3z ?? 2.2, k1.c3z ?? 0.0, smooth);
      state.rot3d = lerp(k0.rot ?? 0.35, k1.rot ?? 1.4, smooth);
    } else if (state.renderKind === 'triptych') {
      state.highlightPanel = k0.highlightPanel ?? 0;
    } else if (state.renderKind === 'dual_subspace') {
      state.a1 = [2, 1];
      state.a2 = [4, 2];
      state.x = lerpVec2(k0.x, k1.x, smooth);
      state.b = k1.b ? lerpVec2(k0.b || k1.b, k1.b, smooth) : [6, 3];
      state.dualNullT = lerp(k0.nullT ?? 0, k1.nullT ?? 0, smooth);
    } else {
      state.a1 = lerpVec2(k0.a1, k1.a1, smooth);
      state.a2 = lerpVec2(k0.a2, k1.a2, smooth);
      state.x = lerpVec2(k0.x, k1.x, smooth);
      if (k0.b && k1.b) {
        state.b = lerpVec2(k0.b, k1.b, smooth);
      } else {
        state.b = k1.b || k0.b || null;
      }
      if (k0.orbit) {
        // The target follows a circle while the grid stays fixed. Solve for
        // its input at each instant so Ax and the beacon never drift apart.
        const angle = smooth * Math.PI * 2;
        const radius = Math.hypot(...k0.b);
        const u = radius * Math.cos(angle), v = radius * Math.sin(angle);
        const area = signedArea(state.a1, state.a2);
        state.b = [u, v];
        state.x = [(u * state.a2[1] - v * state.a2[0]) / area,
          (v * state.a1[0] - u * state.a1[1]) / area];
      }
      state.gridMorph = lerp(k0.gridMorph ?? 0, k1.gridMorph ?? 0, smooth);
      state.showArea = Boolean(rawLocal < 0.5 ? k0.showArea : k1.showArea);
      state.showRowLines = Boolean(rawLocal < 0.5 ? k0.showRowLines : k1.showRowLines);
    }
    state.targetWorldRange = 6.4;
  }

  /* ---------------- Beat Loading & Navigation ---------------- */
  function loadBeat(index, autoPlay, preserveOnboardingCaption) {
    const idx = clamp(index, 0, CONFIG.lectureBeats.length - 1);
    const beat = CONFIG.lectureBeats[idx];
    const meta = getClipMeta(beat.id);

    stopAllAudio();
    state.mode = 'lecture';
    state.savedLectureSnap = null;
    state.activeColdCallId = null;
    state.ccOverlay = null;
    state.tween = null;
    state.beatIndex = idx;
    state.beatTime = 0;
    state.beatDuration = meta ? meta.duration_s : 52;

    els.sandboxBanner.hidden = true;
    els.ccCard.hidden = true;
    byId('go-to-call').hidden = true;
    state.stepIndex = -1;
    state.dragHandle = null;
    if (!network) {
      els.a2ControlBlock.hidden = legacy;
      els.a1Controls.hidden = legacy;
    }
    renderSteps(beat);

    els.beatKicker.textContent = 'Seminar Beat ' + beat.number + ' of ' + CONFIG.lectureBeats.length;
    els.beatTitle.textContent = beat.title;
    els.formulaBanner.textContent = beat.board_formula;
    if (legacy) els.boardNote.textContent = beat.board_note || 'Drag an arrow or use a slider to pause and test your own inputs.';

    if (meta && meta.audio_file) {
      lectureAudio.src = meta.audio_file;
      lectureAudio.playbackRate = state.playbackRate;
      lectureAudio.currentTime = 0;
    }
    if (!preserveOnboardingCaption) updateCaptionForTime(beat.id, 0, captionLabel(beat));

    applyBeatAtProgress(beat, 0);
    syncControlsFromState();
    highlightActivePill();

    if (autoPlay) {
      startPlayback();
    } else {
      state.isPlaying = false;
      updatePlayButtonLabel();
      requestSingleFrame();
    }
  }

  function captionLabel(beat) {
    return (recorded ? 'Professor · ' : 'Captions · ') + beat.chapter_pill;
  }

  function startPlayback() {
    if (state.mode === 'sandbox') return resumeProfessorFromSandbox();
    if (state.mode === 'cold_call' || state.beatTime >= state.beatDuration - 0.04) {
      loadBeat(state.beatIndex, false);
    }

    if (!feedbackAudio.paused) feedbackAudio.pause();
    state.isPlaying = true;
    state.lastRafTs = performance.now();
    updatePlayButtonLabel();

    if (recorded && !state.isMuted) {
      lectureAudio.playbackRate = state.playbackRate;
      if (Math.abs(lectureAudio.currentTime - state.beatTime) > 0.25) {
        try {
          lectureAudio.currentTime = state.beatTime;
        } catch (_err) {
          // Metadata still loading; time will sync on loadedmetadata
        }
      }
      const p = lectureAudio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          // Fallback to synchronized virtual caption clock if unmuted playback was blocked
        });
      }
    }
    ensureAnimationLoop();
  }

  function pausePlayback() {
    state.isPlaying = false;
    stopAllAudio();
    updatePlayButtonLabel();
  }

  function updatePlayButtonLabel() {
    els.playPauseBtn.textContent = state.isPlaying ? 'Pause' : recorded ? 'Play Seminar' : 'Play captions';
    els.playPauseBtn.setAttribute('aria-pressed', state.isPlaying ? 'true' : 'false');
  }

  /* ---------------- Touch-to-Interrupt Sandbox & Smooth Resume ---------------- */
  function interruptIntoSandbox() {
    if (state.mode === 'cold_call') return; // Cold-call already gives direct tactile board control
    if (state.mode === 'lecture') {
      const beat = CONFIG.lectureBeats[state.beatIndex];
      // If interrupting a 3D or triptych beat, drop onto an interactive 2D warped grid
      if (state.renderKind === 'three_d' || state.renderKind === 'triptych' || state.renderKind === 'row_only') {
        state.renderKind = 'grid_warp';
        state.gridMorph = 1.0;
        state.showArea = true;
      } else if (state.renderKind === 'dual_subspace') {
        state.renderKind = 'grid_warp';
        state.gridMorph = 1.0;
        state.showArea = true;
      }
      state.savedLectureSnap = {
        beatIndex: state.beatIndex,
        beatTime: state.beatTime,
        wasPlaying: state.isPlaying,
        a1: state.a1.slice(),
        a2: state.a2.slice(),
        x: state.x.slice(),
        b: state.b ? state.b.slice() : null,
        renderKind: beat.keyframes[0].mode
      };
      pausePlayback();
      state.mode = 'sandbox';
      state.gridMorph = 1.0;
      state.showArea = true;
      els.sandboxBanner.hidden = false;
      byId('return-to-case').hidden = true;
      if (!network) {
        els.a2ControlBlock.hidden = false;
        els.a1Controls.hidden = false;
      }
      els.beatKicker.textContent = 'LIVE CHALKBOARD SANDBOX · Lecture Paused';
      syncControlsFromState();
      ensureAnimationLoop();
    }
  }

  function resumeProfessorFromSandbox() {
    if (!legacy || !state.savedLectureSnap) {
      seekTo(state.beatTime / state.beatDuration);
      startPlayback();
      return;
    }
    const snap = state.savedLectureSnap;
    const beat = CONFIG.lectureBeats[state.beatIndex];
    const fromA1 = state.a1.slice();
    const fromA2 = state.a2.slice();
    const fromX = state.x.slice();

    // Compute exact board state at saved timestamp
    const progress = state.beatDuration > 0 ? state.beatTime / state.beatDuration : 0;
    applyBeatAtProgress(beat, progress);
    const toA1 = state.a1.slice();
    const toA2 = state.a2.slice();
    const toX = state.x.slice();

    state.a1 = fromA1;
    state.a2 = fromA2;
    state.x = fromX;
    state.mode = 'lecture';
    els.sandboxBanner.hidden = true;
    els.a2ControlBlock.hidden = true;
    els.a1Controls.hidden = true;
    els.beatKicker.textContent = 'Seminar Beat ' + beat.number + ' of ' + CONFIG.lectureBeats.length;

    state.tween = {
      startTs: performance.now(),
      durationMs: 380,
      fromA1: fromA1,
      fromA2: fromA2,
      fromX: fromX,
      toA1: toA1,
      toA2: toA2,
      toX: toX,
      resumeAudioAfter: true
    };
    ensureAnimationLoop();
    if (snap) state.savedLectureSnap = null;
  }

  /* ---------------- Socratic Cold-Calls 1, 2, 3 ---------------- */
  function enterColdCall(ccId) {
    const cc = CONFIG.coldCalls.find(function (c) { return c.id === ccId; });
    if (!cc) return;

    const trigger = CONFIG.lectureBeats.findIndex(b => b.triggers_cold_call === ccId);
    if (trigger !== state.beatIndex) loadBeat(trigger, false);
    pausePlayback();
    state.mode = 'cold_call';
    state.beatTime = state.beatDuration;
    state.activeColdCallId = ccId;
    state.ccOverlay = null;
    state.tween = null;
    state.dragHandle = null;
    els.steps.hidden = true;
    byId('transcript').hidden = true;
    showBoard(cc.initial_board);
    if (!network) {
      els.a1Controls.hidden = legacy;
      els.a2ControlBlock.hidden = false;
      state.showArea = !legacy || ccId !== 'cc1';
      state.showRowLines = false;
    }
    els.formulaBanner.textContent = cc.question;
    els.captionSpeaker.textContent = 'Your turn';
    els.captionText.textContent = legacy ? 'Test your idea on the board, then commit your answer.'
      : 'Try the controls. Choose a prediction for the stated example to see the reasoning.';

    els.sandboxBanner.hidden = true;
    els.ccCard.hidden = false;
    byId('go-to-call').hidden = false;
    els.ccBadge.textContent = cc.badge;
    els.ccTitle.textContent = cc.title;
    els.ccQuestion.textContent = cc.question;
    els.ccFeedback.hidden = true;
    els.ccContinueBtn.hidden = !state.done[ccId];
    els.ccContinueBtn.textContent = state.beatIndex === CONFIG.lectureBeats.length - 1
      ? 'Try the problem set ↓' : 'Continue seminar →';

    els.beatKicker.textContent = cc.badge + ' · Interactive Chalkboard Check';
    els.beatTitle.textContent = cc.title;

    els.ccChoices.replaceChildren();
    els.ccChoices.hidden = legacy;
    if (!legacy) {
      els.ccCommitBtn.hidden = true;
      for (const choice of cc.choices) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn cc-choice';
        button.setAttribute('aria-pressed', 'false');
        button.textContent = choice.label;
        button.addEventListener('click', function () {
          const branch = cc.branches[choice.branch];
          const hit = choice.branch === 'hit';
          showBoard(branch.board || cc.initial_board);
          Array.from(els.ccChoices.children).forEach(b => b.setAttribute('aria-pressed', String(b === button)));
          showColdCallFeedback(branch, hit ? 'tone-ok' : 'tone-trap');
          if (hit) {
            state.done[ccId] = true;
            els.ccContinueBtn.hidden = false;
            updateMilestonesUI();
          }
          syncControlsFromState();
          requestSingleFrame();
        });
        els.ccChoices.appendChild(button);
      }
    } else if (ccId === 'cc1') {
      els.a2ControlBlock.hidden = true;
      els.ccCommitBtn.hidden = false;
      els.ccCommitBtn.textContent = 'Commit Combination on Board';
      els.cc3Controls.hidden = true;
    } else if (ccId === 'cc2') {
      els.a2ControlBlock.hidden = false;
      els.ccCommitBtn.hidden = false;
      els.ccCommitBtn.textContent = 'Commit Green Arrow & Signed Area';
      els.cc3Controls.hidden = true;
    } else if (ccId === 'cc3') {
      els.a2ControlBlock.hidden = false;
      els.ccCommitBtn.hidden = false;
      els.ccCommitBtn.textContent = 'Check Dimensional Collapse';
      els.cc3Controls.hidden = false;
      els.cc3NullBox.hidden = Math.abs(signedArea(state.a1, state.a2)) > 0.05 || !state.cc3TestedQ;
    }

    syncControlsFromState();
    highlightActivePill();
    requestSingleFrame();
  }

  function showColdCallFeedback(branch, tone) {
    els.ccFeedback.hidden = false;
    els.ccFeedback.className = 'cold-call-feedback ' + (tone || '');
    els.ccFeedback.replaceChildren();
    const strong = document.createElement('strong');
    strong.textContent = branch.headline + ' ';
    const body = document.createElement('span');
    const meta = getClipMeta(branch.clip_id);
    body.textContent = meta ? meta.caption_text : '';
    els.ccFeedback.appendChild(strong);
    els.ccFeedback.appendChild(body);
    if (branch.note) els.boardNote.textContent = branch.note;
    playFeedbackClip(branch.clip_id, 'Professor · Cold-Call Response');
  }

  function evaluateColdCallCommit() {
    const ccId = state.activeColdCallId;
    const cc = CONFIG.coldCalls.find(function (c) { return c.id === ccId; });
    if (!cc) return;

    if (ccId === 'cc1') {
      const x1 = state.x[0];
      const x2 = state.x[1];
      const out = comboOutput(state.a1, state.a2, state.x);
      const err = Math.hypot(out[0] - 5, out[1] - 4);

      if (Math.abs(x1 - 2) < 0.08 && Math.abs(x2 - 1) < 0.08) {
        state.x = [2, 1];
        state.ccOverlay = 'hit_row_inset';
        state.targetWorldRange = 6.4;
        state.done.cc1 = true;
        els.ccContinueBtn.hidden = false;
        showColdCallFeedback(cc.branches.hit, 'tone-ok');
        updateMilestonesUI();
      } else if (Math.abs(x1 - 5) < 0.25 && Math.abs(x2 - 4) < 0.25) {
        state.ccOverlay = 'trap_cartesian';
        state.targetWorldRange = 15.2;
        showColdCallFeedback(cc.branches.trap_cartesian, 'tone-trap');
      } else if (Math.abs(x1 - 1) < 0.15 && Math.abs(x2 - 2) < 0.15) {
        state.ccOverlay = 'trap_swapped';
        state.targetWorldRange = 6.6;
        showColdCallFeedback(cc.branches.trap_swapped, 'tone-trap');
      } else {
        state.ccOverlay = 'miss';
        state.targetWorldRange = Math.max(6.4, Math.max(Math.abs(out[0]), Math.abs(out[1])) + 1.8);
        if (err > 0) {
          showColdCallFeedback(cc.branches.miss_general, '');
        }
      }
      syncControlsFromState();
      ensureAnimationLoop();
      return;
    }

    if (ccId === 'cc2') {
      const area = signedArea(state.a1, state.a2);
      if (Math.abs(area - (-2.0)) < 0.08) {
        state.ccOverlay = 'cc2_hit';
        state.done.cc2 = true;
        els.ccContinueBtn.hidden = false;
        showColdCallFeedback(cc.branches.hit, 'tone-ok');
        updateMilestonesUI();
      } else if (Math.abs(area - 2.0) < 0.08) {
        state.ccOverlay = 'cc2_pos';
        showColdCallFeedback(cc.branches.trap_positive, 'tone-trap');
      } else if (Math.abs(area) < 0.08) {
        state.ccOverlay = 'cc2_zero';
        showColdCallFeedback(cc.branches.trap_zero, 'tone-trap');
      } else {
        state.ccOverlay = null;
        showColdCallFeedback(cc.branches.miss_general, '');
      }
      requestSingleFrame();
      return;
    }

    if (ccId === 'cc3') {
      if (readyForBeacons(cc)) {
        state.ccOverlay = 'cc3_collapsed';
        showColdCallFeedback(cc.branches.collapsed_ready, 'tone-ok');
        maybeCompleteCC3(cc);
      }
      requestSingleFrame();
    }
  }

  function readyForBeacons(cc) {
    state.ccOverlay = null;
    if (Math.hypot(...state.a2) < 0.4) {
      stopAllAudio();
      const hint = 'The green arrow is zero. Blue alone spans a line. Choose a nonzero green arrow along that line to test the two beacons.';
      els.ccFeedback.hidden = false;
      els.ccFeedback.className = 'cold-call-feedback';
      els.ccFeedback.textContent = hint;
      els.captionSpeaker.textContent = 'Board hint';
      els.captionText.textContent = hint;
      return false;
    }
    if (Math.abs(signedArea(state.a1, state.a2)) >= 0.08) {
      showColdCallFeedback(cc.branches.not_collapsed, 'tone-trap');
      return false;
    }
    return true;
  }

  function handleCC3BeaconP() {
    const cc = CONFIG.coldCalls.find(c => c.id === 'cc3');
    if (!readyForBeacons(cc)) return;
    state.b = [1, 3];
    state.x = [0.7, 0.2];
    state.ccOverlay = 'cc3_p';
    state.cc3TestedP = true;
    els.cc3NullBox.hidden = true;
    showColdCallFeedback(cc.branches.beacon_p_unreachable, 'tone-trap');
    syncControlsFromState();
    maybeCompleteCC3(cc, true);
    requestSingleFrame();
  }

  function handleCC3BeaconQ() {
    const cc = CONFIG.coldCalls.find(c => c.id === 'cc3');
    if (!readyForBeacons(cc)) return;
    state.b = [6, 3];
    state.cc3NullT = 0.0;
    const ratioK = state.a2[0] / state.a1[0];
    state.x = [3 - ratioK * state.cc3NullT, state.cc3NullT];
    state.ccOverlay = 'cc3_q';
    state.cc3TestedQ = true;
    els.cc3NullBox.hidden = false;
    els.cc3NullSlider.value = '0';
    els.cc3NullVal.textContent = 't = 0.0 → x = (' + fmtNum(state.x[0]) + ', ' + fmtNum(state.x[1]) + ')';
    showColdCallFeedback(cc.branches.beacon_q_nullspace, 'tone-ok');
    syncControlsFromState();
    maybeCompleteCC3(cc, true);
    requestSingleFrame();
  }

  function maybeCompleteCC3(cc, suppressOverwrite) {
    if (!state.done.cc3 && state.cc3TestedP && state.cc3TestedQ && state.cc3SlidNullspace) {
      state.done.cc3 = true;
      els.ccContinueBtn.hidden = false;
      if (!suppressOverwrite) {
        showColdCallFeedback(cc.branches.hit, 'tone-ok');
      } else {
        const note = document.createElement('div');
        note.textContent = ' ✓ Cold-Call 3 Complete — Both beacons & Ghost Nullspace verified!';
        els.ccFeedback.appendChild(note);
      }
      updateMilestonesUI();
    }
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
          + ' can store its old request. A needs ' + majority + ' and cannot confirm the booking.';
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
    const outcome = result.conflictingCommits ? 'Split brain. Both leaders could commit conflicting reservations and promise the same seat.'
      : result.splitBrain ? 'Split brain. Both sides claim leadership in the same term.'
      : !leaders.length ? 'No leader. Neither side has enough votes.'
      : phase === 'election' ? leaders[0].candidate + ' wins the election. No booking has been committed.'
      : !confirms.length ? 'A leader won, but it lacks enough storage replies to commit this entry.'
      : confirms[0].candidate + ' can commit this entry. Apply it in order to decide who gets the seat.';
    const tally = result.sides.map(s => s.side + ' · ' + s.candidate + ' gets ' + s.voters.length
      + '/' + s.need + ' votes' + (phase === 'append' && s.elected
        ? ' and ' + s.replies.length + '/' + s.need + ' confirmed copies' : '') + '.');
    result.summary = (rule === 'majority' ? '' : 'Unsafe rule. ') + outcome + ' ' + tally.join(' ');
    return result;
  }

  function updateNetwork(change) {
    if (state.mode === 'lecture') interruptIntoSandbox();
    const next = { ...state.network, ...change };
    next.cut = clamp(next.cut, 0, next.size);
    next.missing = next.phase === 'append' ? clamp(next.missing, 0, next.size - 1) : 0;
    if (next.phase === 'fence' || next.phase === 'overlap') next.rule = 'majority';
    state.network = next;
    boardChanged();
  }

  function syncNetwork() {
    const {size, cut, rule, phase, missing} = state.network;
    const round = quorumRound(state.network);
    state.round = round;
    byId('roster-size').value = String(size);
    byId('quorum-rule').value = rule;
    byId('quorum-rule').disabled = phase === 'fence' || phase === 'overlap';
    byId('round-phase').value = phase;
    byId('cut-controls').hidden = phase === 'overlap';
    byId('partition-cut').max = String(size);
    byId('partition-cut').value = String(cut);
    byId('partition-label').textContent = ' ' + cut + ' left · ' + (size - cut) + ' right';
    byId('ack-controls').hidden = phase !== 'append';
    byId('missing-acks').max = String(size - 1);
    byId('missing-acks').value = String(missing);
    byId('missing-label').textContent = ' ' + missing;
    byId('quorum-values').textContent = 'Majority · ⌊' + size + ' / 2⌋ + 1 = ' + round.majority
      + '  ·  Minimum overlap ' + (round.majority * 2 - size);
    const outcome = byId('quorum-outcome');
    outcome.hidden = false;
    outcome.className = 'quorum-outcome ' + round.level;
    if (outcome.textContent !== round.summary) outcome.textContent = round.summary;
  }

  if (network) {
    byId('roster-size').addEventListener('change', e => updateNetwork({ size: Number(e.target.value) }));
    byId('partition-cut').addEventListener('input', e => updateNetwork({ cut: Number(e.target.value) }));
    byId('missing-acks').addEventListener('input', e => updateNetwork({ missing: Number(e.target.value) }));
    byId('round-phase').addEventListener('change', e => updateNetwork({ phase: e.target.value }));
    byId('quorum-rule').addEventListener('change', e => updateNetwork({ rule: e.target.value }));
    byId('network-split').addEventListener('click', () => updateNetwork({ cut: Math.floor(state.network.size / 2) }));
    byId('network-heal').addEventListener('click', () => updateNetwork({ cut: state.network.size }));
    byId('reset-board').addEventListener('click', () => {
      if (state.mode === 'lecture') interruptIntoSandbox();
      showBoard(state.example);
      syncControlsFromState();
      requestSingleFrame();
    });
  }

  /* ---------------- 60 fps Chalkboard Canvas Rendering ---------------- */
  function resizeCanvasIfNeeded() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const w = Math.max(280, Math.round(rect.width * dpr));
    const h = Math.max(240, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { cssW: rect.width, cssH: rect.height, dpr: dpr };
  }

  function visibleWorldRange() {
    return legacy && (state.activeColdCallId === 'cc3' || CONFIG.lectureBeats[state.beatIndex].beacons_from)
      ? Math.max(7.1, state.worldRange) : state.worldRange;
  }

  function worldToScreen(wx, wy, cssW, cssH, range) {
    const scale = Math.min(cssW, cssH) / (range * 2);
    return [cssW * 0.5 + wx * scale, cssH * 0.5 - wy * scale, scale];
  }

  function screenToWorld(sx, sy, cssW, cssH, range) {
    const scale = Math.min(cssW, cssH) / (range * 2);
    return [(sx - cssW * 0.5) / scale, (cssH * 0.5 - sy) / scale];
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

  function drawDragHandle(sx, sy, color, label) {
    ctx.save();
    ctx.fillStyle = 'rgba(250, 248, 244, 0.92)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(sx, sy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
    ctx.fill();

    if (label && legacy && canvas.clientWidth >= 500) {
      ctx.font = '700 12.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      const tw = ctx.measureText(label).width;
      const lx = clamp(sx + 12, 6, canvas.clientWidth - tw - 12);
      const ly = clamp(sy - 10, 18, canvas.clientHeight - 10);
      ctx.fillStyle = 'rgba(250, 248, 244, 0.9)';
      ctx.fillRect(lx - 3, ly - 12, tw + 6, 16);
      ctx.fillStyle = color;
      ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  }

  function drawBeacon(wx, wy, color, label, cssW, cssH, range) {
    const pt = worldToScreen(wx, wy, cssW, cssH, range);
    const sx = pt[0], sy = pt[1];
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = 'rgba(180, 83, 9, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(sx, sy, 4.8, 0, Math.PI * 2);
    ctx.fill();

    if (label && legacy && canvas.clientWidth >= 500) {
      ctx.font = '700 12.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      const tw = ctx.measureText(label).width;
      const lx = clamp(sx + 15, 6, cssW - tw - 10);
      const ly = clamp(sy + 4, 18, cssH - 10);
      ctx.fillStyle = 'rgba(250, 248, 244, 0.92)';
      ctx.fillRect(lx - 3, ly - 12, tw + 6, 16);
      ctx.fillStyle = color;
      ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  }

  function drawRowPictureOnly(cssW, cssH) {
    const range = 5.5;
    drawReferenceGrid(cssW, cssH, range);
    // Line 1: 2x1 + x2 = 5 => x2 = 5 - 2x1
    const p1a = worldToScreen(-1, 7, cssW, cssH, range);
    const p1b = worldToScreen(5, -5, cssW, cssH, range);
    ctx.save();
    ctx.strokeStyle = COLORS.col1;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(p1a[0], p1a[1]);
    ctx.lineTo(p1b[0], p1b[1]);
    ctx.stroke();

    // Line 2: x1 + 2x2 = 4 => x2 = (4 - x1)/2
    const p2a = worldToScreen(-4, 4, cssW, cssH, range);
    const p2b = worldToScreen(6, -1, cssW, cssH, range);
    ctx.strokeStyle = COLORS.col2;
    ctx.beginPath();
    ctx.moveTo(p2a[0], p2a[1]);
    ctx.lineTo(p2b[0], p2b[1]);
    ctx.stroke();

    const meet = worldToScreen(2, 1, cssW, cssH, range);
    ctx.fillStyle = COLORS.target;
    ctx.beginPath();
    ctx.arc(meet[0], meet[1], 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = COLORS.col1;
    ctx.fillText('Row 1: 2x₁ + x₂ = 5', 16, 26);
    ctx.fillStyle = COLORS.col2;
    ctx.fillText('Row 2: x₁ + 2x₂ = 4', 16, 46);
    ctx.fillStyle = COLORS.target;
    ctx.fillText('Meet (2, 1)', Math.min(cssW - 100, meet[0] + 10), meet[1] - 10, 95);
    ctx.restore();
  }

  function drawReferenceGrid(cssW, cssH, range) {
    const maxTick = Math.ceil(range);
    ctx.save();
    ctx.strokeStyle = COLORS.gridRef;
    ctx.lineWidth = 1;
    for (let k = -maxTick; k <= maxTick; k++) {
      const v0 = worldToScreen(k, -maxTick, cssW, cssH, range);
      const v1 = worldToScreen(k, maxTick, cssW, cssH, range);
      ctx.beginPath();
      ctx.moveTo(v0[0], v0[1]);
      ctx.lineTo(v1[0], v1[1]);
      ctx.stroke();

      const h0 = worldToScreen(-maxTick, k, cssW, cssH, range);
      const h1 = worldToScreen(maxTick, k, cssW, cssH, range);
      ctx.beginPath();
      ctx.moveTo(h0[0], h0[1]);
      ctx.lineTo(h1[0], h1[1]);
      ctx.stroke();
    }

    ctx.strokeStyle = COLORS.axis;
    ctx.lineWidth = 1.5;
    const ax0 = worldToScreen(-maxTick, 0, cssW, cssH, range);
    const ax1 = worldToScreen(maxTick, 0, cssW, cssH, range);
    ctx.beginPath();
    ctx.moveTo(ax0[0], ax0[1]);
    ctx.lineTo(ax1[0], ax1[1]);
    ctx.stroke();

    const ay0 = worldToScreen(0, -maxTick, cssW, cssH, range);
    const ay1 = worldToScreen(0, maxTick, cssW, cssH, range);
    ctx.beginPath();
    ctx.moveTo(ay0[0], ay0[1]);
    ctx.lineTo(ay1[0], ay1[1]);
    ctx.stroke();
    ctx.restore();
  }

  function drawWarpedGrid(cssW, cssH, range, a1, a2, morph) {
    if (morph <= 0.01) return;
    const g1 = lerpVec2([1, 0], a1, morph);
    const g2 = lerpVec2([0, 1], a2, morph);
    const area = signedArea(g1, g2);

    ctx.save();
    if (Math.abs(area) < 0.06) {
      // Collapsed 1D column-space track!
      const dir = Math.hypot(g1[0], g1[1]) >= Math.hypot(g2[0], g2[1]) ? g1 : g2;
      const norm = Math.hypot(dir[0], dir[1]) || 1;
      const ux = dir[0] / norm;
      const uy = dir[1] / norm;
      const p0 = worldToScreen(-ux * range * 1.5, -uy * range * 1.5, cssW, cssH, range);
      const p1 = worldToScreen(ux * range * 1.5, uy * range * 1.5, cssW, cssH, range);
      ctx.strokeStyle = 'rgba(185, 28, 28, 0.25)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.stroke();

      ctx.strokeStyle = COLORS.collapse;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.strokeStyle = area < 0 ? 'rgba(185, 28, 28, 0.22)' : 'rgba(29, 78, 216, 0.18)';
    ctx.lineWidth = 1.15;
    for (let k = -6; k <= 6; k++) {
      const pA = worldToScreen(k * g1[0] - 6 * g2[0], k * g1[1] - 6 * g2[1], cssW, cssH, range);
      const pB = worldToScreen(k * g1[0] + 6 * g2[0], k * g1[1] + 6 * g2[1], cssW, cssH, range);
      ctx.beginPath();
      ctx.moveTo(pA[0], pA[1]);
      ctx.lineTo(pB[0], pB[1]);
      ctx.stroke();

      const qA = worldToScreen(-6 * g1[0] + k * g2[0], -6 * g1[1] + k * g2[1], cssW, cssH, range);
      const qB = worldToScreen(6 * g1[0] + k * g2[0], 6 * g1[1] + k * g2[1], cssW, cssH, range);
      ctx.beginPath();
      ctx.moveTo(qA[0], qA[1]);
      ctx.lineTo(qB[0], qB[1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawUnitParallelogram(cssW, cssH, range, a1, a2) {
    const area = signedArea(a1, a2);
    const o = worldToScreen(0, 0, cssW, cssH, range);
    const p1 = worldToScreen(a1[0], a1[1], cssW, cssH, range);
    const p12 = worldToScreen(a1[0] + a2[0], a1[1] + a2[1], cssW, cssH, range);
    const p2 = worldToScreen(a2[0], a2[1], cssW, cssH, range);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(o[0], o[1]);
    ctx.lineTo(p1[0], p1[1]);
    ctx.lineTo(p12[0], p12[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.closePath();

    if (Math.abs(area) < 0.06) {
      ctx.fillStyle = 'rgba(185, 28, 28, 0.24)';
      ctx.strokeStyle = COLORS.collapse;
    } else if (area < 0) {
      ctx.fillStyle = 'rgba(185, 28, 28, 0.18)';
      ctx.strokeStyle = COLORS.collapse;
    } else {
      ctx.fillStyle = 'rgba(4, 120, 87, 0.15)';
      ctx.strokeStyle = COLORS.col2;
    }
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (!legacy || cssW < 500) {
      ctx.restore();
      return;
    }
    const cx = (o[0] + p1[0] + p12[0] + p2[0]) * 0.25;
    const cy = (o[1] + p1[1] + p12[1] + p2[1]) * 0.25;
    ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    const tag = Math.abs(area) < 0.06
      ? 'AREA = 0 (COLLAPSED)'
      : (area < 0 ? 'FLIPPED AREA = ' + fmtNum(area) : 'AREA = +' + fmtNum(area));
    const tw = ctx.measureText(tag).width;
    ctx.fillStyle = 'rgba(250, 248, 244, 0.92)';
    ctx.fillRect(cx - tw * 0.5 - 4, cy - 10, tw + 8, 17);
    ctx.fillStyle = area <= 0.05 ? COLORS.collapse : COLORS.col2;
    ctx.fillText(tag, cx - tw * 0.5, cy + 3);
    ctx.restore();
  }

  function drawRowInsetCard(cssW, mode) {
    // Crisp corner inset linking Strang's Row Picture to the live Column Picture
    const w = Math.min(174, cssW * 0.44);
    const h = 112;
    const x0 = 12;
    const y0 = 12;
    ctx.save();
    ctx.fillStyle = 'rgba(250, 248, 244, 0.96)';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.2;
    ctx.fillRect(x0, y0, w, h);
    ctx.strokeRect(x0, y0, w, h);

    ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = COLORS.ink;
    if (mode === 'intersect') {
      ctx.fillText('Rows meet (2,1)', x0 + 8, y0 + 16, w - 16);
      ctx.strokeStyle = COLORS.col1;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0 + 20, y0 + 28);
      ctx.lineTo(x0 + w - 24, y0 + 96);
      ctx.stroke();
      ctx.strokeStyle = COLORS.col2;
      ctx.beginPath();
      ctx.moveTo(x0 + 18, y0 + 82);
      ctx.lineTo(x0 + w - 18, y0 + 44);
      ctx.stroke();
      ctx.fillStyle = COLORS.target;
      ctx.beginPath();
      ctx.arc(x0 + w * 0.51, y0 + 62, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (mode === 'parallel') {
      ctx.fillStyle = COLORS.collapse;
      ctx.fillText('Parallel rows', x0 + 8, y0 + 16, w - 16);
      ctx.strokeStyle = COLORS.col1;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0 + 18, y0 + 76);
      ctx.lineTo(x0 + w - 18, y0 + 34);
      ctx.stroke();
      ctx.strokeStyle = COLORS.collapse;
      ctx.beginPath();
      ctx.moveTo(x0 + 18, y0 + 96);
      ctx.lineTo(x0 + w - 18, y0 + 54);
      ctx.stroke();
    } else if (mode === 'merged') {
      ctx.fillStyle = COLORS.col2;
      ctx.fillText('Same line', x0 + 8, y0 + 16, w - 16);
      ctx.strokeStyle = COLORS.col1;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x0 + 18, y0 + 88);
      ctx.lineTo(x0 + w - 18, y0 + 38);
      ctx.stroke();
      ctx.strokeStyle = COLORS.col2;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x0 + 18, y0 + 88);
      ctx.lineTo(x0 + w - 18, y0 + 38);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDualSubspaceSplit(cssW, cssH) {
    const mid = cssW * 0.5;
    ctx.save();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(mid, 12);
    ctx.lineTo(mid, cssH - 12);
    ctx.stroke();

    // Left: Input Space (Nullspace line x1 + 2x2 = 0 & Solution line x1 + 2x2 = 3)
    const r = 4.6;
    const toL = function (wx, wy) {
      const sc = Math.min(mid - 20, cssH - 36) / (r * 2);
      return [mid * 0.5 + wx * sc, cssH * 0.54 - wy * sc];
    };
    const toR = function (wx, wy) {
      const sc = Math.min(mid - 20, cssH - 36) / (7.2 * 2);
      return [mid + mid * 0.5 + wx * sc, cssH * 0.54 - wy * sc];
    };

    ctx.strokeStyle = COLORS.axis;
    ctx.lineWidth = 1;
    let a0 = toL(-4, 0), a1p = toL(4, 0);
    ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1p[0], a1p[1]); ctx.stroke();
    a0 = toL(0, -4); a1p = toL(0, 4);
    ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1p[0], a1p[1]); ctx.stroke();

    a0 = toR(-6.5, 0); a1p = toR(6.5, 0);
    ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1p[0], a1p[1]); ctx.stroke();
    a0 = toR(0, -6.5); a1p = toR(0, 6.5);
    ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1p[0], a1p[1]); ctx.stroke();

    // Crimson Nullspace line through origin: (-2t, t)
    const nl0 = toL(-4, 2), nl1 = toL(4, -2);
    ctx.strokeStyle = COLORS.collapse;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(nl0[0], nl0[1]); ctx.lineTo(nl1[0], nl1[1]); ctx.stroke();

    // Shifted solution line (3 - 2t, t)
    const sl0 = toL(5, -1), sl1 = toL(-3, 3);
    ctx.strokeStyle = COLORS.target;
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(sl0[0], sl0[1]); ctx.lineTo(sl1[0], sl1[1]); ctx.stroke();
    ctx.setLineDash([]);

    const curIn = toL(state.x[0], state.x[1]);
    ctx.fillStyle = COLORS.target;
    ctx.beginPath(); ctx.arc(curIn[0], curIn[1], 6, 0, Math.PI * 2); ctx.fill();

    // Right: Collapsed Column Space line along (2, 1)
    const cl0 = toR(-6, -3), cl1 = toR(6.6, 3.3);
    ctx.strokeStyle = COLORS.col1;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cl0[0], cl0[1]); ctx.lineTo(cl1[0], cl1[1]); ctx.stroke();

    const outVec = comboOutput(state.a1, state.a2, state.x);
    const curOut = toR(outVec[0], outVec[1]);
    ctx.fillStyle = COLORS.target;
    ctx.beginPath(); ctx.arc(curOut[0], curOut[1], 7, 0, Math.PI * 2); ctx.fill();

    ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(cssW < 400 ? 'Input' : 'INPUT SPACE (x₁, x₂)', 14, 24, mid - 26);
    ctx.fillStyle = COLORS.collapse;
    ctx.fillText('Nullspace Av = 0', 14, 42, mid - 26);
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(cssW < 400 ? 'Output' : 'OUTPUT SPACE (Ax)', mid + 14, 24, mid - 26);
    ctx.fillStyle = COLORS.col1;
    ctx.fillText('1D Column Space', mid + 14, 42, mid - 26);
    ctx.restore();
  }

  function drawTabletopExample(w, h, {columns, targets}) {
    const unit = Math.min(w, h) / 13.5;
    const project = ([x, y, z]) => [w / 2 + (x - y) * unit, h * 0.79 - ((x + y) * 0.45 + 1.55 * z) * unit];
    const origin = project([0, 0, 0]);
    const line = (a, b) => {
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
    };
    ctx.save();
    ctx.strokeStyle = COLORS.axis;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 6; i++) {
      line(project([i, 0, 0]), project([i, 6, 0]));
      line(project([0, i, 0]), project([6, i, 0]));
    }
    ctx.fillStyle = COLORS.ink;
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Three columns on the tabletop', w / 2, 24, w - 24);
    const inks = [COLORS.col1, COLORS.col2, COLORS.collapse];
    columns.forEach((column, i) => {
      const tip = project(column);
      drawArrow(...origin, ...tip, inks[i], 3, false);
      ctx.fillStyle = inks[i];
      ctx.fillText(['a₁', 'a₂', 'a₃'][i], tip[0] + [10, -10, -12][i], tip[1] + (i === 2 ? -6 : 19));
    });
    ctx.strokeStyle = COLORS.target;
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 3]);
    line(...targets.map(project));
    ctx.setLineDash([]);
    ctx.textAlign = 'left';
    targets.forEach((target, i) => {
      const [x, y] = project(target);
      ctx.fillStyle = i ? COLORS.paper : COLORS.target;
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COLORS.target;
      ctx.fillText((i ? 'c' : 'b') + ' (' + target.join(', ') + ')', x + 12, y + 4, w - x - 20);
    });
    ctx.restore();
  }

  function drawThreeDCollapse(cssW, cssH) {
    if (state.mode === 'sandbox') return drawTabletopExample(cssW, cssH, state.example);
    const cx = cssW * 0.5;
    const cy = cssH * 0.56;
    const sc = Math.min(cssW, cssH) * 0.12;
    const ang = state.rot3d;
    const proj = function (x, y, z) {
      // Centre the parallelepiped, not one corner of its rotating base.
      x -= 2; y -= 1.9; z -= state.c3z / 2;
      const rx = x * Math.cos(ang) - y * Math.sin(ang);
      const ry = x * Math.sin(ang) + y * Math.cos(ang);
      return [cx + (rx - ry * 0.55) * sc, cy - (z * 0.95 + ry * 0.36) * sc];
    };

    ctx.save();
    // Draw flat z=0 shadow tabletop grid
    ctx.strokeStyle = COLORS.gridRef;
    ctx.lineWidth = 1;
    for (let k = -2; k <= 6; k++) {
      const p0 = proj(k, -2, 0), p1 = proj(k, 6, 0);
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      const q0 = proj(-2, k, 0), q1 = proj(6, k, 0);
      ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
    }

    const c1 = [2.2, 0.3, 0];
    const c2 = [0.4, 2.2, 0];
    const c3 = [1.4, 1.3, state.c3z];

    const O = proj(0, 0, 0);
    const P1 = proj(c1[0], c1[1], c1[2]);
    const P2 = proj(c2[0], c2[1], c2[2]);
    const P3 = proj(c3[0], c3[1], c3[2]);
    const P12 = proj(c1[0] + c2[0], c1[1] + c2[1], 0);
    const P13 = proj(c1[0] + c3[0], c1[1] + c3[1], c3[2]);
    const P23 = proj(c2[0] + c3[0], c2[1] + c3[1], c3[2]);
    const P123 = proj(c1[0] + c2[0] + c3[0], c1[1] + c2[1] + c3[1], c3[2]);

    // Shaded box faces
    ctx.fillStyle = state.c3z < 1e-6 ? 'rgba(185, 28, 28, 0.18)' : 'rgba(29, 78, 216, 0.11)';
    ctx.strokeStyle = state.c3z < 1e-6 ? COLORS.collapse : COLORS.inkMuted;
    ctx.lineWidth = 1.1;
    const faces = [
      [O, P1, P12, P2],
      [O, P1, P13, P3],
      [O, P2, P23, P3],
      [P3, P13, P123, P23]
    ];
    for (let i = 0; i < faces.length; i++) {
      const f = faces[i];
      ctx.beginPath();
      ctx.moveTo(f[0][0], f[0][1]);
      for (let j = 1; j < f.length; j++) ctx.lineTo(f[j][0], f[j][1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    drawArrow(O[0], O[1], P1[0], P1[1], COLORS.col1, 3, false);
    drawArrow(O[0], O[1], P2[0], P2[1], COLORS.col2, 3, false);
    drawArrow(O[0], O[1], P3[0], P3[1], state.c3z < 1e-6 ? COLORS.collapse : COLORS.target, 3.2, false);

    ctx.font = '700 12.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = state.c3z < 1e-6 ? COLORS.collapse : COLORS.ink;
    const msg = state.c3z < 1e-6
      ? '3D VOLUME = 0.0 → COLLAPSED TO 2D SHADOW TABLETOP!'
      : '3D BOX VOLUME = +' + fmtNum(state.c3z * 4.72) + ' → FILLS ALL OF ℝ³';
    ctx.fillText(cssW < 450 ? (state.c3z < 1e-6 ? 'Volume = 0 · flat' : 'Volume = ' + fmtNum(state.c3z * 4.72)) : msg, 16, 26, cssW - 32);
    ctx.restore();
  }

  function drawThreeFatesTriptych(cssW, cssH) {
    const pad = 12;
    const colW = (cssW - pad * 4) / 3;
    const cards = [
      { title: '1. Area ≠ 0', sub: '1 Unique Solution', color: COLORS.col2, tag: 'status: "unique"' },
      { title: '2. Area = 0 (Off)', sub: '0 Solutions', color: COLORS.collapse, tag: 'status: "none"' },
      { title: '3. Area = 0 (On)', sub: '∞ Nullspace Line', color: COLORS.target, tag: 'status: "infinite"' }
    ];
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const x0 = pad + i * (colW + pad);
      const y0 = 18;
      const h = cssH - 36;
      const active = state.highlightPanel === i || state.highlightPanel === 3;
      ctx.fillStyle = active ? '#FDFCF9' : '#F3EFE7';
      ctx.strokeStyle = active ? cards[i].color : COLORS.axis;
      ctx.lineWidth = active ? 2.2 : 1;
      ctx.fillRect(x0, y0, colW, h);
      ctx.strokeRect(x0, y0, colW, h);

      ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = cards[i].color;
      ctx.fillText(cssW < 450 ? ['Area ≠ 0', 'Off line', 'On line'][i] : cards[i].title, x0 + 8, y0 + 22, colW - 16);
      ctx.fillStyle = COLORS.ink;
      ctx.font = '600 11.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(cssW < 450 ? ['One', 'None', 'Infinitely many'][i] : cards[i].sub, x0 + 8, y0 + 40, colW - 16);

      const cx = x0 + colW * 0.5;
      const cy = y0 + h * 0.58;
      if (i === 0) {
        drawArrow(cx - 22, cy + 16, cx + 22, cy + 6, COLORS.col1, 2.4, false);
        drawArrow(cx - 22, cy + 16, cx - 4, cy - 26, COLORS.col2, 2.4, false);
      } else if (i === 1) {
        drawArrow(cx - 28, cy + 16, cx + 28, cy - 12, COLORS.col1, 2.4, false);
        ctx.fillStyle = COLORS.collapse;
        ctx.beginPath(); ctx.arc(cx - 10, cy - 24, 5, 0, Math.PI * 2); ctx.fill();
      } else {
        drawArrow(cx - 28, cy + 16, cx + 28, cy - 12, COLORS.col1, 2.4, false);
        ctx.fillStyle = COLORS.target;
        ctx.beginPath(); ctx.arc(cx + 14, cy - 5, 5.5, 0, Math.PI * 2); ctx.fill();
      }

      ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = cards[i].color;
      ctx.fillText(cssW < 450 ? ['unique', 'none', 'infinite'][i] : cards[i].tag, x0 + 8, y0 + h - 12, colW - 16);
    }
    ctx.restore();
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
    const heading = { election: 'Ballot · same term', append: 'New booking · current term',
      overlap: 'Two possible voting sets', fence: 'Old request · A in term 7' };
    label(heading[phase], w / 2, 19, COLORS.ink, 15);
    const ruleLabel = board.rule === 'local' ? 'Unsafe · each side counts only itself'
      : board.rule === 'minority' ? 'Unsafe · ' + Math.floor(size / 2) + ' of ' + size + ' is enough'
      : size + ' voters   /   ' + round.majority + ' for a majority';
    label(ruleLabel, w / 2, 40, board.rule === 'majority' ? COLORS.inkMuted : COLORS.collapse);

    if (overlap) {
      for (const [ids, direction, color] of [[round.earlier, -1, COLORS.col1], [round.newer, 1, COLORS.col2]]) {
        const y = cy + direction * (r + 24);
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

  function renderChalkboardFrame() {
    state.boardDirty = false;
    const dims = resizeCanvasIfNeeded();
    const cssW = dims.cssW;
    const cssH = dims.cssH;
    const dpr = dims.dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, cssW, cssH);

    if (network) {
      drawQuorumBoard(cssW, cssH);
      ctx.restore();
      return;
    }
    if (state.renderKind === 'row_only') {
      drawRowPictureOnly(cssW, cssH);
      ctx.restore();
      return;
    }
    if (state.renderKind === 'dual_subspace') {
      drawDualSubspaceSplit(cssW, cssH);
      ctx.restore();
      return;
    }
    if (state.renderKind === 'three_d') {
      drawThreeDCollapse(cssW, cssH);
      ctx.restore();
      return;
    }
    if (state.renderKind === 'triptych') {
      drawThreeFatesTriptych(cssW, cssH);
      ctx.restore();
      return;
    }

    // Smooth worldRange zoom interpolation
    state.worldRange += (state.targetWorldRange - state.worldRange) * 0.16;
    const range = visibleWorldRange();

    drawReferenceGrid(cssW, cssH, range);

    if (legacy && state.activeColdCallId === 'cc3') {
      // Draw dashed guiding line along a1 = (2, 1) so student sees the 1D span target clearly
      const l0 = worldToScreen(-6, -3, cssW, cssH, range);
      const l1 = worldToScreen(6, 3, cssW, cssH, range);
      ctx.save();
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.35)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(l0[0], l0[1]); ctx.lineTo(l1[0], l1[1]); ctx.stroke();
      ctx.restore();
    }

    drawWarpedGrid(cssW, cssH, range, state.a1, state.a2, state.gridMorph);

    if (state.showArea || state.mode === 'sandbox' || state.activeColdCallId === 'cc2' || state.activeColdCallId === 'cc3') {
      drawUnitParallelogram(cssW, cssH, range, state.a1, state.a2);
    }

    const O = worldToScreen(0, 0, cssW, cssH, range);
    const A1 = worldToScreen(state.a1[0], state.a1[1], cssW, cssH, range);
    const A2 = worldToScreen(state.a2[0], state.a2[1], cssW, cssH, range);

    // Draw tip-to-tail linear combination x1*a1 + x2*a2 when non-zero
    const out = comboOutput(state.a1, state.a2, state.x);
    const hasCombo = Math.hypot(state.x[0], state.x[1]) > 0.02 && (!legacy || state.activeColdCallId !== 'cc2');
    if (hasCombo) {
      const scaled1 = worldToScreen(state.a1[0] * state.x[0], state.a1[1] * state.x[0], cssW, cssH, range);
      const tip = worldToScreen(out[0], out[1], cssW, cssH, range);
      drawArrow(O[0], O[1], scaled1[0], scaled1[1], 'rgba(29, 78, 216, 0.55)', 2.2, true);
      drawArrow(scaled1[0], scaled1[1], tip[0], tip[1], 'rgba(4, 120, 87, 0.72)', 2.4, true);
      drawArrow(O[0], O[1], tip[0], tip[1], COLORS.target, 3.2, false);

      if (state.activeColdCallId === 'cc1' || state.mode === 'sandbox') {
        drawDragHandle(tip[0], tip[1], COLORS.target, 'Ax=(' + fmtNum(out[0]) + ',' + fmtNum(out[1]) + ')');
      }
    }

    // Primary Column Arrows a1 & a2
    drawArrow(O[0], O[1], A1[0], A1[1], COLORS.col1, 3.4, false);
    drawArrow(O[0], O[1], A2[0], A2[1], COLORS.col2, 3.4, false);

    // Always read both labels from the displayed vectors, including fixed columns.
    drawDragHandle(A1[0], A1[1], COLORS.col1, 'a₁=(' + fmtNum(state.a1[0]) + ',' + fmtNum(state.a1[1]) + ')');
    drawDragHandle(A2[0], A2[1], COLORS.col2, 'a₂=(' + fmtNum(state.a2[0]) + ',' + fmtNum(state.a2[1]) + ')');

    // The lesson names both targets before it hands control to the learner.
    const revealAt = CONFIG.lectureBeats[state.beatIndex].beacons_from;
    if (legacy && (state.activeColdCallId === 'cc3' ||
        (state.mode === 'lecture' && state.beatTime >= revealAt * state.beatDuration))) {
      drawBeacon(1, 3, COLORS.collapse, 'Beacon P (1,3)', cssW, cssH, range);
      drawBeacon(6, 3, COLORS.target, 'Beacon Q (6,3)', cssW, cssH, range);
    } else if (state.b) {
      drawBeacon(state.b[0], state.b[1], COLORS.target, 'b=(' + fmtNum(state.b[0]) + ',' + fmtNum(state.b[1]) + ')', cssW, cssH, range);
    }

    // Cold-call diagnostic overlays
    if (state.b && (state.ccOverlay === 'miss' || state.ccOverlay === 'trap_cartesian' || state.ccOverlay === 'trap_swapped')) {
      const tip = worldToScreen(out[0], out[1], cssW, cssH, range);
      const bPt = worldToScreen(state.b[0], state.b[1], cssW, cssH, range);
      drawArrow(tip[0], tip[1], bPt[0], bPt[1], COLORS.collapse, 2.0, true);
    }
    if (state.ccOverlay === 'hit_row_inset') {
      drawRowInsetCard(cssW, 'intersect');
    } else if (state.ccOverlay === 'cc3_p') {
      drawRowInsetCard(cssW, 'parallel');
    } else if (state.ccOverlay === 'cc3_q') {
      drawRowInsetCard(cssW, 'merged');
    }

    ctx.restore();
  }

  /* ---------------- Animation Loop ---------------- */
  function tickFrame(nowTs) {
    state.rafId = 0;

    // Handle Resume-Professor smooth tween
    if (state.tween) {
      const elapsed = nowTs - state.tween.startTs;
      const u = clamp(elapsed / state.tween.durationMs, 0, 1);
      const ease = 1 - Math.pow(1 - u, 3);
      state.a1 = lerpVec2(state.tween.fromA1, state.tween.toA1, ease);
      state.a2 = lerpVec2(state.tween.fromA2, state.tween.toA2, ease);
      state.x = lerpVec2(state.tween.fromX, state.tween.toX, ease);
      syncControlsFromState();
      renderChalkboardFrame();

      if (u < 1) {
        ensureAnimationLoop();
      } else {
        const shouldPlay = state.tween.resumeAudioAfter;
        state.tween = null;
        if (shouldPlay) startPlayback();
      }
      return;
    }

    if (state.isPlaying && state.mode === 'lecture') {
      const beat = CONFIG.lectureBeats[state.beatIndex];
      const dt = state.lastRafTs ? Math.max(0, (nowTs - state.lastRafTs) / 1000) : 0.016;
      state.lastRafTs = nowTs;

      if (recorded && !state.isMuted && !lectureAudio.paused && Number.isFinite(lectureAudio.currentTime) && lectureAudio.currentTime > 0) {
        state.beatTime = lectureAudio.currentTime;
        if (Number.isFinite(lectureAudio.duration) && lectureAudio.duration > 1) {
          state.beatDuration = lectureAudio.duration;
        }
      } else {
        state.beatTime += dt * state.playbackRate;
      }

      const progress = state.beatDuration > 0 ? clamp(state.beatTime / state.beatDuration, 0, 1) : 0;
      applyBeatAtProgress(beat, progress);
      updateCaptionForTime(beat.id, state.beatTime, captionLabel(beat));
      // The discrete examples only change on a cue or user input. Keep
      // native controls stable between cues while advancing the clock.
      if (legacy || state.boardDirty) {
        syncControlsFromState();
        renderChalkboardFrame();
      } else syncTimeline();

      if (state.beatTime >= state.beatDuration - (recorded ? 0.04 : 0)) {
        // Beat finished! Trigger mid-class Cold-Call if scheduled, else advance to next beat.
        if (beat.triggers_cold_call && !state.done[beat.triggers_cold_call]) {
          enterColdCall(beat.triggers_cold_call);
          return;
        }
        if (state.beatIndex < CONFIG.lectureBeats.length - 1) {
          loadBeat(state.beatIndex + 1, true);
          return;
        }
        pausePlayback();
        return;
      }
      ensureAnimationLoop();
      return;
    }

    renderChalkboardFrame();
    if (!network && state.renderKind === 'grid_warp' && Math.abs(state.worldRange - state.targetWorldRange) > 0.05) {
      ensureAnimationLoop();
    }
  }

  function ensureAnimationLoop() {
    if (!state.rafId && !document.hidden) {
      state.rafId = window.requestAnimationFrame(tickFrame);
    }
  }

  function requestSingleFrame() {
    state.boardDirty = true;
    ensureAnimationLoop();
  }

  /* ---------------- Pointer / Touch-to-Interrupt Dragging on Chalkboard ---------------- */
  function getCanvasLocalCoords(ev) {
    const rect = canvas.getBoundingClientRect();
    return [ev.clientX - rect.left, ev.clientY - rect.top, rect.width, rect.height];
  }

  canvas.addEventListener('pointerdown', function (ev) {
    const loc = getCanvasLocalCoords(ev);
    const sx = loc[0], sy = loc[1], cssW = loc[2], cssH = loc[3];

    if (network && state.network.phase === 'overlap') return;
    if (state.renderKind === 'three_d' && state.mode === 'sandbox') return;
    if (state.mode === 'lecture') interruptIntoSandbox();
    if (network) {
      state.dragHandle = 'cut';
      try { canvas.setPointerCapture?.(ev.pointerId); } catch (_e) { /* released pointer */ }
      ev.preventDefault();
      moveCut(sx, cssW);
      return;
    }

    const range = visibleWorldRange();
    const pA1 = worldToScreen(state.a1[0], state.a1[1], cssW, cssH, range);
    const pA2 = worldToScreen(state.a2[0], state.a2[1], cssW, cssH, range);
    const out = comboOutput(state.a1, state.a2, state.x);
    const pCombo = worldToScreen(out[0], out[1], cssW, cssH, range);

    const dA1 = Math.hypot(sx - pA1[0], sy - pA1[1]);
    const dA2 = Math.hypot(sx - pA2[0], sy - pA2[1]);
    const dCombo = Math.hypot(sx - pCombo[0], sy - pCombo[1]);
    const hitRadius = 32; // 64x64px touch target diameter >= 44x44px

    let chosen = null;
    if (legacy && state.activeColdCallId === 'cc1') {
      if (dCombo <= hitRadius * 1.4) chosen = 'combo';
    } else if (legacy && (state.activeColdCallId === 'cc2' || state.activeColdCallId === 'cc3')) {
      if (dA2 <= hitRadius * 1.4) chosen = 'a2';
    } else {
      const best = Math.min(dA1, dA2, dCombo);
      if (best <= hitRadius) {
        chosen = best === dA2 ? 'a2' : (best === dA1 ? 'a1' : 'combo');
      }
    }

    if (chosen) {
      state.dragHandle = chosen;
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(ev.pointerId); } catch (_e) { /* synthetic pointer */ }
      }
      ev.preventDefault();
    }
  });

  function moveCut(position, width) {
    if (width <= 28) return;
    const split = Math.round((position - 14) / (width - 28) * state.network.size);
    updateNetwork({ cut: split });
  }

  canvas.addEventListener('pointermove', function (ev) {
    if (!state.dragHandle) return;
    const loc = getCanvasLocalCoords(ev);
    if (state.dragHandle === 'cut') return moveCut(loc[0], loc[2]);
    const wpt = screenToWorld(loc[0], loc[1], loc[2], loc[3], visibleWorldRange());
    const wx = clamp(snapHalf(wpt[0]), -6, 6);
    const wy = clamp(snapHalf(wpt[1]), -6, 6);

    if (state.dragHandle === 'a1') {
      state.a1 = [wx, wy];
    } else if (state.dragHandle === 'a2') {
      state.a2 = [wx, wy];
    } else if (state.dragHandle === 'combo') {
      const area = signedArea(state.a1, state.a2);
      if (Math.abs(area) > 0.08) {
        const rawX1 = (wpt[0] * state.a2[1] - wpt[1] * state.a2[0]) / area;
        const rawX2 = (state.a1[0] * wpt[1] - state.a1[1] * wpt[0]) / area;
        state.x = [clamp(snapHalf(rawX1), -6, 6), clamp(snapHalf(rawX2), -6, 6)];
      }
    }
    boardChanged();
  });

  function endCanvasDrag() {
    if (!state.dragHandle) return;
    state.dragHandle = null;
    syncControlsFromState();
    requestSingleFrame();
  }
  canvas.addEventListener('pointerup', endCanvasDrag);
  canvas.addEventListener('pointercancel', endCanvasDrag);
  canvas.addEventListener('lostpointercapture', endCanvasDrag);

  /* ---------------- UI Sync & Controls ---------------- */
  function boardChanged() {
    if (legacy && state.activeColdCallId === 'cc3') {
      if (Math.abs(signedArea(state.a1, state.a2)) >= 0.08 || Math.hypot(...state.a2) <= 0.4) {
        state.cc3TestedP = state.cc3TestedQ = state.cc3SlidNullspace = false;
      }
      els.cc3NullBox.hidden = true;
      state.ccOverlay = null;
    }
    if (!legacy) {
      els.boardNote.textContent = network
        ? 'Your experiment · compare the two sides using the full roster.'
        : 'Your experiment · compare the output with the worked step.';
      Array.from(els.steps.children).forEach(btn => btn.setAttribute('aria-pressed', 'false'));
    }
    syncControlsFromState();
    requestSingleFrame();
  }

  function spatialSummary() {
    if (state.renderKind === 'triptych') return 'Compare a nonzero area with a collapsed line. Check the target against that line.';
    if (state.mode === 'sandbox') {
      const {columns, targets} = state.example;
      const point = xyz => '(' + xyz.join(', ') + ')';
      return 'Columns ' + columns.map(point).join(', ') + '. Targets b = ' + point(targets[0]) + ' and c = ' + point(targets[1]) + '.';
    }
    return 'Height of the third arrow ' + fmtNum(state.c3z) + ' · Volume ' + fmtNum(4.72 * state.c3z);
  }

  function syncMatrix() {
    if (legacy) {
      const spatial = state.renderKind === 'three_d' || state.renderKind === 'triptych';
      byId('matrix-values').hidden = byId('matrix-controls').hidden = byId('board-legend').hidden = spatial;
      byId('spatial-readout').hidden = !spatial;
      if (spatial) {
        const summary = spatialSummary();
        byId('spatial-readout').textContent = summary;
        canvas.setAttribute('aria-label', summary);
        return;
      }
      canvas.setAttribute('aria-label', 'Interactive linear algebra chalkboard. Drag an arrow or use the controls below.');
    }
    const area = signedArea(state.a1, state.a2);
    const out = comboOutput(state.a1, state.a2, state.x);

    els.telA1.textContent = '(' + fmtNum(state.a1[0]) + ', ' + fmtNum(state.a1[1]) + ')';
    els.telA2.textContent = '(' + fmtNum(state.a2[0]) + ', ' + fmtNum(state.a2[1]) + ')';
    els.telArea.textContent = (area > 0.005 ? '+' : '') + fmtNum(area);
    els.telOutput.textContent = '(' + fmtNum(out[0]) + ', ' + fmtNum(out[1]) + ')';

    els.telAreaCell.className = 'telemetry-cell ' + (
      Math.abs(area) < 0.06 ? 'area-zero' : (area < 0 ? 'area-negative' : 'area-positive')
    );

    const bPart = state.b
      ? '  |  Target b = (' + fmtNum(state.b[0]) + ', ' + fmtNum(state.b[1]) + ')'
      : '';
    els.eqMirror.textContent =
      fmtNum(state.x[0]) + '·(' + fmtNum(state.a1[0]) + ', ' + fmtNum(state.a1[1]) + ') + ' +
      fmtNum(state.x[1]) + '·(' + fmtNum(state.a2[0]) + ', ' + fmtNum(state.a2[1]) + ') = (' +
      fmtNum(out[0]) + ', ' + fmtNum(out[1]) + ')' + bPart;

    els.x1Slider.value = String(clamp(state.x[0], -6, 6));
    els.x2Slider.value = String(clamp(state.x[1], -6, 6));
    els.x1Val.textContent = fmtNum(state.x[0]);
    els.x2Val.textContent = fmtNum(state.x[1]);

    els.a2xVal.textContent = fmtNum(state.a2[0]);
    els.a2yVal.textContent = fmtNum(state.a2[1]);

    if (!legacy && !state.dragHandle) {
      const tip = Math.max(...state.a1.map(Math.abs), ...state.a2.map(Math.abs),
        ...(state.b || []).map(Math.abs), ...out.map(Math.abs));
      state.worldRange = state.targetWorldRange = Math.max(4.2, tip * 1.2 + 0.3);
    }
  }

  function syncControlsFromState() {
    if (network) syncNetwork();
    else syncMatrix();
    syncTimeline();
  }

  function syncTimeline() {
    const pct = state.beatDuration > 0 ? clamp((state.beatTime / state.beatDuration) * 1000, 0, 1000) : 0;
    els.scrubSlider.value = String(Math.round(pct));
    const clock = fmtTime(state.beatTime) + ' / ' + fmtTime(state.beatDuration);
    if (els.timeReadout.textContent !== clock) els.timeReadout.textContent = clock;
  }

  function highlightActivePill() {
    const pills = els.beatStrip.querySelectorAll('.beat-pill');
    pills.forEach(function (btn) {
      const bIdx = btn.getAttribute('data-beat-index');
      const ccId = btn.getAttribute('data-cc-id');
      const isActive = (state.mode !== 'cold_call' && bIdx !== null && Number(bIdx) === state.beatIndex) ||
                       (state.mode === 'cold_call' && ccId === state.activeColdCallId);
      if (isActive) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
      if (ccId && state.done[ccId]) {
        btn.classList.add('is-done');
      }
    });
  }

  function updateMilestonesUI() {
    const count =
      (state.done.cc1 ? 1 : 0) +
      (state.done.cc2 ? 1 : 0) +
      (state.done.cc3 ? 1 : 0) +
      (state.done.pset ? 1 : 0) +
      (state.done.viva ? 1 : 0);
    els.progressPill.textContent = count + ' / 5 milestones verified';

    els.chipCc1.classList.toggle('done', state.done.cc1);
    els.chipCc2.classList.toggle('done', state.done.cc2);
    els.chipCc3.classList.toggle('done', state.done.cc3);
    els.chipPset.classList.toggle('done', state.done.pset);

    const vivaUnlocked = state.done.cc1 && state.done.cc2 && state.done.cc3 && state.done.pset;
    els.vivaGateNote.textContent = vivaUnlocked
      ? 'Defend each answer. When all three are correct, you can read your run card.'
      : 'Complete all three cold calls and pass all six problem set cases to defend your answers.';

    document.querySelectorAll('.js-viva-defend-btn').forEach(function (btn) {
      btn.disabled = !vivaUnlocked;
    });
    highlightActivePill();
  }

  /* ---------------- Wire Transport, Sliders & Cold-Call Buttons ---------------- */
  els.playPauseBtn.addEventListener('click', function () {
    if (state.isPlaying) pausePlayback();
    else startPlayback();
  });

  els.prevBeatBtn.addEventListener('click', function () {
    loadBeat(state.beatIndex - 1, false);
  });

  els.nextBeatBtn.addEventListener('click', function () {
    loadBeat(state.beatIndex + 1, false);
  });

  els.muteBtn.addEventListener('click', function () {
    state.isMuted = !state.isMuted;
    lectureAudio.muted = state.isMuted;
    feedbackAudio.muted = state.isMuted;
    els.muteBtn.textContent = state.isMuted ? 'Muted (Captions)' : 'Sound On';
    els.muteBtn.setAttribute('aria-pressed', state.isMuted ? 'true' : 'false');
    if (state.isMuted) stopAllAudio();
    else if (recorded && state.isPlaying) startPlayback();
  });

  els.speedBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const rate = Number(btn.getAttribute('data-speed')) || 1.0;
      state.playbackRate = rate;
      lectureAudio.playbackRate = rate;
      feedbackAudio.playbackRate = rate;
      els.speedBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });

  function seekTo(frac) {
    const beat = CONFIG.lectureBeats[state.beatIndex];
    if (state.mode !== 'lecture' || state.tween) {
      pausePlayback();
      state.tween = null;
      state.mode = 'lecture';
      state.activeColdCallId = null;
      state.ccOverlay = null;
      els.sandboxBanner.hidden = true;
      els.ccCard.hidden = true;
      byId('go-to-call').hidden = true;
      els.steps.hidden = legacy;
      byId('transcript').hidden = false;
      if (!network) {
        els.a1Controls.hidden = legacy;
        els.a2ControlBlock.hidden = legacy;
      }
      els.beatTitle.textContent = beat.title;
      els.beatKicker.textContent = 'Seminar Beat ' + beat.number + ' of ' + CONFIG.lectureBeats.length;
      els.formulaBanner.textContent = beat.board_formula;
      if (legacy) els.boardNote.textContent = beat.board_note || 'Drag an arrow or use a slider to pause and test your own inputs.';
      highlightActivePill();
    }
    state.beatTime = frac * state.beatDuration;
    if (recorded && Number.isFinite(lectureAudio.duration)) {
      try { lectureAudio.currentTime = state.beatTime; } catch (_e) { /* waiting for metadata */ }
    }
    state.stepIndex = -1;
    applyBeatAtProgress(beat, frac);
    updateCaptionForTime(beat.id, state.beatTime, captionLabel(beat));
    syncControlsFromState();
    requestSingleFrame();
  }

  els.scrubSlider.addEventListener('input', function () {
    seekTo(clamp(Number(els.scrubSlider.value) / 1000, 0, 1));
  });

  els.resumeProfBtn.addEventListener('click', resumeProfessorFromSandbox);

  function nudgeWeight(idx, val) {
    if (state.mode === 'lecture') interruptIntoSandbox();
    state.x[idx] = clamp(snapHalf(val), -6, 6);
    boardChanged();
  }

  if (!network) {
    els.x1Slider.addEventListener('input', function () { nudgeWeight(0, Number(els.x1Slider.value)); });
    els.x2Slider.addEventListener('input', function () { nudgeWeight(1, Number(els.x2Slider.value)); });
    els.x1Minus.addEventListener('click', function () { nudgeWeight(0, state.x[0] - 0.5); });
    els.x1Plus.addEventListener('click', function () { nudgeWeight(0, state.x[0] + 0.5); });
    els.x2Minus.addEventListener('click', function () { nudgeWeight(1, state.x[1] - 0.5); });
    els.x2Plus.addEventListener('click', function () { nudgeWeight(1, state.x[1] + 0.5); });

    for (const column of ['a1', 'a2']) {
      for (const [index, axis] of ['x', 'y'].entries()) {
        for (const [suffix, delta] of [['minus', -0.5], ['plus', 0.5]]) {
          byId(column + axis + '-' + suffix).addEventListener('click', function () {
            if (state.mode === 'lecture') interruptIntoSandbox();
            state[column][index] = clamp(snapHalf(state[column][index] + delta), -6, 6);
            boardChanged();
          });
        }
      }
    }
  }

  if (legacy) els.ccCommitBtn.addEventListener('click', evaluateColdCallCommit);
  els.ccContinueBtn.addEventListener('click', function () {
    if (state.beatIndex + 1 < CONFIG.lectureBeats.length) loadBeat(state.beatIndex + 1, true);
    else {
      pausePlayback();
      byId('problem-set-section').scrollIntoView({ block: 'start' });
      byId('pset-h2').focus({ preventScroll: true });
    }
  });

  if (legacy) {
    els.cc3TestPBtn.addEventListener('click', handleCC3BeaconP);
    els.cc3TestQBtn.addEventListener('click', handleCC3BeaconQ);
    els.cc3NullSlider.addEventListener('input', function () {
      const cc = CONFIG.coldCalls.find(function (c) { return c.id === 'cc3'; });
      const t = Number(els.cc3NullSlider.value);
      state.cc3NullT = t;
      const ratioK = Math.abs(state.a1[0]) > 0.01 ? (state.a2[0] / state.a1[0]) : 2;
      state.x = [3 - ratioK * t, t];
      state.b = [6, 3];
      if (Math.abs(t) >= 0.4 && state.cc3TestedQ && !els.cc3NullBox.hidden) state.cc3SlidNullspace = true;
      els.cc3NullVal.textContent =
        't = ' + fmtNum(t) + ' → x = (' + fmtNum(state.x[0]) + ', ' + fmtNum(state.x[1]) + ') · Ax stays frozen at (6.0, 3.0)!';
      syncControlsFromState();
      if (cc) maybeCompleteCC3(cc);
      requestSingleFrame();
    });

  }

  // Beat strip pills & TOC beat jump links
  els.beatStrip.addEventListener('click', function (ev) {
    const pill = ev.target.closest('.beat-pill');
    if (!pill) return;
    const ccId = pill.getAttribute('data-cc-id');
    const bIdx = pill.getAttribute('data-beat-index');
    if (ccId) enterColdCall(ccId);
    else if (bIdx !== null) loadBeat(Number(bIdx), false);
  });

  document.querySelectorAll('[data-jump-beat]').forEach(function (link) {
    link.addEventListener('click', function () {
      const bIdx = Number(link.getAttribute('data-jump-beat'));
      if (Number.isFinite(bIdx)) loadBeat(bIdx, false);
    });
  });

  /* ---------------- Experience 3: "Raise Hand — Ask the Board TA" Socratic Drawer ---------------- */
  function describeLiveBoardSnapshot() {
    if (state.renderKind === 'three_d' || state.renderKind === 'triptych') return {summary: spatialSummary()};
    if (network) {
      return { summary: byId('quorum-values').textContent + ' · ' + state.round.summary };
    }
    const area = signedArea(state.a1, state.a2);
    const out = comboOutput(state.a1, state.a2, state.x);
    const gap = state.b ? Math.hypot(out[0] - state.b[0], out[1] - state.b[1]) : null;
    const ctxLabel = state.activeColdCallId
      ? ('Cold-Call ' + state.activeColdCallId.toUpperCase())
      : (state.mode === 'sandbox' ? 'Live Sandbox' : 'Beat ' + (state.beatIndex + 1));
    return {
      area: area,
      out: out,
      gap: gap,
      ctxLabel: ctxLabel,
      summary:
        'Live Board · ' + ctxLabel +
        ' · a₁=(' + fmtNum(state.a1[0]) + ',' + fmtNum(state.a1[1]) + ')' +
        ' · a₂=(' + fmtNum(state.a2[0]) + ',' + fmtNum(state.a2[1]) + ')' +
        ' · x=(' + fmtNum(state.x[0]) + ',' + fmtNum(state.x[1]) + ')' +
        ' · Signed Area=' + (area >= 0 ? '+' : '') + fmtNum(area) +
        (gap !== null ? ' · Target Gap=' + fmtNum(gap) : '')
    };
  }

  function appendTaMessage(role, text) {
    const div = document.createElement('div');
    div.className = 'ta-msg ' + (role === 'student' ? 'ta-msg-student' : 'ta-msg-ta');
    div.textContent = text;
    els.taLog.appendChild(div);
    els.taLog.scrollTop = els.taLog.scrollHeight;
  }

  function buildOfflineSocraticReply(questionText) {
    const q = questionText.toLowerCase();
    const snap = describeLiveBoardSnapshot();
    if (state.renderKind === 'three_d') return snap.summary + ' Can a combination gain height if each arrow lies flat?';
    if (state.renderKind === 'triptych') return snap.summary;
    if (network) {
      if (/term|stale|reconnect|old leader/.test(q)) {
        return 'In the delayed leader view, which peers remember the newer term? Slide the cut until one can reply to A. Watch what A learns.';
      }
      if (/vote|write|store|acknowledge/.test(q) && !q.includes('fewer')) {
        return 'An election chooses a coordinator. To promise the seat, the leader also needs durable copies of this term’s reservation. Delay one reply in the replication view. Does the same side still qualify?';
      }
      if (/fewer|stuck|majority|quorum/.test(q)) {
        return 'Your roster contains ' + state.network.size + ' voters. How many can the other desk still reach if this desk claims half? Try comparing the two voting sets.';
      }
      return snap.summary;
    }
    const area = snap.area;
    const out = snap.out;

    if (!legacy && /hint|stuck|nudge/.test(q)) {
      return els.boardNote.textContent + ' Try the two input directions separately. Where does each column take a unit step?';
    }
    if (q.includes('failed case')) return CONFIG.problemSet.geometric_hint;
    if (q.includes('line up')) {
      return 'When both columns lie on the same line, only points along that line are reachable. If both arrows vanish, only the origin is reachable.';
    }
    if (!legacy && !q.includes('showing right now')) return snap.summary + '. ' + els.boardNote.textContent;
    if (q.includes('showing right now') || q.includes('board state') || q.includes('what is on')) {
      const orient = Math.abs(area) < 0.06
        ? 'The signed area is near zero. Check whether the columns line up or both vanish.'
        : (area < 0
            ? 'Right now signed area is ' + fmtNum(area) + ' (negative!), meaning green a₂ crossed clockwise past blue a₁ and flipped the unit square inside-out.'
            : 'Right now signed area is +' + fmtNum(area) + ' (positive, counterclockwise handedness), so the warped diamond grid covers the entire 2D plane.');
      const comboText = ' Your multipliers x = (' + fmtNum(state.x[0]) + ', ' + fmtNum(state.x[1]) + ') currently steer Ax to (' + fmtNum(out[0]) + ', ' + fmtNum(out[1]) + ')' +
        (snap.gap !== null ? ', which sits ' + fmtNum(snap.gap) + ' units away from target beacon b = (' + fmtNum(state.b[0]) + ', ' + fmtNum(state.b[1]) + ').' : '.');
      return orient + comboText;
    }

    if (q.includes('nudge') || q.includes('hint') || q.includes('cold-call') || q.includes('stuck')) {
      if (state.activeColdCallId === 'cc1') {
        const dx = 5 - out[0];
        const dy = 4 - out[1];
        return 'Geometric nudge for Cold-Call 1 (no spoilers!): your tip is currently at (' + fmtNum(out[0]) + ', ' + fmtNum(out[1]) + '), so you need (' + (dx >= 0 ? '+' : '') + fmtNum(dx) + ' east, ' + (dy >= 0 ? '+' : '') + fmtNum(dy) + ' north) more. Notice blue a₁ leans twice as far east as north, while green a₂ climbs twice as far north as east.';
      }
      if (state.activeColdCallId === 'cc2') {
        return 'Geometric nudge for Cold-Call 2: blue a₁ points 2 units due east, so parallelogram signed area equals base (2) times signed vertical height of green a₂. Right now signed area is ' + fmtNum(area) + '. Which side of the horizontal axis flips handedness negative?';
      }
      if (legacy && state.activeColdCallId === 'cc3') {
        return 'Geometric nudge for Cold-Call 3: blue a₁ steps 2 east for every 1 north. Place a non-zero green a₂ along that exact same 2-to-1 slope so signed area hits 0.0, then test both Beacon P and Beacon Q and slide the crimson nullspace fader!';
      }
      return 'Look at signed area (' + fmtNum(area) + ') first: if non-zero, your two columns span every beacon uniquely; if zero, check whether the beacon shares the same slope as your column track!';
    }

    if (q.includes('parallel') || q.includes('row picture')) {
      return 'Why do Row-Picture lines turn parallel when signed area hits zero? When column a₂ is just k times column a₁, both equations share the exact same left-hand ratio x₁ + k·x₂! If target b fails that ratio (like Beacon P), the two parallel lines stay separated (0 solutions); if b matches that ratio (Beacon Q), both lines land right on top of each other (infinite nullspace line)!';
    }

    if (q.includes('robot') || q.includes('nullspace') || q.includes('ghost')) {
      return 'Try a step along a collapsed pair of arrows. Can you undo that step with the other control while the output stays fixed? The changes that cancel make up the nullspace.';
    }

    if (q.includes('code') || q.includes('worker') || q.includes('solve2x2')) {
      return 'Choose a nonzero column before checking whether the target shares its line. Which target could you reach if both columns vanished?';
    }

    return 'Looking at your live board (' + snap.summary + '): ask yourself two questions — (1) Is signed area non-zero, positive, negative, or collapsed to zero? (2) If collapsed, does target b lie along the surviving column track or off to the side?';
  }

  let previousFocus;
  function openTaDrawer(event) {
    pausePlayback();
    previousFocus = event.currentTarget || document.activeElement;
    byId('seminar-shell').inert = true;
    els.taStatePill.textContent = describeLiveBoardSnapshot().summary;
    els.taBackdrop.hidden = false;
    els.taInput.focus();
  }

  function closeTaDrawer() {
    els.taBackdrop.hidden = true;
    byId('seminar-shell').inert = false;
    previousFocus?.focus();
  }

  els.raiseHandBtns.forEach(function (btn) {
    btn.addEventListener('click', openTaDrawer);
  });
  els.taCloseBtn.addEventListener('click', closeTaDrawer);
  els.taBackdrop.addEventListener('click', function (ev) {
    if (ev.target === els.taBackdrop) closeTaDrawer();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !els.taBackdrop.hidden) closeTaDrawer();
  });

  function submitTaQuestion(qText) {
    const trimmed = String(qText || '').trim();
    if (!trimmed) return;
    els.taStatePill.textContent = describeLiveBoardSnapshot().summary;
    appendTaMessage('student', trimmed);
    appendTaMessage('ta', buildOfflineSocraticReply(trimmed));
  }

  els.taQuickBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      submitTaQuestion(btn.getAttribute('data-prompt') || btn.textContent);
    });
  });

  els.taForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    const val = els.taInput.value;
    els.taInput.value = '';
    submitTaQuestion(val);
  });

  /* ---------------- Experience 4: 250 ms Isolated Blob Web Worker Problem-Set Bench ---------------- */
  // Serialized into a fresh classic worker, never invoked by the page. The
  // learner's function lives outside this closure. Only case ids and inputs
  // cross the boundary. Expected results and grading stay in the reader.
  function installPsetWorker(solve) {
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
        if (!Number.isFinite(value)) throw Error('A result is not finite. Check the divisor.');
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
      if (data.type !== 'run' || !Array.isArray(data.cases) || data.cases.length !== 6) return;
      const results = [];
      for (const { id, args } of data.cases) {
        try {
          const answer = copyAnswer(solve(...args), 0, { left: 192 });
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

  function workerScript(names, code) {
    if (!names.every(name => /^[a-zA-Z_$][a-zA-Z_$0-9]*$/.test(name))) throw Error('Invalid parameter name.');
    if (!code.trim() || UTF8_ENC.encode(code).length > 8192) throw Error('Use a nonempty body up to 8 KiB.');
    if (/\bimport\s*[(\/]/.test(code)) throw Error('Use only the supplied inputs and local calculations.');
    return '"use strict";\n(' + installPsetWorker.toString() + ')(answer);\nfunction answer('
      + names.join(', ') + ') {\n' + code + '\n}\n';
  }

  function updatePsetLineBadge() {
    const n = countNonEmptyLines(els.codeEditor.value);
    const max = CONFIG.problemSet.max_lines;
    els.lineCounter.textContent = n + ' / ' + max + ' non-empty lines';
    els.lineCounter.classList.toggle('over-budget', n > max);
    return n;
  }

  let exerciseTarget;
  byId('return-to-case').addEventListener('click', () => {
    if (!exerciseTarget) return;
    exerciseTarget.scrollIntoView({ block: 'center' });
    exerciseTarget.focus({ preventScroll: true });
  });

  function inspectBoard(frame, title, target) {
    exerciseTarget = target;
    const back = byId('return-to-case');
    back.hidden = false;
    back.textContent = target === els.codeEditor ? 'Back to the editor ↓' : 'Back to the question ↓';
    pausePlayback();
    state.mode = 'sandbox';
    state.savedLectureSnap = null;
    state.activeColdCallId = null;
    state.ccOverlay = null;
    state.tween = null;
    els.ccCard.hidden = true;
    byId('go-to-call').hidden = true;
    els.steps.hidden = true;
    byId('transcript').hidden = true;
    els.sandboxBanner.hidden = false;
    els.beatKicker.textContent = 'Inspect a case';
    els.beatTitle.textContent = title;
    els.captionSpeaker.textContent = 'Exercise';
    els.captionText.textContent = 'Inspect the example, then go back to your case.';
    els.formulaBanner.textContent = frame.note || 'Compare the input, output and target.';
    if (!network) {
      els.a1Controls.hidden = false;
      els.a2ControlBlock.hidden = false;
    }
    if (frame.kind === 'three_d_collapsed') {
      state.example = frame;
      state.renderKind = 'three_d';
      state.c3z = 0;
      state.rot3d = 1.2;
      els.boardNote.textContent = frame.note;
    } else {
      showBoard(frame);
    }
    syncControlsFromState();
    highlightActivePill();
    requestSingleFrame();
    byId('chalkboard-stage').scrollIntoView({ block: 'start' });
    back.focus({ preventScroll: true });
  }

  function plotFailure(uc) {
    const a = uc.args;
    inspectBoard(uc.board_preview || { a1: a.slice(0, 2), a2: a.slice(2, 4), b: a.slice(4), x: [1, 0.5] }, uc.label, els.codeEditor);
  }

  els.plotFailBtn.addEventListener('click', function () {
    if (state.lastFailedCase) plotFailure(state.lastFailedCase);
  });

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

  function caseRow(pass, text, unit) {
    const row = document.createElement('div');
    row.className = 'case-row ' + (pass ? 'pass' : 'fail');
    const label = document.createElement('span');
    label.textContent = text;
    row.appendChild(label);
    if (!pass && unit) {
      const inspect = document.createElement('button');
      inspect.type = 'button';
      inspect.className = 'btn';
      inspect.textContent = 'Inspect on board ↑';
      inspect.addEventListener('click', () => plotFailure(unit));
      row.appendChild(inspect);
    }
    els.caseResults.appendChild(row);
  }

  function gradeCases(payload) {
    const units = CONFIG.problemSet.unit_cases;
    if (payload?.type !== 'results' || !Array.isArray(payload.results) ||
        payload.results.length !== units.length || units.some((u, i) => payload.results[i]?.id !== u.id)) {
      caseRow(false, 'The worker did not return the six requested cases.');
      return;
    }
    for (const [i, unit] of units.entries()) {
      const { answer, error } = payload.results[i];
      // The original solver permits placeholder coordinates for a singular system.
      const singular = legacy && unit.expected.status !== 'unique';
      const pass = !error && (singular ? answer?.status === unit.expected.status : matchesAnswer(answer, unit.expected));
      if (!pass && !state.lastFailedCase) state.lastFailedCase = unit;
      const detail = pass ? ' · ' + JSON.stringify(answer) : ' · Input ' + JSON.stringify(unit.args)
        + ' · Expected ' + JSON.stringify(unit.expected) + ' · ' + (error || 'Got ' + JSON.stringify(answer));
      caseRow(pass, (pass ? 'PASS · ' : 'FAIL · ') + unit.label + detail, unit);
    }
    els.plotFailBtn.hidden = !state.lastFailedCase;
    state.done.pset = !state.lastFailedCase;
    updateMilestonesUI();
    if (state.done.pset) maybeDecryptRunCard();
  }

  function terminateActiveWorker() {
    state.activeWorker?.cancel();
  }

  function invalidateRun() {
    terminateActiveWorker();
    els.caseResults.replaceChildren();
    els.plotFailBtn.hidden = true;
    state.lastFailedCase = null;
    if (state.done.pset) {
      state.done.pset = false;
      state.done.viva = false;
      els.runCardBox.hidden = true;
      updateMilestonesUI();
    }
    return updatePsetLineBadge();
  }

  els.codeEditor.addEventListener('input', invalidateRun);
  els.resetCodeBtn.addEventListener('click', function () {
    els.codeEditor.value = CONFIG.problemSet.starter_code;
    invalidateRun();
  });

  els.runWorkerBtn.addEventListener('click', function () {
    const pset = CONFIG.problemSet;
    if (invalidateRun() > pset.max_lines) {
      caseRow(false, 'Keep your solution within ' + pset.max_lines + ' non-empty lines.');
      return;
    }
    let url, worker, timer, settled = false;
    const start = performance.now();
    const expired = 'Stopped after 250 ms. Check for an endless loop and run again.';
    function finish(message, result) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker?.terminate();
      if (url) URL.revokeObjectURL(url);
      state.activeWorker = null;
      els.runWorkerBtn.removeAttribute('aria-busy');
      if (message) caseRow(false, message);
      else if (result !== undefined) gradeCases(result);
    }
    try {
      const script = workerScript(pset.arg_names, els.codeEditor.value);
      url = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }));
      timer = window.setTimeout(() => finish(expired), Math.max(0, SANDBOX_TIMEOUT_MS - (performance.now() - start)));
      worker = new Worker(url);
      state.activeWorker = { cancel: () => finish() };
      els.runWorkerBtn.setAttribute('aria-busy', 'true');
      worker.onmessage = ({ data }) => {
        if (performance.now() - start >= SANDBOX_TIMEOUT_MS) return finish(expired);
        finish(null, data ?? null);
      };
      worker.onmessageerror = () => finish('Could not read the worker reply.');
      worker.onerror = event => {
        event.preventDefault();
        finish('Worker error · ' + (event.message || 'Check JavaScript syntax.').slice(0, 200));
      };
      worker.postMessage({ type: 'run', cases: pset.unit_cases.map(({ id, args }) => ({ id, args })) });
    } catch (err) {
      finish('Cannot run this edit. ' + err.message);
    }
  });

  /* ---------------- Experience 5: Sealed 3-Question Oral Chalkboard Viva ---------------- */
  document.querySelectorAll('.viva-card').forEach(function (card) {
    const qId = card.getAttribute('data-viva-id');
    const qMeta = CONFIG.oralViva.questions.find(function (q) { return q.id === qId; });
    if (!qMeta) return;

    const optBtns = Array.from(card.querySelectorAll('.viva-option-btn'));
    const defendBtn = card.querySelector('.js-viva-defend-btn');
    const previewBtn = card.querySelector('.js-viva-preview-btn');
    const fbBox = card.querySelector('.viva-feedback');

    function selectOption(idx) {
      if (state.vivaSelected[qId] !== idx) {
        fbBox.hidden = true;
        delete state.vivaSolvedIdx[qId];
        if (state.done.viva) {
          state.done.viva = false;
          els.runCardBox.hidden = true;
          els.runCardList.replaceChildren();
          els.runCardTitle.textContent = '';
          updateMilestonesUI();
        }
      }
      state.vivaSelected[qId] = idx;
      optBtns.forEach(function (b, i) {
        b.setAttribute('aria-checked', i === idx ? 'true' : 'false');
      });
    }

    optBtns.forEach(function (btn, idx) {
      btn.addEventListener('click', function () { selectOption(idx); });
      btn.addEventListener('keydown', function (ev) {
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') {
          ev.preventDefault();
          const next = (idx + 1) % optBtns.length;
          selectOption(next);
          optBtns[next].focus();
        } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') {
          ev.preventDefault();
          const prev = (idx - 1 + optBtns.length) % optBtns.length;
          selectOption(prev);
          optBtns[prev].focus();
        }
      });
    });

    if (previewBtn && qMeta.boardPreview) {
      previewBtn.addEventListener('click', function () {
        inspectBoard(qMeta.boardPreview, 'Viva · ' + card.querySelector('h3').textContent, optBtns[state.vivaSelected[qId] ?? 0]);
      });
    }

    defendBtn.addEventListener('click', function () {
      const vivaUnlocked = state.done.cc1 && state.done.cc2 && state.done.cc3 && state.done.pset;
      if (!vivaUnlocked) return;
      const chosen = state.vivaSelected[qId];
      if (chosen === undefined) {
        fbBox.hidden = false;
        fbBox.className = 'viva-feedback tone-warn';
        fbBox.textContent = 'Choose a response before committing.';
        return;
      }

      const candHash = computeChoiceHash(qMeta.salt, qMeta.id, chosen);
      const whyText = decryptCtrJson(computeUnlockKey(qMeta.salt, qId, chosen), qMeta.sealed[chosen]);

      if (candHash === qMeta.expectedHash) {
        state.vivaSolvedIdx[qId] = chosen;
        fbBox.hidden = false;
        fbBox.className = 'viva-feedback tone-ok';
        fbBox.textContent = 'VERIFIED · ' + whyText;
        maybeDecryptRunCard();
      } else {
        fbBox.hidden = false;
        fbBox.className = 'viva-feedback tone-warn';
        fbBox.textContent = 'Try again · ' + whyText;
      }
    });
  });

  function maybeDecryptRunCard() {
    const qs = CONFIG.oralViva.questions;
    const seq = [];
    for (let i = 0; i < qs.length; i++) {
      const idx = state.vivaSolvedIdx[qs[i].id];
      if (idx === undefined) return;
      seq.push(String(idx));
    }
    const rcKey = sha256Hex('runcard|' + CONFIG.oralViva.rcSalt + '|' + CONFIG.courseId + '|' + seq.join(','));
    const data = decryptCtrJson(rcKey, CONFIG.oralViva.rcSealed);
    if (data && data.invariants) {
      state.done.viva = true;
      updateMilestonesUI();
      els.runCardTitle.textContent = data.title;
      els.runCardList.replaceChildren();
      data.invariants.forEach(function (line) {
        const li = document.createElement('li');
        li.textContent = line;
        els.runCardList.appendChild(li);
      });
      els.runCardBox.hidden = false;
    }
  }

  /* ---------------- Lifecycle cleanup ---------------- */
  function handleBackgroundCleanup() {
    pausePlayback();
    terminateActiveWorker();
    if (state.rafId) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) handleBackgroundCleanup();
    else requestSingleFrame();
  });
  window.addEventListener('pagehide', handleBackgroundCleanup);
  window.addEventListener('resize', requestSingleFrame);

  /* ---------------- Initial Boot ---------------- */
  appendTaMessage(
    'ta',
    'Choose a prompt to inspect your current board. Close this panel to test a change.'
  );
  updatePsetLineBadge();
  updateMilestonesUI();
  loadBeat(0, false, true);
})();
