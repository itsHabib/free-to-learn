window.__SEMINAR_CONFIG__ = {"courseId":"mit-1806-class-04","boardMode":"matrix_lab","lectureBeats":[{"id":"beat_01","number":1,"chapter_pill":"01 · The scratch","title":"The same address picks out a different speck","board_formula":"Scan → chart     A = [[1, 1], [1, 2]]     A(3, 1) = (4, 5)     Target b = (3, 1)","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Chart address","a1":[1,0],"a2":[0,1],"x":[3,1],"b":[3,1],"note":"This is the plain chart grid. The target lies 3 steps right and 1 step up from the guide star.","gridMorph":1,"showArea":true,"t":0.0},{"cue_index":2,"mode":"matrix_lab","label":"Test the scratch","a1":[1,1],"a2":[1,2],"x":[3,1],"b":[3,1],"note":"Input x is a scan address. The scratch lands at (4, 5) on the chart, well above the target.","gridMorph":1,"showArea":true,"t":0.20345940959409592},{"cue_index":6,"mode":"matrix_lab","label":"One step right","a1":[1,1],"a2":[1,2],"x":[1,0],"b":null,"note":"The first column shows the chart position (1, 1) of the scan’s horizontal unit step.","gridMorph":1,"showArea":true,"t":0.5198800738007381},{"cue_index":8,"mode":"matrix_lab","label":"One step up","a1":[1,1],"a2":[1,2],"x":[0,1],"b":null,"note":"A vertical step on the scan lands at (1, 2) on the chart. That is the second column.","gridMorph":1,"showArea":true,"t":0.650069188191882},{"cue_index":11,"mode":"matrix_lab","label":"Find the star","a1":[1,1],"a2":[1,2],"x":[3,1],"b":[3,1],"note":"Keep the columns fixed. Can you change the input so that the output reaches (3, 1)?","gridMorph":1,"showArea":true,"t":0.8502767527675278}],"triggers_cold_call":null},{"id":"beat_02","number":2,"chapter_pill":"02 · Undo in order","title":"Which shear touched the position last?","board_formula":"A = VH     H = [[1, 1], [0, 1]]     V = [[1, 0], [1, 1]]     (VH)⁻¹ = H⁻¹V⁻¹","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Forward map","a1":[1,1],"a2":[1,2],"x":[3,1],"b":[3,1],"note":"The calibration applies the horizontal shear H first, then the vertical shear V.","gridMorph":1,"showArea":true,"t":0.0},{"cue_index":1,"mode":"matrix_lab","label":"Slide sideways","a1":[1,0],"a2":[1,1],"x":[3,1],"b":[4,1],"note":"H sends the scratch (3, 1) to (4, 1). Its height stays fixed.","gridMorph":1,"showArea":true,"t":0.06564797794117647},{"cue_index":2,"mode":"matrix_lab","label":"Slide vertically","a1":[1,1],"a2":[0,1],"x":[4,1],"b":[4,5],"note":"V carries (4, 1) to (4, 5). Undo this slide first.","gridMorph":1,"showArea":true,"t":0.1675091911764706},{"cue_index":4,"mode":"matrix_lab","label":"Undo vertical","a1":[1,-1],"a2":[0,1],"x":[3,1],"b":[3,-2],"note":"Start with the chart target. V⁻¹ keeps the first coordinate and undoes the last slide, giving (3, −2).","gridMorph":1,"showArea":true,"t":0.3331801470588235},{"cue_index":7,"mode":"matrix_lab","label":"Undo horizontal","a1":[1,0],"a2":[-1,1],"x":[3,-2],"b":[5,-2],"note":"H⁻¹ uses that restored height to recover the scan address (5, −2).","gridMorph":1,"showArea":true,"t":0.5232996323529412},{"cue_index":10,"mode":"matrix_lab","label":"Check forward","a1":[1,1],"a2":[1,2],"x":[5,-2],"b":[3,1],"note":"The scan point (5, −2) passes through (3, −2) and lands at (3, 1).","gridMorph":1,"showArea":true,"t":0.7799632352941176}],"triggers_cold_call":"cc1"},{"id":"beat_03","number":3,"chapter_pill":"03 · Two blocks","title":"Recover the inverse without a calibration log","board_formula":"[A | I] → [U | V⁻¹] → [I | A⁻¹]     R₂ ← R₂ − R₁     R₁ ← R₁ − R₂","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Start together","a1":[1,1],"a2":[1,2],"x":[1,1],"b":null,"note":"[A | I] has rows [1  1 | 1  0] and [1  2 | 0  1]. Follow the left block on the grid.","gridMorph":1,"showArea":true,"t":0.0},{"cue_index":3,"mode":"matrix_lab","label":"First pivot","a1":[1,1],"a2":[1,2],"x":[1,0],"b":null,"note":"The first column has 1 above 1. Which row edit will clear the lower entry?","gridMorph":1,"showArea":true,"t":0.16899473322647127},{"cue_index":6,"mode":"matrix_lab","label":"Clear below","a1":[1,0],"a2":[1,1],"x":[1,1],"b":null,"note":"After R₂ ← R₂ − R₁, the rows are [1  1 | 1  0] and [0  1 | −1  1].","gridMorph":1,"showArea":true,"t":0.42988321502175403},{"cue_index":9,"mode":"matrix_lab","label":"Clear above","a1":[1,0],"a2":[0,1],"x":[1,0],"b":[1,0],"note":"Apply R₁ ← R₁ − R₂ to both blocks. The left block now fixes the horizontal unit step.","gridMorph":1,"showArea":true,"t":0.6600183192122738},{"cue_index":11,"mode":"matrix_lab","label":"Read both blocks","a1":[1,0],"a2":[0,1],"x":[1,1],"b":[1,1],"note":"After R₁ ← R₁ − R₂, the rows are [1  0 | 2  −1] and [0  1 | −1  1].","gridMorph":1,"showArea":true,"t":0.8564460728188689}],"triggers_cold_call":null},{"id":"beat_04","number":4,"chapter_pill":"04 · Check both axes","title":"Why the right block is the reverse map","board_formula":"EA = I     EI = E = A⁻¹ = [[2, −1], [−1, 1]]     AA⁻¹ = I","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Right block","a1":[2,-1],"a2":[-1,1],"x":[1,0],"b":[2,-1],"note":"On the right, the same row edits turned I into the reverse map. Its first column is (2, −1).","gridMorph":1,"showArea":true,"t":0.0},{"cue_index":2,"mode":"matrix_lab","label":"First column","a1":[1,1],"a2":[1,2],"x":[2,-1],"b":[1,0],"note":"The first column of the right block is (2, −1). The original map sends it one step right.","gridMorph":1,"showArea":true,"t":0.16291111111111112},{"cue_index":6,"mode":"matrix_lab","label":"Second column","a1":[1,1],"a2":[1,2],"x":[-1,1],"b":[0,1],"note":"The second column (−1, 1) maps one step up. These two outputs verify AA⁻¹ = I.","gridMorph":1,"showArea":true,"t":0.4809777777777777},{"cue_index":9,"mode":"matrix_lab","label":"Run the inverse","a1":[2,-1],"a2":[-1,1],"x":[3,1],"b":[5,-2],"note":"The columns now belong to A⁻¹. This time the chart address is the input.","gridMorph":1,"showArea":true,"t":0.7164444444444444},{"cue_index":11,"mode":"matrix_lab","label":"Run the check","a1":[1,1],"a2":[1,2],"x":[5,-2],"b":[3,1],"note":"The original calibration sends the recovered scan address back to the chart target.","gridMorph":1,"showArea":true,"t":0.8761777777777777}],"triggers_cold_call":null},{"id":"beat_05","number":5,"chapter_pill":"05 · Save the factors","title":"Locate another star with the same factors","board_formula":"A = LU     L = [[1, 0], [1, 1]]     U = [[1, 1], [0, 1]]     Ly = b     Ux = y","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Stop early","a1":[1,0],"a2":[1,1],"x":[3,-2],"b":[1,-2],"note":"Clearing below the pivot gives U. Its bottom equation gives the second input first.","gridMorph":1,"showArea":true,"t":0.0},{"cue_index":4,"mode":"matrix_lab","label":"Rebuild A","a1":[1,1],"a2":[0,1],"x":[1,-2],"b":[1,-1],"note":"The multiplier is +1. Putting row 1 back into row 2 gives L. Together LU sends (3, −2) to (1, −1).","gridMorph":1,"showArea":true,"t":0.3124593716143012},{"cue_index":9,"mode":"matrix_lab","label":"Solve down","a1":[1,-1],"a2":[0,1],"x":[1,-1],"b":[1,-2],"note":"For target b = (1, −1), solve Ly = b. Read y₁ = 1, then y₂ = −1 − 1 = −2. The board shows L⁻¹.","gridMorph":1,"showArea":true,"t":0.7325677139761647},{"cue_index":10,"mode":"matrix_lab","label":"Solve up","a1":[1,0],"a2":[-1,1],"x":[1,-2],"b":[3,-2],"note":"Solve Ux = y. Read x₂ = −2, then x₁ = 1 − (−2) = 3. The board shows U⁻¹.","gridMorph":1,"showArea":true,"t":0.8311809317443121},{"cue_index":11,"mode":"matrix_lab","label":"Verify","a1":[1,1],"a2":[1,2],"x":[3,-2],"b":[1,-1],"note":"The recovered point (3, −2) reaches (1, −1) under A.","gridMorph":1,"showArea":true,"t":0.9054821235102924}],"triggers_cold_call":null},{"id":"beat_06","number":6,"chapter_pill":"06 · Three rows","title":"A third detector picks up a mixture","board_formula":"A₃ = [[1, 1, 0], [2, 3, 1], [0, 3, 4]]     R₂ ← R₂ − 2R₁     R₃ ← R₃ − 3R₂     U₃ = [[1, 1, 0], [0, 1, 1], [0, 0, 1]]","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Read the pair","a1":[1,0],"a2":[0,1],"x":[1,3],"b":null,"note":"Three detectors give three equations. Begin with the unchanged top pair (1, 3) from column 2.","gridMorph":1,"showArea":true,"t":0.0},{"cue_index":4,"mode":"matrix_lab","label":"Top and middle","a1":[1,-2],"a2":[0,1],"x":[1,3],"b":[1,1],"note":"Trace column 2 of A₃, initially (1, 3, 3). On rows 1 and 2, R₂ ← R₂ − 2R₁ changes (1, 3) to (1, 1).","gridMorph":1,"showArea":true,"t":0.3358772116819442},{"cue_index":9,"mode":"matrix_lab","label":"Middle and bottom","a1":[1,-3],"a2":[0,1],"x":[1,3],"b":[1,0],"note":"The column is now (1, 1, 3). On rows 2 and 3, R₃ ← R₃ − 3R₂ changes (1, 3) to (1, 0).","gridMorph":1,"showArea":true,"t":0.7117458963973566},{"cue_index":11,"mode":"matrix_lab","label":"Check column 3","a1":[1,-3],"a2":[0,1],"x":[1,4],"b":[1,1],"note":"Column 2 finishes at (1, 1, 0). In column 3, the last pair (1, 4) becomes (1, 1). This leaves a final pivot of 1.","gridMorph":1,"showArea":true,"t":0.8989980814325303}],"triggers_cold_call":null},{"id":"beat_07","number":7,"chapter_pill":"07 · Indirect effects","title":"Track where the top row enters the bottom row","board_formula":"E₃A₃ = U₃     E₃ = [[1, 0, 0], [−2, 1, 0], [6, −3, 1]]     A₃ = L₃U₃     L₃ = E₃⁻¹","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Track a coefficient","a1":[1,0],"a2":[0,1],"x":[1,0],"b":null,"note":"Mark only the original top row. The starting coefficients are (1, 0, 0). Here are the first two.","gridMorph":1,"showArea":true,"t":0.0},{"cue_index":2,"mode":"matrix_lab","label":"Mark row 1","a1":[1,-2],"a2":[0,1],"x":[1,0],"b":[1,-2],"note":"Start with coefficients (1, 0, 0) for the original row 1. The top pair becomes (1, −2). These are coefficients, not detector readings.","gridMorph":1,"showArea":true,"t":0.09867949865711728},{"cue_index":5,"mode":"matrix_lab","label":"Follow the mark","a1":[1,-3],"a2":[0,1],"x":[-2,0],"b":[-2,6],"note":"On the lower pair, 0 − 3·(−2) = 6. That is the combined elimination entry E₃[3, 1].","gridMorph":1,"showArea":true,"t":0.39192032229185314},{"cue_index":7,"mode":"matrix_lab","label":"Restore row 3","a1":[1,3],"a2":[0,1],"x":[-2,6],"b":[-2,0],"note":"Undo the last edit first. The lower pair becomes (−2, 0), clearing the mark in row 3.","gridMorph":1,"showArea":true,"t":0.6244852282900627},{"cue_index":10,"mode":"matrix_lab","label":"Restore row 2","a1":[1,2],"a2":[0,1],"x":[1,-2],"b":[1,0],"note":"Restore the top pair to (1, 0). The original mark is back in row 1 alone.","gridMorph":1,"showArea":true,"t":0.8613921217547001}],"triggers_cold_call":"cc2"},{"id":"beat_08","number":8,"chapter_pill":"08 · Lost direction","title":"What if the chart cannot distinguish two specks?","board_formula":"S = [[1, 1], [1, 1]]     S(3, 1) = S(1, 3) = (4, 4)     S(−2, 2) = (0, 0)","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"First speck","a1":[1,1],"a2":[1,1],"x":[3,1],"b":[4,4],"note":"The scan point (3, 1) now reaches (4, 4). The grid has collapsed onto a line.","gridMorph":1,"showArea":true,"t":0.0},{"cue_index":3,"mode":"matrix_lab","label":"Second speck","a1":[1,1],"a2":[1,1],"x":[1,3],"b":[4,4],"note":"Changing the input to (1, 3) leaves the output at the very same point.","gridMorph":1,"showArea":true,"t":0.23798119964189793},{"cue_index":7,"mode":"matrix_lab","label":"Test the gap","a1":[1,1],"a2":[1,1],"x":[-2,2],"b":[0,0],"note":"The nonzero difference (−2, 2) lands at zero. It lies in the nullspace.","gridMorph":1,"showArea":true,"t":0.5207475380483437},{"cue_index":11,"mode":"matrix_lab","label":"Try the old star","a1":[1,1],"a2":[1,1],"x":[3,1],"b":[3,1],"note":"Both output coordinates must match each other. Can the old target (3, 1) lie on that line?","gridMorph":1,"showArea":true,"t":0.7893688451208594}],"triggers_cold_call":"cc3"},{"id":"beat_09","number":9,"chapter_pill":"09 · Exchange rows","title":"A zero first pivot deserves a second look","board_formula":"B = [[0, 1], [2, 1]]     PB = LU = [[2, 1], [0, 1]]     Pb = (5, 1)     x = (2, 1)","view_mode":"matrix_lab","keyframes":[{"cue_index":0,"mode":"matrix_lab","label":"Read the file","a1":[0,2],"a2":[1,1],"x":[1,1],"b":[1,5],"note":"The first pivot is zero, yet the signed area is −2. The second equation starts with 2 and can go first.","gridMorph":1,"showArea":true,"t":0.0},{"cue_index":4,"mode":"matrix_lab","label":"Swap both sides","a1":[2,0],"a2":[1,1],"x":[1,1],"b":[5,1],"note":"P exchanges the two equations. The target (1, 5) must become (5, 1) too. Here L = I.","gridMorph":1,"showArea":true,"t":0.26048060908874615},{"cue_index":7,"mode":"matrix_lab","label":"Solve upward","a1":[2,0],"a2":[1,1],"x":[2,1],"b":[5,1],"note":"The bottom row gives x₂ = 1. The top row gives 2x₁ + 1 = 5, so x₁ = 2.","gridMorph":1,"showArea":true,"t":0.5218891268141803},{"cue_index":8,"mode":"matrix_lab","label":"Check the scan","a1":[0,2],"a2":[1,1],"x":[2,1],"b":[1,5],"note":"Use the original rows and original target for the check. The scan address (2, 1) reaches (1, 5).","gridMorph":1,"showArea":true,"t":0.6015703069236259},{"cue_index":11,"mode":"matrix_lab","label":"Test the update","a1":[1,1],"a2":[1,2],"x":[3,1],"b":[3,1],"note":"For the original calibration, check whether your code changes the target along with row 2.","gridMorph":1,"showArea":true,"t":0.7846776112300736}],"triggers_cold_call":null}],"coldCalls":[{"id":"cc1","number":1,"badge":"Cold-Call 1 of 3","title":"Locate the second star","question":"The same scan undergoes a horizontal shear followed by a vertical shear. Where on the scan would you look for the chart target (2, 1)? Try the candidate inputs on the forward map.","initial_board":{"a1":[1,1],"a2":[1,2],"x":[2,1],"b":[2,1],"note":"The columns still map scan positions to the chart. Only the target has changed."},"choices":[{"label":"At (1, 0), after undoing the horizontal slide first.","branch":"trap_forward_order"},{"label":"At (3, −1), after undoing the vertical slide first.","branch":"hit"},{"label":"At (2, 1), since both grids have the same origin.","branch":"trap_copy"}],"branches":{"trap_forward_order":{"clip_id":"cc1_trap_forward_order","headline":"The wrong order lands at (1, 1).","board":{"a1":[1,1],"a2":[1,2],"x":[1,0],"b":[2,1],"note":"This candidate reaches the correct height but falls one column short."}},"hit":{"clip_id":"cc1_hit","headline":"The point reaches (2, 1).","board":{"a1":[1,1],"a2":[1,2],"x":[3,-1],"b":[2,1],"note":"Forward check     (3, −1) → (2, −1) → (2, 1)."}},"trap_copy":{"clip_id":"cc1_trap_copy","headline":"The same address lands at (3, 4).","board":{"a1":[1,1],"a2":[1,2],"x":[2,1],"b":[2,1],"note":"The grids share an origin, but their unit steps point in different directions."}}}},{"id":"cc2","number":2,"badge":"Cold-Call 2 of 3","title":"Where does the six go?","question":"We cleared row 2 with twice row 1, then row 3 with three copies of the new row 2. We never cleared row 3 directly with row 1. The combined elimination matrix has 6 in row 3, column 1. What belongs in that spot in the lower factor L₃?","initial_board":{"a1":[1,-3],"a2":[0,1],"x":[-2,0],"b":[-2,6],"note":"These are the lower two coefficients of the original top row during the second elimination step."},"choices":[{"label":"6, because the bottom row picked up that much of the top row.","branch":"trap_copy"},{"label":"−6, because undoing a row operation reverses its sign.","branch":"trap_sign"},{"label":"0, because there was no direct step from row 1 to row 3.","branch":"hit"}],"branches":{"trap_copy":{"clip_id":"cc2_trap_copy","headline":"Six records the indirect effect in E₃.","board":{"a1":[1,3],"a2":[0,1],"x":[-2,6],"b":[-2,0],"note":"The indirect contribution clears when we put the changed middle row back into the bottom row."}},"trap_sign":{"clip_id":"cc2_trap_sign","headline":"Changing signs alone keeps the wrong order.","board":{"a1":[1,2],"a2":[0,1],"x":[1,-2],"b":[1,0],"note":"Restoring row 2 too soon would erase the −2 needed to clear the 6 in row 3."}},"hit":{"clip_id":"cc2_hit","headline":"L₃ = [[1, 0, 0], [2, 1, 0], [0, 3, 1]].","board":{"a1":[1,3],"a2":[0,1],"x":[1,0],"b":[1,3],"note":"Column 2 of U₃ is (1, 1, 0). Restore the lower pair to (1, 3), then the upper pair to (1, 3). The column is (1, 3, 3)."}}}},{"id":"cc3","number":3,"badge":"Cold-Call 3 of 3","title":"Would you trust the match?","question":"The damaged calibration sends (3, 1) to (4, 4). A new chart entry happens to sit exactly at (4, 4). Can the archivist use this match to certify a unique raw address?","initial_board":{"a1":[1,1],"a2":[1,1],"x":[3,1],"b":[4,4],"note":"Change the input while keeping the two columns fixed. Try moving the weights in opposite directions."},"choices":[{"label":"No. Many raw positions share this image, and some chart positions cannot be reached.","branch":"hit"},{"label":"Yes. Hitting this target proves that the map has an inverse.","branch":"trap_hit"},{"label":"No. A singular calibration cannot reach any point except the origin.","branch":"trap_empty"}],"branches":{"hit":{"clip_id":"cc3_hit","headline":"The target is reachable but the address is ambiguous.","board":{"a1":[1,1],"a2":[1,1],"x":[1,3],"b":[4,4],"note":"Every input (3 + t, 1 − t) gives (4, 4)."}},"trap_hit":{"clip_id":"cc3_trap_hit","headline":"Another raw position hits the same mark.","board":{"a1":[1,1],"a2":[1,1],"x":[1,3],"b":[4,4],"note":"The two input weights changed places. The output stayed at (4, 4)."}},"trap_empty":{"clip_id":"cc3_trap_empty","headline":"The surviving line still has reachable points.","board":{"a1":[1,1],"a2":[1,1],"x":[1,0],"b":[1,1],"note":"The point (1, 1) is reachable. Every output stays on the diagonal through it."}}}}],"problemSet":{"id":"pset_archive_locator","title":"Repair the archive locator","max_lines":16,"fn_name":"locateScan","arg_names":["topLeft","topRight","bottomLeft","bottomRight","goalX","goalY"],"prompt":"Map a chart target back to a raw scan point. The first four arguments give a 2×2 matrix in row order, followed by the two target entries. Use elimination. Exchange equations only if the first pivot is zero and the entry below it is nonzero. Apply every row edit to the target too. For a unique solution, give {status: \"ok\", swapped: true or false, multiplier: m, point: [x, y]}. The point gives the raw scan address and m is the signed multiple of the current top row that you subtract from the bottom row. If either pivot is unavailable, give only {status: \"singular\"}, even if some input hits the target. These small exact examples use zero as the pivot test. Run the starter first. Which failures involve a swap?","geometric_hint":"After any exchange, m = bottomLeft / topLeft. The second pivot is bottomRight − m·topRight. Make the same change to goalY using goalX, solve for y, then use the top equation to get x. Check your point against the original rows.","starter_code":"if (topLeft === 0) return {status: \"singular\"};\nconst multiplier = bottomLeft / topLeft;\nconst pivot = bottomRight - multiplier * topRight;\nif (pivot === 0) return {status: \"singular\"};\nconst y = goalY / pivot;\nconst x = (goalX - topRight * y) / topLeft;\nreturn {status: \"ok\", swapped: false, multiplier, point: [x, y]};","unit_cases":[{"id":"case_1_upper","label":"Already triangular","args":[1,1,0,1,-2,1],"expected":{"status":"ok","swapped":false,"multiplier":0,"point":[-3,1]},"board_preview":{"a1":[1,0],"a2":[1,1],"x":[-3,1],"b":[-2,1],"note":"The bottom row gives the height directly. What horizontal input compensates for the slide?"}},{"id":"case_2_archive","label":"The star beside the scratch","args":[1,1,1,2,3,1],"expected":{"status":"ok","swapped":false,"multiplier":1,"point":[5,-2]},"board_preview":{"a1":[1,1],"a2":[1,2],"x":[3,1],"b":[3,1],"note":"The raw address of the scratch misses the target. Apply the first elimination step to the target itself."},"is_planted_mutant":true},{"id":"case_3_sign","label":"A negative fractional multiplier","args":[2,1,-1,1,3,0],"expected":{"status":"ok","swapped":false,"multiplier":-0.5,"point":[1,1]},"board_preview":{"a1":[2,-1],"a2":[1,1],"x":[1,1],"b":[3,0],"note":"The lower left entry is negative. Does your target update use the same sign as the row edit?"}},{"id":"case_4_swap","label":"Zero first pivot with an available exchange","args":[0,1,2,1,1,5],"expected":{"status":"ok","swapped":true,"multiplier":0,"point":[2,1]},"board_preview":{"a1":[0,2],"a2":[1,1],"x":[1,1],"b":[1,5],"note":"The columns span the plane. The top equation must travel with its target entry."},"is_planted_mutant":true},{"id":"case_5_repeated","label":"Reachable point on a collapsed line","args":[1,1,1,1,4,4],"expected":{"status":"singular"},"board_preview":{"a1":[1,1],"a2":[1,1],"x":[3,1],"b":[4,4],"note":"The first address lands on the mark. Check whether a second pivot survives."}},{"id":"case_6_missing","label":"Neither row offers a first pivot","args":[0,1,0,2,3,1],"expected":{"status":"singular"},"board_preview":{"a1":[0,0],"a2":[1,2],"x":[1,1],"b":[3,1],"note":"Only the second input can move the output. Swapping rows cannot supply a missing column."}}]},"oralViva":{"questions":[{"id":"viva_q1_editor","salt":"a7e1ca364cf0016d2dc18b2c8e1b05fb","optionCount":4,"expectedHash":"2de02752d4adf194394a413f6e9befddc235759537b5e0a295450f46c3615091","sealed":["858b5991dd592d65f47257b1195b2e99faa6d3b1a2d9e5a7bf9c42cb1e7574233bbc98525233f32b7ef93f0fa0f431f943d570144e4bb8c482000df56dccedb5f52fe69fa58d8c151541c9caeafaccbd991071d740ed506e8cb2bca75a098f6dc695aeba842f59dd57aa8330de7f0eb91603deba25e59447882c1282d2dcd35c7757b2b14fbcd13f86e2feaaa2cd047e7174ed52","ee8ed13803b3c906473c9438d3d2f2c67eb458f35442ba8c10981836617fe4aca12ecbc336bc4aff7b35c47522f7f14f0416e77b9c4078d40aced45f4384ddc60be35653efde7967960643ba62bb1664b81e673584d1a81a0b5fe471bd875caa7e9be88e8da966fbd122b1126b2919135648b364c6047614c792548578","7e0259c37e70f521c17d9f2d8de8737745bc39f207dcece4999c132647fa488d47eb517191baecc255319e36120bf1ef745b3f1b37e0e263ff75fbb7a3f1561b4a5aa16303cf4c9063180e5d58575325b3d7522811e2360c64ccbac12980601e08282a142f25438268afc3f50d3d6d6bdc1f94ca5f24c90851e950111e1c65df4f001f83dbc7d1d8d9ed00e4063fbe15c211fd9775ed10eb9cbfdbff60e2dc3bb39c95d1c90bfd","2e18844b9d8ab3e17ff76e988f70d3c5e5e9e36c69109e0dfd6fda4fc2b7b09feb01e3453c84264e60632fe325caee9f74b72bfe9b71e97427cc88b40d2c97a8195ffdf90bd9876a614adae64b4a24f6d473e66d5fd8147420da36280fb967a69f45b11d2ae86f0fd263bd3e038d2919d11d63bf7363dd6128962137f00dd2c12a6fcc874e6dd02a2ea73a7398bdb47ac071113edb6166"],"boardPreview":{"a1":[2,0],"a2":[1,1],"x":[1,1],"b":[4,2],"note":"The board shows the editor’s forward map. Test a candidate input on it."}},{"id":"viva_q2_mixer","salt":"e24c13f535a7dac7d7d8e9cf4e19c9ed","optionCount":4,"expectedHash":"0255b4ed5b8a4b3b6bc3a709fdad76fb55877b1d89dce5f45c3580b920ebaf79","sealed":["d391914e1e16ad3759ca3f92fb1a66caa57ecfb55336460851636fd36d3776be4205afe685344d05d5f182596658e3e342274e56d6b059e747570dc5c683d36a92b6c3cfe1b85bc01553046208ee6548e3526ed3221daec501342a0bf72b543dfde4a463e89a0974a6a92f00cb3c45aeee6e4c8d4f446364353125a3e64e807042f25e3b9ca6bc03ba7fb64f0ad8390516fffdaef9467b9a4c8565a27ff23a75b9afdd3743a70573acd87b5703240d97bc4d3a89f007f7aa8e5293965c989c43d91c8f5659e87a","acd88d6d30ada581577fbc1ab3f3933c69454585619458adce925327df84cbc030ce63d03933a6caf1f917995fdba07d1837cb07760fdc2d6eca16ee4b5e183776cfe898201f1b42edda2dce00063ae7766f33ac96d89012b4015482f1d705d4157d33e8d464f9d682ed1c93da1277732d3150f7bb29769db626aadd764ba87bfa4320914b26ec85d34774432a5ac92e305bbb42d777f6745fb291f95216e8d3aa7bb99276b3d5af73","7ee51659aeeca7bff3a8b23789c2613e5496f7ff1ee77bf57d47fcc60e7cd00366b8d85b3148c93138839755ff089157ec0b2f2e7e33bf6849692f40ad7e826cb6b9b1251b081716f32477275424063c65618234393cd117e897788b1b96c678af8cb7dcd6ed80f2857e8e909606cadf761a40f3cd8d28612f8836f698a512eba6fcf08834dfd2b846084019fb2b40613e483c4c95945c18cfd3bf8c223779677c97ee2c","80d6362c50499d3f1ff1f7dbb5d01c4efe1d3e164bccafbf0e9adb769d96cd94bf0db7bb3f15ba9dfac1a5007a39d8fe3a814b64855a7f06b81f0d0282e73caef67f0443ea9111a68e91e565f43e2c491882aa4507f89a0d39324e79b36609da6d5ef483943b567809b117e0efdfe557abcf232734591dabb2056b78e2ba9d7a5a54f349007d14ce361a77d2e2de233ccc092ffda5fc"],"boardPreview":{"a1":[1,-2],"a2":[0,1],"x":[1,-1],"b":[1,-3],"note":"The last edit acts on the coefficients of the original row 1 in rows 2 and 3. Compare its combined effect with the direct multipliers."}},{"id":"viva_q3_swap","salt":"3120fc47bd224a3da43da763a927f557","optionCount":4,"expectedHash":"9f3d34e17ba21b8fffb3ff5db19164134ca358f818ee8a40bf415783e12aab87","sealed":["9ab0f7c765d1bb974908528e5b06cf3ec943aca4ff9f3407ba2df871696bec80f635eec19e4091e6b60e8921404bd655a9cdb23f87c8137084e1f7f9cad2c4c8c0c3c59c4b9587916b3639fa0730ec19dd86e03edf3ccf15ab98ce720dd6530a7418d213374874011670caa3677d4194b3842c5ca33fa97d2fb3f3a281eb6572020c","8b70b5793a5a24d32c5da84565425f2a88ddf7a60a43e1a454a57630d9fc899d85c74738dcb193168c4f93f1d26bef346a2aa484fc4f64d87c1015553b9715000af6f6721b4f6ad681b75375dbcf34746764e2c25327256553c04064245d22fe4d821852513706727d0cc31ac0e681b3ddbd76007b579fe161987ba13b6a40eb675f9ecd","11ffe7f9b4b8bc0c94502e8ada80b3c0f4c9117b092ae7d44066faae807ccaa4a7151926ec6a5652e2488056583c3277a45ad4ed9e86685756794bfef7224122d6ea9f7068c469ac1e0297c8b098fedb04c66d8453a5a00f41619bbdee83338b0e7f58c977124b98db68a6b69b8d49d42bb1eddf96c29d3308706d368c878897b65667ffa2ce2199855955e4f5e55e8a944240773d0b","d2153c8e0feffdcfb61ee0b65e56f97be0769746f7702e127d025f4261c5798fe7f6038e9c535d64fb22c857be39ce2095b44bf7f883de3818e2ce2ca0b000597bff9d3dd2c6f40115479b5ad29a981eadd25df3ea8a17d4d27b8a494719abe5bcecd323e96e2abfd4855a740b648cd7865066df8317b6985d8be5d6fd791ed2d3f9763673"],"boardPreview":{"a1":[0,1],"a2":[2,-1],"x":[1,1],"b":[4,1],"note":"The columns still enclose area. Keep the original target for the final forward check."}}],"rcSalt":"f0b311dd7f9f9d007d6da5bf5a7e5068","rcSealed":"bdd8987bacc2bcc4ee5984fbae8e97bb0babeb3d8deb599c6651bd4a62e3cb824900a4e88fe4dadd033837e88b883375db3cb32219265812712983c6c28dcb170aebaef4e087893ff2a27872ff8792e7e0de31d4846077104bc37035cfd051223a0c6b292309c98ca1f45341fdbaf3e92e3645bd34537674c40b40f0da579c46e3fbc8d59b145392629abd4ad4fca8399dbecf95712e70bb4dcd634f6e6659c27b5aa48209c2f7be60cea23d68263eea9537466803a53ad78f0180d906c0b4ddeef505a70a0dd5f9d907d88badb4ddf14ac359857575dec2c897efd59da9465d52ba2f483732636756ee2b6218a8e0173b7b7f00e6d0983335c7cb8d847dbd9c574d5a3100635f31a2d1f1cafab12594e265c4fe379fb767289008cf5c39511ce7e293c05898dd0f2e7c9fa42e1e5ccc1d2b0eab6f7fda31215f91161acbecbc58556c8e5ae81aec72af09bb6a346a76ae506975ff840a649293731978f8bba804b77c0172f0c578f07349a95dc4670381fd14b20f2b9ff7797b537425080a78b6cf17518dbb7a339feb734e7cceabab3923a7bd207b6b52727d2f18964e2d44b775baba0485cb641ff949dfe112cea667b77cfe3b91300ac4246867b997e60cd4f11c47ba74a5bdce433e813f8044aa012258b418a81a1d3248945efea4a1a866c1ceef9282938a74e8fbd0e45686bd8fd23485eb25cf5acee34efad8a3452b0bce87cc7b8e1ab0bfecc4ccefee7884226f1ba69bb1ef201dbf763fd0922f8f9aff679aa9cfd3f38f5143eef6e6000c05c607e21c524bfef6bf20d411c3741848fa22446d11e02bc450b5e9f242d4cc19c4fc7ad9eb4b28716a6db1c321798527ff6d9bf53add57aada313c8c23aaca83c7b338299cfa8cb0a3d5090701b85b25b2d9a0c709684642e76cbd8b66a12edf3a9a996e783c00b5b3c57d71730b58badb9f745fcdd4ca940256ea406acaa60220849b96062f2ca1031dd0772344b58744d750717ee98d92a9707186f48a876994f012e555e31afe88133c5d2c45eaf1be090c8871b1f290782cac7b56e5ac7b90fc793c017738cbdc725fa3acd65ae52b4863cd08978c78029be33f675a64e2eb637bd5d666d5b3964a7094e475e2f32bfdee9ca6c0d3d9589c93e94b0b250eae79328fde25d0a4acdeb8252a14a6d6623460ed985b867342a5086d141b8326d37677591e33993f517b3ebdca4f9175bfcdb08208a974959198c70aa7504ad02f761e901db6efefa00789"},"audioManifest":{"course_id":"mit-1806-class-04","voice":"charon","voice_style":"Warm, precise, unhurried seminar conversation. Allow a quiet moment for the listener to follow each change on the grid.","provider":"Google AI Studio","model":"gemini-3.8-flash-lite-tts","target_lufs":-16.0,"status":"recorded","timing_source":"audio_manifest","clip_count":18,"lecture_total_duration_s":400.0,"lecture_total_minutes":6.67,"lecture_vtt_file":"lecture.vtt","clips":{"beat_01":{"id":"beat_01","kind":"lecture_beat","title":"The same address picks out a different speck","transcript_sha256":"7dbc7fef6ce97865ccdf2f67125981a85296e85dd41bc0962e1ff69b6422729b","audio_file":"audio/beat_01.m4a","vtt_file":"captions/beat_01.vtt","caption_text":"The archivist has circled a scratch. She wants to know whether a faint star was already visible when this glass plate was exposed. She copied its position from a modern chart straight onto the scan. See where the scratch actually lands on the chart? It misses our target by several rows. Both grids start at the same guide star. Watch a short step to the right on the scan. It lands diagonally on the chart. Now try a step upward. That lands even higher. Those two landing positions give us the columns of the calibration matrix. We can check any speck we like. How do we find a speck when all we have is its destination?","duration_s":43.36,"cues":[{"start":0.02,"end":2.691,"text":"The archivist has circled a scratch."},{"start":2.691,"end":8.822,"text":"She wants to know whether a faint star was already visible when this glass plate was exposed."},{"start":8.822,"end":13.375,"text":"She copied its position from a modern chart straight onto the scan."},{"start":13.375,"end":16.896,"text":"See where the scratch actually lands on the chart?"},{"start":16.896,"end":19.628,"text":"It misses our target by several rows."},{"start":19.628,"end":22.542,"text":"Both grids start at the same guide star."},{"start":22.542,"end":25.698,"text":"Watch a short step to the right on the scan."},{"start":25.698,"end":28.187,"text":"It lands diagonally on the chart."},{"start":28.187,"end":30.008,"text":"Now try a step upward."},{"start":30.008,"end":31.89,"text":"That lands even higher."},{"start":31.89,"end":36.868,"text":"Those two landing positions give us the columns of the calibration matrix."},{"start":36.868,"end":39.235,"text":"We can check any speck we like."},{"start":39.235,"end":43.33,"text":"How do we find a speck when all we have is its destination?"}],"lecture_start_ms":0},"beat_02":{"id":"beat_02","kind":"lecture_beat","title":"Which shear touched the position last?","transcript_sha256":"6ddb0f1a59ff49edf1a0c4c116fa654ace708f8bf1315232b5e55f1877ce151d","audio_file":"audio/beat_02.m4a","vtt_file":"captions/beat_02.vtt","caption_text":"The calibration log gives us a shortcut. First, each horizontal strip slid sideways according to its height. Then each vertical strip slid up or down according to its new horizontal position. These slides are shears. Which measurement survives the last slide? The horizontal position does. It tells us how far to slide vertically back. Now we know the earlier height, so we can reverse the sideways slide. The board has just given us a new patch to inspect. Send that patch through the full calibration. Its image meets the target. The archivist can now check the right place for a star. The geometry alone cannot tell her what made the speck.","duration_s":43.52,"cues":[{"start":0.02,"end":2.857,"text":"The calibration log gives us a shortcut."},{"start":2.857,"end":7.29,"text":"First, each horizontal strip slid sideways according to its height."},{"start":7.29,"end":12.609,"text":"Then each vertical strip slid up or down according to its new horizontal position."},{"start":12.609,"end":14.5,"text":"These slides are shears."},{"start":14.5,"end":17.455,"text":"Which measurement survives the last slide?"},{"start":17.455,"end":19.642,"text":"The horizontal position does."},{"start":19.642,"end":22.774,"text":"It tells us how far to slide vertically back."},{"start":22.774,"end":27.325,"text":"Now we know the earlier height, so we can reverse the sideways slide."},{"start":27.325,"end":30.812,"text":"The board has just given us a new patch to inspect."},{"start":30.812,"end":33.944,"text":"Send that patch through the full calibration."},{"start":33.944,"end":36.013,"text":"Its image meets the target."},{"start":36.013,"end":39.736,"text":"The archivist can now check the right place for a star."},{"start":39.736,"end":43.49,"text":"The geometry alone cannot tell her what made the speck."}],"lecture_start_ms":43360},"beat_03":{"id":"beat_03","kind":"lecture_beat","title":"Recover the inverse without a calibration log","transcript_sha256":"d26e731d2a83410d24a3524a6dd6b57b8bd2594bfc977216dacd55cafa63505d","audio_file":"audio/beat_03.m4a","vtt_file":"captions/beat_03.vtt","caption_text":"Suppose the log went missing. We still measured both columns. Can we recover the reverse map? Put the calibration on the left of a page. Beside it draw the identity, the matrix that leaves every point where it started. The board shows the left block. Use the top row to clear the entry below its pivot. Keep the page intact. Every edit has to go all the way across, through both blocks. Now use the new bottom row to clear the entry above it. That upward step is the extra move in Gauss Jordan elimination. The grid on the left is square again, with both unit steps back in their original places.","duration_s":43.67,"cues":[{"start":0.02,"end":2.388,"text":"Suppose the log went missing."},{"start":2.388,"end":4.884,"text":"We still measured both columns."},{"start":4.884,"end":7.38,"text":"Can we recover the reverse map?"},{"start":7.38,"end":10.58,"text":"Put the calibration on the left of a page."},{"start":10.58,"end":16.277,"text":"Beside it draw the identity, the matrix that leaves every point where it started."},{"start":16.277,"end":18.773,"text":"The board shows the left block."},{"start":18.773,"end":22.55,"text":"Use the top row to clear the entry below its pivot."},{"start":22.55,"end":24.406,"text":"Keep the page intact."},{"start":24.406,"end":28.823,"text":"Every edit has to go all the way across, through both blocks."},{"start":28.823,"end":32.856,"text":"Now use the new bottom row to clear the entry above it."},{"start":32.856,"end":37.401,"text":"That upward step is the extra move in Gauss Jordan elimination."},{"start":37.401,"end":43.64,"text":"The grid on the left is square again, with both unit steps back in their original places."}],"lecture_start_ms":86880},"beat_04":{"id":"beat_04","kind":"lecture_beat","title":"Why the right block is the reverse map","transcript_sha256":"bfdd83a6ed9f7027b00c6d6903229e8fd809864a0c4a086def3f8ee443d2c83e","audio_file":"audio/beat_04.m4a","vtt_file":"captions/beat_04.vtt","caption_text":"The edits on the left undid the calibration. On the right, those very same edits acted on the identity. That leaves a record of the undoing itself. Each column tells us which scan address produces a particular unit step on the chart. Test the first address in the original calibration. Look where it lands. Try the second address. Why do those two tests reach beyond these two stars? Every position on the chart is a combination of those independent steps. A linear map carries the same combination through. Now take the chart address that fooled us earlier. Use the right block on it and check the recovered spot against the original scan.","duration_s":45.0,"cues":[{"start":0.02,"end":3.242,"text":"The edits on the left undid the calibration."},{"start":3.242,"end":7.331,"text":"On the right, those very same edits acted on the identity."},{"start":7.331,"end":10.491,"text":"That leaves a record of the undoing itself."},{"start":10.491,"end":16.253,"text":"Each column tells us which scan address produces a particular unit step on the chart."},{"start":16.253,"end":19.909,"text":"Test the first address in the original calibration."},{"start":19.909,"end":21.644,"text":"Look where it lands."},{"start":21.644,"end":23.565,"text":"Try the second address."},{"start":23.565,"end":27.283,"text":"Why do those two tests reach beyond these two stars?"},{"start":27.283,"end":32.24,"text":"Every position on the chart is a combination of those independent steps."},{"start":32.24,"end":35.834,"text":"A linear map carries the same combination through."},{"start":35.834,"end":39.428,"text":"Now take the chart address that fooled us earlier."},{"start":39.428,"end":44.97,"text":"Use the right block on it and check the recovered spot against the original scan."}],"lecture_start_ms":130550},"beat_05":{"id":"beat_05","kind":"lecture_beat","title":"Locate another star with the same factors","transcript_sha256":"9aea75999c37f4a299f8cfee2c1966d9d5a12073890dcd375f9fb966be98ef82","audio_file":"audio/beat_05.m4a","vtt_file":"captions/beat_05.vtt","caption_text":"The archive has a whole list of stars on this plate. We can process them without building the full inverse. Stop after clearing the entry below the first pivot. The remaining matrix is upper triangular. All entries below the diagonal are clear. What would restore the original bottom row? Put back the copy of the top row that we removed. Save that multiplier in a lower triangular matrix with ones on its diagonal. For our calibration those factors are the two familiar shears. To locate another star, solve the lower system from the top down. Then solve the upper system from the bottom up. We reuse both factors for every new target on this same grid.","duration_s":46.15,"cues":[{"start":0.02,"end":3.76,"text":"The archive has a whole list of stars on this plate."},{"start":3.76,"end":7.625,"text":"We can process them without building the full inverse."},{"start":7.625,"end":11.365,"text":"Stop after clearing the entry below the first pivot."},{"start":11.365,"end":14.42,"text":"The remaining matrix is upper triangular."},{"start":14.42,"end":17.475,"text":"All entries below the diagonal are clear."},{"start":17.475,"end":20.654,"text":"What would restore the original bottom row?"},{"start":20.654,"end":24.207,"text":"Put back the copy of the top row that we removed."},{"start":24.207,"end":29.444,"text":"Save that multiplier in a lower triangular matrix with ones on its diagonal."},{"start":29.444,"end":33.808,"text":"For our calibration those factors are the two familiar shears."},{"start":33.808,"end":38.359,"text":"To locate another star, solve the lower system from the top down."},{"start":38.359,"end":41.788,"text":"Then solve the upper system from the bottom up."},{"start":41.788,"end":46.12,"text":"We reuse both factors for every new target on this same grid."}],"lecture_start_ms":175550},"beat_06":{"id":"beat_06","kind":"lecture_beat","title":"A third detector picks up a mixture","transcript_sha256":"0519f2dbf87ba7613202e6e9d40270bb7b3fde95b4ae4f6afa3860dd20aab1c4","audio_file":"audio/beat_06.m4a","vtt_file":"captions/beat_06.vtt","caption_text":"A new observation uses three detectors. Each detector picks up a mixture of signals. Each row on the page describes one mixture. We want to separate them, so let us save the elimination steps for this larger calibration. The grid can show two readings at a time. Follow the middle column. Start with the top and middle entries. When we clear the first pivot column, the middle reading changes. The bottom row already has a clear first entry, so it stays untouched. Now bring that new middle reading beside the bottom reading. Use the new middle row to clear the entry below the next pivot. Which version of the middle row did the bottom row just encounter?","duration_s":46.91,"cues":[{"start":0.02,"end":2.99,"text":"A new observation uses three detectors."},{"start":2.99,"end":6.276,"text":"Each detector picks up a mixture of signals."},{"start":6.276,"end":9.499,"text":"Each row on the page describes one mixture."},{"start":9.499,"end":15.756,"text":"We want to separate them, so let us save the elimination steps for this larger calibration."},{"start":15.756,"end":18.853,"text":"The grid can show two readings at a time."},{"start":18.853,"end":20.939,"text":"Follow the middle column."},{"start":20.939,"end":23.846,"text":"Start with the top and middle entries."},{"start":23.846,"end":28.459,"text":"When we clear the first pivot column, the middle reading changes."},{"start":28.459,"end":33.388,"text":"The bottom row already has a clear first entry, so it stays untouched."},{"start":33.388,"end":37.685,"text":"Now bring that new middle reading beside the bottom reading."},{"start":37.685,"end":42.172,"text":"Use the new middle row to clear the entry below the next pivot."},{"start":42.172,"end":46.88,"text":"Which version of the middle row did the bottom row just encounter?"}],"lecture_start_ms":221700},"beat_07":{"id":"beat_07","kind":"lecture_beat","title":"Track where the top row enters the bottom row","transcript_sha256":"c26cb201527afcbf74677b0c199ac67416316f75e2e0818ebf22af001e6e8bda","audio_file":"audio/beat_07.m4a","vtt_file":"captions/beat_07.vtt","caption_text":"Change what we track. Mark only the original top row. We will measure its contribution to the other rows as elimination proceeds. At first the middle row has none of that mark. The first edit puts some of it there with a negative sign. The next edit uses this changed middle row, so the mark travels all the way to the bottom. Did we ever use the top row directly on the bottom one? Watch what happens as we undo the edits. Restore the bottom row while the middle row still carries the mark. Only then restore the middle row. This order removes the indirect contribution before it can enter the saved multipliers.","duration_s":44.68,"cues":[{"start":0.02,"end":1.892,"text":"Change what we track."},{"start":1.892,"end":4.409,"text":"Mark only the original top row."},{"start":4.409,"end":9.766,"text":"We will measure its contribution to the other rows as elimination proceeds."},{"start":9.766,"end":13.251,"text":"At first the middle row has none of that mark."},{"start":13.251,"end":17.511,"text":"The first edit puts some of it there with a negative sign."},{"start":17.511,"end":23.836,"text":"The next edit uses this changed middle row, so the mark travels all the way to the bottom."},{"start":23.836,"end":27.902,"text":"Did we ever use the top row directly on the bottom one?"},{"start":27.902,"end":31.0,"text":"Watch what happens as we undo the edits."},{"start":31.0,"end":35.841,"text":"Restore the bottom row while the middle row still carries the mark."},{"start":35.841,"end":38.487,"text":"Only then restore the middle row."},{"start":38.487,"end":44.65,"text":"This order removes the indirect contribution before it can enter the saved multipliers."}],"lecture_start_ms":268610},"beat_08":{"id":"beat_08","kind":"lecture_beat","title":"What if the chart cannot distinguish two specks?","transcript_sha256":"313b5d21bbcd775b3ec124670c15b404b7ec2c60541c66a9191408ccac8293ea","audio_file":"audio/beat_08.m4a","vtt_file":"captions/beat_08.vtt","caption_text":"Back at the archive, a damaged calibration file has duplicated a row. The two column arrows now lie on top of each other. Check the scratch again. Then try the second scan position. Can you see the difference in the chart result? Move from the first speck to the second on the scan. The point on the chart stays still. Try that gap itself as the input. The tip lands at the origin. An inverse would have to tell that movement apart from standing still. What evidence could it use? This is what a singular matrix has lost. Now try our original star. Can any address on the scan reach that point off the line?","duration_s":44.68,"cues":[{"start":0.02,"end":4.884,"text":"Back at the archive, a damaged calibration file has duplicated a row."},{"start":4.884,"end":8.611,"text":"The two column arrows now lie on top of each other."},{"start":8.611,"end":10.633,"text":"Check the scratch again."},{"start":10.633,"end":13.286,"text":"Then try the second scan position."},{"start":13.286,"end":16.761,"text":"Can you see the difference in the chart result?"},{"start":16.761,"end":20.551,"text":"Move from the first speck to the second on the scan."},{"start":20.551,"end":23.267,"text":"The point on the chart stays still."},{"start":23.267,"end":25.857,"text":"Try that gap itself as the input."},{"start":25.857,"end":28.131,"text":"The tip lands at the origin."},{"start":28.131,"end":33.058,"text":"An inverse would have to tell that movement apart from standing still."},{"start":33.058,"end":35.269,"text":"What evidence could it use?"},{"start":35.269,"end":38.301,"text":"This is what a singular matrix has lost."},{"start":38.301,"end":40.449,"text":"Now try our original star."},{"start":40.449,"end":44.65,"text":"Can any address on the scan reach that point off the line?"}],"lecture_start_ms":313290},"beat_09":{"id":"beat_09","kind":"lecture_beat","title":"A zero first pivot deserves a second look","transcript_sha256":"0ab5f03b472a7b69511e46088b6465541bd40d3843e0607cc600ed8d6d3cdd03","audio_file":"audio/beat_09.m4a","vtt_file":"captions/beat_09.vtt","caption_text":"One last file comes in. Its first pivot position holds a zero, but the two arrows still span the plane. Can we rescue this calibration? Look below that zero. The bottom equation can supply it. Exchange the equations and carry their target entries with them. In this example the reordered system is already upper triangular. Start at the bottom and recover the raw position. Put it through the original calibration. The archivist has her check. Now try the locator in the problem set. It rejects this file too early, and it forgets to update the target during elimination. Use the failures to tell those two mistakes apart.","duration_s":42.03,"cues":[{"start":0.02,"end":1.841,"text":"One last file comes in."},{"start":1.841,"end":6.953,"text":"Its first pivot position holds a zero, but the two arrows still span the plane."},{"start":6.953,"end":9.244,"text":"Can we rescue this calibration?"},{"start":9.244,"end":10.948,"text":"Look below that zero."},{"start":10.948,"end":13.416,"text":"The bottom equation can supply it."},{"start":13.416,"end":17.646,"text":"Exchange the equations and carry their target entries with them."},{"start":17.646,"end":21.935,"text":"In this example the reordered system is already upper triangular."},{"start":21.935,"end":25.284,"text":"Start at the bottom and recover the raw position."},{"start":25.284,"end":28.104,"text":"Put it through the original calibration."},{"start":28.104,"end":30.219,"text":"The archivist has her check."},{"start":30.219,"end":32.98,"text":"Now try the locator in the problem set."},{"start":32.98,"end":38.562,"text":"It rejects this file too early, and it forgets to update the target during elimination."},{"start":38.562,"end":42.0,"text":"Use the failures to tell those two mistakes apart."}],"lecture_start_ms":357970},"cc1_trap_forward_order":{"id":"cc1_trap_forward_order","kind":"cold_call:cc1:trap_forward_order","title":"Locate the second star (trap_forward_order)","transcript_sha256":"7e23d20a2d5759a06fd15e095f0602e576ae68159afee838655424ec50c6ebfa","audio_file":"audio/cc1_trap_forward_order.m4a","vtt_file":"captions/cc1_trap_forward_order.vtt","caption_text":"Your first move used the height on the finished chart. Did the vertical slide leave that height alone? Try taking the vertical slide back first. Then use the height you recover.","duration_s":14.91,"cues":[{"start":0.02,"end":4.483,"text":"Your first move used the height on the finished chart."},{"start":4.483,"end":8.442,"text":"Did the vertical slide leave that height alone?"},{"start":8.442,"end":11.97,"text":"Try taking the vertical slide back first."},{"start":11.97,"end":14.88,"text":"Then use the height you recover."}]},"cc1_hit":{"id":"cc1_hit","kind":"cold_call:cc1:hit","title":"Locate the second star (hit)","transcript_sha256":"29d0e4a57e7c0dc78d1d34c1fd45a5d05ab062233fa3aa125b2a34d7b6c2c8ff","audio_file":"audio/cc1_hit.m4a","vtt_file":"captions/cc1_hit.vtt","caption_text":"You recovered the earlier height before undoing the sideways motion. Now follow the scan point forward. Where does it pause between the two slides? That intermediate position checks both halves of your reasoning.","duration_s":15.07,"cues":[{"start":0.02,"end":4.747,"text":"You recovered the earlier height before undoing the sideways motion."},{"start":4.747,"end":7.359,"text":"Now follow the scan point forward."},{"start":7.359,"end":10.531,"text":"Where does it pause between the two slides?"},{"start":10.531,"end":15.04,"text":"That intermediate position checks both halves of your reasoning."}]},"cc1_trap_copy":{"id":"cc1_trap_copy","kind":"cold_call:cc1:trap_copy","title":"Locate the second star (trap_copy)","transcript_sha256":"dd9e813f82c15425559dfb3e446c6a914e1752c86599459df5a636694ae20faf","audio_file":"audio/cc1_trap_copy.m4a","vtt_file":"captions/cc1_trap_copy.vtt","caption_text":"The guide star stays put because the slides both leave the origin fixed. What happens just one step away from it? Try a horizontal step and compare its direction on the two grids.","duration_s":13.06,"cues":[{"start":0.02,"end":5.186,"text":"The guide star stays put because the slides both leave the origin fixed."},{"start":5.186,"end":8.286,"text":"What happens just one step away from it?"},{"start":8.286,"end":13.03,"text":"Try a horizontal step and compare its direction on the two grids."}]},"cc2_trap_copy":{"id":"cc2_trap_copy","kind":"cold_call:cc2:trap_copy","title":"Where does the six go? (trap_copy)","transcript_sha256":"061724f245684d750b68fd081d704767a54e5b92f22c1b3edf877b7faed2dd97","audio_file":"audio/cc2_trap_copy.m4a","vtt_file":"captions/cc2_trap_copy.vtt","caption_text":"That mark travelled through the middle row. To restore the bottom row, use the middle row before you restore it. How much of the mark is still in the bottom row after that move?","duration_s":13.4,"cues":[{"start":0.02,"end":3.434,"text":"That mark travelled through the middle row."},{"start":3.434,"end":8.521,"text":"To restore the bottom row, use the middle row before you restore it."},{"start":8.521,"end":13.37,"text":"How much of the mark is still in the bottom row after that move?"}]},"cc2_trap_sign":{"id":"cc2_trap_sign","kind":"cold_call:cc2:trap_sign","title":"Where does the six go? (trap_sign)","transcript_sha256":"c6e678c140b0b414ebec6c20c00df7d088a68727fda432475cccea51eb0943ab","audio_file":"audio/cc2_trap_sign.m4a","vtt_file":"captions/cc2_trap_sign.vtt","caption_text":"Changing the sign reverses one shear. Here the bottom row also depends on which version of the middle row it sees. Which row must you restore first to keep that version available?","duration_s":14.6,"cues":[{"start":0.02,"end":3.271,"text":"Changing the sign reverses one shear."},{"start":3.271,"end":9.339,"text":"Here the bottom row also depends on which version of the middle row it sees."},{"start":9.339,"end":14.57,"text":"Which row must you restore first to keep that version available?"}]},"cc2_hit":{"id":"cc2_hit","kind":"cold_call:cc2:hit","title":"Where does the six go? (hit)","transcript_sha256":"5ee0014adbc4b52dfae2e06a2de4ac1f938dcec3e7152d5e9aabbbc5fbfa27c9","audio_file":"audio/cc2_hit.m4a","vtt_file":"captions/cc2_hit.vtt","caption_text":"You saved each direct multiplier where it was used. Try rebuilding the middle column from the upper factor. Restore the bottom pair first and the top pair last. Does that recover the detector readings we started with?","duration_s":16.77,"cues":[{"start":0.02,"end":4.023,"text":"You saved each direct multiplier where it was used."},{"start":4.023,"end":8.297,"text":"Try rebuilding the middle column from the upper factor."},{"start":8.297,"end":12.368,"text":"Restore the bottom pair first and the top pair last."},{"start":12.368,"end":16.74,"text":"Does that recover the detector readings we started with?"}]},"cc3_hit":{"id":"cc3_hit","kind":"cold_call:cc3:hit","title":"Would you trust the match? (hit)","transcript_sha256":"49e1312b3e0c33d2883362d0311d7c53840acb50d11eaa350eb4870805619b24","audio_file":"audio/cc3_hit.m4a","vtt_file":"captions/cc3_hit.vtt","caption_text":"The two specks give the same image. Slide along the difference between them. Where does the chart position move? That invisible motion is exactly the information an inverse would need.","duration_s":14.95,"cues":[{"start":0.02,"end":3.022,"text":"The two specks give the same image."},{"start":3.022,"end":6.373,"text":"Slide along the difference between them."},{"start":6.373,"end":9.375,"text":"Where does the chart position move?"},{"start":9.375,"end":14.92,"text":"That invisible motion is exactly the information an inverse would need."}]},"cc3_trap_hit":{"id":"cc3_trap_hit","kind":"cold_call:cc3:trap_hit","title":"Would you trust the match? (trap_hit)","transcript_sha256":"d782f4f512f9ebb5277ddcb0a69039644f2e6fb6d6403324fc2aa302bd41f42c","audio_file":"audio/cc3_trap_hit.m4a","vtt_file":"captions/cc3_trap_hit.vtt","caption_text":"A match proves that we reached the target. Before calling the search complete, exchange the two input weights. Which part of the output distinguishes the new address from the old one?","duration_s":13.36,"cues":[{"start":0.02,"end":3.259,"text":"A match proves that we reached the target."},{"start":3.259,"end":8.118,"text":"Before calling the search complete, exchange the two input weights."},{"start":8.118,"end":13.33,"text":"Which part of the output distinguishes the new address from the old one?"}]},"cc3_trap_empty":{"id":"cc3_trap_empty","kind":"cold_call:cc3:trap_empty","title":"Would you trust the match? (trap_empty)","transcript_sha256":"860c76ddecb5136fe7492717b7810f235a4643bd2e076a4c1853c3cfe6cc5a63","audio_file":"audio/cc3_trap_empty.m4a","vtt_file":"captions/cc3_trap_empty.vtt","caption_text":"Follow the first column on its own. Its tip lies away from the origin. Which other points could you reach by changing just that weight?","duration_s":9.83,"cues":[{"start":0.02,"end":2.69,"text":"Follow the first column on its own."},{"start":2.69,"end":5.298,"text":"Its tip lies away from the origin."},{"start":5.298,"end":9.8,"text":"Which other points could you reach by changing just that weight?"}]}}}};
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
