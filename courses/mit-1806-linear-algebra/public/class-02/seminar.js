window.__SEMINAR_CONFIG__ = {"courseId":"mit-1806-class-02","boardMode":"matrix_lab","lectureBeats":[{"id":"beat_01","number":1,"chapter_pill":"01 · Two meters","title":"A bright front mark and a dark rear mark","board_formula":"Front and rear changes · A = [[1, 1], [2, 1]] · x = dimmer changes · b = (3, 5) · Find Ax = b","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"First try","note":"One step on each dimmer gives (2, 3). Both marks need more light.","a1":[1,2],"a2":[1,1],"x":[1,1],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":11,"mode":"matrix_lab","label":"Raise the fill","note":"The fill is the second dimmer. Input (1, 2) gives (3, 4). The front is right and the rear is short by 1.","a1":[1,2],"a2":[1,1],"x":[1,2],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.7915102176441269},{"cue_index":13,"mode":"matrix_lab","label":"Try another pair","note":"Trading half a step gives (3, 4.5). Move one dimmer up as the other moves down and watch the rear.","a1":[1,2],"a2":[1,1],"x":[1.5,1.5],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.8752284432630005}]},{"id":"beat_02","number":2,"chapter_pill":"02 · The pivot","title":"Remove the first lamp from the rear equation","board_formula":"[A | b] = [[1, 1 | 3], [2, 1 | 5]] · m = 2 ÷ 1 = 2 · R₂ ← R₂ − 2R₁ · New R₂ = [0, −1 | −1]","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Read across","note":"Back at trial (1, 2), the first lamp contributes 1 at the front and 2 at the rear. The ratio 2/1 sets the multiplier.","a1":[1,2],"a2":[1,1],"x":[1,2],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":8,"mode":"matrix_lab","label":"Remove one copy","note":"After R₂ ← R₂ − R₁ the new rear row is [1, 0 | 2]. The first lamp still contributes 1.","a1":[1,1],"a2":[1,0],"x":[1,2],"b":[3,2],"gridMorph":1,"showArea":true,"t":0.7488314883148831},{"cue_index":10,"mode":"matrix_lab","label":"Clear the entry","note":"Remove another copy of the original front row. The rear row becomes [0, −1 | −1]. Our trial gives −2 there.","a1":[1,0],"a2":[1,-1],"x":[1,2],"b":[3,-1],"gridMorph":1,"showArea":true,"t":0.9011070110701107}]},{"id":"beat_03","number":3,"chapter_pill":"03 · A shear","title":"Why the target has to move with the grid","board_formula":"E = [[1, 0], [−2, 1]] · E[A | b] = [EA | Eb] = [[1, 1 | 3], [0, −1 | −1]] · E⁻¹ = [[1, 0], [2, 1]]","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Before","note":"Try (2, 1). The two original readings match the target (3, 5). The signed area is −1.","a1":[1,2],"a2":[1,1],"x":[2,1],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":1,"mode":"matrix_lab","label":"Move the grid only","note":"Deliberate error. EA sends (2, 1) to (3, −1) while the old target still says (3, 5).","a1":[1,0],"a2":[1,-1],"x":[2,1],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.06595284872298625},{"cue_index":7,"mode":"matrix_lab","label":"Move the target","note":"Apply E to b as well. The same input hits (3, −1), and the signed area remains −1.","a1":[1,0],"a2":[1,-1],"x":[2,1],"b":[3,-1],"gridMorph":1,"showArea":true,"t":0.562180746561886},{"cue_index":9,"mode":"matrix_lab","label":"Undo the shear","note":"Add twice the first row back to the second row, including the last entry. The original target reappears.","a1":[1,2],"a2":[1,1],"x":[2,1],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.7559135559921415}],"triggers_cold_call":"cc1"},{"id":"beat_04","number":4,"chapter_pill":"04 · Work upwards","title":"Recover the setting from the last row","board_formula":"Ux = c · U = [[1, 1], [0, −1]] · c = (3, −1) · −x₂ = −1 ⇒ x₂ = 1 · x₁ + 1 = 3 ⇒ x₁ = 2","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Start below","note":"Try both changes at 0. The second row has just one unknown left, the fill setting.","a1":[1,0],"a2":[1,-1],"x":[0,0],"b":[3,-1],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":5,"mode":"matrix_lab","label":"Fix the fill","note":"Set the fill to 1. The vertical reading reaches −1, and the front still needs 2.","a1":[1,0],"a2":[1,-1],"x":[0,1],"b":[3,-1],"gridMorph":1,"showArea":true,"t":0.3280832378770523},{"cue_index":9,"mode":"matrix_lab","label":"Finish above","note":"Raise the first dimmer to 2. The first column is horizontal, so the lower reading stays fixed.","a1":[1,0],"a2":[1,-1],"x":[2,1],"b":[3,-1],"gridMorph":1,"showArea":true,"t":0.6753722794959908},{"cue_index":13,"mode":"matrix_lab","label":"Check the cue","note":"Back at the original meters, (2, 1) gives (3, 5). Both marks are ready.","a1":[1,2],"a2":[1,1],"x":[2,1],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.9176403207331042}]},{"id":"beat_05","number":5,"chapter_pill":"05 · Exchange rows","title":"The front meter loses sight of the first lamp","board_formula":"P = [[0, 1], [1, 0]] · P[[0, 1 | 1], [2, 1 | 5]] = [[2, 1 | 5], [0, 1 | 1]] · PA exchanges rows, AP exchanges columns","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Blocked lamp","note":"The first entry is 0, yet (2, 1) still reaches the new target (1, 5). Look below the 0 for a pivot.","a1":[0,2],"a2":[1,1],"x":[2,1],"b":[1,5],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":6,"mode":"matrix_lab","label":"Exchange rows","note":"PA sends (2, 1) to (5, 1). That is Pb, the rear reading followed by the front. The first pivot is now 2.","a1":[2,0],"a2":[1,1],"x":[2,1],"b":[5,1],"gridMorph":1,"showArea":true,"t":0.3903835254109201},{"cue_index":9,"mode":"matrix_lab","label":"Exchange columns","note":"For comparison, AP sends the same settings to (2, 4). Changing the order of the controls also requires relabelling the input.","a1":[1,1],"a2":[0,2],"x":[2,1],"b":[1,5],"gridMorph":1,"showArea":true,"t":0.6282637445682977},{"cue_index":12,"mode":"matrix_lab","label":"Check the area","note":"The whole row exchange changes signed area from −2 to 2. Both measurements still carry independent information.","a1":[2,0],"a2":[1,1],"x":[2,1],"b":[5,1],"gridMorph":1,"showArea":true,"t":0.875817116946911}],"triggers_cold_call":"cc2"},{"id":"beat_06","number":6,"chapter_pill":"06 · One reading twice","title":"Two working settings for the same cue","board_formula":"[[1, 1 | 3], [2, 2 | 6]] → [[1, 1 | 3], [0, 0 | 0]] · x = (2 + t, 1 − t) for any real t","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Match the request","note":"The two columns coincide. Input (2, 1) hits (3, 6) on the line. Signed area is 0.","a1":[1,2],"a2":[1,2],"x":[2,1],"b":[3,6],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":7,"mode":"matrix_lab","label":"Trade light","note":"Input (1, 2) hits the same point. The change (−1, 1) has no effect on either reading.","a1":[1,2],"a2":[1,2],"x":[1,2],"b":[3,6],"gridMorph":1,"showArea":true,"t":0.47168686667991255},{"cue_index":9,"mode":"matrix_lab","label":"Remove the repeat","note":"After elimination the last row reads 0 = 0. Any real pair with x₁ + x₂ = 3 works.","a1":[1,0],"a2":[1,0],"x":[1,2],"b":[3,0],"gridMorph":1,"showArea":true,"t":0.6351281541823962}]},{"id":"beat_07","number":7,"chapter_pill":"07 · A contradiction","title":"A request the lamps cannot meet","board_formula":"[[1, 1 | 3], [2, 2 | 5]] → [[1, 1 | 3], [0, 0 | −1]] · Last row says 0 = −1","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Move the target","note":"The front reads 3. The rear reads 6 and should read 5. Neither column has changed.","a1":[1,2],"a2":[1,2],"x":[2,1],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":6,"mode":"matrix_lab","label":"Match the rear","note":"Try (1.5, 1). The rear now reads 5, but the front has slipped to 2.5.","a1":[1,2],"a2":[1,2],"x":[1.5,1],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.3934079348931841},{"cue_index":8,"mode":"matrix_lab","label":"Read the last entry","note":"The new output always has height 0. The transformed target has height −1, beyond the reach of every input.","a1":[1,0],"a2":[1,0],"x":[2,1],"b":[3,-1],"gridMorph":1,"showArea":true,"t":0.5321057985757884}]},{"id":"beat_08","number":8,"chapter_pill":"08 · An empty column","title":"What if the entire first column is zero?","board_formula":"[[0, 2 | 4], [0, 1 | 2]] → [[0, 2 | 4], [0, 0 | 0]] · R₂ ← R₂ − ½R₁ · x₂ = 2, x₁ free","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Try the fill","note":"The first lamp has no effect. The second column (2, 1) reaches (4, 2) with the fill at 2.","a1":[0,0],"a2":[2,1],"x":[0,2],"b":[4,2],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":6,"mode":"matrix_lab","label":"Change the idle lamp","note":"Remove half the top row from the lower row. Changing x₁ to 3 still gives the transformed target (4, 0).","a1":[0,0],"a2":[2,0],"x":[3,2],"b":[4,0],"gridMorph":1,"showArea":true,"t":0.5289391921881935},{"cue_index":9,"mode":"matrix_lab","label":"Unplug both","note":"Every input gives (0, 0). With no change requested at either mark, every pair works.","a1":[0,0],"a2":[0,0],"x":[3,2],"b":[0,0],"gridMorph":1,"showArea":true,"t":0.7197958277851753},{"cue_index":11,"mode":"matrix_lab","label":"Request a change","note":"Request (1, 0). The very first row contradicts it, even though the last row still reads 0 = 0.","a1":[0,0],"a2":[0,0],"x":[3,2],"b":[1,0],"gridMorph":1,"showArea":true,"t":0.8313581890812249}],"triggers_cold_call":"cc3"},{"id":"beat_09","number":9,"chapter_pill":"09 · Test the desk","title":"Write the report the crew needs","board_formula":"For pivot column j, m = R₂[j] / R₁[j] · Keep R₁ · R₂ ← R₂ − mR₁ · Test all three entries of R₂","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"First record","note":"A usable top pivot. After elimination the lower row should read [0, −1 | −1].","a1":[1,2],"a2":[1,1],"x":[2,1],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.0},{"cue_index":4,"mode":"matrix_lab","label":"Break the starter","note":"A zero in the first position calls for a swap. The first lamp still reaches the rear mark.","a1":[0,2],"a2":[1,1],"x":[2,1],"b":[1,5],"gridMorph":1,"showArea":true,"t":0.355469205362347},{"cue_index":7,"mode":"matrix_lab","label":"Same pattern","note":"Try this new pair of proportional columns. With target (3, 6), the lower request clears to 0.","a1":[2,4],"a2":[1,2],"x":[1,1],"b":[3,6],"gridMorph":1,"showArea":true,"t":0.6352632601515447},{"cue_index":9,"mode":"matrix_lab","label":"New request","note":"Change only the target to (3, 5). Predict the last entry of the lower row before running the case.","a1":[2,4],"a2":[1,2],"x":[1,1],"b":[3,5],"gridMorph":1,"showArea":true,"t":0.7985816980765494}]}],"coldCalls":[{"id":"cc1","number":1,"badge":"Cold call 1 of 3","title":"Keep the cue on target","question":"A guest crew gives you rows [1, 2 | 3] and [2, 3 | 5]. Input (1, 1) already works. Which lower row results from R₂ ← R₂ − 2R₁? Use the known input to check your choice.","initial_board":{"a1":[1,2],"a2":[2,3],"x":[1,1],"b":[3,5],"note":"Read each row across both lamp responses and the target. Keep the input fixed."},"choices":[{"label":"[0, −1 | 5]","branch":"trap_target"},{"label":"[0, −1 | −1]","branch":"hit"},{"label":"[0, 1 | −1]","branch":"trap_sign"}],"branches":{"trap_target":{"clip_id":"cc1_trap_target","headline":"The rear request stayed behind.","board":{"a1":[1,0],"a2":[2,-1],"x":[1,1],"b":[3,5],"note":"The output is now (3, −1) but the old target still says (3, 5)."}},"hit":{"clip_id":"cc1_hit","headline":"The original setting still works.","board":{"a1":[1,0],"a2":[2,-1],"x":[1,1],"b":[3,-1],"note":"Both the fill response and the new request are −1. The signed area remains −1."}},"trap_sign":{"clip_id":"cc1_trap_sign","headline":"Check the direction of the fill response.","board":{"a1":[1,0],"a2":[2,1],"x":[1,1],"b":[3,-1],"note":"With a positive fill entry the output is at height 1 while the target is at −1."}}}},{"id":"cc2","number":2,"badge":"Cold call 2 of 3","title":"A zero in the first pivot position","question":"The desk shows [0, 2 | 4] above [1, 1 | 3]. The dimmer order is fixed and input (1, 2) works. Which step gives a usable first pivot and preserves this cue?","initial_board":{"a1":[0,1],"a2":[2,1],"x":[1,2],"b":[4,3],"note":"Look below the first entry. Which meter can see the first lamp?"},"choices":[{"label":"Exchange the complete rows, giving [1, 1 | 3] above [0, 2 | 4].","branch":"hit"},{"label":"Stop because the first entry is zero. The cue cannot have a unique setting.","branch":"trap_singular"},{"label":"Exchange the lamp columns and keep both dimmer settings in their old positions.","branch":"trap_column"},{"label":"Exchange just the coefficients, leaving the requested readings (4, 3) in place.","branch":"trap_readings"}],"branches":{"hit":{"clip_id":"cc2_hit","headline":"The rear reading can lead.","board":{"a1":[1,0],"a2":[1,2],"x":[1,2],"b":[3,4],"note":"Input (1, 2) now reaches the requested readings in rear, front order."}},"trap_singular":{"clip_id":"cc2_trap_singular","headline":"There is still a candidate below.","board":{"a1":[0,1],"a2":[2,1],"x":[1,2],"b":[4,3],"note":"The signed area is −2. Only the front meter misses the first lamp."}},"trap_column":{"clip_id":"cc2_trap_column","headline":"The dimmer labels changed places.","board":{"a1":[2,1],"a2":[0,1],"x":[1,2],"b":[4,3],"note":"After exchanging columns, input (1, 2) gives (2, 3) instead of (4, 3)."}},"trap_readings":{"clip_id":"cc2_trap_readings","headline":"The readings belong to different marks.","board":{"a1":[1,0],"a2":[1,2],"x":[1,2],"b":[4,3],"note":"The meters now read rear first, front second. The target still asks for front first, rear second."}}}},{"id":"cc3","number":3,"badge":"Cold call 3 of 3","title":"A lost direction or an impossible cue?","question":"Two lamps give rows [1, 2 | 3] and [2, 4 | 5]. You can change either input freely. After clearing the first lamp below the pivot, what should you tell the crew?","initial_board":{"a1":[1,2],"a2":[2,4],"x":[1,1],"b":[3,5],"note":"Try to land on the target by changing only the input. Compare the two meter readings."},"choices":[{"label":"Choose any of infinitely many settings because the columns are parallel.","branch":"trap_free"},{"label":"Swap the rows again to recover a second pivot and one setting.","branch":"trap_swap"},{"label":"Change the lighting arrangement or the request. The lower row reads [0, 0 | −1].","branch":"hit"}],"branches":{"trap_free":{"clip_id":"cc3_trap_free","headline":"The line misses the request.","board":{"a1":[1,2],"a2":[2,4],"x":[3,0],"b":[3,5],"note":"The input changed from (1, 1) to (3, 0). The output stays at (3, 6) and still misses."}},"trap_swap":{"clip_id":"cc3_trap_swap","headline":"Exchanging repeated information cannot add a direction.","board":{"a1":[2,1],"a2":[4,2],"x":[1,1],"b":[5,3],"note":"After the swap the columns still point along one line. The target is still off that line."}},"hit":{"clip_id":"cc3_hit","headline":"The last row records a contradiction.","board":{"a1":[1,0],"a2":[2,0],"x":[1,1],"b":[3,-1],"note":"The output height is always 0. Changing the original rear request from 5 to 6 would remove the contradiction."}}}}],"problemSet":{"id":"pset_reduce_cue","title":"Repair the lighting desk’s elimination report","max_lines":15,"fn_name":"reduceCue","arg_names":["front","rear"],"prompt":"Each input is a whole row [first lamp, fill, request] with small integer entries. Dimmer changes may be any real numbers. Return {swapped, lower, status}. Find the leftmost lamp column with a nonzero entry. If its top entry is zero, exchange the two complete rows and set swapped to true. Otherwise use false. Remove the multiple of the top row that clears this column below the pivot, without rescaling either row. Put the three resulting bottom entries in lower. If both lamp columns are empty, leave both rows as given and swapped false. Report \"unique\" for one setting, \"many\" for infinitely many or \"none\" for a contradiction. Treat residuals below 1e−9 in absolute value as zero. The starter stops at an empty corner and assumes any lost pivot is a contradiction. Find the first cue that disproves it.","geometric_hint":"The two lamp entries determine the line or plane of reachable readings. After a pivot, inspect both remaining coefficients in the lower row. If they vanish, check the request in that row. If there is no pivot anywhere, both original requests must vanish for a match.","starter_code":"if (front[0] === 0) return {swapped: false, lower: rear, status: \"none\"};\nconst m = rear[0] / front[0];\nconst lower = rear.map((value, i) => value - m * front[i]);\nreturn {swapped: false, lower, status: lower[1] === 0 ? \"none\" : \"unique\"};","unit_cases":[{"id":"case_1_negative","label":"A negative second pivot","args":[[1,1,3],[2,1,5]],"expected":{"swapped":false,"lower":[0,-1,-1],"status":"unique"},"board_preview":{"a1":[1,2],"a2":[1,1],"x":[2,1],"b":[3,5],"note":"The original cue has a unique setting despite a negative second pivot."}},{"id":"case_2_swap","label":"The first lamp misses the front mark","args":[[0,1,1],[2,1,5]],"expected":{"swapped":true,"lower":[0,1,1],"status":"unique"},"board_preview":{"a1":[0,2],"a2":[1,1],"x":[2,1],"b":[1,5],"note":"The rear meter can supply the first pivot."},"is_planted_mutant":true},{"id":"case_3_many","label":"Proportional readings with a reachable request","args":[[2,1,3],[4,2,6]],"expected":{"swapped":false,"lower":[0,0,0],"status":"many"},"board_preview":{"a1":[2,4],"a2":[1,2],"x":[1,1],"b":[3,6],"note":"Try (0, 3) after (1, 1). Both hit the same point."},"is_planted_mutant":true},{"id":"case_4_none","label":"The same lamps with a different request","args":[[2,1,3],[4,2,5]],"expected":{"swapped":false,"lower":[0,0,-1],"status":"none"},"board_preview":{"a1":[2,4],"a2":[1,2],"x":[1,1],"b":[3,5],"note":"Changing only the rear request can move the target off the line."}},{"id":"case_5_skip","label":"Only the fill lamp responds","args":[[0,2,4],[0,1,2]],"expected":{"swapped":false,"lower":[0,0,0],"status":"many"},"board_preview":{"a1":[0,0],"a2":[2,1],"x":[1,2],"b":[4,2],"note":"Use the fill column as the pivot column. The other dimmer is free."}},{"id":"case_6_no_pivot","label":"Both lamps unplugged with a request at the front","args":[[0,0,1],[0,0,0]],"expected":{"swapped":false,"lower":[0,0,0],"status":"none"},"board_preview":{"a1":[0,0],"a2":[0,0],"x":[1,1],"b":[1,0],"note":"If the desk finds no pivot, a contradiction can sit in the top row."}}]},"oralViva":{"questions":[{"id":"viva_q1_console","salt":"01f3fa1d4d5f3a1be4133afa100115e7","optionCount":4,"expectedHash":"0a47b2d1554410c5f4aabc0cf4617cc58da120e577f62d1cde13b180ea068121","sealed":["205838dccee1d69e1eff9b6df548e79e69e39d5754c6ee43c7fdb8a8a3091cc66e875ebe1c14f040f4d3971fb9166e37be8197a353f21ce3db002defa6ba561e76c65fdc75d261d632d8136bbbf2fbef8ab6db1c465e00c0b2d58b17dd100ea0ff6a85af7995dffd6bb1408b30084807efb9d333433963ef648b656bf5","5e1dd69898e323ed73d90f535ed8c0e8a4358c8f27058005eafebeb9467ea6fa15ea0602fae77def49c9d09352120d03da528291688e90be723e91ac69e3eaaaf29a271a4ee0f3b9926ddc22764f186491fd112b5059b9f135abef2b009e5c93c0bc36f7e04728f32dadd115693e795d5e1173ac3ec5f50582f12a","e5dbf5218c3982fa1190d1332e3534d87819969a2ea041d999ce3d12daf2f2fba29565b6c2f3c38a12f961968b1eeac294b28f434bf9fca9a55ccc645a46fdbaffd9c3faeac6541601c505dfa6a83a54323246c7c53558123fe2d5c646e067721ef50e27006f7ce6116e12f37e9b9c79e8b4afe9ad33c23a92bfe5d67bedaac0d3c5b2dd233167b8b13bddcd65f71e6ac73c493fcc9d4c90d9","03afb9161b20c8f6c11ef6e829fffe570cfa52501ba0e867b080a65d60df4796b39d962627e693cec25573474adcad689fba03ae1801e2dfab7623a253e1f4b690b9b9681c79e6e23232f5d9f7251423ed18e57267e64ba7f4ba0b360c2925bcb1f87c72a975568a65a92036c2839868ccbc9cf05944b13fc5c99357692f1b98e04a545600ba70ba2a253703aec9ee1434fd8853aff6dcb9"],"boardPreview":{"a1":[0,3],"a2":[-1,1],"x":[2,-2],"b":[2,4]}},{"id":"viva_q2_camera","salt":"a0e95ee9bae75ca1a8c2a1f0a309d77f","optionCount":4,"expectedHash":"252a64afdd28b7ee472449f190e4161c57f3ce797864607d83f3f2a33f531769","sealed":["949a1d6fbeb5bb42ef6395e4c8d5ed77258ec496135420438afb71393b6b78a42827e2aabdc4af3fa15f3f3ee0563c57428e817f0a4b8ff2a867458bd951fd386489acabfe863529a92e1e1daa678be718785fa9a8ac2579ab2724a8415826b0e2d6c37a719b12a75fe201b6e814ab0bbfb3ec55505e22928b9550cef523670cc694e0b6fe6e933f3e20ad75ef26","53084161e903920d88c69f9d09641f51482f6a74643cd0ae9971c54a777b7c803dd2355a18e37f2b7b58bcf3fb1528f0416695224da669579a9609803686685844ea045d6cc7f8cb6cd2234aa1c887ecf2530cc0e4802a600f5a35a4608c390f2d4f5281c2a4cddee58e65d26352c080b28dc5e846e6f0a9f4ed7da345a2ff0c8685bf796fb6ca1dda9fd9ecaf51f4ea84efb40a11b2a4f857257c3323ee","34a41083e111fda4c44381a6d7ed08075f75f4ba9184b08e43f3e2d492b7ab075cdbef2adf18c5cbae0c423d669489576ac07e0c2a5ad36d3e1631181101e6b2254068083a5e4a985a928190f20708ba9fb377766cb184dd25d0a1ac579e7741832cfb611b5080ea2d0d9942dd28d282c83ce9a6b6dfee93f28c0d17ba834dc3311ade11c9d3","248201091acf47e8106b9dda50f806669fc02dc114b96bb685f5bc9b2778404a16ddd296c1246966c20bf1fe441d46c66c86c580b29bc4b282fc3e07b4d8c44e7ece997c47932c18ba7f0b9a639d8d54464934ef8fbb90175fed9db5177960db51ec824c466027468deaf27606d574da6c1180327276463c64"],"boardPreview":{"a1":[2,1],"a2":[1,2],"x":[1,2],"b":[4,5]}},{"id":"viva_q3_tracker","salt":"a63f57127aa5ae4ad5a95ef2a9198af8","optionCount":4,"expectedHash":"25ec3cc60125ec7176238f543af9ec5d4070f80044279635514fc441cab6d52e","sealed":["ae1fe02266572ff589c15871d946f8d1eff11f33417fd90c26bcce08280d5c6a8e636b38eb74b426fef775a8ed5f903c68534d39944d5bf4037f8240ba6241db07523c417c8cf235fc24d4349865124e3f4ae3f43a55f348e1b38fcadb34a3e189480bd3f7d7d3a6de7918a5b997b5cb7572f384666b77f1cbcc7704","643426f47a5b0ef13554df56a18db60c187384dae0883d8d03bf84b45dd09826140d29a04aa63dab96420f38dabddda8f3e54ec0a0fbc8caeb857611a379663eaa8b10f5dde20d28273429141c7b3e6004dcaf8e0a0516b9ad3449ec9e0daf4d0475602dc4c59f7b3c717eba18cc0c27f1c908426a0101698d31311979839bd9feaab91e106a4134d891240df0a02449119baf4ab41f2238461a9bab934fc979f19bcc161d9af1bee7edd7b589357d7691f6030af484b62ea46d5223","44ab1af1a387bcbf9e99e16ceface64b7390e9748e500a7454da2afdb7ffb0b3185905f7fedadf7171c0244f269a4d3d805e36eeee66240b41e76c2b4b6866def1e3050d89bc18f89b0c673b39c1d635e6c0569db59288b66c726bf6c7521c95d3b1718f78719537b1c8243594062d959e70d446509605bbfaad5dda51f2cfcb","ca2bbbdc34d962c1e217dba04178a66796df56889d24f6f0e0d304ca171a727ca7931ad6aaf3fcac3b3d5d71684ea710a2cd1abc1ad47401d75020cd6ee79390235891b1364646f0b2e2fa7d58316651cd74116c4eb0a686692094063d25f81f8977b4dc0685e089282e058400586f237b18bdde16555847279a8184ceb6b18a0bbeb990c51c"],"boardPreview":{"a1":[2,-4],"a2":[-1,2],"x":[1,1],"b":[1,-1]}}],"rcSalt":"66a0e7523f5d6368a07003239ce1bfd2","rcSealed":"334986c824aaf033f842d1ad39987f436071280e0c8e9de448f7a2d6eb77d7004f1d4ec5651435e2dabd2200b7bf9cbb6187f5567d6fd22669cc46c1ef4e8966d31edb777df68bcf8ded6f2be0653e083279da532c94cb7b519a7b4aecf6bd44cdb76cdade5323c3548454d835b5e3b021593090e028acf08233b87d0ad7d315359399b58816b39ba5708ef7df34877b1628825f8d6d818ff9b27efb42171baa6644101b046022eb3f0bc9d38173bd4d082db3b20c5d51c3b3edec123ea212a510abf8b0845a15304c4e74fa827cf4fc9f16e5c5784acd28d9e40d6c62b64a9677d052344f060d3a4daa06015f3d6cafcbeedcb51597848e681ad3864a570c072364e38ef49ff85ab9e6cae8dfb92d07ae2c1b31b4980122842f44973f5e2245cbc4776d06b2f71b295f36d0514f358c4f3aebc96edcb84ec67e3077e55440d2df2afea2b90170fc0490f5b4a9501a4a7d662f49ebe6d01d1eb25e7987f78643d1235bef3a5f9e9412188549cd68980f5177f6b41495627b5fc8e16d017b88bf5172a1f6e8c18196346e6ac728e861022c1b379e071d259f55bce53b121bc4bb27b0dcc93b4ba9de2927199b0fb1bd9375a61aa484d1d8388c1a1d97a7cc27d5c9f908588b9b1482d809c42aaebd62814fe8675ec9e103e317560e7811056b86d70d657f7f93db4aab030178105a43e453ce3428107c9f4a62a536cb6c243f22cdc2faa2c9360365446a3e7a93d62751e189bc31154b97424605f42850d8f5b6b08c1546709a879bd8ef1921e6fc87117d22aae236cc929a24a72e01034987b7bf5fa889e8baf623603969994dee85c8b143c9c698cf9900e70ab7bd7adeb465b222165f94a6a3bb40d2bdd358f0532623c8b80258d191cc18a6d32fa3db3d9ad26403242a05e1ea33dfb02bbeabf4ae56f08329b15c72f809f4b5a186d42c88efb2e6f1ad864cc561cfc02a2f43aa0512814282acb08a7744c7a331beb823f2a0f591e3bec1b6cce3786f6b7321d81d93f4261d4c493a13c0d61b27515d2793ac139b3df24ce7070d36c32fd344ca6106d62c95ebfc34aa3183273ee76296259a6f889d49fecfa97b06e1e286756a8805f109c417a7cbbefae22af9f6e8f5aa1ede082d75fae201fbedd0"},"audioManifest":{"course_id":"mit-1806-class-02","voice":"charon","voice_style":"An unhurried theatre technician teaching at the board. Leave space to predict each meter reading before explaining it.","provider":"Google AI Studio","model":"gemini-3.8-flash-tts","target_lufs":-16.0,"status":"recorded","timing_source":"audio_manifest","clip_count":19,"lecture_total_duration_s":461.19,"lecture_total_minutes":7.69,"lecture_vtt_file":"lecture.vtt","clips":{"beat_01":{"id":"beat_01","kind":"lecture_beat","title":"A bright front mark and a dark rear mark","transcript_sha256":"415a6404ea3c14c21c9b219717ab050b4728b1bc3202483cb8e22bc31a94c35a","audio_file":"audio/beat_01.m4a","vtt_file":"captions/beat_01.vtt","caption_text":"The singer has reached the front mark. Her partner takes a bow behind her, almost invisible. The lighting desk has stopped in the middle of a calculation. Can you save the cue with the lamps where they are? Start with yesterday’s working setup. We have a meter at each mark. The board measures the change at the front along the horizontal axis and the change at the rear along the vertical axis. The target shows the director’s request. Each column shows the effect of nudging one dimmer. For this rehearsal, assume those responses stay steady and the dimmers have room to move. Try the second setting. Which meter still falls short? Now trade a little fill for more light from the first lamp. Which reading moves closer?","duration_s":60.19,"cues":[{"start":0.02,"end":3.38,"text":"The singer has reached the front mark."},{"start":3.38,"end":7.835,"text":"Her partner takes a bow behind her, almost invisible."},{"start":7.835,"end":12.875,"text":"The lighting desk has stopped in the middle of a calculation."},{"start":12.875,"end":17.184,"text":"Can you save the cue with the lamps where they are?"},{"start":17.184,"end":20.471,"text":"Start with yesterday’s working setup."},{"start":20.471,"end":23.173,"text":"We have a meter at each mark."},{"start":23.173,"end":28.067,"text":"The board measures the change at the front along the horizontal"},{"start":28.067,"end":32.741,"text":"axis and the change at the rear along the vertical axis."},{"start":32.741,"end":36.247,"text":"The target shows the director’s request."},{"start":36.247,"end":40.556,"text":"Each column shows the effect of nudging one dimmer."},{"start":40.556,"end":47.641,"text":"For this rehearsal, assume those responses stay steady and the dimmers have room to move."},{"start":47.641,"end":49.905,"text":"Try the second setting."},{"start":49.905,"end":52.68,"text":"Which meter still falls short?"},{"start":52.68,"end":57.574,"text":"Now trade a little fill for more light from the first lamp."},{"start":57.574,"end":60.16,"text":"Which reading moves closer?"}],"lecture_start_ms":0},"beat_02":{"id":"beat_02","kind":"lecture_beat","title":"Remove the first lamp from the rear equation","transcript_sha256":"757313d289f989a696bf2c2259d15129535779d0cb9187f3a701c01463474175","audio_file":"audio/beat_02.m4a","vtt_file":"captions/beat_02.vtt","caption_text":"Read a row across. The first row describes what both lamps do at the front. The last entry, beyond the bar, is the requested change there. That extra column makes this an augmented matrix. I want a reading that ignores our first lamp. The first entry in the front row tells me how strongly that lamp affects the front. We can use this entry as our pivot, the nonzero number that lets us clear the entry below it. Compare the strength of that lamp at the two marks. Remove a single copy of the front reading from the rear. Does the first lamp still show up? Remove another copy. Carry the request along with it.","duration_s":48.78,"cues":[{"start":0.02,"end":1.842,"text":"Read a row across."},{"start":1.842,"end":6.327,"text":"The first row describes what both lamps do at the front."},{"start":6.327,"end":11.232,"text":"The last entry, beyond the bar, is the requested change there."},{"start":11.232,"end":15.226,"text":"That extra column makes this an augmented matrix."},{"start":15.226,"end":18.94,"text":"I want a reading that ignores our first lamp."},{"start":18.94,"end":25.317,"text":"The first entry in the front row tells me how strongly that lamp affects the front."},{"start":25.317,"end":32.394,"text":"We can use this entry as our pivot, the nonzero number that lets us clear the entry below it."},{"start":32.394,"end":36.528,"text":"Compare the strength of that lamp at the two marks."},{"start":36.528,"end":41.013,"text":"Remove a single copy of the front reading from the rear."},{"start":41.013,"end":43.956,"text":"Does the first lamp still show up?"},{"start":43.956,"end":45.918,"text":"Remove another copy."},{"start":45.918,"end":48.75,"text":"Carry the request along with it."}],"lecture_start_ms":60190},"beat_03":{"id":"beat_03","kind":"lecture_beat","title":"Why the target has to move with the grid","transcript_sha256":"a86da25bcd6ba42cb5c323e07bf2c1e9a5ed8843881caf89eb2757a1834c33f3","audio_file":"audio/beat_03.m4a","vtt_file":"captions/beat_03.vtt","caption_text":"Watch the target as the grid slides. Every point on a given vertical line moves the same distance up or down. The farther right you go, the farther down it slides. This is a shear. Placing the shear matrix on the left tells us how to mix the rows. Its first row keeps the front reading. Its second row makes our new comparison. It acts on every column, including the target. If you leave the target behind, even a working dimmer pair can miss. Slide the grid back. We can undo the step exactly, so any pair that worked before still works after the complete step, and the reverse holds too.","duration_s":50.9,"cues":[{"start":0.02,"end":3.357,"text":"Watch the target as the grid slides."},{"start":3.357,"end":9.425,"text":"Every point on a given vertical line moves the same distance up or down."},{"start":9.425,"end":14.052,"text":"The farther right you go, the farther down it slides."},{"start":14.052,"end":15.872,"text":"This is a shear."},{"start":15.872,"end":21.485,"text":"Placing the shear matrix on the left tells us how to mix the rows."},{"start":21.485,"end":24.974,"text":"Its first row keeps the front reading."},{"start":24.974,"end":28.615,"text":"Its second row makes our new comparison."},{"start":28.615,"end":32.711,"text":"It acts on every column, including the target."},{"start":32.711,"end":38.476,"text":"If you leave the target behind, even a working dimmer pair can miss."},{"start":38.476,"end":40.6,"text":"Slide the grid back."},{"start":40.6,"end":48.261,"text":"We can undo the step exactly, so any pair that worked before still works after the complete step,"},{"start":48.261,"end":50.87,"text":"and the reverse holds too."}],"lecture_start_ms":108970},"beat_04":{"id":"beat_04","kind":"lecture_beat","title":"Recover the setting from the last row","transcript_sha256":"709d4bb5551d1507c90d0a512b5e55e6f9cb6a0037011ba24ec9645d2d89ed6a","audio_file":"audio/beat_04.m4a","vtt_file":"captions/beat_04.vtt","caption_text":"We found a good setting by trying it. Here is how the desk can find it without guessing. The entry below the diagonal has vanished. We call this arrangement upper triangular. Look at the bottom row. Only the fill lamp affects that comparison, so we can set its dimmer immediately. A negative pivot works perfectly well. The negative reading describes a difference between measurements. The theatre has plenty of light. Now work upwards. With the fill fixed, only the first lamp is free to move. Adjust it until the front meter is right. This is back substitution. Check the original readings before saving the cue.","duration_s":52.38,"cues":[{"start":0.02,"end":3.321,"text":"We found a good setting by trying it."},{"start":3.321,"end":7.575,"text":"Here is how the desk can find it without guessing."},{"start":7.575,"end":11.243,"text":"The entry below the diagonal has vanished."},{"start":11.243,"end":14.911,"text":"We call this arrangement upper triangular."},{"start":14.911,"end":17.185,"text":"Look at the bottom row."},{"start":17.185,"end":23.713,"text":"Only the fill lamp affects that comparison, so we can set its dimmer immediately."},{"start":23.713,"end":27.087,"text":"A negative pivot works perfectly well."},{"start":27.087,"end":32.442,"text":"The negative reading describes a difference between measurements."},{"start":32.442,"end":35.376,"text":"The theatre has plenty of light."},{"start":35.376,"end":37.21,"text":"Now work upwards."},{"start":37.21,"end":41.978,"text":"With the fill fixed, only the first lamp is free to move."},{"start":41.978,"end":45.572,"text":"Adjust it until the front meter is right."},{"start":45.572,"end":48.066,"text":"This is back substitution."},{"start":48.066,"end":52.35,"text":"Check the original readings before saving the cue."}],"lecture_start_ms":159870},"beat_05":{"id":"beat_05","kind":"lecture_beat","title":"The front meter loses sight of the first lamp","transcript_sha256":"f70d5ba3acd30017c32785cfdc0c53aaa2b4ccc7d3713ecd3daa867685e00fbb","audio_file":"audio/beat_05.m4a","vtt_file":"captions/beat_05.vtt","caption_text":"A scenery change blocks the first lamp at the front mark. The director wants a different cue. This time the first entry is zero. The desk tries to use it as a pivot and stops. Look down that same column. The rear meter still sees the lamp. Put its equation first, taking the requested rear reading with it. The exchange matrix on the left does exactly that. We call it a permutation matrix. On the right it would reorder the dimmers instead. Compare those two experiments with your hands off the dimmers. Which one keeps the working pair on target? Notice how a whole row exchange reverses the sign of the area but keeps its size.","duration_s":52.93,"cues":[{"start":0.02,"end":4.778,"text":"A scenery change blocks the first lamp at the front mark."},{"start":4.778,"end":7.926,"text":"The director wants a different cue."},{"start":7.926,"end":11.0,"text":"This time the first entry is zero."},{"start":11.0,"end":14.953,"text":"The desk tries to use it as a pivot and stops."},{"start":14.953,"end":17.515,"text":"Look down that same column."},{"start":17.515,"end":20.663,"text":"The rear meter still sees the lamp."},{"start":20.663,"end":26.08,"text":"Put its equation first, taking the requested rear reading with it."},{"start":26.08,"end":30.326,"text":"The exchange matrix on the left does exactly that."},{"start":30.326,"end":33.254,"text":"We call it a permutation matrix."},{"start":33.254,"end":37.5,"text":"On the right it would reorder the dimmers instead."},{"start":37.5,"end":42.624,"text":"Compare those two experiments with your hands off the dimmers."},{"start":42.624,"end":46.357,"text":"Which one keeps the working pair on target?"},{"start":46.357,"end":52.9,"text":"Notice how a whole row exchange reverses the sign of the area but keeps its size."}],"lecture_start_ms":212250},"beat_06":{"id":"beat_06","kind":"lecture_beat","title":"Two working settings for the same cue","transcript_sha256":"16c4effa60ad613240c35ce80bfe1ebe4af009bce3e4098b3b150c964c92c7d3","audio_file":"audio/beat_06.m4a","vtt_file":"captions/beat_06.vtt","caption_text":"Now the crew redirects the fill. Both lamps produce the same pattern across the marks. The front and rear meters are still on, but the rear reading is completely predictable from the front. Look at the grid. All the reachable outputs lie along a line. The director has asked for a point on that line. Move some light from the first lamp to the fill and watch both readings. The combined light holds steady. Elimination makes the reason visible. The entire last row goes blank, request included. There is no row below to rescue the missing pivot. The matrix is singular. We can meet this request in infinitely many ways in our ideal model.","duration_s":50.33,"cues":[{"start":0.02,"end":2.762,"text":"Now the crew redirects the fill."},{"start":2.762,"end":6.944,"text":"Both lamps produce the same pattern across the marks."},{"start":6.944,"end":10.783,"text":"The front and rear meters are still on, but the rear"},{"start":10.783,"end":14.691,"text":"reading is completely predictable from the front."},{"start":14.691,"end":16.405,"text":"Look at the grid."},{"start":16.405,"end":19.901,"text":"All the reachable outputs lie along a line."},{"start":19.901,"end":23.74,"text":"The director has asked for a point on that line."},{"start":23.74,"end":29.224,"text":"Move some light from the first lamp to the fill and watch both readings."},{"start":29.224,"end":31.966,"text":"The combined light holds steady."},{"start":31.966,"end":35.051,"text":"Elimination makes the reason visible."},{"start":35.051,"end":38.959,"text":"The entire last row goes blank, request included."},{"start":38.959,"end":42.935,"text":"There is no row below to rescue the missing pivot."},{"start":42.935,"end":45.06,"text":"The matrix is singular."},{"start":45.06,"end":50.3,"text":"We can meet this request in infinitely many ways in our ideal model."}],"lecture_start_ms":265180},"beat_07":{"id":"beat_07","kind":"lecture_beat","title":"A request the lamps cannot meet","transcript_sha256":"4659d003c28690698536cecd6d3fac086b61f14f3e8e13fa0ea079d813bde7fd","audio_file":"audio/beat_07.m4a","vtt_file":"captions/beat_07.vtt","caption_text":"The director asks us to take a little light off the rear mark while keeping the front exactly as it was. Leave the lamps where they are. Which part of the picture should move? The target slips off the line. The grid itself stays put. Try adjusting the dimmers. As soon as you get the rear right, the front is wrong. Look at the last entry after elimination. The dimmers can never change this comparison, and the request asks them to. That is a contradiction. A row exchange can rearrange these instructions, but it cannot give the lamps a new direction. We need to change the aim or renegotiate the cue.","duration_s":49.15,"cues":[{"start":0.02,"end":3.926,"text":"The director asks us to take a little light off the"},{"start":3.926,"end":8.187,"text":"rear mark while keeping the front exactly as it was."},{"start":8.187,"end":10.957,"text":"Leave the lamps where they are."},{"start":10.957,"end":14.224,"text":"Which part of the picture should move?"},{"start":14.224,"end":16.922,"text":"The target slips off the line."},{"start":16.922,"end":19.336,"text":"The grid itself stays put."},{"start":19.336,"end":21.75,"text":"Try adjusting the dimmers."},{"start":21.75,"end":26.153,"text":"As soon as you get the rear right, the front is wrong."},{"start":26.153,"end":29.633,"text":"Look at the last entry after elimination."},{"start":29.633,"end":35.527,"text":"The dimmers can never change this comparison, and the request asks them to."},{"start":35.527,"end":37.799,"text":"That is a contradiction."},{"start":37.799,"end":45.042,"text":"A row exchange can rearrange these instructions, but it cannot give the lamps a new direction."},{"start":45.042,"end":49.12,"text":"We need to change the aim or renegotiate the cue."}],"lecture_start_ms":315510},"beat_08":{"id":"beat_08","kind":"lecture_beat","title":"What if the entire first column is zero?","transcript_sha256":"f4a6b96f3f068d7acc23585bb926579d5bc76792fe1dd8f11d4584744d97a063","audio_file":"audio/beat_08.m4a","vtt_file":"captions/beat_08.vtt","caption_text":"Before the final rehearsal, someone unplugs the first lamp. Neither meter responds to its dimmer. A row exchange cannot help with that column. Move across to the fill. It still affects both marks, so use the top entry in its column as the pivot. The lower reading turns out to repeat what the top one already told us. Sweep the first dimmer while keeping the fill fixed. Nothing happens at either mark. That is a free setting. Now imagine both lamps unplugged. There is no pivot anywhere. Can you think of a request that could still be met? Check both requested changes before you answer.","duration_s":45.06,"cues":[{"start":0.02,"end":4.452,"text":"Before the final rehearsal, someone unplugs the first lamp."},{"start":4.452,"end":7.429,"text":"Neither meter responds to its dimmer."},{"start":7.429,"end":10.869,"text":"A row exchange cannot help with that column."},{"start":10.869,"end":12.986,"text":"Move across to the fill."},{"start":12.986,"end":18.608,"text":"It still affects both marks, so use the top entry in its column as the pivot."},{"start":18.608,"end":23.834,"text":"The lower reading turns out to repeat what the top one already told us."},{"start":23.834,"end":27.803,"text":"Sweep the first dimmer while keeping the fill fixed."},{"start":27.803,"end":30.383,"text":"Nothing happens at either mark."},{"start":30.383,"end":32.434,"text":"That is a free setting."},{"start":32.434,"end":35.146,"text":"Now imagine both lamps unplugged."},{"start":35.146,"end":37.461,"text":"There is no pivot anywhere."},{"start":37.461,"end":41.364,"text":"Can you think of a request that could still be met?"},{"start":41.364,"end":45.03,"text":"Check both requested changes before you answer."}],"lecture_start_ms":364660},"beat_09":{"id":"beat_09","kind":"lecture_beat","title":"Write the report the crew needs","transcript_sha256":"b7c80e7261706bd043f3e871a2704367f4715b9ba8efd98e3abc90fbcdffd1bd","audio_file":"audio/beat_09.m4a","vtt_file":"captions/beat_09.vtt","caption_text":"The desk needs to tell the crew what to do next. A single error light cannot distinguish a change of reading order from a request the lamps cannot deliver. Start with the leftmost column of lamp responses that has any effect. Bring a usable pivot up if you have to. Keep the lower row after elimination so the next technician can check your work. If every lamp response vanishes, both requests matter. Run the starter on the desk records. Find the first wrong report and predict its lower row on paper. Repair the code, then use the same lamp arrangement with a different request. Does your diagnosis change for the right reason?","duration_s":51.47,"cues":[{"start":0.02,"end":4.114,"text":"The desk needs to tell the crew what to do next."},{"start":4.114,"end":8.135,"text":"A single error light cannot distinguish a change of"},{"start":8.135,"end":12.667,"text":"reading order from a request the lamps cannot deliver."},{"start":12.667,"end":18.296,"text":"Start with the leftmost column of lamp responses that has any effect."},{"start":18.296,"end":21.732,"text":"Bring a usable pivot up if you have to."},{"start":21.732,"end":28.165,"text":"Keep the lower row after elimination so the next technician can check your work."},{"start":28.165,"end":32.697,"text":"If every lamp response vanishes, both requests matter."},{"start":32.697,"end":35.913,"text":"Run the starter on the desk records."},{"start":35.913,"end":41.103,"text":"Find the first wrong report and predict its lower row on paper."},{"start":41.103,"end":47.317,"text":"Repair the code, then use the same lamp arrangement with a different request."},{"start":47.317,"end":51.44,"text":"Does your diagnosis change for the right reason?"}],"lecture_start_ms":409720},"cc1_trap_target":{"id":"cc1_trap_target","kind":"cold_call:cc1:trap_target","title":"Keep the cue on target (trap_target)","transcript_sha256":"4833dee22f6dd98316e0decd3915dd09891e3b960789b3203d96847b5d7c353b","audio_file":"audio/cc1_trap_target.m4a","vtt_file":"captions/cc1_trap_target.vtt","caption_text":"You cleared the first lamp from the rear reading. Now look at the target. Does the same pair of dimmer settings still reach it? Carry the request through the same step as both lamp responses and check again.","duration_s":16.22,"cues":[{"start":0.02,"end":3.918,"text":"You cleared the first lamp from the rear reading."},{"start":3.918,"end":6.038,"text":"Now look at the target."},{"start":6.038,"end":10.21,"text":"Does the same pair of dimmer settings still reach it?"},{"start":10.21,"end":16.19,"text":"Carry the request through the same step as both lamp responses and check again."}]},"cc1_hit":{"id":"cc1_hit","kind":"cold_call:cc1:hit","title":"Keep the cue on target (hit)","transcript_sha256":"d5aff5bdb92c8a23e01565fafc6d2bb64374f619a2b34b7db3821a6512c2e908","audio_file":"audio/cc1_hit.m4a","vtt_file":"captions/cc1_hit.vtt","caption_text":"The first lamp has disappeared from the new reading, and the same dimmers still hit the target. What change to the second reading would restore the original pair of rows? Check that the first row stays exactly where it was.","duration_s":15.47,"cues":[{"start":0.02,"end":6.49,"text":"The first lamp has disappeared from the new reading, and the same dimmers still hit the target."},{"start":6.49,"end":11.641,"text":"What change to the second reading would restore the original pair of rows?"},{"start":11.641,"end":15.44,"text":"Check that the first row stays exactly where it was."}]},"cc1_trap_sign":{"id":"cc1_trap_sign","kind":"cold_call:cc1:trap_sign","title":"Keep the cue on target (trap_sign)","transcript_sha256":"4b96fdd85aba1f31c3df0db8ffdf371ca90fcc7cbd86a154c00b52a1257fc6d6","audio_file":"audio/cc1_trap_sign.m4a","vtt_file":"captions/cc1_trap_sign.vtt","caption_text":"You moved the target the right way. Use the first lamp as a guide. Does the fill favor the rear as strongly as that lamp does? The direction of the difference tells you the sign of the middle entry.","duration_s":15.09,"cues":[{"start":0.02,"end":2.863,"text":"You moved the target the right way."},{"start":2.863,"end":5.376,"text":"Use the first lamp as a guide."},{"start":5.376,"end":9.806,"text":"Does the fill favor the rear as strongly as that lamp does?"},{"start":9.806,"end":15.06,"text":"The direction of the difference tells you the sign of the middle entry."}]},"cc2_hit":{"id":"cc2_hit","kind":"cold_call:cc2:hit","title":"A zero in the first pivot position (hit)","transcript_sha256":"0fa27dea3ceb058e0fe7666aa3bc3fbeef81ad551ff288eebba92888cc1d0fc8","audio_file":"audio/cc2_hit.m4a","vtt_file":"captions/cc2_hit.vtt","caption_text":"The rear meter sees the first lamp, and its own request came with it. Which control can you now set directly from the bottom row? Check the reading order before you tell the crew.","duration_s":17.27,"cues":[{"start":0.02,"end":6.605,"text":"The rear meter sees the first lamp, and its own request came with it."},{"start":6.605,"end":12.335,"text":"Which control can you now set directly from the bottom row?"},{"start":12.335,"end":17.24,"text":"Check the reading order before you tell the crew."}]},"cc2_trap_singular":{"id":"cc2_trap_singular","kind":"cold_call:cc2:trap_singular","title":"A zero in the first pivot position (trap_singular)","transcript_sha256":"e48e046c1c86bb24fb59d575935ec3979bab54421c8ba43ae171bf7e6aa05bae","audio_file":"audio/cc2_trap_singular.m4a","vtt_file":"captions/cc2_trap_singular.vtt","caption_text":"Cover the front row with your hand. Does the remaining meter respond to the first lamp? Check that entry and the area of the grid before you decide that a direction has been lost.","duration_s":13.79,"cues":[{"start":0.02,"end":2.953,"text":"Cover the front row with your hand."},{"start":2.953,"end":6.977,"text":"Does the remaining meter respond to the first lamp?"},{"start":6.977,"end":13.76,"text":"Check that entry and the area of the grid before you decide that a direction has been lost."}]},"cc2_trap_column":{"id":"cc2_trap_column","kind":"cold_call:cc2:trap_column","title":"A zero in the first pivot position (trap_column)","transcript_sha256":"9621918012091371f06f64ff7ae8934e31bebdb8b9354baae0e4412db5ac833f","audio_file":"audio/cc2_trap_column.m4a","vtt_file":"captions/cc2_trap_column.vtt","caption_text":"That puts a usable number in the corner. But which lamp does the first control now drive? Test the original setting and compare the front reading with the request. You can reorder the observations without changing the wiring.","duration_s":17.31,"cues":[{"start":0.02,"end":3.276,"text":"That puts a usable number in the corner."},{"start":3.276,"end":7.075,"text":"But which lamp does the first control now drive?"},{"start":7.075,"end":12.57,"text":"Test the original setting and compare the front reading with the request."},{"start":12.57,"end":17.28,"text":"You can reorder the observations without changing the wiring."}]},"cc2_trap_readings":{"id":"cc2_trap_readings","kind":"cold_call:cc2:trap_readings","title":"A zero in the first pivot position (trap_readings)","transcript_sha256":"7207b69740ac082455f7740222b55c83e7d89497d87f29050cc8619d31499b29","audio_file":"audio/cc2_trap_readings.m4a","vtt_file":"captions/cc2_trap_readings.vtt","caption_text":"You put the rear meter first and left the front request beside it. Can you trace each target back to the meter that recorded it? Move the complete row and test the setting again.","duration_s":13.53,"cues":[{"start":0.02,"end":4.996,"text":"You put the rear meter first and left the front request beside it."},{"start":4.996,"end":9.636,"text":"Can you trace each target back to the meter that recorded it?"},{"start":9.636,"end":13.5,"text":"Move the complete row and test the setting again."}]},"cc3_trap_free":{"id":"cc3_trap_free","kind":"cold_call:cc3:trap_free","title":"A lost direction or an impossible cue? (trap_free)","transcript_sha256":"cbfebb09683f3d6eb5e04e66e7cbe7ca4182ccd9b6d5939228cfc8a562c40563","audio_file":"audio/cc3_trap_free.m4a","vtt_file":"captions/cc3_trap_free.vtt","caption_text":"Parallel columns do leave a spare dimmer setting. But have you found a single working pair yet? Watch the target as you follow the line of possible readings. Where would it have to lie for that freedom to help?","duration_s":19.5,"cues":[{"start":0.02,"end":4.652,"text":"Parallel columns do leave a spare dimmer setting."},{"start":4.652,"end":8.959,"text":"But have you found a single working pair yet?"},{"start":8.959,"end":14.566,"text":"Watch the target as you follow the line of possible readings."},{"start":14.566,"end":19.47,"text":"Where would it have to lie for that freedom to help?"}]},"cc3_trap_swap":{"id":"cc3_trap_swap","kind":"cold_call:cc3:trap_swap","title":"A lost direction or an impossible cue? (trap_swap)","transcript_sha256":"afac4180a7e928797be97ca7f12cda0bf06573d699796ca73d1a519a8bd97cce","audio_file":"audio/cc3_trap_swap.m4a","vtt_file":"captions/cc3_trap_swap.vtt","caption_text":"Try starting with the rear reading. Does that change the relationship between the lamps? Look at the width of the grid after the exchange. What independent reading could give you a second pivot?","duration_s":14.87,"cues":[{"start":0.02,"end":2.872,"text":"Try starting with the rear reading."},{"start":2.872,"end":6.851,"text":"Does that change the relationship between the lamps?"},{"start":6.851,"end":10.631,"text":"Look at the width of the grid after the exchange."},{"start":10.631,"end":14.84,"text":"What independent reading could give you a second pivot?"}]},"cc3_hit":{"id":"cc3_hit","kind":"cold_call:cc3:hit","title":"A lost direction or an impossible cue? (hit)","transcript_sha256":"437e9e700cd3cc9515d273cf2676b06c22e55db62fb80201ebc16871df4c2517","audio_file":"audio/cc3_hit.m4a","vtt_file":"captions/cc3_hit.vtt","caption_text":"Every available setting leaves the new lower reading fixed, and the request asks for a different one. How could the director revise the rear request so the crew can keep the lamps where they are? Test that prediction against the original readings.","duration_s":16.64,"cues":[{"start":0.02,"end":3.429,"text":"Every available setting leaves the new lower reading"},{"start":3.429,"end":6.838,"text":"fixed, and the request asks for a different one."},{"start":6.838,"end":12.987,"text":"How could the director revise the rear request so the crew can keep the lamps where they are?"},{"start":12.987,"end":16.61,"text":"Test that prediction against the original readings."}]}}}};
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
