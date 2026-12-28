window.__SEMINAR_CONFIG__ = {"courseId":"mit-1806-class-02","key":"1806_02","boardMode":"matrix_lab","parts":[{"id":"part_01","keyframes":[{"cue_index":0,"formula":"R₁  [ 1  1 | 3 ]     u + v = 3\nR₂  [ 2  1 | 5 ]    2u + v = 5","view":"columns","a1":[1,2],"a2":[1,1],"x":[1,1],"b":[3,5],"note":"R₁ and R₂ name the rows. The numbers before the bar multiply the rightward distance u and the forward distance v. The reading follows the bar. For u = v = 1 we get (2, 3). Can you reach (3, 5)?","time":0},{"cue_index":3,"formula":"Pivot 1   ·   multiplier 2 ÷ 1 = 2","view":"columns","a1":[1,2],"a2":[1,1],"x":[2,1],"b":[3,5],"note":"The number multiplying u is its coefficient. Use the top 1 as a pivot, a nonzero entry that clears the one below. To clear 2, subtract two copies of row one from row two.","time":12.25},{"cue_index":5,"formula":"(2u + v) − (u + v) = 5 − 3\nR₂  [ 1  0 | 2 ]","view":"columns","a1":[1,1],"a2":[1,0],"x":[2,1],"b":[3,2],"note":"Subtract once. Row two still contains u. The second reading changes from 5 to 5 − 3 = 2, so the target moves to (3, 2). We still need to subtract one more copy.","time":19.61},{"cue_index":7,"formula":"Shear     Rows and readings\n[ 1  0 ]  [ 1  1 | 3 ]\n[−2  1 ]  [ 2  1 | 5 ]\nNew R₂ = [ 0  −1 | −1 ]","view":"columns","a1":[1,0],"a2":[1,-1],"x":[2,1],"b":[3,-1],"note":"The table on the left is the shear matrix. Its first row keeps row one. The second says take −2 copies of row one and 1 of row two. The solution stays (2, 1).","time":30.035},{"cue_index":10,"formula":"[−2, 1] on (3, 5) → −6 + 5 = −1","view":"columns","a1":[1,0],"a2":[1,-1],"x":[2,1],"b":[3,-1],"note":"The same shear acts on the last column. The orange ring moves to (3, −1). Leaving 5 in place would change the answer.","time":42.85},{"cue_index":11,"formula":"R₂ + 2R₁ = [ 2  1 | 5 ]","view":"columns","a1":[1,2],"a2":[1,1],"x":[2,1],"b":[3,5],"note":"Adding the two copies back restores the original rows and readings.","time":46.67}],"opening":{"example":0,"instruction":"Read sensor one across and sensor two up. A step right adds (1, 2) in blue. A step forward adds (1, 1) in green. Drag the orange tip to the ring."},"title":"Eliminate one unknown from two sensor readings","reasoning":"The pivot is the nonzero entry used to clear the number below it. Divide that lower number by the pivot to get the multiplier. Here 2 ÷ 1 = 2. Subtract twice the whole top row, including its reading. This gives −v = −1, so v = 1 and u = 2.","check":{"prompt":"The rows are [2, 1 | 4] and [1, 2 | 5]. What replaces the second row when you cancel u?","options":[{"label":"[0, 1.5 | 5]","why":"The coefficients changed. Half the first reading must come off the second reading too."},{"label":"[0, 1 | 1]","why":"Subtracting the entire first row would leave −1 in the first column. Use half of every entry."},{"label":"[0, 1.5 | 3]","why":"The multiplier is 1 ÷ 2. Subtract [1, 0.5 | 2] from [1, 2 | 5]."}],"correct_index":2,"board":{"a1":[2,1],"a2":[1,2],"x":[1,2],"b":[4,5],"note":"Check which proposed bottom row still works for u = 1 and v = 2."}}},{"id":"part_02","keyframes":[{"cue_index":0,"formula":"R₁  [ 1   1 |  3 ]\nR₂  [ 0  −1 | −1 ]","view":"columns","a1":[1,0],"a2":[1,-1],"x":[0,0],"b":[3,-1],"note":"After subtraction the 2 below the diagonal is zero. This is upper triangular. The bottom pivot is −1. Divide both sides of −v = −1 by it, then use v to solve the top row.","time":0},{"cue_index":2,"formula":"v = 1","view":"columns","a1":[1,0],"a2":[1,-1],"x":[0,1],"b":[3,-1],"note":"The green column alone gets the second reading right. How much Blue is missing?","time":8.075},{"cue_index":4,"formula":"u = 3 − 1 = 2","view":"columns","a1":[1,0],"a2":[1,-1],"x":[2,1],"b":[3,-1],"note":"Back substitution uses v to solve for u. Test this pair on the original rows.","time":13.94},{"cue_index":6,"formula":"R₁  [ 0  1 | 1 ]\nR₂  [ 2  1 | 5 ]","view":"columns","a1":[0,2],"a2":[1,1],"x":[2,1],"b":[1,5],"note":"A zero cannot be a divisor. Look for a larger entry below it. The notes show why tiny pivots also cause trouble.","scene":"New readings · first entry zero","show_area":true,"time":19.565},{"cue_index":8,"formula":"R₁  [ 2  1 | 5 ]\nR₂  [ 0  1 | 1 ]","view":"columns","a1":[2,0],"a2":[1,1],"x":[2,1],"b":[5,1],"note":"Swap both equations, including their readings. The input stays (2, 1). The output coordinates exchange places.","show_area":true,"time":26.2}],"opening":{"example":0,"instruction":"Keep the rows you just cleared. The goal has changed to (3, −1). Use the bottom row to fix v, then choose u to meet the first reading."},"title":"Back substitution and small pivots","reasoning":"Try 0.0001u + v = 1 and u + v = 2. Subtract 10000 copies of the first equation from the second. Now (1 − 10000)v = 2 − 10000. Round −9999 and −9998 to three digits. Both become −10000, giving v = 1. The first equation now gives u = 0. Swap rows first and u stays near 1.","check":{"prompt":"Rows [0, 2 | 4] and [1, 1 | 3] arrive in that order. Which first step gives a usable pivot and preserves the equations?","options":[{"label":"Exchange the two complete rows.","why":"Now u + v = 3 comes first. The lower row gives v = 2, so u = 1."},{"label":"Exchange the left sides only.","why":"That pairs 2v with 3. The original equation 2v = 4 requires a different value of v."},{"label":"Exchange only the readings.","why":"The first coefficient stays zero and the two readings now belong to the wrong equations."}],"correct_index":0,"board":{"a1":[0,1],"a2":[2,1],"x":[1,2],"b":[4,3],"note":"Find a nonzero entry in the first column. Track its reading through the exchange."}}},{"id":"part_03","keyframes":[{"cue_index":0,"formula":"v = 2   ·   2v = 4","view":"columns","a1":[0,0],"a2":[1,2],"x":[0,2],"b":[2,4],"note":"The blue vector (0, 0) has no length. Both sensors ignore rightward motion. Change u to see the tip stay still.","time":0},{"cue_index":2,"formula":"R₂ − 2R₁ = [ 0  0 | 0 ]","view":"columns","a1":[0,0],"a2":[1,0],"x":[3,2],"b":[2,0],"note":"Use the pivot in the second column. The zero row imposes no constraint. This matrix is singular, so it cannot recover a unique input.","time":5.595},{"cue_index":6,"formula":"(u, 2) works for every real u","view":"columns","a1":[0,0],"a2":[1,2],"x":[-2,2],"b":[2,4],"note":"Return to the original sensors. Any rightward motion gives the same readings.","time":19.265},{"cue_index":7,"formula":"v = 2   ·   2v = 5","view":"columns","a1":[0,0],"a2":[1,2],"x":[0,2],"b":[2,5],"note":"The new target lies off the line. Keep the first reading at 2. Can the second be 5?","time":23.267},{"cue_index":9,"formula":"R₂ − 2R₁ = [ 0  0 | 1 ]","view":"columns","a1":[0,0],"a2":[1,0],"x":[0,2],"b":[2,1],"note":"The last row asks for 0 = 1, so there is no solution.","time":29.467}],"opening":{"example":0,"instruction":"Neither sensor measures u. Change u and watch the output stay fixed. Now change v. Can you hit a goal away from the green line?"},"title":"Missing pivots","reasoning":"With a missing direction, check the last reading. A zero row with a zero reading adds no restriction. A zero row with a nonzero reading asks for the impossible. These two cases give many solutions and no solution respectively.","check":{"prompt":"For u + v = 2 and 2u + 2v = 5, the bottom row becomes [0, 0 | 1]. How many inputs fit?","options":[{"label":"One","why":"Both coefficients are zero. Every input gives 0 on the left, and the right demands 1."},{"label":"None","why":"The first equation forces 2u + 2v to equal 4. The second requires 5."},{"label":"Infinitely many","why":"A free input can vary only if the equations agree. The final 1 makes this row impossible."}],"correct_index":1,"board":{"a1":[1,2],"a2":[1,2],"x":[1,1],"b":[2,5],"note":"Keep the first output at 2. Can the second move away from 4?"}}}],"upstream":[{"key":"1806_01","fn_name":"applyMatrix","arg_names":["rows","x"],"code":"return rows.map(row =>\n  row.reduce((sum, a, j) =>\n    sum + a * x[j], 0)\n);","unit_cases":[{"id":"case_1","args":[[[1,0],[0,1]],[1,2]],"expected":[1,2]},{"id":"case_2","args":[[[2,1],[1,2]],[2,1]],"expected":[5,4]},{"id":"case_3","args":[[[2,1],[0,-1]],[1,1]],"expected":[3,-1]},{"id":"case_4","args":[[[1],[2]],[0]],"expected":[0,0]},{"id":"case_5","args":[[[2,4],[1,2]],[-2,1]],"expected":[0,0]},{"id":"case_6","args":[[[1,0,2.5],[0,1,1]],[1,0,0.5]],"expected":[2.25,0.5]}]}],"problemSet":{"title":"Clear the lower entry","fn_name":"eliminate","arg_names":["A","b"],"imports":["1806_01"],"max_lines":6,"prompt":"Reduce a two-row matrix A to an upper triangular table U. Update the readings b to c with the same row operations. In the first nonzero column, put the larger absolute pivot first. Keep the order on ties. Report the multiplier m and whether you swapped. If both rows vanish, use m = 0.","hint":"The starter chooses the right pivot but leaves the lower reading unchanged. Use the same negative multiplier for the readings and the coefficients. applyMatrix comes from Class 01.","starter_code":"const j = A[0][0] || A[1][0] ? 0 : 1;\nconst [i,k] = Math.abs(A[1][j]) > Math.abs(A[0][j]) ? [1,0] : [0,1];\nconst m = A[i][j] ? A[k][j] / A[i][j] : 0;\nconst U = [A[i], A[k].map((v,h) => v - m * A[i][h])];\nconst c = applyMatrix([[1,0],[0,1]], [b[i],b[k]]);\nreturn {U, c, m, swapped: i === 1};","unit_cases":[{"id":"case_1","label":"Equal first entries","args":[[[1,1],[1,2]],[3,1]],"expected":{"U":[[1,1],[0.0,1.0]],"c":[3,-2.0],"m":1.0,"swapped":false},"board_preview":{"a1":[1,1],"a2":[1,2],"x":[5,-2],"b":[3,1],"note":"Start with the original two equations. Compare the entries in the first nonzero column and carry the readings through every edit."}},{"id":"case_2","label":"Larger pivot below","args":[[[1,1],[2,1]],[3,5]],"expected":{"U":[[2,1],[0.0,0.5]],"c":[5,0.5],"m":0.5,"swapped":true},"board_preview":{"a1":[1,2],"a2":[1,1],"x":[2,1],"b":[3,5],"note":"Start with the original two equations. Compare the entries in the first nonzero column and carry the readings through every edit."}},{"id":"case_3","label":"Zero first entry","args":[[[0,1],[2,1]],[1,5]],"expected":{"U":[[2,1],[0.0,1.0]],"c":[5,1.0],"m":0.0,"swapped":true},"board_preview":{"a1":[0,2],"a2":[1,1],"x":[2,1],"b":[1,5],"note":"Start with the original two equations. Compare the entries in the first nonzero column and carry the readings through every edit."}},{"id":"case_4","label":"Opposite signs","args":[[[2,1],[-1,1]],[3,0]],"expected":{"U":[[2,1],[0.0,1.5]],"c":[3,1.5],"m":-0.5,"swapped":false},"board_preview":{"a1":[2,-1],"a2":[1,1],"x":[1,1],"b":[3,0],"note":"Start with the original two equations. Compare the entries in the first nonzero column and carry the readings through every edit."}},{"id":"case_5","label":"Dependent rows","args":[[[1,1],[2,2]],[3,5]],"expected":{"U":[[2,2],[0.0,0.0]],"c":[5,0.5],"m":0.5,"swapped":true},"board_preview":{"a1":[1,2],"a2":[1,2],"x":[2,1],"b":[3,5],"note":"Start with the original two equations. Compare the entries in the first nonzero column and carry the readings through every edit."}},{"id":"case_6","label":"Skip an empty column","args":[[[0,1],[0,2]],[2,4]],"expected":{"U":[[0,2],[0.0,0.0]],"c":[4,0.0],"m":0.5,"swapped":true},"board_preview":{"a1":[0,0],"a2":[1,2],"x":[0,2],"b":[2,4],"note":"Start with the original two equations. Compare the entries in the first nonzero column and carry the readings through every edit."}}],"example":"Take A = [[1, 1], [2, 1]] and b = [3, 5]. Put the larger pivot first. The readings become [5, 3]. With multiplier m = 0.5, the lower reading must become 3 − 0.5 × 5 = 0.5. Which row in applyMatrix combines the two readings that way?"},"oralViva":{"questions":[{"id":"viva_q1_restore","salt":"7be71015cef6b9f39b6d7ecee5a5393c","optionCount":3,"expectedHash":"1da514d47a2eac1b9c481a36838a5b4a5f9511f5be3e7db576e0252459e3545a","sealed":["cd325483d02512e02ab53d22095d03318ab264cd081e28e7050cbf3eeddbe27fd9953abc49924a377b6df431845302b225ff22db5d59d7a5f0af1359c872cae8be10a1b1f0546ea5212ba3385d96c8541ebd","df96fd91deed3f61b098bc074e61f97524f8fe5dfe12a62274476076463a9343deb2d8a626bcf24dd613eb8e218f6dfd55e98c0c99497748e55f312d15c4cc34c2d153594198daffdcd35637","3a9c633748b39ab16785f1ebf197014fa2de0cdae10ac2bce6c8703470b366eb6b03f2558869dd9246f26685f52d45b439c8da645d96e502b5e2191ebf39eb1cd8efdeeb71bcd711f46d29c4ed29c14a71a270"],"boardPreview":{"a1":[1,0],"a2":[1,-1],"x":[1,1],"b":[2,-1],"note":"Undo the operation on the bottom row. The same input should still work."}},{"id":"viva_q2_sign","salt":"07f09d9c2631924023bce3ec904a164a","optionCount":3,"expectedHash":"ed6ecc0413b6fe54c02ce8a2775e7b60b900d37c04e82bf71b049ccbe9256a3b","sealed":["3d808fa0eed8964d49b0c102e3cc890b8bb6734bb517a13b6e31d45c0f8d13da4fb8d6747ede538ab62f6f6522d6cadade8f2ffcf7f218bbb020db25f8ba24a6272a6d91e9d5ea94d1acab","301039ced2c9ced2bee0feb1543d5633304e22b6e8af51bef307c6c91ea1358d0ab4f7631c346d15a174c24a4ea2f0106edbc7059f4047935ad72d959636eec5160ea059b258dc818350f680ba0c521bb9","760db09d5dcde46d2c64aed0ff3c29cb9b3cd4ca6ffbf02a7d9737b790534082940e65b0eb8a8365ee6dffe706940a7f46130d5ce8b69b6e9a56ab0c7b943de44c2d0f06fa55b848b58bbc60aa4b4122f6cdd49e51e0d36ebba7ae6f9e481af06b0f8a"],"boardPreview":{"a1":[0.5,-2],"a2":[1,1],"x":[2,1],"b":[2,-3],"note":"Compare the two coefficients of u by absolute value. Then check the sign of the division."}},{"id":"viva_q3_sensor","salt":"5b317f6c9457b469564bb8ec7699f25e","optionCount":3,"expectedHash":"3fca8ec83f0b6bead0e6fecc3cc9d66734cd6735a7d66cfd2f13e88fe77f0e9d","sealed":["6b882bbf7325382e8e439fdef99743b38aef304b1d308ac9616091e1117742bd163afe07bfbfae2f5736038d687cad3b9d58088c8b790c6e399d3014782346836aadb710f10cb01791d4018e83","ab65dd7090f2c52575c71f0a5df1996a84b86f1989051e4cd321c897faa9f98f99ebfd95c2a42dc90513ed8b963ddbeaac90dd1bf24bf874c1a522771f6cd27e2181a11753e81d81be9f7f6e4411cbc82966538e3a57053d672df331bb","429f2956a951358cdc59700c331eb31054f99050e6e8aab8589061790cfbf59baf6438d12919019f57511a8f411fb3429945f7997bc0bd826553d6ef8115429dc400921e0b804dd5a6fbede92299780d92b9"],"boardPreview":{"a1":[1,0],"a2":[1,0],"x":[2,1],"b":[3,0],"note":"Only the first row contains a measurement so far. Try different inputs that keep its reading at 3."}}],"rcSalt":"64794b3c9227a12c9c0121bce316b66c","rcSealed":"88bec02fff90402d1069939a7eb4def530d9fe32b226df2e07a7390a31ffe56147b7827f7e38f5fc90dc6685f59d9271a983819bb61c3a55f46d51d89e1c64406e5ee24cd1a81f1524865dd24bfd3bfa9b4f4644543b9ca0361aebdce0024301ccf82a8ed3e70e5126b0f32843c469fc06140ff1bc5f6d4fb3f8749c39aea02dc88e8ebe0d77e17dc14be263906aa323201294f6383ef626c139dbdc53018acd025c246000e03ebe93818e3bb2050b20dd3609d45daaffd625139b7f91481fea6ce7e14a7dca42c7c197276858f28c4abc70a489558853944319db7c9846f89aac1dff65ac2ba8251f722bee29e0dc4585956d19d71fd461c0ff11e676c1c613743ef0f35e5d63ce79a1f9c73381f842729644f9667537697d8744d2de2c3e7f7d192177f6c6c9575d7e95fb3c88d2ecef8e15a8845afe03f42d9f0360fd2c4804ac6907afef9bcceba6c63b9d21299eaa3626ad6be24e8b3d93c9ad9ac9fe2d55ebe87c0610e76ad7f16b2bc01dec682d2de3d8398aecc7c6ad64491a65f65cb19ee77fc91e9a3a5a8ae9321485489159309e028c7d16a5e690bd7f0956ca6d0cc4e86972389750b2dbfe3ffa4c08594f63f227a251b1be01747ba9773466957f291856a9e37e7ca759c5d5999ac265bea1f03091bf40ac7e22173b7e"},"audioManifest":{"course_id":"mit-1806-class-02","voice":"charon","voice_style":"Explain the operation clearly, with a short pause for each change on the board.","provider":"Google AI Studio","model":"gemini-3.8-flash-tts","target_lufs":-16.0,"status":"recorded","timing_source":"audio_manifest","clip_count":3,"lecture_total_duration_s":126.35,"lecture_total_minutes":2.11,"lecture_vtt_file":"lecture.vtt","clips":{"part_01":{"id":"part_01","kind":"lecture_beat","title":"Eliminate one unknown from two sensor readings","transcript_sha256":"89a08ce415e8b78a84bc47dfd3e2dc8f17356a4015d40f221a15cb3ec5b7c7fa","audio_file":"guides/part_01.m4a","vtt_file":"captions/part_01.vtt","caption_text":"Read a row across. The last entry, beyond the bar, is the requested change there. That extra column makes this an augmented matrix. We can use this entry as our pivot, the nonzero number that lets us clear the entry below it. Watch the target as the grid slides. Every point on a given vertical line moves the same distance up or down. The farther right you go, the farther down it slides. This is a shear. Placing the shear matrix on the left tells us how to mix the rows. It acts on every column, including the target. Slide the grid back. We can undo the step exactly, so any pair that worked before still works after the complete step, and the reverse holds too.","duration_s":57.87,"cues":[{"start":0.0,"end":2.27,"text":"Read a row across."},{"start":2.27,"end":6.84,"text":"The last entry, beyond the bar, is the requested change there."},{"start":6.84,"end":12.25,"text":"That extra column makes this an augmented matrix."},{"start":12.25,"end":16.049,"text":"We can use this entry as our pivot, the nonzero"},{"start":16.049,"end":19.61,"text":"number that lets us clear the entry below it."},{"start":19.61,"end":22.86,"text":"Watch the target as the grid slides."},{"start":22.86,"end":30.035,"text":"Every point on a given vertical line moves the same distance up or down."},{"start":30.035,"end":34.465,"text":"The farther right you go, the farther down it slides."},{"start":34.465,"end":37.085,"text":"This is a shear."},{"start":37.085,"end":42.85,"text":"Placing the shear matrix on the left tells us how to mix the rows."},{"start":42.85,"end":46.67,"text":"It acts on every column, including the target."},{"start":46.67,"end":49.1,"text":"Slide the grid back."},{"start":49.1,"end":54.689,"text":"We can undo the step exactly, so any pair that worked before still works after"},{"start":54.689,"end":57.85,"text":"the complete step, and the reverse holds too."}],"lecture_start_ms":0},"part_02":{"id":"part_02","kind":"lecture_beat","title":"Back substitution and small pivots","transcript_sha256":"23eb912e280b3ac7143835947e3eb4169dae3d66960946a0bb3b686017e6deb0","audio_file":"guides/part_02.m4a","vtt_file":"captions/part_02.vtt","caption_text":"The entry below the diagonal has vanished. We call this arrangement upper triangular. Look at the bottom row. A negative pivot works perfectly well. Now work upwards. This is back substitution. This time the first entry is zero. Look down that same column. Notice how a whole row exchange reverses the sign of the area but keeps its size.","duration_s":32.59,"cues":[{"start":0.0,"end":4.715,"text":"The entry below the diagonal has vanished."},{"start":4.715,"end":8.075,"text":"We call this arrangement upper triangular."},{"start":8.075,"end":10.55,"text":"Look at the bottom row."},{"start":10.55,"end":13.94,"text":"A negative pivot works perfectly well."},{"start":13.94,"end":16.75,"text":"Now work upwards."},{"start":16.75,"end":19.565,"text":"This is back substitution."},{"start":19.565,"end":23.48,"text":"This time the first entry is zero."},{"start":23.48,"end":26.2,"text":"Look down that same column."},{"start":26.2,"end":32.57,"text":"Notice how a whole row exchange reverses the sign of the area but keeps its size."}],"lecture_start_ms":57870},"part_03":{"id":"part_03","kind":"lecture_beat","title":"Missing pivots","transcript_sha256":"4eed43b9530ae539a62bf9365f3aaaa399a2266427ab8dd30281f199a2cac245","audio_file":"guides/part_03.m4a","vtt_file":"captions/part_03.vtt","caption_text":"Look at the grid. All the reachable outputs lie along a line. Elimination makes the reason visible. The entire last row goes blank, request included. There is no row below to rescue the missing pivot. The matrix is singular. We can meet this request in infinitely many ways in our ideal model. The target slips off the line. The grid itself stays put. Look at the last entry after elimination. That is a contradiction.","duration_s":35.89,"cues":[{"start":0.0,"end":1.7,"text":"Look at the grid."},{"start":1.7,"end":5.595,"text":"All the reachable outputs lie along a line."},{"start":5.595,"end":8.62,"text":"Elimination makes the reason visible."},{"start":8.62,"end":12.955,"text":"The entire last row goes blank, request included."},{"start":12.955,"end":16.515,"text":"There is no row below to rescue the missing pivot."},{"start":16.515,"end":19.265,"text":"The matrix is singular."},{"start":19.265,"end":23.267,"text":"We can meet this request in infinitely many ways in our ideal model."},{"start":23.267,"end":26.767,"text":"The target slips off the line."},{"start":26.767,"end":29.467,"text":"The grid itself stays put."},{"start":29.467,"end":33.087,"text":"Look at the last entry after elimination."},{"start":33.087,"end":35.87,"text":"That is a contradiction."}],"lecture_start_ms":90460}}}};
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
