window.__SEMINAR_CONFIG__ = {"courseId":"mit-1806-class-01","lectureBeats":[{"id":"beat_01","number":1,"chapter_pill":"01 · Rows vs. Columns","title":"Two Pictures of the Same System","board_formula":"Row Picture: 2x₁ + x₂ = 5,  x₁ + 2x₂ = 4   ⇄   Column Picture: x₁(2, 1) + x₂(1, 2) = (5, 4)","view_mode":"row_to_column","keyframes":[{"t":0.0,"mode":"row_only","a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":true},{"t":0.52,"mode":"row_only","a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":true},{"t":0.68,"mode":"column_intro","a1":[2,1],"a2":[1,2],"x":[0,0],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":false},{"t":1.0,"mode":"column_intro","a1":[2,1],"a2":[1,2],"x":[1,1],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":false}],"triggers_cold_call":null},{"id":"beat_02","number":2,"chapter_pill":"02 · Tip-to-Tail Steering","title":"Worked Example: Walking Tip-to-Tail & Breaking the Grid Habit","board_formula":"Worked Trace (ᵀ writes a vertical column inline): 1·[2, −1]ᵀ + 2·[−1, 2]ᵀ = [0, 3]ᵀ   →   Your Turn: x₁[2, 1]ᵀ + x₂[1, 2]ᵀ = [5, 4]ᵀ","view_mode":"worked_combination","keyframes":[{"t":0.0,"mode":"column_combo","a1":[2,-1],"a2":[-1,2],"x":[0,0],"b":[0,3],"gridMorph":0.0,"showArea":false,"showRowLines":false},{"t":0.32,"mode":"column_combo","a1":[2,-1],"a2":[-1,2],"x":[1,0],"b":[0,3],"gridMorph":0.0,"showArea":false,"showRowLines":false},{"t":0.64,"mode":"column_combo","a1":[2,-1],"a2":[-1,2],"x":[1,2],"b":[0,3],"gridMorph":0.0,"showArea":false,"showRowLines":false},{"t":0.8,"mode":"column_combo","a1":[2,1],"a2":[1,2],"x":[1,1],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":false},{"t":1.0,"mode":"column_combo","a1":[2,1],"a2":[1,2],"x":[1,1],"b":[5,4],"gridMorph":0.0,"showArea":false,"showRowLines":false}],"triggers_cold_call":"cc1"},{"id":"beat_03","number":3,"chapter_pill":"03 · Space Warping","title":"A Matrix Warps the Entire Plane at Once","board_formula":"Standard Basis e₁=(1,0), e₂=(0,1)  ──Matrix A──▶  Warped Grid spanned by a₁=(2,1), a₂=(1,2)","view_mode":"grid_warp","keyframes":[{"t":0.0,"mode":"grid_warp","a1":[1,0],"a2":[0,1],"x":[2,1],"b":[5,4],"gridMorph":0.0,"showArea":true,"showRowLines":false},{"t":0.45,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":1.0,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[2,1],"b":[5,4],"gridMorph":1.0,"showArea":true,"showRowLines":false}],"triggers_cold_call":null},{"id":"beat_04","number":4,"chapter_pill":"04 · Signed Area & Flip","title":"The Shaded Unit Square: Scale & Handedness","board_formula":"Signed Area (det A) = a₁ₓa₂ᵧ − a₁ᵧa₂ₓ   ·   Counterclockwise (+ Area) vs. Flipped Inside-Out (− Area)","view_mode":"signed_area","keyframes":[{"t":0.0,"mode":"grid_warp","a1":[1,0],"a2":[0,1],"x":[0,0],"b":null,"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":0.35,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[0,0],"b":null,"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":0.72,"mode":"grid_warp","a1":[2,0],"a2":[1,1.5],"x":[0,0],"b":null,"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":1.0,"mode":"grid_warp","a1":[2,0],"a2":[1,1],"x":[0,0],"b":null,"gridMorph":1.0,"showArea":true,"showRowLines":false}],"triggers_cold_call":"cc2"},{"id":"beat_05","number":5,"chapter_pill":"05 · Un-Warping Space","title":"Why Non-Zero Area Means Every Beacon Has One Unique Home","board_formula":"Signed Area ≠ 0  ⟹  Tilted Grid Covers ℝ² Uniquely  ⟹  Inverse A⁻¹ Un-Warps Every Beacon Back Home","view_mode":"invertible_orbit","keyframes":[{"t":0.0,"mode":"grid_warp","a1":[2,0],"a2":[1,-1],"x":[1.5,2.0],"b":[5,-2],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":0.35,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[2.0,1.0],"b":[5,4],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":0.7,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[-1.0,2.0],"b":[0,3],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":1.0,"mode":"grid_warp","a1":[1,0],"a2":[0,1],"x":[-1.0,2.0],"b":[-1,2],"gridMorph":1.0,"showArea":true,"showRowLines":false}],"triggers_cold_call":null},{"id":"beat_06","number":6,"chapter_pill":"06 · Dimensional Collapse","title":"Singular Matrices: When a Sheet Pancakes Onto a Single Track","board_formula":"Collinear Columns (a₂ = k·a₁)  ⟹  Signed Area = 0  ⟹  All Combinations Trapped on One 1D Line","view_mode":"approaching_collapse","keyframes":[{"t":0.0,"mode":"grid_warp","a1":[2,1],"a2":[1,2],"x":[1,1],"b":[6,3],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":0.55,"mode":"grid_warp","a1":[2,1],"a2":[2.5,2.0],"x":[1,1],"b":[6,3],"gridMorph":1.0,"showArea":true,"showRowLines":false},{"t":1.0,"mode":"grid_warp","a1":[2,1],"a2":[3,2],"x":[1,1],"b":[6,3],"gridMorph":1.0,"showArea":true,"showRowLines":false}],"triggers_cold_call":"cc3"},{"id":"beat_07","number":7,"chapter_pill":"07 · Column & Nullspace","title":"Naming What You Just Saw: Column Space vs. Nullspace","board_formula":"Input Space ℝ²: Nullspace Line { v : Av = 0 }   ──Matrix A──▶   Output Space ℝ²: Column Space Line { Ax }","view_mode":"dual_subspaces","keyframes":[{"t":0.0,"mode":"dual_subspace","a1":[2,1],"a2":[4,2],"x":[2,-1],"b":[0,0],"nullT":0.0},{"t":0.45,"mode":"dual_subspace","a1":[2,1],"a2":[4,2],"x":[3,0],"b":[6,3],"nullT":0.0},{"t":0.75,"mode":"dual_subspace","a1":[2,1],"a2":[4,2],"x":[1,1],"b":[6,3],"nullT":1.0},{"t":1.0,"mode":"dual_subspace","a1":[2,1],"a2":[4,2],"x":[-1,2],"b":[6,3],"nullT":2.0}],"triggers_cold_call":null},{"id":"beat_08","number":8,"chapter_pill":"08 · Stepping to 3D","title":"Three Dimensions & Beyond: Boxes Flattening Into Shadow Planes","board_formula":"3D Independent Columns ⟹ Non-Zero Box Volume (ℝ³)   ·   3rd Column in Plane of First Two ⟹ 2D Shadow Plane","view_mode":"three_d_collapse","keyframes":[{"t":0.0,"mode":"three_d","c3z":2.2,"rot":0.35},{"t":0.45,"mode":"three_d","c3z":2.2,"rot":0.85},{"t":0.78,"mode":"three_d","c3z":0.0,"rot":1.15},{"t":1.0,"mode":"three_d","c3z":0.0,"rot":1.45}],"triggers_cold_call":null},{"id":"beat_09","number":9,"chapter_pill":"09 · Code & Synthesis","title":"The Three Fates of Any System — Ready for Your Six-Line Solver","board_formula":"1) area ≠ 0 ⟹ unique   ·   2) area = 0 & area(a₁, b) ≠ 0 ⟹ none   ·   3) area = 0 & area(a₁, b) = 0 ⟹ infinite","view_mode":"three_fates_triptych","keyframes":[{"t":0.0,"mode":"triptych","highlightPanel":0},{"t":0.36,"mode":"triptych","highlightPanel":1},{"t":0.7,"mode":"triptych","highlightPanel":2},{"t":1.0,"mode":"triptych","highlightPanel":3}],"triggers_cold_call":null}],"coldCalls":[{"id":"cc1","number":1,"badge":"Cold-Call 1 of 3","title":"The Column Picture vs. The Cartesian Habit","question":"Our blue column is a₁ = [2, 1]ᵀ and our green column is a₂ = [1, 2]ᵀ. Drag the combination tip on the board (or dial x₁ and x₂ below) so x₁a₁ + x₂a₂ lands dead-center on the amber beacon b = [5, 4]ᵀ, then press Commit.","initial_board":{"a1":[2,1],"a2":[1,2],"x":[1,1],"b":[5,4]},"branches":{"trap_cartesian":{"clip_id":"cc1_trap_cartesian","headline":"Cartesian Square-Grid Reflex Detected — Tip Overshot to (14, 13)!"},"trap_swapped":{"clip_id":"cc1_trap_swapped","headline":"Mirror Swap — Tip Landed at (4, 5) Across the Diagonal!"},"miss_general":{"clip_id":"cc1_miss_general","headline":"Off-Beacon — Follow the Dashed Error Gap"},"hit":{"clip_id":"cc1_hit","headline":"Exact Hit — (2, 1) Bridges the Row Picture and Column Picture!"}}},{"id":"cc2","number":2,"badge":"Cold-Call 2 of 3","title":"Matrices as Space Warpers & Negative Signed Area (Orientation Flip)","question":"Blue a₁ = [2, 0]ᵀ is anchored horizontally, and green a₂ starts at [1, 1]ᵀ (signed area = +2.0). Drag the green arrow tip a₂ directly on the chalkboard so the shaded unit square flips inside-out to signed area = −2.0, then press Commit.","initial_board":{"a1":[2,0],"a2":[1,1],"x":[0,0],"b":null},"branches":{"trap_positive":{"clip_id":"cc2_trap_positive","headline":"Area Is +2.0, Yet Orientation Never Flipped!"},"trap_zero":{"clip_id":"cc2_trap_zero","headline":"Boundary Collapse — Signed Area Is 0.0!"},"miss_general":{"clip_id":"cc2_miss_general","headline":"Keep Adjusting Green Tip Toward Signed Area = −2.0"},"hit":{"clip_id":"cc2_hit","headline":"Inside-Out Orientation Flip Verified (Signed Area = −2.0)!"}}},{"id":"cc3","number":3,"badge":"Cold-Call 3 of 3","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider","question":"Step 1: Drag green a₂ (non-zero) onto the dashed line of blue a₁ = (2, 1) (e.g. (4, 2) or (−2, −1)) so 2D space collapses to signed area = 0. Step 2: Test off-line Beacon P (1, 3), then on-line Beacon Q (6, 3) to unlock the Ghost Nullspace Slider (canceling input drift where blue and green steps cancel so the output never moves)!","initial_board":{"a1":[2,1],"a2":[3,2],"x":[1,1],"b":[6,3]},"branches":{"not_collapsed":{"clip_id":"cc3_not_collapsed","headline":"Space Has Not Collapsed Yet — Signed Area Is Non-Zero"},"collapsed_ready":{"clip_id":"cc3_collapsed_ready","headline":"2D Space Collapsed Onto a 1D Line — Now Probe Both Beacons!"},"beacon_p_unreachable":{"clip_id":"cc3_beacon_p_unreachable","headline":"Beacon P (1, 3) Lies Off the Collapsed Column Space — 0 Solutions!"},"beacon_q_nullspace":{"clip_id":"cc3_beacon_q_nullspace","headline":"Beacon Q (6, 3) Unlocked the Ghost Nullspace Fader!"},"hit":{"clip_id":"cc3_hit","headline":"Dimensional Collapse & Nullspace Mastery Complete!"}}}],"problemSet":{"id":"pset_solve2x2","title":"Cumulative Problem-Set Code Bench: Singularity-Safe 2×2 Linear Solver","max_lines":6,"fn_name":"solve2x2","arg_names":["a1x","a1y","a2x","a2y","bx","by"],"prompt":"Complete the body of solve2x2(a1x, a1y, a2x, a2y, bx, by) in at most 6 non-empty lines so it returns { status: \"unique\" | \"none\" | \"infinite\", x1, x2 }. The starter code below divides blindly by signed area — run it first in the isolated 250 ms Blob Worker to see what the planted singular collapse case does!","geometric_hint":"Recall Beat 09: area = a1x * a2y - a1y * a2x is the signed area between columns a₁ and a₂. When Math.abs(area) < 1e-9 (with non-zero columns), both columns share one line through the origin — and beacon b lies on that exact same line if and only if the signed area between a₁ and b (a1x * by - a1y * bx) also has Math.abs(...) < 1e-9!","starter_code":"const area = a1x * a2y - a1y * a2x;\nconst x1 = (bx * a2y - by * a2x) / area;\nconst x2 = (a1x * by - a1y * bx) / area;\nreturn { status: \"unique\", x1, x2 };","unit_cases":[{"id":"case_1_strang_cols","label":"Cold-Call 1 Columns: a₁=(2,1), a₂=(1,2), b=(5,4)","args":[2,1,1,2,5,4],"expected":{"status":"unique","x1":2,"x2":1}},{"id":"case_2_flipped_area","label":"Cold-Call 2 Inside-Out Flip (area = −2): a₁=(2,0), a₂=(1,−1), b=(3,−1)","args":[2,0,1,-1,3,-1],"expected":{"status":"unique","x1":1,"x2":1}},{"id":"case_3_shear_unit","label":"Horizontal Shear (area = +1): a₁=(1,0), a₂=(2.5,1), b=(6,2)","args":[1,0,2.5,1,6,2],"expected":{"status":"unique","x1":1,"x2":2}},{"id":"case_4_planted_collapse_none","label":"Planted Singular Mutant (Off-Line Beacon P): a₁=(2,1), a₂=(4,2), b=(1,3)","args":[2,1,4,2,1,3],"expected":{"status":"none"},"is_planted_mutant":true},{"id":"case_5_planted_collapse_infinite","label":"Collapsed Column Space (On-Line Beacon Q): a₁=(2,1), a₂=(4,2), b=(6,3)","args":[2,1,4,2,6,3],"expected":{"status":"infinite"},"is_planted_mutant":true},{"id":"case_6_opposite_collinear_none","label":"Opposite-Ray Collapse (Off-Line Beacon): a₁=(−3, 1.5), a₂=(2, −1), b=(2, 1)","args":[-3,1.5,2,-1,2,1],"expected":{"status":"none"}}]},"oralViva":{"questions":[{"id":"viva_q1_shear","salt":"3a801676ad5bfb51019ff5b9322cba48","optionCount":4,"expectedHash":"46e598065a80fed276e3c3db05cc517d38de77daa539b5797ae1be18bfad7c55","sealed":"30cca1638ce46e6448bff41ff3ffbc29143c3c81ec8d9c17a93830ef39aab46e0f0960316e2b54f3398ebabf7970f213ab9d76f3a2a865b395c5cedf44b92a806d03e9bd15923e51e511bcb4b60a9650cf6f005f8555140dcf46d6cb7d0bc5d181bbf1db2ce5847c33670749523872b46b060a07dc43503fd5601ab6c74fd74785d3e538b107a05b2dbee782c7aa501f11b4f68995f96af7837d423961d4c9be9096a86944425c3d2b2a80612f6cd3ce68c3bce2d7728e876b61d8b5b04ff2ecc40b9a3c50835a90d917cff2662ac1165c526e74d57f2b3da6b7b2cbd3c4f6e4c9a142ac5c4df680e4299a5377c21b8cfd20fd218fdfa6f545391f71b47b977102552ed936027e64d14cd8e9d38d6b8ffa3964d486f8ec9d93b4479ef877b93fa03956e548302074e10564cc807ead1f470bc9b01e7d8bf158f2c03293043e8648c86fdd2a9c37718f1b361c314c415de673b951a60f56455e0a6c332d2bc66baf520c16c399f3301a0e4fb4303400836cdfdc2b2df7788db2f8b3c11c17e5bc8f0e5ada9c96448caa00540603ce23c92204efedbfa822900998d46e56cd421a571abd1cd37730f4e3ecc82bfdbf9f2d4b103483b834d61c7610a9dddc55ddf7427c7cd2d69d0c6505115d9ef1257955118e167648298908961850c8a227380dca2c5e735b3052b310c07126e1721a18de066856246558e48f090a544bc090972cd29c511175bfae8262d606b13b86082ac0d8b5b289900949abbd6fac3dc40661ad66f11ef361736566aa4ad427c823df73849fb9fc2ef5e7667084fd8e1e1fa32be2e7c45feccd6112bc5bca15019ef16d2667ae6da057b2f7c6633ae0fe4f289afbed04b9155c993b5ed43bd9dc59ccd77b51bd0593326b14eaf83efc8ff0b70c93f3145d22846485f41c8d6fea726f746e77fb92869f7f7afed3db951a471dc9b76de28d5637805c488efea25feee0d1f3c689fa53944dd8e8f19f5b8205f2ceabaa43593b5f2dfa4c7d5d4c67bd187b1dcfa1200dad8e6e04bc38efd80e731f8b325403ca835d5f994256b41b921031f8d80a583ad19c9cc6467fabef58f637475040b4b8da528501228be9269dbf89e7746a16541cf10da25ca40efd046d2e180cee0094a7ab64a4e8122126791deaaaf1d538ee8b4a9cd33d8bbf25de26c7a16310c88b554380ba8ff5d4afc7098fb531193b0f8e65e416c8f0b3f4dda8d71e67cfa37d7e56da2098001c31b3e61e1bdc81f33cb0e4510532c2d01e7588b82827fa20171109f050c5c295ae27522ffb438daa2f422023afd2a85bb554f7b7cdaa7f6b8d6e91dce8cb95ea69ab3fe524a75f5c8b09b063ed05227cc25cb3fe93ed771d2b1cc49a2151bd3aa4c8264445a3bff3","boardPreview":{"a1":[1,0],"a2":[5,1],"x":[-4,1],"b":[1,1]}},{"id":"viva_q2_nullspace","salt":"07a5a608562be903d8367c38baa63189","optionCount":4,"expectedHash":"317594f7be3473d2276b832b9c6a6521b48730a6f4cc694b40b72b8a9b6f775f","sealed":"6716c9ad8cb231650d588b23d945e587046484ce28db508bd6a6c2af7679b0f5b4e78bc45fb2c76a6572c550a93e47d427139cd5b64b8f3d2131773a053bd5f3d04b66802918af53bde2b30a3878bf8a592a31e51f2561168435b9045ca2607ae711381dd82774761604b19eeefb8e62cd1ce0990ea79971ca6abee69b361c468d41a525dcd80002fa3c794718632eb1b4276b4a1d18b167fd571f67c12426f55aba6240ccf357f7c6d82fa707231c566ae03d9a38b88f429fe3ae24e609f4c608d43d3caf30bbecef8308ca3da046be79138084fb9c6d40d55e74e0cb32fb3c8754578279ea0a585e00a4f09d0a8e8daeca91d7e97190b1227ca55dbc1fafe7d9854e9e93ccee3eec64d74961df89929369de02c904b5152be4e32e3a172b81ab4c1fb07452c4a92918914d2a07463e603490af3c06cbb9b0d121a0ffbdee1c7f7503abc8c5edd6d9c1f73105a7e1652d3ffbbe001cc77c06844aa42405bd296923684b5a28068c4d1aa8fe999b3ef31f0f4548df01888ca1830811874601749ba2b7db49cf2c7f719b2fe8ec7a0064c0b839f0459bda398c4d5f1eb75dbb936a862208ff7909f10d6ab8eeeee02ca2615c62e5891ae5fa11a2bbed5609829a07dac6088e11dc06c32c575ecb1c85693dd06dadbc9edbb72517f73742e956fb1f6162b828947fd9ae3650de6199117627bd1392ea7f647ada2c544a31ec6ed44964ee269a5f49899e6f701a519c391e728e515ec2ab1d2c05a91db5edf56a9ddac023dac88857f9e0c69fe5a058c8fe04fb8467b4e3a08b353a60013307853e7bb4621003e6c00813f602e03376f74fa2bb0380b9282557abf9dec6d1bc4329b052e80ce811e14d0d66681e0179771545d285f63039648a265c6e6ca75949fdd212fe70a95321d294ef14a48050a0a282ac10cd28fc025831a9ec416f2bf5b06818a9c4f79fcb5a921dcb9614227d1d2515493bace825aa9338f79bd4e5a709e7f8fd7bb9645ee4f9d3f0031de424430cc114288b68cf42ed1d4b5cce1889ea9635ae8ab048a90f57fc4240865bec98cf4e52f02adfbce11e251a34961bfbf11b68d8b2f56bf78bac82a58aaa3a269b2b990f3d01827c5493c0a848beff5afdfd9112e923d403265fe5bd2a9a4cfa80b9def4e894162c42e387a2271ee2d6","boardPreview":{"a1":[3,-1],"a2":[-6,2],"x":[2,0],"b":[6,-2]}},{"id":"viva_q3_3d_shadow","salt":"a1d9278defd7d7d3c5f3d4ae5968b1d2","optionCount":4,"expectedHash":"cceee62909b05e83eda5a1a7813fea32e35d8ae97c13d5812483b8fa3e15846b","sealed":"b659535076b7b4502ccbff04dcd69d50fa141fc112c36fdd0ebf8bc2a6d0ec2fe67e39e12bca9459d56a4d0a96cf06f6a4859c10e1edf6d1a8b8e96b6ebed80b8b3bdd4f7da06593d9aa7f044fd564178cfc3207874d0104f7a10557b25548f225693e39c47eafb4176b0cfa54663ab4939af68f470c7b416174f404c007180eb38b50c9926902d62517bca357d6a8bbe33d33b05e76c4ce8a060756a34d9281933e16e2eb416fb24ce3f1ac4f4beb98f782704be61842d94c4876ec4fa6b18377c9ffe028cd10827e1408b48de4a4392d58d0f5b56100bafb3479f54fd151214dfd6df3d7fc03a37467f815910eaf15a2c2860faf407f49a2c16155fc40c2a2a9310e1a31c5c0979aa723ea0698a018d4cebdcf7d315f31ccae2c86e893a138684ec5741dcb2e903f6956401e2ba2bfcae3c282ec784b4914a1298011cb838686d7eddd0be7272c7ed4542648f7fe62bcb717022fc94a10f38692b0012f492f69d257e12860634075521b384dd37af6bab5ab7d789be888c36628fb1cc0245b930075d2b52186fd091ac9756c3f25b8b6a37994d2129057dca3345d4eeeb7f2763654db8d35796bc3d1f63af7ab8bff98df6632b65a59083b39478cf25eb8ad3b1e92d67ffc6dacda32a371c2a59cc2b9e0e595f6c46af8f514be348071d725f21e4a1ea3ced028acc5403a11ce81ddfffb7d54a6572a93cdf9334a50d0d0797e7910d420b7ecf6538557b890699abf149e21ead38d00bc10caa22e3575e8313f6daeeb51a697241de5ac33024818450b96c9af59fcb4a467975f611af59be90a3019f461613c51545b979466756359175ea355cf74d905c21cd36ae32f121eda0784f56e17db8dec011abb1f546100b2ae0eb9b4c5a20bb13fa6953834a0d59098730fd1eebf03bd66122a9418c1b319afa14857260d8b35124bb32fe054854b2516c35d73ea89ba243fadc0cb7bd201f9f1ef94cec2a5475d17a56809f2cad11c0120aaed4721f90f8fb7df4dbf8acfa595ec1dde44d9e936c79f561abe9f9ee76d155c7857cb2f250739bc2c315938632325b1e4ea90233049ae1915b1688242d158085532a0dfc7c9ff7d3fc5b9ea1f6c86e3ef7cf4f5248289d68ba2ab7c","boardPreview":{"kind":"three_d_collapsed","a1":[1,0],"a2":[0,1],"x":[4,5],"b":[4,5]}}],"rcSalt":"62721536efb299b2aaf38128849ec58c","rcSealed":"6cb6cfaa8e0cae5a6a79467db201787da60f4aab05cb78136a215d6178cfb0a3d440d8146a14184d56481081856c604d3623a09c96a3d2a04c1dac25b3d892140cbfa1e674cd204144237a7929da8c023ef654b89f0f984660f8b5fa2787ec15397b2cb2ea722cfe8038ff4346055ae1bb29e33b3172aa78cceaaeef9c2de13c882ad81ef41f9812ab123c309f2f0d14f73e22ffa188626fead28f8f232b23fb02f166a037f3f8db06b4e23b5a51e6b35abea325bfb74dfa2f2cdc6291c1e762651af34f3df83de1eaa26a843fb093c27dac97be206a17fdde812aa93274ea6380aa17cdf8dd5976ce3b3b4e1115f4a7ded269996ee76d6572297b96ad22a200a1f2cf0a72752db1920eba6a580d3489937d0922ce90049d271cbd4fc8772a5b496782781b2fc93d4bee306f7878cf9f6c746d71b8f2a4086e3c2c29d1cb3b3b6650a3240723ead10d8e965f6fd6ca34feb0cf3ffa989bb71ce1b2212a66be8dcf1856b42dbd5a9114a31e4ccf2f1d7524837292f73bd6bdfa3de1b47685a7e19ca9bccc8c000a7979b0a220ecf166cf1d14a9570c546f8af7217235637d537bab49c24fdd34d8d5edbe925a04b6a58990ecc8d4b6d2728c7f63f4defa15d845781ce45d9bb3559b110e84936b76520b520f278cf037338478d8e96d1765ee2ff44927b8f735d2a1676396941bdb55f360c79b9fc0411d0cabf40d88c2800321dad9e71c0ee9aa34a6c8595bba5316c33bd70e7a7e5a4c595c0760236e9f1775a391c6b73a6a61b7d523fd2f134fbf42f4faa613a94b02c37e1b8035863c31ccf4342e5eb1506793e03e92a0aad6aa84dcd4a4586b57f8ee8191422f10caf16ade3d9e4e53b306790428c62455c1e50ebee5ab5ec3234dccaf0237991617668cd6de4eab51976a5a6665d862b20eb85c775e051ef7e4b5d8632c3f3a08dc4e3c4c6e516a1c8b07ed45436d5f5072181822cce2358b7e4342f339d8233430b1c4c1bd0365b3116de50f1ab7337647ddda4c0aa75f23ba10692b12c99b2c995bccb519dda46c3eb6dad336ff36e1adebc7f9d07adc79e90de5fe51e5933b6f1fa4dbf5bac2964aaa28a95fcf0ff682a1490f42222303ce274edb0b30ceced5fa70b3a78514ea771c0a484cfc7b7083172edaf04104c662898006b0d2b32299542bc6120e0f9851e287a68e87eb2b34ad861865736652b9dc71f48a906b77a2eed9927dcc0383d2545de3b9f92174b2ce33fdc61b8eb3e1dcd6dacddba1b1c86854f5ab01b65cec940014a40d3a79d214fe168895dd23cba63b0447a2f57bca755ef3c8afcb3965c45144ef3fde14a00c73d5002f7b206395b0a10d0e1be2a1d8363c8a00498a500e2c13e6493ed6afcf8feeaa070d7e78839f3e9b5a95c8189530f7f80c0edf20c38554a2fb77b1c154c07342eaee547a1377a4fd344fee42ecdb05de926899388e1be31037c3eb57dfb74d1939bb9f56bd38dba329c77b444aeab736f6a4100d0b5f5234438e255a0f6e45ab63ec68a627eeb1bd62d1b90f"},"audioManifest":{"course_id":"mit-1806-class-01","model":"gemini-3.8-flash-tts","voice":"charon","target_lufs":-16.0,"clip_count":22,"lecture_total_duration_s":546.01,"lecture_total_minutes":9.1,"clips":{"beat_01":{"id":"beat_01","kind":"lecture_beat","title":"Two Pictures of the Same System","digest":"576696834592891bdf2f","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/beat_01.m4a","vtt_file":"captions/beat_01.vtt","duration_s":64.67,"lufs":-16.1,"true_peak_db":-5.3,"caption_text":"Welcome to our first chalkboard seminar in linear algebra. Whenever engineers meet a system of linear equations, almost everyone reaches for an old schoolhouse reflex: draw one straight line for the first rule, draw a second straight line for the second rule, and squint to see where they cross. Gilbert Strang calls that the row picture. In two dimensions, two crossing lines look friendly enough. Yet step up to three dimensions and you are already juggling intersecting planes; step up to nine or a thousand dimensions in a flight controller or neural model, and slicing hyperplanes goes completely dark in your head. Now watch the board shift to the column picture. Instead of slicing space with lines, we read our matrix vertically as two physical arrows sprouting from the origin — one cobalt blue, one emerald green — and we ask how to steer with them to reach that glowing amber beacon.","cues":[{"start":0.02,"end":4.451,"text":"Welcome to our first chalkboard seminar in linear algebra."},{"start":4.451,"end":11.971,"text":"Whenever engineers meet a system of linear equations, almost everyone reaches for an old schoolhouse reflex:"},{"start":11.971,"end":18.35,"text":"draw one straight line for the first rule, draw a second straight line for the second rule,"},{"start":18.35,"end":21.237,"text":"and squint to see where they cross."},{"start":21.237,"end":24.594,"text":"Gilbert Strang calls that the row picture."},{"start":24.594,"end":29.092,"text":"In two dimensions, two crossing lines look friendly enough."},{"start":29.092,"end":34.799,"text":"Yet step up to three dimensions and you are already juggling intersecting planes;"},{"start":34.799,"end":40.439,"text":"step up to nine or a thousand dimensions in a flight controller or neural model,"},{"start":40.439,"end":44.87,"text":"and slicing hyperplanes goes completely dark in your head."},{"start":44.87,"end":48.63,"text":"Now watch the board shift to the column picture."},{"start":48.63,"end":51.316,"text":"Instead of slicing space with lines,"},{"start":51.316,"end":58.097,"text":"we read our matrix vertically as two physical arrows sprouting from the origin — one cobalt blue,"},{"start":58.097,"end":64.64,"text":"one emerald green — and we ask how to steer with them to reach that glowing amber beacon."}]},"beat_02":{"id":"beat_02","kind":"lecture_beat","title":"Worked Example: Walking Tip-to-Tail & Breaking the Grid Habit","digest":"a4e874ad46309827f491","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/beat_02.m4a","vtt_file":"captions/beat_02.vtt","duration_s":61.53,"lufs":-16.1,"true_peak_db":-5.0,"caption_text":"Before you take the chalk, watch one concrete combination assemble itself step by step — Gilbert Strang's opening board example. Suppose our blue arrow steps two units east and one unit south, while our green arrow steps one unit west and two units north, and our amber beacon waits three units straight north of the origin. Watch what happens when we take one single blue step, and then hook two green steps head-to-tail right onto the blue tip. The eastward drift cancels the westward drift cleanly, carrying us straight onto the beacon! That operation — scaling column arrows and hooking them tip to tail — is a linear combination, the heartbeat of this entire course. Notice you can pause me anytime simply by touching an arrow tip on the board. Now I have reset our blue and green arrows for our first cold-call. Step up and dial the exact combination that lands on our new amber beacon.","cues":[{"start":0.02,"end":5.885,"text":"Before you take the chalk, watch one concrete combination assemble itself step by step —"},{"start":5.885,"end":8.881,"text":"Gilbert Strang's opening board example."},{"start":8.881,"end":13.151,"text":"Suppose our blue arrow steps two units east and one unit south,"},{"start":13.151,"end":17.359,"text":"while our green arrow steps one unit west and two units north,"},{"start":17.359,"end":22.203,"text":"and our amber beacon waits three units straight north of the origin."},{"start":22.203,"end":25.837,"text":"Watch what happens when we take one single blue step,"},{"start":25.837,"end":30.618,"text":"and then hook two green steps head-to-tail right onto the blue tip."},{"start":30.618,"end":36.992,"text":"The eastward drift cancels the westward drift cleanly, carrying us straight onto the beacon!"},{"start":36.992,"end":43.239,"text":"That operation — scaling column arrows and hooking them tip to tail — is a linear combination,"},{"start":43.239,"end":46.044,"text":"the heartbeat of this entire course."},{"start":46.044,"end":51.462,"text":"Notice you can pause me anytime simply by touching an arrow tip on the board."},{"start":51.462,"end":56.243,"text":"Now I have reset our blue and green arrows for our first cold-call."},{"start":56.243,"end":61.5,"text":"Step up and dial the exact combination that lands on our new amber beacon."}]},"beat_03":{"id":"beat_03","kind":"lecture_beat","title":"A Matrix Warps the Entire Plane at Once","digest":"2feb9f971b6c7b82f5cf","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/beat_03.m4a","vtt_file":"captions/beat_03.vtt","duration_s":56.09,"lufs":-16.1,"true_peak_db":-5.3,"caption_text":"Look back at what your two multipliers really meant. On an ordinary sheet of graph paper, walking two steps east and one step north lands on coordinates two and one because your two unit grid arrows follow the horizontal and vertical axes. Now watch the whole sheet of paper transform at once as our matrix grabs those two unit arrows and stretches them into our blue and green columns. Every straight line on the paper stays straight. Parallel lines remain parallel and evenly spaced, and the origin stays bolted to the floor. Yet the entire coordinate grid just sheared into a lattice of tilted diamonds! Multiplying a matrix by any input pair simply reads off that same grid address on the warped sheet. Go ahead and tug either arrow tip on the canvas whenever you want to feel the entire grid flex under your hand.","cues":[{"start":0.02,"end":3.848,"text":"Look back at what your two multipliers really meant."},{"start":3.848,"end":6.399,"text":"On an ordinary sheet of graph paper,"},{"start":6.399,"end":16.415,"text":"walking two steps east and one step north lands on coordinates two and one because your two unit grid arrows follow the horizontal and vertical axes."},{"start":16.415,"end":26.239,"text":"Now watch the whole sheet of paper transform at once as our matrix grabs those two unit arrows and stretches them into our blue and green columns."},{"start":26.239,"end":29.811,"text":"Every straight line on the paper stays straight."},{"start":29.811,"end":36.127,"text":"Parallel lines remain parallel and evenly spaced, and the origin stays bolted to the floor."},{"start":36.127,"end":41.613,"text":"Yet the entire coordinate grid just sheared into a lattice of tilted diamonds!"},{"start":41.613,"end":48.439,"text":"Multiplying a matrix by any input pair simply reads off that same grid address on the warped sheet."},{"start":48.439,"end":56.06,"text":"Go ahead and tug either arrow tip on the canvas whenever you want to feel the entire grid flex under your hand."}]},"beat_04":{"id":"beat_04","kind":"lecture_beat","title":"The Shaded Unit Square: Scale & Handedness","digest":"8280e824aed6559d8d4b","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/beat_04.m4a","vtt_file":"captions/beat_04.vtt","duration_s":63.49,"lufs":-16.1,"true_peak_db":-5.2,"caption_text":"Once you see a matrix warping the whole sheet, one single geometric measurement tells you almost everything about how that transformation behaves. Focus on the single unit square tucked next to the origin before the warp. As our matrix stretches the plane, that little square balloons into a shaded parallelogram framed by our blue and green arrows. Every other region anywhere on the board scales its area by that exact same factor! In textbooks, this area scaling factor is called the determinant, often taught as a dry cross-multiplication recipe. Here on the board, notice it carries a sign too — positive or negative — tracking handedness. Start with green sitting counterclockwise from blue: signed area is positive. Sweep green closer to blue and area shrinks. What if green crosses clockwise past blue, turning the sheet face-down like flipping a clear map over on glass? Try it yourself in Cold-Call Two.","cues":[{"start":0.02,"end":3.213,"text":"Once you see a matrix warping the whole sheet,"},{"start":3.213,"end":10.046,"text":"one single geometric measurement tells you almost everything about how that transformation behaves."},{"start":10.046,"end":15.282,"text":"Focus on the single unit square tucked next to the origin before the warp."},{"start":15.282,"end":17.708,"text":"As our matrix stretches the plane,"},{"start":17.708,"end":24.094,"text":"that little square balloons into a shaded parallelogram framed by our blue and green arrows."},{"start":24.094,"end":29.905,"text":"Every other region anywhere on the board scales its area by that exact same factor!"},{"start":29.905,"end":34.311,"text":"In textbooks, this area scaling factor is called the determinant,"},{"start":34.311,"end":38.015,"text":"often taught as a dry cross-multiplication recipe."},{"start":38.015,"end":44.464,"text":"Here on the board, notice it carries a sign too — positive or negative — tracking handedness."},{"start":44.464,"end":49.892,"text":"Start with green sitting counterclockwise from blue: signed area is positive."},{"start":49.892,"end":53.213,"text":"Sweep green closer to blue and area shrinks."},{"start":53.213,"end":60.812,"text":"What if green crosses clockwise past blue, turning the sheet face-down like flipping a clear map over on glass?"},{"start":60.812,"end":63.46,"text":"Try it yourself in Cold-Call Two."}]},"beat_05":{"id":"beat_05","kind":"lecture_beat","title":"Why Non-Zero Area Means Every Beacon Has One Unique Home","digest":"b4df9c6984d542a53675","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/beat_05.m4a","vtt_file":"captions/beat_05.vtt","duration_s":59.58,"lufs":-16.1,"true_peak_db":-4.6,"caption_text":"Whether signed area came out positive three or negative two, notice what stayed intact across the entire chalkboard: our tilted grid lines still tile the whole two-dimensional plane without folding two points onto the same spot. Watch our amber target beacon sweep in a wide circle around the origin. Wherever that beacon roams, it sits on one — and only one — diamond grid address. Even better, because no two input points collided, we can run the movie backward! That reverse transformation — un-stretching or un-flipping the warped diamonds back into crisp unit squares — is all an inverse matrix ever does. Which brings us to the edge of the cliff. If positive area tiles the plane upright, and negative area tiles the plane flipped face-down, what happens at the exact boundary in between, when signed area drops to zero?","cues":[{"start":0.02,"end":4.308,"text":"Whether signed area came out positive three or negative two,"},{"start":4.308,"end":8.262,"text":"notice what stayed intact across the entire chalkboard:"},{"start":8.262,"end":16.235,"text":"our tilted grid lines still tile the whole two-dimensional plane without folding two points onto the same spot."},{"start":16.235,"end":21.528,"text":"Watch our amber target beacon sweep in a wide circle around the origin."},{"start":21.528,"end":27.492,"text":"Wherever that beacon roams, it sits on one — and only one — diamond grid address."},{"start":27.492,"end":33.455,"text":"Even better, because no two input points collided, we can run the movie backward!"},{"start":33.455,"end":41.027,"text":"That reverse transformation — un-stretching or un-flipping the warped diamonds back into crisp unit squares —"},{"start":41.027,"end":43.908,"text":"is all an inverse matrix ever does."},{"start":43.908,"end":47.191,"text":"Which brings us to the edge of the cliff."},{"start":47.191,"end":53.758,"text":"If positive area tiles the plane upright, and negative area tiles the plane flipped face-down,"},{"start":53.758,"end":59.55,"text":"what happens at the exact boundary in between, when signed area drops to zero?"}]},"beat_06":{"id":"beat_06","kind":"lecture_beat","title":"Singular Matrices: When a Sheet Pancakes Onto a Single Track","digest":"34841261b33f09e7fe57","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/beat_06.m4a","vtt_file":"captions/beat_06.vtt","duration_s":58.3,"lufs":-16.1,"true_peak_db":-5.0,"caption_text":"Watch the diamonds narrow as our green second-column arrow swings closer and closer toward the line of our blue first-column arrow. In mechanical engineering, this is the onset of gimbal lock in a spacecraft mount or a robot wrist: two steering axes swinging into the exact same direction. The instant green lands on blue's line, green stops offering any independent sideways push at all. Every combination of blue and green can only slide back and forth along that single tilted track! Look at the two test beacons waiting on the board right now: Beacon P floating off to the upper left of the blue track, and Beacon Q resting right along the blue track. In Cold-Call Three, pull the green arrow onto the blue line to collapse space, test both beacons, and slide the hidden canceling-drift fader.","cues":[{"start":0.02,"end":9.552,"text":"Watch the diamonds narrow as our green second-column arrow swings closer and closer toward the line of our blue first-column arrow."},{"start":9.552,"end":16.615,"text":"In mechanical engineering, this is the onset of gimbal lock in a spacecraft mount or a robot wrist:"},{"start":16.615,"end":21.072,"text":"two steering axes swinging into the exact same direction."},{"start":21.072,"end":28.341,"text":"The instant green lands on blue's line, green stops offering any independent sideways push at all."},{"start":28.341,"end":35.542,"text":"Every combination of blue and green can only slide back and forth along that single tilted track!"},{"start":35.542,"end":39.931,"text":"Look at the two test beacons waiting on the board right now:"},{"start":39.931,"end":47.817,"text":"Beacon P floating off to the upper left of the blue track, and Beacon Q resting right along the blue track."},{"start":47.817,"end":54.743,"text":"In Cold-Call Three, pull the green arrow onto the blue line to collapse space, test both beacons,"},{"start":54.743,"end":58.27,"text":"and slide the hidden canceling-drift fader."}]},"beat_07":{"id":"beat_07","kind":"lecture_beat","title":"Naming What You Just Saw: Column Space vs. Nullspace","digest":"27962878b146bc283fe2","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/beat_07.m4a","vtt_file":"captions/beat_07.vtt","duration_s":59.18,"lufs":-16.1,"true_peak_db":-5.2,"caption_text":"What you just felt under that slider normally waits until week three of a university course, yet you already hold the whole picture in your hands. Look at the split chalkboard now: input space on the left, output space on the right. On the right lives the column space — every target beacon your column arrows can genuinely reach. When area was non-zero, column space filled the entire board; when area hit zero, column space collapsed into that single tilted line. Now look on the left in crimson: mathematicians call that canceling drift direction the nullspace. Whenever an entire sheet crushes down onto one line, a whole canceling family of input directions must crush straight into the origin! Any vector on that crimson nullspace line produces zero movement at the output. Add any multiple of that stealth drift to a working solution, and your output tip stays frozen like a statue.","cues":[{"start":0.02,"end":5.961,"text":"What you just felt under that slider normally waits until week three of a university course,"},{"start":5.961,"end":9.736,"text":"yet you already hold the whole picture in your hands."},{"start":9.736,"end":15.491,"text":"Look at the split chalkboard now: input space on the left, output space on the right."},{"start":15.491,"end":21.989,"text":"On the right lives the column space — every target beacon your column arrows can genuinely reach."},{"start":21.989,"end":27.249,"text":"When area was non-zero, column space filled the entire board; when area hit zero,"},{"start":27.249,"end":30.962,"text":"column space collapsed into that single tilted line."},{"start":30.962,"end":37.522,"text":"Now look on the left in crimson: mathematicians call that canceling drift direction the nullspace."},{"start":37.522,"end":40.988,"text":"Whenever an entire sheet crushes down onto one line,"},{"start":40.988,"end":46.495,"text":"a whole canceling family of input directions must crush straight into the origin!"},{"start":46.495,"end":51.879,"text":"Any vector on that crimson nullspace line produces zero movement at the output."},{"start":51.879,"end":59.15,"text":"Add any multiple of that stealth drift to a working solution, and your output tip stays frozen like a statue."}]},"beat_08":{"id":"beat_08","kind":"lecture_beat","title":"Three Dimensions & Beyond: Boxes Flattening Into Shadow Planes","digest":"c0d0dffd16e7c837d305","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/beat_08.m4a","vtt_file":"captions/beat_08.vtt","duration_s":65.52,"lufs":-16.1,"true_peak_db":-5.1,"caption_text":"Now step back and watch how effortlessly your two-dimensional intuition scales up into three dimensions and beyond — the climax of Gilbert Strang's opening lecture. Here on the board sit three column arrows in three-dimensional space. When each arrow brings a genuinely fresh direction, together they frame a solid slanted box with real volume, and their combinations reach every single beacon anywhere in the room. Now watch the third arrow sink down until it lies flat inside the tabletop plane already spanned by the first two arrows — for instance, when the third column is simply a combination of the first two. Instantly, the box's volume vanishes! All of three-dimensional space pancakes onto a flat two-dimensional shadow sheet. Any beacon floating above or below that tabletop has zero solutions, while every beacon resting on the tabletop inherits an infinite line of nullspace drift.","cues":[{"start":0.02,"end":8.234,"text":"Now step back and watch how effortlessly your two-dimensional intuition scales up into three dimensions and beyond —"},{"start":8.234,"end":11.999,"text":"the climax of Gilbert Strang's opening lecture."},{"start":11.999,"end":17.27,"text":"Here on the board sit three column arrows in three-dimensional space."},{"start":17.27,"end":25.005,"text":"When each arrow brings a genuinely fresh direction, together they frame a solid slanted box with real volume,"},{"start":25.005,"end":30.344,"text":"and their combinations reach every single beacon anywhere in the room."},{"start":30.344,"end":38.969,"text":"Now watch the third arrow sink down until it lies flat inside the tabletop plane already spanned by the first two arrows —"},{"start":38.969,"end":44.788,"text":"for instance, when the third column is simply a combination of the first two."},{"start":44.788,"end":47.868,"text":"Instantly, the box's volume vanishes!"},{"start":47.868,"end":53.96,"text":"All of three-dimensional space pancakes onto a flat two-dimensional shadow sheet."},{"start":53.96,"end":58.889,"text":"Any beacon floating above or below that tabletop has zero solutions,"},{"start":58.889,"end":65.49,"text":"while every beacon resting on the tabletop inherits an infinite line of nullspace drift."}]},"beat_09":{"id":"beat_09","kind":"lecture_beat","title":"The Three Fates of Any System — Ready for Your Six-Line Solver","digest":"46143698224af5f5c05a","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/beat_09.m4a","vtt_file":"captions/beat_09.vtt","duration_s":57.65,"lufs":-16.1,"true_peak_db":-5.2,"caption_text":"Look at the three fates summarized across our chalkboard — every case a linear solver will ever face. First: when the signed area between our two column arrows is non-zero, the warped grid covers the entire plane and every beacon has one unique solution. Second: when signed area vanishes to zero, both columns lie on one track. How do we test in code whether our target beacon also rests on that exact track? By checking the signed area between a column arrow and the beacon itself! If the beacon forms non-zero area with the column track, it floats off the line — zero solutions. If that area is also zero, the beacon sits right on the collapsed track — unlocking infinitely many solutions along the nullspace! Scroll down to the Problem-Set Code Bench to build that exact guard in six lines, then step into your Oral Chalkboard Viva.","cues":[{"start":0.02,"end":6.977,"text":"Look at the three fates summarized across our chalkboard — every case a linear solver will ever face."},{"start":6.977,"end":11.7,"text":"First: when the signed area between our two column arrows is non-zero,"},{"start":11.7,"end":17.38,"text":"the warped grid covers the entire plane and every beacon has one unique solution."},{"start":17.38,"end":22.55,"text":"Second: when signed area vanishes to zero, both columns lie on one track."},{"start":22.55,"end":28.167,"text":"How do we test in code whether our target beacon also rests on that exact track?"},{"start":28.167,"end":33.337,"text":"By checking the signed area between a column arrow and the beacon itself!"},{"start":33.337,"end":40.038,"text":"If the beacon forms non-zero area with the column track, it floats off the line — zero solutions."},{"start":40.038,"end":44.953,"text":"If that area is also zero, the beacon sits right on the collapsed track —"},{"start":44.953,"end":49.037,"text":"unlocking infinitely many solutions along the nullspace!"},{"start":49.037,"end":54.463,"text":"Scroll down to the Problem-Set Code Bench to build that exact guard in six lines,"},{"start":54.463,"end":57.62,"text":"then step into your Oral Chalkboard Viva."}]},"cc1_trap_cartesian":{"id":"cc1_trap_cartesian","kind":"cold_call:cc1:trap_cartesian","title":"The Column Picture vs. The Cartesian Habit (trap_cartesian)","digest":"978330576b306e3e10d0","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc1_trap_cartesian.m4a","vtt_file":"captions/cc1_trap_cartesian.vtt","duration_s":24.58,"lufs":-16.1,"true_peak_db":-5.1,"caption_text":"Aha — look how far past the beacon our tip just flew! Dialing five and four is our old square-grid reflex, from when basis arrows had length one along the axes. Here each blue step already carries you two units east and one north. Pull both multipliers down and watch where two blue steps land first.","cues":[{"start":0.02,"end":4.563,"text":"Aha — look how far past the beacon our tip just flew!"},{"start":4.563,"end":13.052,"text":"Dialing five and four is our old square-grid reflex, from when basis arrows had length one along the axes."},{"start":13.052,"end":18.786,"text":"Here each blue step already carries you two units east and one north."},{"start":18.786,"end":24.55,"text":"Pull both multipliers down and watch where two blue steps land first."}]},"cc1_trap_swapped":{"id":"cc1_trap_swapped","kind":"cold_call:cc1:trap_swapped","title":"The Column Picture vs. The Cartesian Habit (trap_swapped)","digest":"3c3214d00e1fd2e60271","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc1_trap_swapped.m4a","vtt_file":"captions/cc1_trap_swapped.vtt","duration_s":21.41,"lufs":-16.1,"true_peak_db":-5.2,"caption_text":"Ooh, you are right next door — a clean mirror reflection across the diagonal! One blue step plus two green steps climbed higher northward than it reached eastward. Swap which arrow gets the double step so the shallower blue arrow carries us farther east.","cues":[{"start":0.02,"end":6.589,"text":"Ooh, you are right next door — a clean mirror reflection across the diagonal!"},{"start":6.589,"end":13.776,"text":"One blue step plus two green steps climbed higher northward than it reached eastward."},{"start":13.776,"end":21.38,"text":"Swap which arrow gets the double step so the shallower blue arrow carries us farther east."}]},"cc1_miss_general":{"id":"cc1_miss_general","kind":"cold_call:cc1:miss_general","title":"The Column Picture vs. The Cartesian Habit (miss_general)","digest":"25f34ac6fbbfaa2477d5","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc1_miss_general.m4a","vtt_file":"captions/cc1_miss_general.vtt","duration_s":20.83,"lufs":-16.1,"true_peak_db":-5.3,"caption_text":"Watch the dashed gap between your arrow tip and the amber beacon. Our blue arrow leans shallower toward the east, while our green arrow climbs steeper toward the north. Nudge one multiplier at a time until your parallelogram corner snaps right onto the beacon.","cues":[{"start":0.02,"end":5.391,"text":"Watch the dashed gap between your arrow tip and the amber beacon."},{"start":5.391,"end":13.485,"text":"Our blue arrow leans shallower toward the east, while our green arrow climbs steeper toward the north."},{"start":13.485,"end":20.8,"text":"Nudge one multiplier at a time until your parallelogram corner snaps right onto the beacon."}]},"cc1_hit":{"id":"cc1_hit","kind":"cold_call:cc1:hit","title":"The Column Picture vs. The Cartesian Habit (hit)","digest":"b0f7354a5a8bb26689ee","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc1_hit.m4a","vtt_file":"captions/cc1_hit.vtt","duration_s":22.86,"lufs":-16.1,"true_peak_db":-5.3,"caption_text":"Spot on! Two steps along our blue arrow plus one step along our green arrow land dead center on the amber beacon. Notice the quiet miracle on the inset: the exact point where those two straight lines cross in the row picture gives the exact two weights that steer our column arrows to the target!","cues":[{"start":0.02,"end":1.155,"text":"Spot on!"},{"start":1.155,"end":9.104,"text":"Two steps along our blue arrow plus one step along our green arrow land dead center on the amber beacon."},{"start":9.104,"end":12.084,"text":"Notice the quiet miracle on the inset:"},{"start":12.084,"end":22.83,"text":"the exact point where those two straight lines cross in the row picture gives the exact two weights that steer our column arrows to the target!"}]},"cc2_trap_positive":{"id":"cc2_trap_positive","kind":"cold_call:cc2:trap_positive","title":"Matrices as Space Warpers & Negative Signed Area (Orientation Flip) (trap_positive)","digest":"cb7422d5b8020a461e02","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc2_trap_positive.m4a","vtt_file":"captions/cc2_trap_positive.vtt","duration_s":23.16,"lufs":-16.1,"true_peak_db":-4.7,"caption_text":"Your parallelogram covers two full unit squares, yet check its handedness: our green arrow still sits counterclockwise above our blue arrow. The sheet sheared sideways without turning face-down. Pull the green tip clockwise right across the blue arrow's line into the lower half of the board.","cues":[{"start":0.02,"end":5.699,"text":"Your parallelogram covers two full unit squares, yet check its handedness:"},{"start":5.699,"end":11.014,"text":"our green arrow still sits counterclockwise above our blue arrow."},{"start":11.014,"end":15.455,"text":"The sheet sheared sideways without turning face-down."},{"start":15.455,"end":23.13,"text":"Pull the green tip clockwise right across the blue arrow's line into the lower half of the board."}]},"cc2_trap_zero":{"id":"cc2_trap_zero","kind":"cold_call:cc2:trap_zero","title":"Matrices as Space Warpers & Negative Signed Area (Orientation Flip) (trap_zero)","digest":"206af419fa608b25b446","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc2_trap_zero.m4a","vtt_file":"captions/cc2_trap_zero.vtt","duration_s":20.83,"lufs":-16.1,"true_peak_db":-5.2,"caption_text":"Right there on the knife-edge boundary! You squashed the whole square flat onto the blue line, leaving zero area. Keep pulling the green arrow clockwise through the line into the lower half until the flipped crimson sheet opens back up to size negative two.","cues":[{"start":0.02,"end":3.516,"text":"Right there on the knife-edge boundary!"},{"start":3.516,"end":9.54,"text":"You squashed the whole square flat onto the blue line, leaving zero area."},{"start":9.54,"end":20.8,"text":"Keep pulling the green arrow clockwise through the line into the lower half until the flipped crimson sheet opens back up to size negative two."}]},"cc2_miss_general":{"id":"cc2_miss_general","kind":"cold_call:cc2:miss_general","title":"Matrices as Space Warpers & Negative Signed Area (Orientation Flip) (miss_general)","digest":"03e697ef348034d696a5","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc2_miss_general.m4a","vtt_file":"captions/cc2_miss_general.vtt","duration_s":21.88,"lufs":-16.1,"true_peak_db":-5.3,"caption_text":"Watch the live signed-area readout as you drag the green tip. Crossing clockwise below the blue arrow turns the shading crimson for reversed orientation, and vertical distance below the blue line sets the area. Aim for a flipped crimson sheet of negative two.","cues":[{"start":0.02,"end":5.316,"text":"Watch the live signed-area readout as you drag the green tip."},{"start":5.316,"end":12.609,"text":"Crossing clockwise below the blue arrow turns the shading crimson for reversed orientation,"},{"start":12.609,"end":17.521,"text":"and vertical distance below the blue line sets the area."},{"start":17.521,"end":21.85,"text":"Aim for a flipped crimson sheet of negative two."}]},"cc2_hit":{"id":"cc2_hit","kind":"cold_call:cc2:hit","title":"Matrices as Space Warpers & Negative Signed Area (Orientation Flip) (hit)","digest":"e79f0d7ce4b1f5033bd2","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc2_hit.m4a","vtt_file":"captions/cc2_hit.vtt","duration_s":21.34,"lufs":-16.1,"true_peak_db":-5.1,"caption_text":"Look at that crimson flip — space just turned inside-out! By sweeping our green arrow clockwise past our blue arrow, every shape on the board became its mirror reflection while doubling in area. That single negative sign is how graphics and physics engines catch an inverted mesh.","cues":[{"start":0.02,"end":4.551,"text":"Look at that crimson flip — space just turned inside-out!"},{"start":4.551,"end":8.873,"text":"By sweeping our green arrow clockwise past our blue arrow,"},{"start":8.873,"end":14.797,"text":"every shape on the board became its mirror reflection while doubling in area."},{"start":14.797,"end":21.31,"text":"That single negative sign is how graphics and physics engines catch an inverted mesh."}]},"cc3_not_collapsed":{"id":"cc3_not_collapsed","kind":"cold_call:cc3:not_collapsed","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider (not_collapsed)","digest":"e2843d5cd307dc007b53","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc3_not_collapsed.m4a","vtt_file":"captions/cc3_not_collapsed.vtt","duration_s":21.87,"lufs":-16.1,"true_peak_db":-4.8,"caption_text":"Our grid still covers open two-dimensional area! Drag a non-zero green arrow tip right onto the dashed track of our blue arrow — such as four east and two north — until signed area drops to zero and the whole grid pancakes onto one single line.","cues":[{"start":0.02,"end":4.625,"text":"Our grid still covers open two-dimensional area!"},{"start":4.625,"end":11.449,"text":"Drag a non-zero green arrow tip right onto the dashed track of our blue arrow —"},{"start":11.449,"end":14.492,"text":"such as four east and two north —"},{"start":14.492,"end":21.84,"text":"until signed area drops to zero and the whole grid pancakes onto one single line."}]},"cc3_collapsed_ready":{"id":"cc3_collapsed_ready","kind":"cold_call:cc3:collapsed_ready","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider (collapsed_ready)","digest":"ca100dccc38120e586b5","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc3_collapsed_ready.m4a","vtt_file":"captions/cc3_collapsed_ready.vtt","duration_s":25.15,"lufs":-16.1,"true_peak_db":-5.3,"caption_text":"There goes an entire dimension — our whole two-dimensional sheet just pancaked flat onto a single tilted track with zero area left! Now tap Beacon P off the line and Beacon Q on the line to see why one target becomes impossible while the other unlocks a ghost slider.","cues":[{"start":0.02,"end":3.187,"text":"There goes an entire dimension —"},{"start":3.187,"end":12.511,"text":"our whole two-dimensional sheet just pancaked flat onto a single tilted track with zero area left!"},{"start":12.511,"end":25.12,"text":"Now tap Beacon P off the line and Beacon Q on the line to see why one target becomes impossible while the other unlocks a ghost slider."}]},"cc3_beacon_p_unreachable":{"id":"cc3_beacon_p_unreachable","kind":"cold_call:cc3:beacon_p_unreachable","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider (beacon_p_unreachable)","digest":"4eaa0275e738822b4521","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc3_beacon_p_unreachable.m4a","vtt_file":"captions/cc3_beacon_p_unreachable.vtt","duration_s":21.1,"lufs":-16.1,"true_peak_db":-5.3,"caption_text":"No matter how wildly you dial the blue and green multipliers, every combination stays trapped on that single tilted track. Beacon P floats off the track with zero solutions — and look at the row-picture inset: the two constraint lines turned parallel and never meet!","cues":[{"start":0.02,"end":4.781,"text":"No matter how wildly you dial the blue and green multipliers,"},{"start":4.781,"end":9.761,"text":"every combination stays trapped on that single tilted track."},{"start":9.761,"end":16.353,"text":"Beacon P floats off the track with zero solutions — and look at the row-picture inset:"},{"start":16.353,"end":21.07,"text":"the two constraint lines turned parallel and never meet!"}]},"cc3_beacon_q_nullspace":{"id":"cc3_beacon_q_nullspace","kind":"cold_call:cc3:beacon_q_nullspace","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider (beacon_q_nullspace)","digest":"66cce602b302164eb0b6","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc3_beacon_q_nullspace.m4a","vtt_file":"captions/cc3_beacon_q_nullspace.vtt","duration_s":21.87,"lufs":-16.1,"true_peak_db":-4.8,"caption_text":"Beacon Q sits right on our collapsed track! Now drag the crimson Ghost Nullspace Slider back and forth. Watch the blue and green input weights trade off continuously while their combined output tip stays frozen dead-still on the beacon — an infinite line of solutions!","cues":[{"start":0.02,"end":3.813,"text":"Beacon Q sits right on our collapsed track!"},{"start":3.813,"end":8.795,"text":"Now drag the crimson Ghost Nullspace Slider back and forth."},{"start":8.795,"end":18.984,"text":"Watch the blue and green input weights trade off continuously while their combined output tip stays frozen dead-still on the beacon —"},{"start":18.984,"end":21.84,"text":"an infinite line of solutions!"}]},"cc3_hit":{"id":"cc3_hit","kind":"cold_call:cc3:hit","title":"Dimensional Collapse (Area = 0) & The Ghost Nullspace Slider (hit)","digest":"837f374536d5de6fa827","model":"gemini-3.8-flash-tts","voice":"charon","audio_file":"audio/cc3_hit.m4a","vtt_file":"captions/cc3_hit.vtt","duration_s":20.07,"lufs":-16.1,"true_peak_db":-5.3,"caption_text":"Brilliant chalkboard work. You collapsed two dimensions onto one column-space line, proved off-line beacons have zero solutions, and slid smoothly along the invisible nullspace while the output never budged. You now own the deepest geometric secret in linear algebra.","cues":[{"start":0.02,"end":2.348,"text":"Brilliant chalkboard work."},{"start":2.348,"end":9.536,"text":"You collapsed two dimensions onto one column-space line, proved off-line beacons have zero solutions,"},{"start":9.536,"end":15.423,"text":"and slid smoothly along the invisible nullspace while the output never budged."},{"start":15.423,"end":20.04,"text":"You now own the deepest geometric secret in linear algebra."}]}}}};
/* University Chalkboard Foundry — 60 fps Living Chalkboard, Socratic Cold-Calls, TA, Worker & Sealed Viva */
(function () {
  'use strict';

  const CONFIG = window.__SEMINAR_CONFIG__;
  if (!CONFIG) {
    throw new Error('Missing __SEMINAR_CONFIG__ payload.');
  }

  const SANDBOX_TIMEOUT_MS = 250;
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

  function resolveSealedQuestion(qMeta) {
    for (let k = 0; k < qMeta.optionCount; k++) {
      if (computeChoiceHash(qMeta.salt, qMeta.id, k) === qMeta.expectedHash) {
        const ukey = computeUnlockKey(qMeta.salt, qMeta.id, k);
        return { winnerIdx: k, payload: decryptCtrJson(ukey, qMeta.sealed) };
      }
    }
    return null;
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

    // Optional RAM-only Gemini API key for live Office-Hours TA
    liveGeminiKey: '',
    activeWorker: null,
    lastFailedCaseArgs: null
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
    a2xMinus: document.getElementById('a2x-minus'),
    a2xPlus: document.getElementById('a2x-plus'),
    a2yMinus: document.getElementById('a2y-minus'),
    a2yPlus: document.getElementById('a2y-plus'),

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
    taKeyInput: document.getElementById('ta-api-key-input'),
    taKeySaveBtn: document.getElementById('ta-api-key-save'),
    taKeyStatus: document.getElementById('ta-api-key-status'),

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

    if (meta) {
      els.captionSpeaker.textContent = speakerLabel || 'Professor · Board Coaching';
      els.captionText.textContent = meta.caption_text;
      if (!state.isMuted) {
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
    els.captionSpeaker.textContent = speakerLabel || 'Professor · Synchronized Transcript';
    if (!meta || !meta.cues || !meta.cues.length) return;
    let chosen = meta.cues[0];
    for (let i = 0; i < meta.cues.length; i++) {
      const c = meta.cues[i];
      if (tSec >= c.start && tSec <= c.end + 0.15) {
        chosen = c;
        break;
      }
      if (tSec > c.end) chosen = c;
    }
    if (els.captionText.textContent !== chosen.text) {
      els.captionText.textContent = chosen.text;
    }
  }

  /* ---------------- Keyframe Evaluation for Lecture Beats ---------------- */
  function applyBeatAtProgress(beat, progress01) {
    const p = clamp(progress01, 0, 1);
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
    state.activeColdCallId = null;
    state.ccOverlay = null;
    state.tween = null;
    state.beatIndex = idx;
    state.beatTime = 0;
    state.beatDuration = meta ? meta.duration_s : 52;

    els.sandboxBanner.hidden = true;
    els.ccCard.hidden = true;
    els.a2ControlBlock.hidden = true;

    els.beatKicker.textContent = 'Seminar Beat ' + beat.number + ' of ' + CONFIG.lectureBeats.length;
    els.beatTitle.textContent = beat.title;
    els.formulaBanner.textContent = beat.board_formula;

    if (meta) {
      lectureAudio.src = meta.audio_file;
      lectureAudio.playbackRate = state.playbackRate;
      lectureAudio.currentTime = 0;
      if (!preserveOnboardingCaption) {
        updateCaptionForTime(beat.id, 0, 'Professor · ' + beat.chapter_pill);
      }
    }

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

  function startPlayback() {
    if (state.mode === 'cold_call') {
      // Starting playback while in a cold-call loads the current beat cleanly
      state.mode = 'lecture';
      state.activeColdCallId = null;
      els.ccCard.hidden = true;
    }
    if (state.mode === 'sandbox') {
      resumeProfessorFromSandbox();
      return;
    }

    if (!feedbackAudio.paused) feedbackAudio.pause();
    state.isPlaying = true;
    state.lastRafTs = performance.now();
    updatePlayButtonLabel();

    if (!state.isMuted) {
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
    els.playPauseBtn.textContent = state.isPlaying ? 'Pause' : 'Play Seminar';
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
      els.a2ControlBlock.hidden = false;
      els.beatKicker.textContent = 'LIVE CHALKBOARD SANDBOX · Lecture Paused';
      syncControlsFromState();
      ensureAnimationLoop();
    }
  }

  function resumeProfessorFromSandbox() {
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

    pausePlayback();
    state.mode = 'cold_call';
    state.activeColdCallId = ccId;
    state.ccOverlay = null;
    state.tween = null;
    state.renderKind = 'grid_warp';
    state.gridMorph = 1.0;
    state.showArea = ccId !== 'cc1';
    state.showRowLines = false;

    state.a1 = cc.initial_board.a1.slice();
    state.a2 = cc.initial_board.a2.slice();
    state.x = cc.initial_board.x.slice();
    state.b = cc.initial_board.b ? cc.initial_board.b.slice() : null;
    state.targetWorldRange = 6.4;

    els.sandboxBanner.hidden = true;
    els.ccCard.hidden = false;
    els.ccBadge.textContent = cc.badge;
    els.ccTitle.textContent = cc.title;
    els.ccQuestion.textContent = cc.question;
    els.ccFeedback.hidden = true;
    els.ccContinueBtn.hidden = !state.done[ccId];

    els.beatKicker.textContent = cc.badge + ' · Interactive Chalkboard Check';
    els.beatTitle.textContent = cc.title;

    if (ccId === 'cc1') {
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
      const area = signedArea(state.a1, state.a2);
      const a2Norm = Math.hypot(state.a2[0], state.a2[1]);
      if (Math.abs(area) < 0.08 && a2Norm > 0.4) {
        state.ccOverlay = 'cc3_collapsed';
        showColdCallFeedback(cc.branches.collapsed_ready, 'tone-ok');
        maybeCompleteCC3(cc);
      } else {
        state.ccOverlay = null;
        showColdCallFeedback(cc.branches.not_collapsed, 'tone-trap');
      }
      requestSingleFrame();
    }
  }

  function handleCC3BeaconP() {
    const cc = CONFIG.coldCalls.find(function (c) { return c.id === 'cc3'; });
    const area = signedArea(state.a1, state.a2);
    const a2Norm = Math.hypot(state.a2[0], state.a2[1]);
    if (Math.abs(area) >= 0.08 || a2Norm <= 0.4) {
      showColdCallFeedback(cc.branches.not_collapsed, 'tone-trap');
      return;
    }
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
    const cc = CONFIG.coldCalls.find(function (c) { return c.id === 'cc3'; });
    const area = signedArea(state.a1, state.a2);
    const a2Norm = Math.hypot(state.a2[0], state.a2[1]);
    if (Math.abs(area) >= 0.08 || a2Norm <= 0.4) {
      showColdCallFeedback(cc.branches.not_collapsed, 'tone-trap');
      return;
    }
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

    if (label) {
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

    if (label) {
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
    ctx.fillText('Crossing Solution (2, 1)', meet[0] + 10, meet[1] - 10);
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
    const w = Math.min(168, cssW * 0.44);
    const h = 112;
    const x0 = cssW - w - 12;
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
      ctx.fillText('Row Picture: Meet (2,1)', x0 + 8, y0 + 16);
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
      ctx.fillText('Row Picture: Parallel!', x0 + 8, y0 + 16);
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
      ctx.fillText('Row Picture: Same Line!', x0 + 8, y0 + 16);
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
    ctx.fillText('INPUT SPACE (x₁, x₂)', 14, 24);
    ctx.fillStyle = COLORS.collapse;
    ctx.fillText('Nullspace Av = 0', 14, 42);
    ctx.fillStyle = COLORS.ink;
    ctx.fillText('OUTPUT SPACE (Ax)', mid + 14, 24);
    ctx.fillStyle = COLORS.col1;
    ctx.fillText('1D Column Space', mid + 14, 42);
    ctx.restore();
  }

  function drawThreeDCollapse(cssW, cssH) {
    const cx = cssW * 0.5;
    const cy = cssH * 0.58;
    const sc = Math.min(cssW, cssH) * 0.12;
    const ang = state.rot3d;
    const proj = function (x, y, z) {
      const rx = x * Math.cos(ang) - y * Math.sin(ang);
      const ry = x * Math.sin(ang) + y * Math.cos(ang);
      return [cx + (rx - ry * 0.55) * sc, cy - (z * 0.95 + ry * 0.36) * sc];
    };

    ctx.save();
    // Draw flat z=0 shadow tabletop grid
    ctx.strokeStyle = COLORS.gridRef;
    ctx.lineWidth = 1;
    for (let k = -3; k <= 3; k++) {
      const p0 = proj(k, -3, 0), p1 = proj(k, 3, 0);
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      const q0 = proj(-3, k, 0), q1 = proj(3, k, 0);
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
    ctx.fillStyle = state.c3z < 0.12 ? 'rgba(185, 28, 28, 0.18)' : 'rgba(29, 78, 216, 0.11)';
    ctx.strokeStyle = state.c3z < 0.12 ? COLORS.collapse : COLORS.inkMuted;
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
    drawArrow(O[0], O[1], P3[0], P3[1], state.c3z < 0.12 ? COLORS.collapse : COLORS.target, 3.2, false);

    ctx.font = '700 12.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = state.c3z < 0.12 ? COLORS.collapse : COLORS.ink;
    const msg = state.c3z < 0.12
      ? '3D VOLUME = 0.0 → COLLAPSED TO 2D SHADOW TABLETOP!'
      : '3D BOX VOLUME = +' + fmtNum(state.c3z * 4.72) + ' → FILLS ALL OF ℝ³';
    ctx.fillText(msg, 16, 26);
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
      ctx.fillText(cards[i].title, x0 + 8, y0 + 22);
      ctx.fillStyle = COLORS.ink;
      ctx.font = '600 11.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(cards[i].sub, x0 + 8, y0 + 40);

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
      ctx.fillText(cards[i].tag, x0 + 8, y0 + h - 12);
    }
    ctx.restore();
  }

  function renderChalkboardFrame() {
    const dims = resizeCanvasIfNeeded();
    const cssW = dims.cssW;
    const cssH = dims.cssH;
    const dpr = dims.dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, cssW, cssH);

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
    const range = state.worldRange;

    drawReferenceGrid(cssW, cssH, range);

    if (state.activeColdCallId === 'cc3') {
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
    const hasCombo = Math.hypot(state.x[0], state.x[1]) > 0.02 && state.activeColdCallId !== 'cc2';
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

    // Draggable handles on tips
    const canDragA1 = state.mode !== 'cold_call';
    const canDragA2 = state.activeColdCallId !== 'cc1';
    if (canDragA1) {
      drawDragHandle(A1[0], A1[1], COLORS.col1, 'a₁=(' + fmtNum(state.a1[0]) + ',' + fmtNum(state.a1[1]) + ')');
    } else {
      drawDragHandle(A1[0], A1[1], COLORS.col1, 'a₁=(2,1)');
    }
    if (canDragA2) {
      drawDragHandle(A2[0], A2[1], COLORS.col2, 'a₂=(' + fmtNum(state.a2[0]) + ',' + fmtNum(state.a2[1]) + ')');
    } else {
      drawDragHandle(A2[0], A2[1], COLORS.col2, 'a₂=(1,2)');
    }

    // Target Beacon(s)
    if (state.activeColdCallId === 'cc3') {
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
      const dt = state.lastRafTs ? Math.min(0.1, (nowTs - state.lastRafTs) / 1000) : 0.016;
      state.lastRafTs = nowTs;

      if (!state.isMuted && !lectureAudio.paused && Number.isFinite(lectureAudio.currentTime) && lectureAudio.currentTime > 0) {
        state.beatTime = lectureAudio.currentTime;
        if (Number.isFinite(lectureAudio.duration) && lectureAudio.duration > 1) {
          state.beatDuration = lectureAudio.duration;
        }
      } else {
        state.beatTime += dt * state.playbackRate;
      }

      const progress = state.beatDuration > 0 ? clamp(state.beatTime / state.beatDuration, 0, 1) : 0;
      applyBeatAtProgress(beat, progress);
      updateCaptionForTime(beat.id, state.beatTime, 'Professor · ' + beat.chapter_pill);
      syncControlsFromState();
      renderChalkboardFrame();

      if (state.beatTime >= state.beatDuration - 0.04) {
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
    if (Math.abs(state.worldRange - state.targetWorldRange) > 0.05) {
      ensureAnimationLoop();
    }
  }

  function ensureAnimationLoop() {
    if (!state.rafId && !document.hidden) {
      state.rafId = window.requestAnimationFrame(tickFrame);
    }
  }

  function requestSingleFrame() {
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

    if (state.mode === 'lecture') {
      interruptIntoSandbox();
    }

    const range = state.worldRange;
    const pA1 = worldToScreen(state.a1[0], state.a1[1], cssW, cssH, range);
    const pA2 = worldToScreen(state.a2[0], state.a2[1], cssW, cssH, range);
    const out = comboOutput(state.a1, state.a2, state.x);
    const pCombo = worldToScreen(out[0], out[1], cssW, cssH, range);

    const dA1 = Math.hypot(sx - pA1[0], sy - pA1[1]);
    const dA2 = Math.hypot(sx - pA2[0], sy - pA2[1]);
    const dCombo = Math.hypot(sx - pCombo[0], sy - pCombo[1]);
    const hitRadius = 32; // 64x64px touch target diameter >= 44x44px

    let chosen = null;
    if (state.activeColdCallId === 'cc1') {
      if (dCombo <= hitRadius * 1.4) chosen = 'combo';
    } else if (state.activeColdCallId === 'cc2' || state.activeColdCallId === 'cc3') {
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

  canvas.addEventListener('pointermove', function (ev) {
    if (!state.dragHandle) return;
    const loc = getCanvasLocalCoords(ev);
    const wpt = screenToWorld(loc[0], loc[1], loc[2], loc[3], state.worldRange);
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
        state.x = [clamp(snapHalf(rawX1), -4, 6), clamp(snapHalf(rawX2), -4, 6)];
      }
    }
    syncControlsFromState();
    requestSingleFrame();
  });

  function endCanvasDrag() {
    state.dragHandle = null;
  }
  canvas.addEventListener('pointerup', endCanvasDrag);
  canvas.addEventListener('pointercancel', endCanvasDrag);

  /* ---------------- UI Sync & Controls ---------------- */
  function syncControlsFromState() {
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

    els.x1Slider.value = String(clamp(state.x[0], -4, 6));
    els.x2Slider.value = String(clamp(state.x[1], -4, 6));
    els.x1Val.textContent = fmtNum(state.x[0]);
    els.x2Val.textContent = fmtNum(state.x[1]);

    els.a2xVal.textContent = fmtNum(state.a2[0]);
    els.a2yVal.textContent = fmtNum(state.a2[1]);

    const pct = state.beatDuration > 0 ? clamp((state.beatTime / state.beatDuration) * 1000, 0, 1000) : 0;
    els.scrubSlider.value = String(Math.round(pct));
    els.timeReadout.textContent = fmtTime(state.beatTime) + ' / ' + fmtTime(state.beatDuration);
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
      ? 'Oral Chalkboard Viva UNLOCKED — defend all 3 unfamiliar transfer cases below to decrypt your Class 01 Run Card.'
      : 'Complete Cold-Calls 1–3 and the 6-Case Problem-Set Bench above to unlock Viva Defense commitment buttons.';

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

  els.scrubSlider.addEventListener('input', function () {
    if (state.mode === 'sandbox') {
      state.mode = 'lecture';
      els.sandboxBanner.hidden = true;
    }
    if (state.mode === 'cold_call') {
      state.mode = 'lecture';
      state.activeColdCallId = null;
      els.ccCard.hidden = true;
    }
    const frac = clamp(Number(els.scrubSlider.value) / 1000, 0, 1);
    state.beatTime = frac * state.beatDuration;
    if (!state.isMuted && Number.isFinite(lectureAudio.duration)) {
      try { lectureAudio.currentTime = state.beatTime; } catch (_e) { /* ignore before metadata */ }
    }
    const beat = CONFIG.lectureBeats[state.beatIndex];
    applyBeatAtProgress(beat, frac);
    updateCaptionForTime(beat.id, state.beatTime, 'Professor · ' + beat.chapter_pill);
    syncControlsFromState();
    requestSingleFrame();
  });

  els.resumeProfBtn.addEventListener('click', resumeProfessorFromSandbox);

  function nudgeWeight(idx, val) {
    if (state.mode === 'lecture') interruptIntoSandbox();
    state.x[idx] = clamp(snapHalf(val), -4, 6);
    syncControlsFromState();
    requestSingleFrame();
  }

  els.x1Slider.addEventListener('input', function () { nudgeWeight(0, Number(els.x1Slider.value)); });
  els.x2Slider.addEventListener('input', function () { nudgeWeight(1, Number(els.x2Slider.value)); });
  els.x1Minus.addEventListener('click', function () { nudgeWeight(0, state.x[0] - 0.5); });
  els.x1Plus.addEventListener('click', function () { nudgeWeight(0, state.x[0] + 0.5); });
  els.x2Minus.addEventListener('click', function () { nudgeWeight(1, state.x[1] - 0.5); });
  els.x2Plus.addEventListener('click', function () { nudgeWeight(1, state.x[1] + 0.5); });

  function nudgeA2(comp, delta) {
    if (state.mode === 'lecture') interruptIntoSandbox();
    state.a2[comp] = clamp(snapHalf(state.a2[comp] + delta), -6, 6);
    syncControlsFromState();
    requestSingleFrame();
  }
  els.a2xMinus.addEventListener('click', function () { nudgeA2(0, -0.5); });
  els.a2xPlus.addEventListener('click', function () { nudgeA2(0, 0.5); });
  els.a2yMinus.addEventListener('click', function () { nudgeA2(1, -0.5); });
  els.a2yPlus.addEventListener('click', function () { nudgeA2(1, 0.5); });

  els.ccCommitBtn.addEventListener('click', evaluateColdCallCommit);
  els.ccContinueBtn.addEventListener('click', function () {
    const nextIdx = clamp(state.beatIndex + 1, 0, CONFIG.lectureBeats.length - 1);
    loadBeat(nextIdx, true);
  });

  els.cc3TestPBtn.addEventListener('click', handleCC3BeaconP);
  els.cc3TestQBtn.addEventListener('click', handleCC3BeaconQ);
  els.cc3NullSlider.addEventListener('input', function () {
    const cc = CONFIG.coldCalls.find(function (c) { return c.id === 'cc3'; });
    const t = Number(els.cc3NullSlider.value);
    state.cc3NullT = t;
    const ratioK = Math.abs(state.a1[0]) > 0.01 ? (state.a2[0] / state.a1[0]) : 2;
    state.x = [3 - ratioK * t, t];
    state.b = [6, 3];
    if (Math.abs(t) >= 0.4) state.cc3SlidNullspace = true;
    els.cc3NullVal.textContent =
      't = ' + fmtNum(t) + ' → x = (' + fmtNum(state.x[0]) + ', ' + fmtNum(state.x[1]) + ') · Ax stays frozen at (6.0, 3.0)!';
    syncControlsFromState();
    if (cc) maybeCompleteCC3(cc);
    requestSingleFrame();
  });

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
    const area = snap.area;
    const out = snap.out;

    if (q.includes('showing right now') || q.includes('board state') || q.includes('what is on')) {
      const orient = Math.abs(area) < 0.06
        ? 'Right now signed area is 0.0, meaning both column arrows lie on the exact same 1D track through the origin (dimensional collapse!).'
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
      if (state.activeColdCallId === 'cc3') {
        return 'Geometric nudge for Cold-Call 3: blue a₁ steps 2 east for every 1 north. Place a non-zero green a₂ along that exact same 2-to-1 slope so signed area hits 0.0, then test both Beacon P and Beacon Q and slide the crimson nullspace fader!';
      }
      return 'Look at signed area (' + fmtNum(area) + ') first: if non-zero, your two columns span every beacon uniquely; if zero, check whether the beacon shares the same slope as your column track!';
    }

    if (q.includes('parallel') || q.includes('row picture')) {
      return 'Why do Row-Picture lines turn parallel when signed area hits zero? When column a₂ is just k times column a₁, both equations share the exact same left-hand ratio x₁ + k·x₂! If target b fails that ratio (like Beacon P), the two parallel lines stay separated (0 solutions); if b matches that ratio (Beacon Q), both lines land right on top of each other (infinite nullspace line)!';
    }

    if (q.includes('robot') || q.includes('nullspace') || q.includes('ghost')) {
      return 'Think of a two-joint robot arm stretched straight out along one line: rotating the shoulder slightly clockwise while rotating the elbow counter-clockwise in the exact canceling ratio moves the joints internally while the fingertip stays frozen in space. That internal canceling motion (Av = 0) IS the nullspace!';
    }

    if (q.includes('code') || q.includes('worker') || q.includes('solve2x2')) {
      return 'For solve2x2: compute signed area between a₁ and a₂ first. Before dividing by area, guard Math.abs(area) < 1e-9! Inside that collapsed branch, test whether beacon b lies on a₁’s track by checking if the signed area between a₁ and b (a1x * by - a1y * bx) is also near zero.';
    }

    return 'Looking at your live board (' + snap.summary + '): ask yourself two questions — (1) Is signed area non-zero, positive, negative, or collapsed to zero? (2) If collapsed, does target b lie along the surviving column track or off to the side?';
  }

  function openTaDrawer() {
    pausePlayback();
    els.taStatePill.textContent = describeLiveBoardSnapshot().summary;
    els.taBackdrop.hidden = false;
    els.taInput.focus();
  }

  function closeTaDrawer() {
    els.taBackdrop.hidden = true;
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

  async function submitTaQuestion(qText) {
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
  function buildSeminarWorkerScript(argNames, code) {
    return [
      '"use strict";',
      'function __learnerSolver(' + argNames.join(', ') + ') {',
      String(code),
      '}',
      'self.onmessage = function (ev) {',
      '  const d = ev.data;',
      '  try {',
      '    const out = d.cases.map(function (c) {',
      '      const res = __learnerSolver(...c.args);',
      '      return { id: c.id, ok: true, res: res };',
      '    });',
      '    self.postMessage({ ok: true, results: out });',
      '  } catch (err) {',
      '    self.postMessage({ ok: false, error: err && err.message ? err.message : String(err) });',
      '  }',
      '};'
    ].join('\n');
  }

  function updatePsetLineBadge() {
    const n = countNonEmptyLines(els.codeEditor.value);
    const maxL = CONFIG.problemSet.max_lines;
    els.lineCounter.textContent = n + ' / ' + maxL + ' non-empty lines';
    els.lineCounter.classList.toggle('over-budget', n > maxL);
    return n;
  }

  els.codeEditor.addEventListener('input', updatePsetLineBadge);

  els.resetCodeBtn.addEventListener('click', function () {
    els.codeEditor.value = CONFIG.problemSet.starter_code;
    updatePsetLineBadge();
  });

  function plotCaseOnChalkboard(args, optX, optKind) {
    pausePlayback();
    if (optKind === 'three_d_collapsed') {
      state.mode = 'lecture';
      state.activeColdCallId = null;
      state.renderKind = 'three_d';
      state.c3z = 0.0;
      state.rot3d = 1.2;
      els.ccCard.hidden = true;
      els.sandboxBanner.hidden = true;
      els.a2ControlBlock.hidden = true;
      els.beatKicker.textContent = '3D-TO-2D SHADOW COLLAPSE PREVIEW (VOLUME = 0)';
      requestSingleFrame();
      document.getElementById('chalkboard-stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (!args || args.length < 6) return;
    state.mode = 'sandbox';
    state.activeColdCallId = null;
    state.renderKind = 'grid_warp';
    state.gridMorph = 1.0;
    state.showArea = true;
    state.a1 = [args[0], args[1]];
    state.a2 = [args[2], args[3]];
    state.b = [args[4], args[5]];
    state.x = optX && optX.length === 2 ? [optX[0], optX[1]] : [1, 0.5];
    state.targetWorldRange = Math.max(6.6, Math.max(Math.abs(state.a2[0]), Math.abs(state.b[0]), Math.abs(state.b[1])) + 1.4);
    els.ccCard.hidden = true;
    els.sandboxBanner.hidden = false;
    els.a2ControlBlock.hidden = false;
    els.beatKicker.textContent = 'CHALKBOARD GEOMETRY INSPECTION';
    syncControlsFromState();
    requestSingleFrame();
    document.getElementById('chalkboard-stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  els.plotFailBtn.addEventListener('click', function () {
    if (state.lastFailedCaseArgs) plotCaseOnChalkboard(state.lastFailedCaseArgs);
  });

  function verifyUnitResult(actual, expected) {
    if (!actual || typeof actual !== 'object') {
      return { pass: false, reason: 'Returned non-object (' + String(actual) + ')' };
    }
    if (actual.status !== expected.status) {
      const nanNote = (!Number.isFinite(actual.x1) || !Number.isFinite(actual.x2))
        ? ' with x=(' + String(actual.x1) + ', ' + String(actual.x2) + ') — naive division by zero area!'
        : '';
      return {
        pass: false,
        reason: 'Expected status "' + expected.status + '", got "' + String(actual.status) + '"' + nanNote
      };
    }
    if (expected.status === 'unique') {
      if (!Number.isFinite(actual.x1) || !Number.isFinite(actual.x2)) {
        return { pass: false, reason: 'x1/x2 must be finite numbers (got ' + actual.x1 + ', ' + actual.x2 + ')' };
      }
      if (Math.abs(actual.x1 - expected.x1) > 1e-4 || Math.abs(actual.x2 - expected.x2) > 1e-4) {
        return {
          pass: false,
          reason: 'Expected x=(' + expected.x1 + ', ' + expected.x2 + '), got (' + fmtNum(actual.x1) + ', ' + fmtNum(actual.x2) + ')'
        };
      }
    }
    return { pass: true, reason: 'Verified (' + actual.status + (expected.status === 'unique' ? ': x₁=' + fmtNum(actual.x1) + ', x₂=' + fmtNum(actual.x2) : '') + ')' };
  }

  function terminateActiveWorker() {
    if (state.activeWorker) {
      state.activeWorker.terminate();
      state.activeWorker = null;
    }
  }

  els.runWorkerBtn.addEventListener('click', function () {
    const code = els.codeEditor.value;
    const lineCount = updatePsetLineBadge();
    els.caseResults.replaceChildren();
    els.plotFailBtn.hidden = true;
    state.lastFailedCaseArgs = null;

    if (lineCount > CONFIG.problemSet.max_lines) {
      const errDiv = document.createElement('div');
      errDiv.className = 'case-row fail';
      errDiv.textContent = 'Line budget exceeded (' + lineCount + ' lines > ' + CONFIG.problemSet.max_lines + ' max). Keep your singularity guard concise!';
      els.caseResults.appendChild(errDiv);
      return;
    }

    terminateActiveWorker();
    const blob = new Blob([buildSeminarWorkerScript(CONFIG.problemSet.arg_names, code)], { type: 'text/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    const worker = new Worker(blobUrl);
    state.activeWorker = worker;
    let settled = false;

    const timer = window.setTimeout(function () {
      if (settled) return;
      settled = true;
      terminateActiveWorker();
      URL.revokeObjectURL(blobUrl);
      const tDiv = document.createElement('div');
      tDiv.className = 'case-row fail';
      tDiv.textContent = 'Execution halted after 250 ms inside isolated Blob Worker (infinite loop or stall prevented).';
      els.caseResults.appendChild(tDiv);
    }, SANDBOX_TIMEOUT_MS);

    worker.onmessage = function (ev) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      terminateActiveWorker();
      URL.revokeObjectURL(blobUrl);

      const payload = ev.data;
      if (!payload || !payload.ok) {
        const eDiv = document.createElement('div');
        eDiv.className = 'case-row fail';
        eDiv.textContent = 'Runtime error in Worker: ' + (payload && payload.error ? payload.error : 'Unknown error');
        els.caseResults.appendChild(eDiv);
        return;
      }

      let allPass = true;
      CONFIG.problemSet.unit_cases.forEach(function (uc, i) {
        const rItem = payload.results[i];
        const verdict = verifyUnitResult(rItem ? rItem.res : null, uc.expected);
        if (!verdict.pass) {
          allPass = false;
          if (!state.lastFailedCaseArgs) state.lastFailedCaseArgs = uc.args.slice();
        }

        const row = document.createElement('div');
        row.className = 'case-row ' + (verdict.pass ? 'pass' : 'fail');

        const txt = document.createElement('span');
        txt.textContent = (verdict.pass ? 'PASS · ' : 'FAIL · ') + uc.label + ' — ' + verdict.reason;
        row.appendChild(txt);

        if (!verdict.pass) {
          const plotBtn = document.createElement('button');
          plotBtn.type = 'button';
          plotBtn.className = 'btn';
          plotBtn.textContent = 'Plot on Chalkboard ↑';
          plotBtn.addEventListener('click', function () { plotCaseOnChalkboard(uc.args); });
          row.appendChild(plotBtn);
        }
        els.caseResults.appendChild(row);
      });

      if (!allPass && state.lastFailedCaseArgs) {
        els.plotFailBtn.hidden = false;
        // Also mirror the first failing singular matrix directly onto the chalkboard state ready for inspection
        state.a1 = [state.lastFailedCaseArgs[0], state.lastFailedCaseArgs[1]];
        state.a2 = [state.lastFailedCaseArgs[2], state.lastFailedCaseArgs[3]];
        state.b = [state.lastFailedCaseArgs[4], state.lastFailedCaseArgs[5]];
        state.renderKind = 'grid_warp';
        state.gridMorph = 1.0;
        state.showArea = true;
        syncControlsFromState();
        requestSingleFrame();
      }

      if (allPass) {
        state.done.pset = true;
        updateMilestonesUI();
      }
    };

    worker.onerror = function (err) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      terminateActiveWorker();
      URL.revokeObjectURL(blobUrl);
      const eDiv = document.createElement('div');
      eDiv.className = 'case-row fail';
      eDiv.textContent = 'Worker syntax error: ' + (err && err.message ? err.message : 'Check JavaScript syntax');
      els.caseResults.appendChild(eDiv);
    };

    worker.postMessage({
      argNames: CONFIG.problemSet.arg_names,
      code: code,
      cases: CONFIG.problemSet.unit_cases
    });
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
        plotCaseOnChalkboard(
          [
            qMeta.boardPreview.a1[0], qMeta.boardPreview.a1[1],
            qMeta.boardPreview.a2[0], qMeta.boardPreview.a2[1],
            qMeta.boardPreview.b[0], qMeta.boardPreview.b[1]
          ],
          qMeta.boardPreview.x,
          qMeta.boardPreview.kind
        );
      });
    }

    defendBtn.addEventListener('click', function () {
      const vivaUnlocked = state.done.cc1 && state.done.cc2 && state.done.cc3 && state.done.pset;
      if (!vivaUnlocked) return;
      const chosen = state.vivaSelected[qId];
      if (chosen === undefined) {
        fbBox.hidden = false;
        fbBox.className = 'viva-feedback tone-warn';
        fbBox.textContent = 'Select one geometric defense option above before committing.';
        return;
      }

      const candHash = computeChoiceHash(qMeta.salt, qMeta.id, chosen);
      const resolved = resolveSealedQuestion(qMeta);
      const whyText = resolved && resolved.payload && resolved.payload.explanations
        ? resolved.payload.explanations[chosen]
        : '';

      if (candHash === qMeta.expectedHash) {
        state.vivaSolvedIdx[qId] = chosen;
        fbBox.hidden = false;
        fbBox.className = 'viva-feedback tone-ok';
        fbBox.textContent = 'VERIFIED · ' + whyText;
        maybeDecryptRunCard();
      } else {
        fbBox.hidden = false;
        fbBox.className = 'viva-feedback tone-warn';
        fbBox.textContent = 'RE-EXAMINE GEOMETRY · ' + whyText;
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

  /* ---------------- Lifecycle Cleanup (16 GB Mac Hygiene) ---------------- */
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
    'Welcome to Office Hours! Touch any arrow on the chalkboard to experiment live, or tap a prompt above and I will inspect your exact board coordinates without spoiling the answer.'
  );
  updatePsetLineBadge();
  updateMilestonesUI();
  loadBeat(0, false, true);
})();
