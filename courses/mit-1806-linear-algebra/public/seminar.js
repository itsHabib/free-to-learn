window.__SEMINAR_CONFIG__ = {"courseId":"mit-1806-class-01","boardMode":"geometry","lectureBeats":[{"id":"beat_01","number":1,"chapter_pill":"01 · Rows vs. Columns","title":"Two Pictures of the Same System","board_formula":"Row Picture: 2x₁ + x₂ = 5,  x₁ + 2x₂ = 4   ⇄   Column Picture: x₁(2, 1) + x₂(1, 2) = (5, 4)","view_mode":"row_to_column","keyframes":[{"t":0.0,"mode":"row_only","a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":true},{"t":0.52,"mode":"row_only","a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":true},{"t":0.68,"mode":"column_intro","a1":[2,1],"a2":[1,2],"x":[0,0],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":false},{"t":1.0,"mode":"column_intro","a1":[2,1],"a2":[1,2],"x":[1,1],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":false}],"triggers_cold_call":null},{"id":"beat_02","number":2,"chapter_pill":"02 · Tip-to-Tail Steering","title":"Worked Example: Walking Tip-to-Tail & Breaking the Grid Habit","board_formula":"Worked Trace (ᵀ writes a vertical column inline): 1·[2, −1]ᵀ + 2·[−1, 2]ᵀ = [0, 3]ᵀ   →   Your Turn: x₁[2, 1]ᵀ + x₂[1, 2]ᵀ = [5, 4]ᵀ","view_mode":"worked_combination","keyframes":[{"t":0.0,"mode":"column_combo","a1":[2,-1],"a2":[-1,2],"x":[0,0],"b":[0,3],"gridMorph":0.0,"showArea":false,"showRowLines":false},{"t":0.32,"mode":"column_combo","a1":[2,-1],"a2":[-1,2],"x":[1,0],"b":[0,3],"gridMorph":0.0,"showArea":false,"showRowLines":false},{"t":0.64,"mode":"column_combo","a1":[2,-1],"a2":[-1,2],"x":[1,2],"b":[0,3],"gridMorph":0.0,"showArea":false,"showRowLines":false},{"t":0.8,"mode":"column_combo","a1":[2,1],"a2":[1,2],"x":[1,1],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":false},{"t":1.0,"mode":"column_combo","a1":[2,1],"a2":[1,2],"x":[1,1],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":false}],"triggers_cold_call":"cc1"},{"id":"beat_03","number":3,"chapter_pill":"03 · Space Warping","title":"A Matrix Warps the Entire Plane at Once","board_formula":"Standard Basis e₁=(1,0), e₂=(0,1)  ──Matrix A──▶  Warped Grid spanned by a₁=(2,1), a₂=(1,2)","view_mode":"grid_warp","keyframes":[{"t":0.0,"mode":"grid_warp","a1":[1,0],"a2":[0,1],"x":[2,1],"b":[5,4],"gridMorph":0.0,"showArea":true,"showRowLines":false},{"t":0.45,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":1.0,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"gridMorph":1.0,"showArea":true,"showRowLines":false}],"triggers_cold_call":null},{"id":"beat_04","number":4,"chapter_pill":"04 · Signed Area & Flip","title":"The Shaded Unit Square: Scale & Handedness","board_formula":"Signed Area (det A) = a₁ₓa₂ᵧ − a₁ᵧa₂ₓ   ·   Counterclockwise (+ Area) vs. Flipped Inside-Out (− Area)","view_mode":"signed_area","keyframes":[{"t":0.0,"mode":"grid_warp","a1":[1,0],"a2":[0,1],"x":[0,0],"b":null,"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":0.35,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[0,0],"b":null,"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":0.72,"mode":"grid_warp","a1":[2,0],"a2":[1,1.5],"x":[0,0],"b":null,"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":1.0,"mode":"grid_warp","a1":[2,0],"a2":[1,1],"x":[0,0],"b":null,"gridMorph":1.0,"showArea":true,"showRowLines":false}],"triggers_cold_call":"cc2"},{"id":"beat_05","number":5,"chapter_pill":"05 · Un-Warping Space","title":"Why Non-Zero Area Means Every Beacon Has One Unique Home","board_formula":"Signed Area ≠ 0  ⟹  Tilted Grid Covers ℝ² Uniquely  ⟹  Inverse A⁻¹ Un-Warps Every Beacon Back Home","view_mode":"invertible_orbit","board_note":"The amber point traces a circle. Each output has one input. Watch the tilted grid straighten with the input held fixed.","keyframes":[{"t":0,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[2,-1],"b":[3,0],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":0.26,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[2,-1],"b":[3,0],"gridMorph":1.0,"showArea":true,"showRowLines":false,"orbit":true},{"t":0.47,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[2,-1],"b":[3,0],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":0.53,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[2,-1],"b":[3,0],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":0.74,"mode":"grid_warp","a1":[1,0],"a2":[0,1],"x":[2,-1],"b":[2,-1],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":1,"mode":"grid_warp","a1":[1,0],"a2":[0,1],"x":[2,-1],"b":[2,-1],"gridMorph":1.0,"showArea":true,"showRowLines":false}],"triggers_cold_call":null},{"id":"beat_06","number":6,"chapter_pill":"06 · Dimensional Collapse","title":"Singular Matrices: When a Sheet Pancakes Onto a Single Track","board_formula":"Collinear Columns (a₂ = k·a₁)  ⟹  Signed Area = 0  ⟹  All Combinations Trapped on One 1D Line","view_mode":"approaching_collapse","beacons_from":0.6,"keyframes":[{"t":0,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[1,1],"b":[6,3],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":0.37,"mode":"grid_warp","a1":[2,1],"a2":[4,2],"x":[1,1],"b":[6,3],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":1,"mode":"grid_warp","a1":[2,1],"a2":[4,2],"x":[1,1],"b":[6,3],"gridMorph":1.0,"showArea":true,"showRowLines":false}],"triggers_cold_call":"cc3"},{"id":"beat_07","number":7,"chapter_pill":"07 · Column & Nullspace","title":"Naming What You Just Saw: Column Space vs. Nullspace","board_formula":"Input Space ℝ²: Nullspace Line { v : Av = 0 }   ──Matrix A──▶   Output Space ℝ²: Column Space Line { Ax }","view_mode":"dual_subspaces","keyframes":[{"t":0.0,"mode":"dual_subspace","a1":[2,1],"a2":[4,2],"x":[2,-1],"b":[0,0],"nullT":0.0},{"t":0.45,"mode":"dual_subspace","a1":[2,1],"a2":[4,2],"x":[3,0],"b":[6,3],"nullT":0.0},{"t":0.75,"mode":"dual_subspace","a1":[2,1],"a2":[4,2],"x":[1,1],"b":[6,3],"nullT":1.0},{"t":1.0,"mode":"dual_subspace","a1":[2,1],"a2":[4,2],"x":[-1,2],"b":[6,3],"nullT":2.0}],"triggers_cold_call":null},{"id":"beat_08","number":8,"chapter_pill":"08 · Stepping to 3D","title":"Three Dimensions & Beyond: Boxes Flattening Into Shadow Planes","board_formula":"3D Independent Columns ⟹ Non-Zero Box Volume (ℝ³)   ·   3rd Column in Plane of First Two ⟹ 2D Shadow Plane","view_mode":"three_d_collapse","keyframes":[{"t":0.0,"mode":"three_d","c3z":2.2,"rot":0.35},{"t":0.45,"mode":"three_d","c3z":2.2,"rot":0.85},{"t":0.78,"mode":"three_d","c3z":0.0,"rot":1.15},{"t":1.0,"mode":"three_d","c3z":0.0,"rot":1.45}],"triggers_cold_call":null},{"id":"beat_09","number":9,"chapter_pill":"09 · Code & Synthesis","title":"The Three Fates of Any System — Ready for Your Six-Line Solver","board_formula":"Nonzero area → one solution. Zero area → test the target against a nonzero column. On the line → infinitely many. Off it → none. Two zero columns reach only the origin.","view_mode":"three_fates_triptych","keyframes":[{"t":0.0,"mode":"triptych","highlightPanel":0},{"t":0.36,"mode":"triptych","highlightPanel":1},{"t":0.7,"mode":"triptych","highlightPanel":2},{"t":1.0,"mode":"triptych","highlightPanel":3}],"triggers_cold_call":null}],"coldCalls":[{"id":"cc1","number":1,"badge":"Cold-Call 1 of 3","title":"The Column Picture vs. The Cartesian Habit","question":"Our blue column is a₁ = [2, 1]ᵀ and our green column is a₂ = [1, 2]ᵀ. Drag the combination tip on the board (or dial x₁ and x₂ below) so x₁a₁ + x₂a₂ lands dead-center on the amber beacon b = [5, 4]ᵀ, then press Commit.","initial_board":{"a1":[2,1],"a2":[1,2],"x":[1,1],"b":[5,4]},"branches":{"trap_cartesian":{"clip_id":"cc1_trap_cartesian","headline":"Cartesian Square-Grid Reflex Detected — Tip Overshot to (14, 13)!"},"trap_swapped":{"clip_id":"cc1_trap_swapped","headline":"Mirror Swap — Tip Landed at (4, 5) Across the Diagonal!"},"miss_general":{"clip_id":"cc1_miss_general","headline":"Off-Beacon — Follow the Dashed Error Gap"},"hit":{"clip_id":"cc1_hit","headline":"Exact Hit — (2, 1) Bridges the Row Picture and Column Picture!"}}},{"id":"cc2","number":2,"badge":"Cold-Call 2 of 3","title":"Matrices as Space Warpers & Negative Signed Area (Orientation Flip)","question":"Blue a₁ = [2, 0]ᵀ is anchored horizontally, and green a₂ starts at [1, 1]ᵀ (signed area = +2.0). Drag the green arrow tip a₂ directly on the chalkboard so the shaded unit square flips inside-out to signed area = −2.0, then press Commit.","initial_board":{"a1":[2,0],"a2":[1,1],"x":[0,0],"b":null},"branches":{"trap_positive":{"clip_id":"cc2_trap_positive","headline":"Area Is +2.0, Yet Orientation Never Flipped!"},"trap_zero":{"clip_id":"cc2_trap_zero","headline":"Boundary Collapse — Signed Area Is 0.0!"},"miss_general":{"clip_id":"cc2_miss_general","headline":"Keep Adjusting Green Tip Toward Signed Area = −2.0"},"hit":{"clip_id":"cc2_hit","headline":"Inside-Out Orientation Flip Verified (Signed Area = −2.0)!","note":"The orientation reverses. The unit square also doubles in area, so a mirror alone would not account for the change."}}},{"id":"cc3","number":3,"badge":"Cold-Call 3 of 3","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider","question":"Step 1: Drag green a₂ (non-zero) onto the dashed line of blue a₁ = (2, 1) (e.g. (4, 2) or (−2, −1)) so 2D space collapses to signed area = 0. Step 2: Test off-line Beacon P (1, 3), then on-line Beacon Q (6, 3) to unlock the Ghost Nullspace Slider (canceling input drift where blue and green steps cancel so the output never moves)!","initial_board":{"a1":[2,1],"a2":[3,2],"x":[1,1],"b":[6,3]},"branches":{"not_collapsed":{"clip_id":"cc3_not_collapsed","headline":"Space Has Not Collapsed Yet — Signed Area Is Non-Zero"},"collapsed_ready":{"clip_id":"cc3_collapsed_ready","headline":"2D Space Collapsed Onto a 1D Line — Now Probe Both Beacons!"},"beacon_p_unreachable":{"clip_id":"cc3_beacon_p_unreachable","headline":"Beacon P (1, 3) Lies Off the Collapsed Column Space — 0 Solutions!"},"beacon_q_nullspace":{"clip_id":"cc3_beacon_q_nullspace","headline":"Beacon Q (6, 3) Unlocked the Ghost Nullspace Fader!"},"hit":{"clip_id":"cc3_hit","headline":"Dimensional Collapse & Nullspace Mastery Complete!"}}}],"problemSet":{"id":"pset_solve2x2","title":"Cumulative Problem-Set Code Bench: Singularity-Safe 2×2 Linear Solver","max_lines":6,"fn_name":"solve2x2","arg_names":["a1x","a1y","a2x","a2y","bx","by"],"prompt":"Complete the body of solve2x2(a1x, a1y, a2x, a2y, bx, by) in at most 6 non-empty lines so it returns { status: \"unique\" | \"none\" | \"infinite\", x1, x2 }. The starter code below divides blindly by signed area — run it first in the isolated 250 ms Blob Worker to see what the planted singular collapse case does!","geometric_hint":"For these exact cases, test whether a1x * a2y − a1y * a2x is zero. If so, choose any nonzero column and test whether it makes zero area with the target. If both columns vanish, only the origin is reachable. Return just the status for a singular case.","starter_code":"const area = a1x * a2y - a1y * a2x;\nconst x1 = (bx * a2y - by * a2x) / area;\nconst x2 = (a1x * by - a1y * bx) / area;\nreturn { status: \"unique\", x1, x2 };","unit_cases":[{"id":"case_1_strang_cols","label":"Cold-Call 1 Columns: a₁=(2,1), a₂=(1,2), b=(5,4)","args":[2,1,1,2,5,4],"expected":{"status":"unique","x1":2,"x2":1}},{"id":"case_2_flipped_area","label":"Cold-Call 2 Inside-Out Flip (area = −2): a₁=(2,0), a₂=(1,−1), b=(3,−1)","args":[2,0,1,-1,3,-1],"expected":{"status":"unique","x1":1,"x2":1}},{"id":"case_3_shear_unit","label":"Horizontal Shear (area = +1): a₁=(1,0), a₂=(2.5,1), b=(6,2)","args":[1,0,2.5,1,6,2],"expected":{"status":"unique","x1":1,"x2":2}},{"id":"case_4_planted_collapse_none","label":"Planted Singular Mutant (Off-Line Beacon P): a₁=(2,1), a₂=(4,2), b=(1,3)","args":[2,1,4,2,1,3],"expected":{"status":"none"},"is_planted_mutant":true},{"id":"case_5_planted_collapse_infinite","label":"Collapsed Column Space (On-Line Beacon Q): a₁=(2,1), a₂=(4,2), b=(6,3)","args":[2,1,4,2,6,3],"expected":{"status":"infinite"},"is_planted_mutant":true},{"id":"case_6_opposite_collinear_none","label":"Opposite-Ray Collapse (Off-Line Beacon): a₁=(−3, 1.5), a₂=(2, −1), b=(2, 1)","args":[-3,1.5,2,-1,2,1],"expected":{"status":"none"}}]},"oralViva":{"questions":[{"id":"viva_q1_shear","salt":"c4eb6e806b1991aac0240dc6f1e99c2e","optionCount":4,"expectedHash":"4deb152ae578c8acefc29a8c00d3612e83646d4cbfb362d54b7be32302ef6f46","sealed":["d8747581511c3a32d5d778fe2b20f9fe3b88594b9c71da7ff2cefebcde92c2113b2d57538dcf60b446931c027118675b510e0acd67133e20fb28c668a321bc7a7adc02da76206a1732406ec0a701709c6e2aece59dee1b8332fb3486611d04a1276cab1f3d6d8bfa07faa996dea3c5bcab5ec91992951b20c4209452d727ef6813d3c7f5942b1a4413d85260a9ee2a6f22bd79e512d60b8107cbbdfde220f5a73860d0683878971bef7017217a7c077c71468973a804e1348485162b6fac90c46663282973ef4f1a5eb243c9ea606e99829fbf3e9e714c54a91549795f45678e05d4369e47340cfa8f683db067a027f680796f414b95de971314bd48bda6a103f375712991e600de0f1098ac8dad974aacc052c4738f3271f6198b092e38b21324a070daae8639e57245518079f5ab5a4fc7b5e374145366ad0d45515315489c4520fc8ac505e52e4936d526bef2b771bccacbbb6e20fd509aa5e567aa077b13f293dc02c1","d41b0b5e72064196649832acc718464f3bd4a581b09a8b94ce517bbdac3748f5caa0d8023463c214c74ad9180626c1aa531498d02c10f98c5fc8c7a90e071a4fe7d274fe3df445ef1f15ba4c8c0b7e5677ed2f5bce785f4ea77e818627b8040e09f7523695aa9b9a589aebef6c5109007cbee331e1aa937eeb577fdaf2196efc57f161204521e6661a7a480e6b2807b20785be06f834b96cfbb8d6016a37db520bad77d3439790776ca1997363b21995f9c00c5b5dce4ad686d3d5b8d04e527b604315c73c145deeacdd511ceb8638d0b3f4e98094c16a8690c7938c4b8305b9c28ac83cf367b370ce4ee70b231ad76e","80a8d0057cccd58d836ed70f9fb6c6baa40b1b9a13901fbd7283cab6000447d9eb7e4bdd44e33566f3b40eac02c4d95816d36a88b6328313d91314805f6bf667510a78db4e40f1f20220ec02850dc2344ccc2a41c92807d51b4784430227eee98dd3c54e6f6e480c873cadff38a5d67cef73dfa38c1b2251790e385b385a8022f7956b1b01f313b615a4d6aac493004b90dad4776fe4605976c29159d7989f044aa642a68bca939508a37cfb","27ea0d23611b31f9b67c156ff3d015d23b797480155eefe89b3124abbd5b5feb6a746717d7529fed250c4aeff7b565633eefd285fcbb704d6ecc33a899fb7e6c1afb40fc788c2ac9a7a378cd94c7fb024257db0f2822df514625e646e70ad13e1ed1424a7420a80db22d5c5c6a0d5d71073491061f2f60e9bca8389cc147b1ae2000261e71b19822df0793c3ac58ef0be992f7c1d901f2f63b2c9f00c5d4c7c5d491a4796558139e3628a220e5f6c4c2811422d6465d48fec895339ac87b64a4209c449373bf3aba178a8796faa0"],"boardPreview":{"a1":[1,0],"a2":[5,1],"x":[-4,1],"b":[1,1]}},{"id":"viva_q2_nullspace","salt":"8914abcee678b89d6cffa55afc5badfd","optionCount":4,"expectedHash":"327cd048266537f70352948a83f85efb228c8cca25aa1531f9f614d024b441e0","sealed":["4e97f64e46c7e7a2c05d45fcb2f6280f70d15fc873cd1d4de9f487b3c4f7373ff2e63c59f7ea0811a4b05554af05695022684b7fef1b695bb7ad7396d048b0378b112546c53792b5d213435215d875eeef330e08966e670d8167c64110fe6fb18110c31d2ca0960df508973352cd128e25d1c4c8cc8a03c1de6f3729f9e5e9d419a7afde64eba7fa264d60e3ba8b611d9bdf4b5071a4b306fbb49361dc7276a9f52d3734dbe77e0c83eef5b5b5d90325398ba86e1e715987b8c762","2dd1a236588e0041b745a117f7d238923efcc0b000daac3dcc81ab547569d203be64e01c0ae4064d06e7f35389a5855ec42ff6d5dca1df1a3e7149badaba1c7a0534b749c3678c94e76f263b7d0f301b25092b924cb382c7988197f818f4f05c1e470f8ad9b46b2bd5aa40a75d1c1de894520bf988278eb6db4c2067b945c11162153ed969caaf4f3771fc2e6e6241fdb8b6114b6c862ea92ed7d7f2eec152d97b6217ecfa1aecd143d906dea47ec3b23b7381cdf74be3a339b77ccc894592caf01893fc7498a3eafb81ec4f334e7f9acc3e1078e68181651f2fa8c553974f958576b63f0656a932fb","03165b9239b5308167c5a1ef12e43cf99f4abaf57da12ccb253ff8b3aa837ad18fb88083e870a43915e8d316985b11e492dac7260d780078eeb97f242309b80b13f2e7e01926026a6235229172ebc4926c786e6e33f69397ad989524fd92af665520760247ebb3fb2f2870ca9ca95909cfdcc226f2ea9d9ff4a127ea944ad8828698039e3fc14afb120f89a6e94b51cb01bce8035c3ccc06dbef36b408144ac3a0af8fbd4dbaeb3bf89a9282f76ed68d5734b91c19c9bb61cdf0a24c58c382a5498596d8ba29266f478a5788118ceeb5c4421517cb4829bdd90f3441479ae6e3098fa26b2b31958f00bf","b2162bbd404ed80e314f39d71ae469216e659d98296017710387ee19d75d52c2fd62fc88519f43f1719d8fb20cd55d94cf3ed79569786d22d39abaa65924d0945e36a9d815c51455310077629cd379349760a1fdb112a6877056867d7027941adddd0084cf6638c497f7d8baaf9b551ac8f8c976023a93cdaebe1a396a6c87e0cf9f8aaa36bd1e2f2aa3c819cedddfcb06f7ea5a03ab34"],"boardPreview":{"a1":[3,-1],"a2":[-6,2],"x":[2,0],"b":[6,-2]}},{"id":"viva_q3_3d_shadow","salt":"3e2be12763559b64a2013c45a3ed6264","optionCount":4,"expectedHash":"99b1c8a36bf3cdca42828cbea66b083b0f113058d12d95a3c91693238283a656","sealed":["709148849f6f2ca83d2aae2271872aedfb22e8375be0b044a173639a77c2808a5197595fc527bd6ea8eb23787941fa9335552dc7b7fd7a08591a043870093e1d57fb1f6ab0b8173c9e5a1aa88fce0a10cdcf4e2f4da749d6f4f98e7c60bd791dceb205156bff0be6740fba9ddd0a57c42b4e98694ef63b1bfada0d67a776aa8aa7713041c4ce0f1753819571eb8a695b2bd38ecbb2189c3fa3b52031f549436e06a2b2f38a1267c2ee38da4340bb58dda08ee2c2a3a439227c85d679b5e95f2a","6bcbf654d59272599576b94acd54640f6dd07a2ff3582b0516ecdf7ca375ff6f244b44f59504bddaade6a047d153c7d061d608f882bb9630db5f5fcc58b2109cd587bc047cfd7e768a903f9d1a1c61456d922e29a2724a93c33889463d35c190b2cdaca94e8c382abf17910d7a01ba20f7aa6a0dd370169f66d7ef57f02d0e568536133c24384042ca68ff078b2afde572161746c45ef3e87631bc9fa93cab5b288861515b1d2566961fd9","d47294149f2bf3b698ebaee72c2e4b507e2ec12f231e52f1ecb4e7adad80edf7194ef9b3275d6ea06d8adfc606c44895e36f42fb51906fac151738c27ccd12e308507e019da88d1acac79facddf041789b53b13953756617c04742d62c6addf3dded6de3a8815a6832c637b056254d74687d7cd96e49b33e51882967782c3d20f327ffa1dd19fcec81f74949b60b724a9f66a8c5d8c3c5cd5576c20719594f4edb887ffbb70df3a0de1c8881bf18755b6683bbad84e6feb329b9b442aec971115407ac26671f99b12beedf70739899b820d85e6a3a2828e13bc29a1c","4c1e2228a5495787d9f5efaca54c581fa75a63c4698181692b2e0c1c90bc2655a039da42b49dacf7841bb16892c22743d99445a95dcf40823c1d6e0f82724f7c45b52938bc3cad9148378d5601e7d57731a7e245c9baa2e0fcb83430c9337cbf97e8d1e3a1499d227f75e416fa5a7cd901749bb8acdf812cd328e1b416148cc71a636d5788d5395f5d44d255c99db9b80eee498393e5f68daede58aa06f5f59afb5f4304ab0c80fcd4f768cc5e342fa9d93c319890e712cbda68965a337ab9c8"],"boardPreview":{"kind":"three_d_collapsed","columns":[[1,0,0],[0,1,0],[2,3,0]],"targets":[[4,5,0],[4,5,1]],"note":"Compare the two targets. Does changing any column weight change the height?"}}],"rcSalt":"11804c1bcf22a350919752a88300c7e1","rcSealed":"181aa3428e12ffadf92b9e9ebda0988efb1fc345cf464929cd88ee8182d8287751e4dd08cfec0070ebc4d7537dfefa786997b08148bdf8e4d09eb3c10ff90f10e8f236b011c6acce5890deca2e86e7dfdbee54d0672373bb13d2863fe0b7ddfbcb50b0ee4d9fa6b9b21b892ba08981e1d0f7bb48433073c7267c30ff8235248656e540af6c0536b87ed9d9d8d49699747a996c160ea086fc072623255b1b3c5ac73a633b7364f9b3f5b4deccaf903bb9cf78f0201b766c2d2dbbc6e29109ca5825cf95d245b08de36cd6055833491fe58f96770a656c28be31acc0918d5462eec9768ae24ad552b7921ee08ec9ec043071a4cc575647cabc571ca2e3cc0bfb093752659a2823a62e8d03b6765dad8b2365544fd2a2808509bbcbf7c94729a15eb64a5566e427bb5a0a03fc81417fb9125ab1677b19589c47a9a1147b5ab6f86fa610d17fada0c75902fbf9305e0e4bb5fa7333b6938d9c60ebc3f0776f136c70259292652fc51d5bdb39bbf283653be858e66a72a1f80b515ec778a44ade4e574408a07f27c9f126a65d43383ed15a52d9df5c634a0b3a7c5a49f639cef5002b31932b6553ef06b87791e762817ac77762ad3f2fefda2c7f2a761dbbbf23618b585a7ab1dda2e9222d3837f76685ff6ef9c7df6367e2a6ca984a5a0c31af956068e10686f968865ac969adbb9394c31e83c7bf4743bc63b33305b7433a8c98e3d36fb63e92debd1e5d1ad88fa728f7456015adc188fbf5f895c9ddda8e5bfbe2f6e411132054f2468536e2988fdd25feb3dd78140a685605a8edbc52593915d2a3b5eea4ee166ca28a0dc02d10792a9b8fffafd8e7d4e2dc02bbfda58d3af242fca272c56c880a696fa2f118f10ffebac64b24d3e99860901f5b64ec95c46ece659380fd6ece2c01abdb7ac1bf976b1fd57d5a894e545ab6dabdfa555e4ab4334e803a467ff94068135b4f03fda56ab90c3ffbf57a7b2ab0771ac92a6def7fd4b574263cce24b83742d265b1f511e8a897add9d37444cea35320e2ec6c50b854ee7916e6151a18bd2e2689ce1b394581d272c548e867de572a24c3ebec23b7bcf9382ba3269cd1f11a483e62448c65de293da7adf04d5f80052ee1c01de103ccec27a11b212254210762f2648ac85fd0f84b6cddd4f0c5713618968814c4cd065817eea6d2da89fadf71d0cdc74b2ab0029e6c2a45267a189b02e56ad02adbb9e84bf1700aef486bed645ea1bfc2d306bae2cac016bc6eda272032aef1040b3b757027e0190c5cd1051d2b38727184614f520a925253f135860a3ba7ded4d8a5cadc61ef20e237fe59b709a0873bc21416d82b6161a05c91a34806b3588b7b0267b1798b1be1163967b00e069730353d02489200cdcf30f06c891f26262f75aab9159ec4489be26ea93cf2072330bf66d96cf6ef29274c74ef130abdffda5f4072338ae324d81b27e784fb932484bf2cda5980b7471a58c5eb8a9b1051ce3825ebd91da88b01d81b1a62c054270c7576815518abb606ee5ebfa9e0c81a49"},"audioManifest":{"course_id":"mit-1806-class-01","voice":"charon","voice_style":"warm, thoughtful, unhurried seminar conversation at a chalkboard, clear natural pauses, gently curious and encouraging","provider":"Google AI Studio","model":"gemini-3.8-flash-tts","target_lufs":-16.0,"status":"recorded","timing_source":"audio_manifest","clip_count":22,"lecture_total_duration_s":546.01,"lecture_total_minutes":9.1,"lecture_vtt_file":"lecture.vtt","clips":{"beat_01":{"id":"beat_01","kind":"lecture_beat","title":"Two Pictures of the Same System","transcript_sha256":"ed22ba397954c041862f3312ebe8a7ec260e88a94a95706a43cdd821d07d1e14","audio_file":"audio/beat_01.m4a","vtt_file":"captions/beat_01.vtt","caption_text":"Welcome to our first chalkboard seminar in linear algebra. Whenever engineers meet a system of linear equations, almost everyone reaches for an old schoolhouse reflex: draw one straight line for the first rule, draw a second straight line for the second rule, and squint to see where they cross. Gilbert Strang calls that the row picture. In two dimensions, two crossing lines look friendly enough. Yet step up to three dimensions and you are already juggling intersecting planes; step up to nine or a thousand dimensions in a flight controller or neural model, and slicing hyperplanes goes completely dark in your head. Now watch the board shift to the column picture. Instead of slicing space with lines, we read our matrix vertically as two physical arrows sprouting from the origin — one cobalt blue, one emerald green — and we ask how to steer with them to reach that glowing amber beacon.","duration_s":64.67,"cues":[{"start":0.02,"end":4.451,"text":"Welcome to our first chalkboard seminar in linear algebra."},{"start":4.451,"end":11.971,"text":"Whenever engineers meet a system of linear equations, almost everyone reaches for an old schoolhouse reflex:"},{"start":11.971,"end":18.35,"text":"draw one straight line for the first rule, draw a second straight line for the second rule,"},{"start":18.35,"end":21.237,"text":"and squint to see where they cross."},{"start":21.237,"end":24.594,"text":"Gilbert Strang calls that the row picture."},{"start":24.594,"end":29.092,"text":"In two dimensions, two crossing lines look friendly enough."},{"start":29.092,"end":34.799,"text":"Yet step up to three dimensions and you are already juggling intersecting planes;"},{"start":34.799,"end":40.439,"text":"step up to nine or a thousand dimensions in a flight controller or neural model,"},{"start":40.439,"end":44.87,"text":"and slicing hyperplanes goes completely dark in your head."},{"start":44.87,"end":48.63,"text":"Now watch the board shift to the column picture."},{"start":48.63,"end":51.316,"text":"Instead of slicing space with lines,"},{"start":51.316,"end":58.097,"text":"we read our matrix vertically as two physical arrows sprouting from the origin — one cobalt blue,"},{"start":58.097,"end":64.64,"text":"one emerald green — and we ask how to steer with them to reach that glowing amber beacon."}],"lecture_start_ms":0},"beat_02":{"id":"beat_02","kind":"lecture_beat","title":"Worked Example: Walking Tip-to-Tail & Breaking the Grid Habit","transcript_sha256":"f1b674c578c3be9596c5e4f06c953f59842652b051637932354714585c1cea99","audio_file":"audio/beat_02.m4a","vtt_file":"captions/beat_02.vtt","caption_text":"Before you take the chalk, watch one concrete combination assemble itself step by step — Gilbert Strang's opening board example. Suppose our blue arrow steps two units east and one unit south, while our green arrow steps one unit west and two units north, and our amber beacon waits three units straight north of the origin. Watch what happens when we take one single blue step, and then hook two green steps head-to-tail right onto the blue tip. The eastward drift cancels the westward drift cleanly, carrying us straight onto the beacon! That operation — scaling column arrows and hooking them tip to tail — is a linear combination, the heartbeat of this entire course. Notice you can pause me anytime simply by touching an arrow tip on the board. Now I have reset our blue and green arrows for our first cold-call. Step up and dial the exact combination that lands on our new amber beacon.","duration_s":61.53,"cues":[{"start":0.02,"end":5.885,"text":"Before you take the chalk, watch one concrete combination assemble itself step by step —"},{"start":5.885,"end":8.881,"text":"Gilbert Strang's opening board example."},{"start":8.881,"end":13.151,"text":"Suppose our blue arrow steps two units east and one unit south,"},{"start":13.151,"end":17.359,"text":"while our green arrow steps one unit west and two units north,"},{"start":17.359,"end":22.203,"text":"and our amber beacon waits three units straight north of the origin."},{"start":22.203,"end":25.837,"text":"Watch what happens when we take one single blue step,"},{"start":25.837,"end":30.618,"text":"and then hook two green steps head-to-tail right onto the blue tip."},{"start":30.618,"end":36.992,"text":"The eastward drift cancels the westward drift cleanly, carrying us straight onto the beacon!"},{"start":36.992,"end":43.239,"text":"That operation — scaling column arrows and hooking them tip to tail — is a linear combination,"},{"start":43.239,"end":46.044,"text":"the heartbeat of this entire course."},{"start":46.044,"end":51.462,"text":"Notice you can pause me anytime simply by touching an arrow tip on the board."},{"start":51.462,"end":56.243,"text":"Now I have reset our blue and green arrows for our first cold-call."},{"start":56.243,"end":61.5,"text":"Step up and dial the exact combination that lands on our new amber beacon."}],"lecture_start_ms":64670},"beat_03":{"id":"beat_03","kind":"lecture_beat","title":"A Matrix Warps the Entire Plane at Once","transcript_sha256":"8590af72daf99af2acf396fad79beccdde993c4cb89c15deee6f1aa4e9552ca8","audio_file":"audio/beat_03.m4a","vtt_file":"captions/beat_03.vtt","caption_text":"Look back at what your two multipliers really meant. On an ordinary sheet of graph paper, walking two steps east and one step north lands on coordinates two and one because your two unit grid arrows follow the horizontal and vertical axes. Now watch the whole sheet of paper transform at once as our matrix grabs those two unit arrows and stretches them into our blue and green columns. Every straight line on the paper stays straight. Parallel lines remain parallel and evenly spaced, and the origin stays bolted to the floor. Yet the entire coordinate grid just sheared into a lattice of tilted diamonds! Multiplying a matrix by any input pair simply reads off that same grid address on the warped sheet. Go ahead and tug either arrow tip on the canvas whenever you want to feel the entire grid flex under your hand.","duration_s":56.09,"cues":[{"start":0.02,"end":3.848,"text":"Look back at what your two multipliers really meant."},{"start":3.848,"end":6.399,"text":"On an ordinary sheet of graph paper,"},{"start":6.399,"end":16.415,"text":"walking two steps east and one step north lands on coordinates two and one because your two unit grid arrows follow the horizontal and vertical axes."},{"start":16.415,"end":26.239,"text":"Now watch the whole sheet of paper transform at once as our matrix grabs those two unit arrows and stretches them into our blue and green columns."},{"start":26.239,"end":29.811,"text":"Every straight line on the paper stays straight."},{"start":29.811,"end":36.127,"text":"Parallel lines remain parallel and evenly spaced, and the origin stays bolted to the floor."},{"start":36.127,"end":41.613,"text":"Yet the entire coordinate grid just sheared into a lattice of tilted diamonds!"},{"start":41.613,"end":48.439,"text":"Multiplying a matrix by any input pair simply reads off that same grid address on the warped sheet."},{"start":48.439,"end":56.06,"text":"Go ahead and tug either arrow tip on the canvas whenever you want to feel the entire grid flex under your hand."}],"lecture_start_ms":126200},"beat_04":{"id":"beat_04","kind":"lecture_beat","title":"The Shaded Unit Square: Scale & Handedness","transcript_sha256":"21705e0603a24cac7052798394118abdd33b125a6bac0a4be33cce254e8c80ca","audio_file":"audio/beat_04.m4a","vtt_file":"captions/beat_04.vtt","caption_text":"Once you see a matrix warping the whole sheet, one single geometric measurement tells you almost everything about how that transformation behaves. Focus on the single unit square tucked next to the origin before the warp. As our matrix stretches the plane, that little square balloons into a shaded parallelogram framed by our blue and green arrows. Every other region anywhere on the board scales its area by that exact same factor! In textbooks, this area scaling factor is called the determinant, often taught as a dry cross-multiplication recipe. Here on the board, notice it carries a sign too — positive or negative — tracking handedness. Start with green sitting counterclockwise from blue: signed area is positive. Sweep green closer to blue and area shrinks. What if green crosses clockwise past blue, turning the sheet face-down like flipping a clear map over on glass? Try it yourself in Cold-Call Two.","duration_s":63.49,"cues":[{"start":0.02,"end":3.213,"text":"Once you see a matrix warping the whole sheet,"},{"start":3.213,"end":10.046,"text":"one single geometric measurement tells you almost everything about how that transformation behaves."},{"start":10.046,"end":15.282,"text":"Focus on the single unit square tucked next to the origin before the warp."},{"start":15.282,"end":17.708,"text":"As our matrix stretches the plane,"},{"start":17.708,"end":24.094,"text":"that little square balloons into a shaded parallelogram framed by our blue and green arrows."},{"start":24.094,"end":29.905,"text":"Every other region anywhere on the board scales its area by that exact same factor!"},{"start":29.905,"end":34.311,"text":"In textbooks, this area scaling factor is called the determinant,"},{"start":34.311,"end":38.015,"text":"often taught as a dry cross-multiplication recipe."},{"start":38.015,"end":44.464,"text":"Here on the board, notice it carries a sign too — positive or negative — tracking handedness."},{"start":44.464,"end":49.892,"text":"Start with green sitting counterclockwise from blue: signed area is positive."},{"start":49.892,"end":53.213,"text":"Sweep green closer to blue and area shrinks."},{"start":53.213,"end":60.812,"text":"What if green crosses clockwise past blue, turning the sheet face-down like flipping a clear map over on glass?"},{"start":60.812,"end":63.46,"text":"Try it yourself in Cold-Call Two."}],"lecture_start_ms":182290},"beat_05":{"id":"beat_05","kind":"lecture_beat","title":"Why Non-Zero Area Means Every Beacon Has One Unique Home","transcript_sha256":"ea7bcc2154b824fbdf25798d3842ba85d838f7717d1377ad21243271696c982c","audio_file":"audio/beat_05.m4a","vtt_file":"captions/beat_05.vtt","caption_text":"Whether signed area came out positive three or negative two, notice what stayed intact across the entire chalkboard: our tilted grid lines still tile the whole two-dimensional plane without folding two points onto the same spot. Watch our amber target beacon sweep in a wide circle around the origin. Wherever that beacon roams, it sits on one — and only one — diamond grid address. Even better, because no two input points collided, we can run the movie backward! That reverse transformation — un-stretching or un-flipping the warped diamonds back into crisp unit squares — is all an inverse matrix ever does. Which brings us to the edge of the cliff. If positive area tiles the plane upright, and negative area tiles the plane flipped face-down, what happens at the exact boundary in between, when signed area drops to zero?","duration_s":59.58,"cues":[{"start":0.02,"end":4.308,"text":"Whether signed area came out positive three or negative two,"},{"start":4.308,"end":8.262,"text":"notice what stayed intact across the entire chalkboard:"},{"start":8.262,"end":16.235,"text":"our tilted grid lines still tile the whole two-dimensional plane without folding two points onto the same spot."},{"start":16.235,"end":21.528,"text":"Watch our amber target beacon sweep in a wide circle around the origin."},{"start":21.528,"end":27.492,"text":"Wherever that beacon roams, it sits on one — and only one — diamond grid address."},{"start":27.492,"end":33.455,"text":"Even better, because no two input points collided, we can run the movie backward!"},{"start":33.455,"end":41.027,"text":"That reverse transformation — un-stretching or un-flipping the warped diamonds back into crisp unit squares —"},{"start":41.027,"end":43.908,"text":"is all an inverse matrix ever does."},{"start":43.908,"end":47.191,"text":"Which brings us to the edge of the cliff."},{"start":47.191,"end":53.758,"text":"If positive area tiles the plane upright, and negative area tiles the plane flipped face-down,"},{"start":53.758,"end":59.55,"text":"what happens at the exact boundary in between, when signed area drops to zero?"}],"lecture_start_ms":245780},"beat_06":{"id":"beat_06","kind":"lecture_beat","title":"Singular Matrices: When a Sheet Pancakes Onto a Single Track","transcript_sha256":"91a89df4e6954f379212295bedf26b0f9f5d0c449e041266b7d1d5114ea0652c","audio_file":"audio/beat_06.m4a","vtt_file":"captions/beat_06.vtt","caption_text":"Watch the diamonds narrow as our green second-column arrow swings closer and closer toward the line of our blue first-column arrow. In mechanical engineering, this is the onset of gimbal lock in a spacecraft mount or a robot wrist: two steering axes swinging into the exact same direction. The instant green lands on blue's line, green stops offering any independent sideways push at all. Every combination of blue and green can only slide back and forth along that single tilted track! Look at the two test beacons waiting on the board right now: Beacon P floating off to the upper left of the blue track, and Beacon Q resting right along the blue track. In Cold-Call Three, pull the green arrow onto the blue line to collapse space, test both beacons, and slide the hidden canceling-drift fader.","duration_s":58.3,"cues":[{"start":0.02,"end":9.552,"text":"Watch the diamonds narrow as our green second-column arrow swings closer and closer toward the line of our blue first-column arrow."},{"start":9.552,"end":16.615,"text":"In mechanical engineering, this is the onset of gimbal lock in a spacecraft mount or a robot wrist:"},{"start":16.615,"end":21.072,"text":"two steering axes swinging into the exact same direction."},{"start":21.072,"end":28.341,"text":"The instant green lands on blue's line, green stops offering any independent sideways push at all."},{"start":28.341,"end":35.542,"text":"Every combination of blue and green can only slide back and forth along that single tilted track!"},{"start":35.542,"end":39.931,"text":"Look at the two test beacons waiting on the board right now:"},{"start":39.931,"end":47.817,"text":"Beacon P floating off to the upper left of the blue track, and Beacon Q resting right along the blue track."},{"start":47.817,"end":54.743,"text":"In Cold-Call Three, pull the green arrow onto the blue line to collapse space, test both beacons,"},{"start":54.743,"end":58.27,"text":"and slide the hidden canceling-drift fader."}],"lecture_start_ms":305360},"beat_07":{"id":"beat_07","kind":"lecture_beat","title":"Naming What You Just Saw: Column Space vs. Nullspace","transcript_sha256":"a1abc9eefcfdee00c42ea241204cac31fdf6ae744e52753ee4df912510b6f849","audio_file":"audio/beat_07.m4a","vtt_file":"captions/beat_07.vtt","caption_text":"What you just felt under that slider normally waits until week three of a university course, yet you already hold the whole picture in your hands. Look at the split chalkboard now: input space on the left, output space on the right. On the right lives the column space — every target beacon your column arrows can genuinely reach. When area was non-zero, column space filled the entire board; when area hit zero, column space collapsed into that single tilted line. Now look on the left in crimson: mathematicians call that canceling drift direction the nullspace. Whenever an entire sheet crushes down onto one line, a whole canceling family of input directions must crush straight into the origin! Any vector on that crimson nullspace line produces zero movement at the output. Add any multiple of that stealth drift to a working solution, and your output tip stays frozen like a statue.","duration_s":59.18,"cues":[{"start":0.02,"end":5.961,"text":"What you just felt under that slider normally waits until week three of a university course,"},{"start":5.961,"end":9.736,"text":"yet you already hold the whole picture in your hands."},{"start":9.736,"end":15.491,"text":"Look at the split chalkboard now: input space on the left, output space on the right."},{"start":15.491,"end":21.989,"text":"On the right lives the column space — every target beacon your column arrows can genuinely reach."},{"start":21.989,"end":27.249,"text":"When area was non-zero, column space filled the entire board; when area hit zero,"},{"start":27.249,"end":30.962,"text":"column space collapsed into that single tilted line."},{"start":30.962,"end":37.522,"text":"Now look on the left in crimson: mathematicians call that canceling drift direction the nullspace."},{"start":37.522,"end":40.988,"text":"Whenever an entire sheet crushes down onto one line,"},{"start":40.988,"end":46.495,"text":"a whole canceling family of input directions must crush straight into the origin!"},{"start":46.495,"end":51.879,"text":"Any vector on that crimson nullspace line produces zero movement at the output."},{"start":51.879,"end":59.15,"text":"Add any multiple of that stealth drift to a working solution, and your output tip stays frozen like a statue."}],"lecture_start_ms":363660},"beat_08":{"id":"beat_08","kind":"lecture_beat","title":"Three Dimensions & Beyond: Boxes Flattening Into Shadow Planes","transcript_sha256":"ddd95d698b175d77e7ccba47aa87cd2af247f9fde4730684e7ef32b30b42eca5","audio_file":"audio/beat_08.m4a","vtt_file":"captions/beat_08.vtt","caption_text":"Now step back and watch how effortlessly your two-dimensional intuition scales up into three dimensions and beyond — the climax of Gilbert Strang's opening lecture. Here on the board sit three column arrows in three-dimensional space. When each arrow brings a genuinely fresh direction, together they frame a solid slanted box with real volume, and their combinations reach every single beacon anywhere in the room. Now watch the third arrow sink down until it lies flat inside the tabletop plane already spanned by the first two arrows — for instance, when the third column is simply a combination of the first two. Instantly, the box's volume vanishes! All of three-dimensional space pancakes onto a flat two-dimensional shadow sheet. Any beacon floating above or below that tabletop has zero solutions, while every beacon resting on the tabletop inherits an infinite line of nullspace drift.","duration_s":65.52,"cues":[{"start":0.02,"end":8.234,"text":"Now step back and watch how effortlessly your two-dimensional intuition scales up into three dimensions and beyond —"},{"start":8.234,"end":11.999,"text":"the climax of Gilbert Strang's opening lecture."},{"start":11.999,"end":17.27,"text":"Here on the board sit three column arrows in three-dimensional space."},{"start":17.27,"end":25.005,"text":"When each arrow brings a genuinely fresh direction, together they frame a solid slanted box with real volume,"},{"start":25.005,"end":30.344,"text":"and their combinations reach every single beacon anywhere in the room."},{"start":30.344,"end":38.969,"text":"Now watch the third arrow sink down until it lies flat inside the tabletop plane already spanned by the first two arrows —"},{"start":38.969,"end":44.788,"text":"for instance, when the third column is simply a combination of the first two."},{"start":44.788,"end":47.868,"text":"Instantly, the box's volume vanishes!"},{"start":47.868,"end":53.96,"text":"All of three-dimensional space pancakes onto a flat two-dimensional shadow sheet."},{"start":53.96,"end":58.889,"text":"Any beacon floating above or below that tabletop has zero solutions,"},{"start":58.889,"end":65.49,"text":"while every beacon resting on the tabletop inherits an infinite line of nullspace drift."}],"lecture_start_ms":422840},"beat_09":{"id":"beat_09","kind":"lecture_beat","title":"The Three Fates of Any System — Ready for Your Six-Line Solver","transcript_sha256":"85dd393f0e701472f8e4336d868ccf25e41750dc89e6cb4bd336bf280116713e","audio_file":"audio/beat_09.m4a","vtt_file":"captions/beat_09.vtt","caption_text":"Look at the three fates summarized across our chalkboard — every case a linear solver will ever face. First: when the signed area between our two column arrows is non-zero, the warped grid covers the entire plane and every beacon has one unique solution. Second: when signed area vanishes to zero, both columns lie on one track. How do we test in code whether our target beacon also rests on that exact track? By checking the signed area between a column arrow and the beacon itself! If the beacon forms non-zero area with the column track, it floats off the line — zero solutions. If that area is also zero, the beacon sits right on the collapsed track — unlocking infinitely many solutions along the nullspace! Scroll down to the Problem-Set Code Bench to build that exact guard in six lines, then step into your Oral Chalkboard Viva.","duration_s":57.65,"cues":[{"start":0.02,"end":6.977,"text":"Look at the three fates summarized across our chalkboard — every case a linear solver will ever face."},{"start":6.977,"end":11.7,"text":"First: when the signed area between our two column arrows is non-zero,"},{"start":11.7,"end":17.38,"text":"the warped grid covers the entire plane and every beacon has one unique solution."},{"start":17.38,"end":22.55,"text":"Second: when signed area vanishes to zero, both columns lie on one track."},{"start":22.55,"end":28.167,"text":"How do we test in code whether our target beacon also rests on that exact track?"},{"start":28.167,"end":33.337,"text":"By checking the signed area between a column arrow and the beacon itself!"},{"start":33.337,"end":40.038,"text":"If the beacon forms non-zero area with the column track, it floats off the line — zero solutions."},{"start":40.038,"end":44.953,"text":"If that area is also zero, the beacon sits right on the collapsed track —"},{"start":44.953,"end":49.037,"text":"unlocking infinitely many solutions along the nullspace!"},{"start":49.037,"end":54.463,"text":"Scroll down to the Problem-Set Code Bench to build that exact guard in six lines,"},{"start":54.463,"end":57.62,"text":"then step into your Oral Chalkboard Viva."}],"lecture_start_ms":488360},"cc1_trap_cartesian":{"id":"cc1_trap_cartesian","kind":"cold_call:cc1:trap_cartesian","title":"The Column Picture vs. The Cartesian Habit (trap_cartesian)","transcript_sha256":"9c99f273be7c19664b7b5a83fd5ab792be26bab49ec844c11200ba67ccca94f7","audio_file":"audio/cc1_trap_cartesian.m4a","vtt_file":"captions/cc1_trap_cartesian.vtt","caption_text":"Aha — look how far past the beacon our tip just flew! Dialing five and four is our old square-grid reflex, from when basis arrows had length one along the axes. Here each blue step already carries you two units east and one north. Pull both multipliers down and watch where two blue steps land first.","duration_s":24.58,"cues":[{"start":0.02,"end":4.563,"text":"Aha — look how far past the beacon our tip just flew!"},{"start":4.563,"end":13.052,"text":"Dialing five and four is our old square-grid reflex, from when basis arrows had length one along the axes."},{"start":13.052,"end":18.786,"text":"Here each blue step already carries you two units east and one north."},{"start":18.786,"end":24.55,"text":"Pull both multipliers down and watch where two blue steps land first."}]},"cc1_trap_swapped":{"id":"cc1_trap_swapped","kind":"cold_call:cc1:trap_swapped","title":"The Column Picture vs. The Cartesian Habit (trap_swapped)","transcript_sha256":"9b0eecdc37d4f84b4c2552e4ac9eee4fc6d5889e50270654183afe93c91834a0","audio_file":"audio/cc1_trap_swapped.m4a","vtt_file":"captions/cc1_trap_swapped.vtt","caption_text":"Ooh, you are right next door — a clean mirror reflection across the diagonal! One blue step plus two green steps climbed higher northward than it reached eastward. Swap which arrow gets the double step so the shallower blue arrow carries us farther east.","duration_s":21.41,"cues":[{"start":0.02,"end":6.589,"text":"Ooh, you are right next door — a clean mirror reflection across the diagonal!"},{"start":6.589,"end":13.776,"text":"One blue step plus two green steps climbed higher northward than it reached eastward."},{"start":13.776,"end":21.38,"text":"Swap which arrow gets the double step so the shallower blue arrow carries us farther east."}]},"cc1_miss_general":{"id":"cc1_miss_general","kind":"cold_call:cc1:miss_general","title":"The Column Picture vs. The Cartesian Habit (miss_general)","transcript_sha256":"b9fb27d4fc1e7539bb00e376f49258445d8fdde6312e6e9d7534d0bc8ba747f9","audio_file":"audio/cc1_miss_general.m4a","vtt_file":"captions/cc1_miss_general.vtt","caption_text":"Watch the dashed gap between your arrow tip and the amber beacon. Our blue arrow leans shallower toward the east, while our green arrow climbs steeper toward the north. Nudge one multiplier at a time until your parallelogram corner snaps right onto the beacon.","duration_s":20.83,"cues":[{"start":0.02,"end":5.391,"text":"Watch the dashed gap between your arrow tip and the amber beacon."},{"start":5.391,"end":13.485,"text":"Our blue arrow leans shallower toward the east, while our green arrow climbs steeper toward the north."},{"start":13.485,"end":20.8,"text":"Nudge one multiplier at a time until your parallelogram corner snaps right onto the beacon."}]},"cc1_hit":{"id":"cc1_hit","kind":"cold_call:cc1:hit","title":"The Column Picture vs. The Cartesian Habit (hit)","transcript_sha256":"f47b60d0756e84cf5f5dcc28cfa72753be0e141b4dd306f1e14a4bbb19ef8e06","audio_file":"audio/cc1_hit.m4a","vtt_file":"captions/cc1_hit.vtt","caption_text":"Spot on! Two steps along our blue arrow plus one step along our green arrow land dead center on the amber beacon. Notice the quiet miracle on the inset: the exact point where those two straight lines cross in the row picture gives the exact two weights that steer our column arrows to the target!","duration_s":22.86,"cues":[{"start":0.02,"end":1.155,"text":"Spot on!"},{"start":1.155,"end":9.104,"text":"Two steps along our blue arrow plus one step along our green arrow land dead center on the amber beacon."},{"start":9.104,"end":12.084,"text":"Notice the quiet miracle on the inset:"},{"start":12.084,"end":22.83,"text":"the exact point where those two straight lines cross in the row picture gives the exact two weights that steer our column arrows to the target!"}]},"cc2_trap_positive":{"id":"cc2_trap_positive","kind":"cold_call:cc2:trap_positive","title":"Matrices as Space Warpers & Negative Signed Area (Orientation Flip) (trap_positive)","transcript_sha256":"178219300bc36bf4e463a8d0edde77857c5469c62e522021b0bbf90562e99274","audio_file":"audio/cc2_trap_positive.m4a","vtt_file":"captions/cc2_trap_positive.vtt","caption_text":"Your parallelogram covers two full unit squares, yet check its handedness: our green arrow still sits counterclockwise above our blue arrow. The sheet sheared sideways without turning face-down. Pull the green tip clockwise right across the blue arrow's line into the lower half of the board.","duration_s":23.16,"cues":[{"start":0.02,"end":5.699,"text":"Your parallelogram covers two full unit squares, yet check its handedness:"},{"start":5.699,"end":11.014,"text":"our green arrow still sits counterclockwise above our blue arrow."},{"start":11.014,"end":15.455,"text":"The sheet sheared sideways without turning face-down."},{"start":15.455,"end":23.13,"text":"Pull the green tip clockwise right across the blue arrow's line into the lower half of the board."}]},"cc2_trap_zero":{"id":"cc2_trap_zero","kind":"cold_call:cc2:trap_zero","title":"Matrices as Space Warpers & Negative Signed Area (Orientation Flip) (trap_zero)","transcript_sha256":"347c59dcdb434b2613fab55bfcf1763a58f2792f08ad75a6fd63954bdd9535ac","audio_file":"audio/cc2_trap_zero.m4a","vtt_file":"captions/cc2_trap_zero.vtt","caption_text":"Right there on the knife-edge boundary! You squashed the whole square flat onto the blue line, leaving zero area. Keep pulling the green arrow clockwise through the line into the lower half until the flipped crimson sheet opens back up to size negative two.","duration_s":20.83,"cues":[{"start":0.02,"end":3.516,"text":"Right there on the knife-edge boundary!"},{"start":3.516,"end":9.54,"text":"You squashed the whole square flat onto the blue line, leaving zero area."},{"start":9.54,"end":20.8,"text":"Keep pulling the green arrow clockwise through the line into the lower half until the flipped crimson sheet opens back up to size negative two."}]},"cc2_miss_general":{"id":"cc2_miss_general","kind":"cold_call:cc2:miss_general","title":"Matrices as Space Warpers & Negative Signed Area (Orientation Flip) (miss_general)","transcript_sha256":"0e90bf257bbda52e3b1efc7e29bcd1514a2004e7d2534525bfd6a7a85a9b9707","audio_file":"audio/cc2_miss_general.m4a","vtt_file":"captions/cc2_miss_general.vtt","caption_text":"Watch the live signed-area readout as you drag the green tip. Crossing clockwise below the blue arrow turns the shading crimson for reversed orientation, and vertical distance below the blue line sets the area. Aim for a flipped crimson sheet of negative two.","duration_s":21.88,"cues":[{"start":0.02,"end":5.316,"text":"Watch the live signed-area readout as you drag the green tip."},{"start":5.316,"end":12.609,"text":"Crossing clockwise below the blue arrow turns the shading crimson for reversed orientation,"},{"start":12.609,"end":17.521,"text":"and vertical distance below the blue line sets the area."},{"start":17.521,"end":21.85,"text":"Aim for a flipped crimson sheet of negative two."}]},"cc2_hit":{"id":"cc2_hit","kind":"cold_call:cc2:hit","title":"Matrices as Space Warpers & Negative Signed Area (Orientation Flip) (hit)","transcript_sha256":"5e24c21f2afae9dbd864dbf2eec8f1bed7a61839eb6ed792ad85613628a6aa14","audio_file":"audio/cc2_hit.m4a","vtt_file":"captions/cc2_hit.vtt","caption_text":"Look at that crimson flip — space just turned inside-out! By sweeping our green arrow clockwise past our blue arrow, every shape on the board became its mirror reflection while doubling in area. That single negative sign is how graphics and physics engines catch an inverted mesh.","duration_s":21.34,"cues":[{"start":0.02,"end":4.551,"text":"Look at that crimson flip — space just turned inside-out!"},{"start":4.551,"end":8.873,"text":"By sweeping our green arrow clockwise past our blue arrow,"},{"start":8.873,"end":14.797,"text":"every shape on the board became its mirror reflection while doubling in area."},{"start":14.797,"end":21.31,"text":"That single negative sign is how graphics and physics engines catch an inverted mesh."}]},"cc3_not_collapsed":{"id":"cc3_not_collapsed","kind":"cold_call:cc3:not_collapsed","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider (not_collapsed)","transcript_sha256":"d066e3c726008b9a1a4ce1251c8fead8feee60b880ad45d657138b6c095b4e24","audio_file":"audio/cc3_not_collapsed.m4a","vtt_file":"captions/cc3_not_collapsed.vtt","caption_text":"Our grid still covers open two-dimensional area! Drag a non-zero green arrow tip right onto the dashed track of our blue arrow — such as four east and two north — until signed area drops to zero and the whole grid pancakes onto one single line.","duration_s":21.87,"cues":[{"start":0.02,"end":4.625,"text":"Our grid still covers open two-dimensional area!"},{"start":4.625,"end":11.449,"text":"Drag a non-zero green arrow tip right onto the dashed track of our blue arrow —"},{"start":11.449,"end":14.492,"text":"such as four east and two north —"},{"start":14.492,"end":21.84,"text":"until signed area drops to zero and the whole grid pancakes onto one single line."}]},"cc3_collapsed_ready":{"id":"cc3_collapsed_ready","kind":"cold_call:cc3:collapsed_ready","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider (collapsed_ready)","transcript_sha256":"9fe63df5f94e5eb92670c6ccf0de494d8eb6021f0bcf887d3761bd9b478a573b","audio_file":"audio/cc3_collapsed_ready.m4a","vtt_file":"captions/cc3_collapsed_ready.vtt","caption_text":"There goes an entire dimension — our whole two-dimensional sheet just pancaked flat onto a single tilted track with zero area left! Now tap Beacon P off the line and Beacon Q on the line to see why one target becomes impossible while the other unlocks a ghost slider.","duration_s":25.15,"cues":[{"start":0.02,"end":3.187,"text":"There goes an entire dimension —"},{"start":3.187,"end":12.511,"text":"our whole two-dimensional sheet just pancaked flat onto a single tilted track with zero area left!"},{"start":12.511,"end":25.12,"text":"Now tap Beacon P off the line and Beacon Q on the line to see why one target becomes impossible while the other unlocks a ghost slider."}]},"cc3_beacon_p_unreachable":{"id":"cc3_beacon_p_unreachable","kind":"cold_call:cc3:beacon_p_unreachable","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider (beacon_p_unreachable)","transcript_sha256":"f2ac4f227236fe0d27b16c36b56855119f047303b9f64acab78ea3dbd98e2f5b","audio_file":"audio/cc3_beacon_p_unreachable.m4a","vtt_file":"captions/cc3_beacon_p_unreachable.vtt","caption_text":"No matter how wildly you dial the blue and green multipliers, every combination stays trapped on that single tilted track. Beacon P floats off the track with zero solutions — and look at the row-picture inset: the two constraint lines turned parallel and never meet!","duration_s":21.1,"cues":[{"start":0.02,"end":4.781,"text":"No matter how wildly you dial the blue and green multipliers,"},{"start":4.781,"end":9.761,"text":"every combination stays trapped on that single tilted track."},{"start":9.761,"end":16.353,"text":"Beacon P floats off the track with zero solutions — and look at the row-picture inset:"},{"start":16.353,"end":21.07,"text":"the two constraint lines turned parallel and never meet!"}]},"cc3_beacon_q_nullspace":{"id":"cc3_beacon_q_nullspace","kind":"cold_call:cc3:beacon_q_nullspace","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider (beacon_q_nullspace)","transcript_sha256":"1cb9cf3b8b537e9f66d2d6c7ff0872cae546a2c2129ce5c63792c8acfcbccdcb","audio_file":"audio/cc3_beacon_q_nullspace.m4a","vtt_file":"captions/cc3_beacon_q_nullspace.vtt","caption_text":"Beacon Q sits right on our collapsed track! Now drag the crimson Ghost Nullspace Slider back and forth. Watch the blue and green input weights trade off continuously while their combined output tip stays frozen dead-still on the beacon — an infinite line of solutions!","duration_s":21.87,"cues":[{"start":0.02,"end":3.813,"text":"Beacon Q sits right on our collapsed track!"},{"start":3.813,"end":8.795,"text":"Now drag the crimson Ghost Nullspace Slider back and forth."},{"start":8.795,"end":18.984,"text":"Watch the blue and green input weights trade off continuously while their combined output tip stays frozen dead-still on the beacon —"},{"start":18.984,"end":21.84,"text":"an infinite line of solutions!"}]},"cc3_hit":{"id":"cc3_hit","kind":"cold_call:cc3:hit","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider (hit)","transcript_sha256":"640908cdcfc85ee3ee1bf3e3e972ee0f939a4ec52999daf8b4d7de087127c2d1","audio_file":"audio/cc3_hit.m4a","vtt_file":"captions/cc3_hit.vtt","caption_text":"Brilliant chalkboard work. You collapsed two dimensions onto one column-space line, proved off-line beacons have zero solutions, and slid smoothly along the invisible nullspace while the output never budged. You now own the deepest geometric secret in linear algebra.","duration_s":20.07,"cues":[{"start":0.02,"end":2.348,"text":"Brilliant chalkboard work."},{"start":2.348,"end":9.536,"text":"You collapsed two dimensions onto one column-space line, proved off-line beacons have zero solutions,"},{"start":9.536,"end":15.423,"text":"and slid smoothly along the invisible nullspace while the output never budged."},{"start":15.423,"end":20.04,"text":"You now own the deepest geometric secret in linear algebra."}]}}}};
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
