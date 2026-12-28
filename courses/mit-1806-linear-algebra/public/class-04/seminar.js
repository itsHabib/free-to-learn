window.__SEMINAR_CONFIG__ = {"courseId":"mit-1806-class-04","key":"1806_04","boardMode":"matrix_lab","parts":[{"id":"part_01","keyframes":[{"cue_index":0,"formula":"R₁  u + v = 3\nR₂  u + 2v = 1","view":"columns","a1":[1,1],"a2":[1,2],"x":[3,1],"b":[3,1],"note":"A is the sensor calibration, a table of weights. Its rows are [1, 1] and [1, 2]. Treating the readings as a position gives (4, 5). What actually works?","time":0},{"cue_index":2,"formula":"      A   |   I      reading\nR₁  [ 1 1 | 1 0 ]       3\nR₂  [ 1 2 | 0 1 ]       1","view":"columns","a1":[1,1],"a2":[1,2],"x":[5,-2],"b":[3,1],"note":"The identity I sends each point to itself. We use its columns as test readings. In A, use the first 1 as the pivot. We will make the entry below it zero.","time":5.73},{"cue_index":4,"formula":"R₁  [ 1 1 |  1 0 ]      3\nR₂  [ 0 1 | −1 1 ]     −2","view":"columns","a1":[1,0],"a2":[1,1],"x":[5,-2],"b":[3,-2],"note":"The sensor still reads (3, 1). Subtract row one from row two across both tables and the readings. The ring moves to the new right side (3, 1 − 3) = (3, −2). The position (5, −2) still works.","result_label":"New goal (3, −2)","time":13.215},{"cue_index":7,"formula":"R₁  [ 1 0 |  2 −1 ]     5\nR₂  [ 0 1 | −1  1 ]    −2","view":"columns","a1":[1,0],"a2":[0,1],"x":[5,-2],"b":[5,-2],"note":"Subtract the new bottom row from the top, moving the ring to (3 − (−2), −2) = (5, −2). Now the left table is I. This is Gauss–Jordan elimination. The right table gives positions for both test readings.","result_label":"Recovered position","time":23.655},{"cue_index":11,"formula":"A⁻¹ = [[2, −1], [−1, 1]]\nA⁻¹(3, 1) = (5, −2)","view":"columns","a1":[2,-1],"a2":[-1,1],"x":[3,1],"b":[5,-2],"note":"We now run backwards. The right block is the inverse A⁻¹. Start with readings (3, 1). Add three copies of the first column (2, −1) and one of the second (−1, 1).","time":38.517}],"opening":{"example":0,"instruction":"The ring marks the readings (3, 1). Blue shows what a step in u adds. Green does the same for v. Either coordinate can be negative. Drag the orange tip to the ring."},"title":"Recover the position","reasoning":"An inverse reverses the map from position to readings. Its first column is the position that gives (1, 0). Here (2, −1) works because 2 − 1 = 1 and 2 − 2 = 0. Its second column must give (0, 1). Test each proposed position in the original equations.","check":{"prompt":"A maps (u, v) to (u + v, u + 2v). Which position belongs in column two of A⁻¹?","options":[{"label":"(1, 2)","why":"This is column two of A. As a position it produces readings (3, 5)."},{"label":"(2, −1)","why":"This gives (1, 0), the first column of I. It belongs in column one of the inverse."},{"label":"(−1, 1)","why":"The readings are −1 + 1 = 0 and −1 + 2 = 1. That’s column two of I."}],"correct_index":2,"board":{"a1":[1,1],"a2":[1,2],"x":[0,0],"b":[0,1],"note":"Try each position on the original sensor. Look for readings (0, 1)."}}},{"id":"part_02","keyframes":[{"cue_index":0,"formula":"U = [[1, 1], [0, 1]]","view":"columns","a1":[1,0],"a2":[1,1],"x":[5,-2],"b":[3,-2],"note":"Row two minus row one turns readings (3, 1) into (3, −2). The resulting table U is upper triangular. Below its diagonal all entries are zero.","result_label":"After subtracting rows","time":0},{"cue_index":3,"formula":"A = LU\n(5, −2) → U → (3, −2) → L → (3, 1)","view":"columns","a1":[1,1],"a2":[1,2],"x":[5,-2],"b":[3,1],"note":"Follow the position through U, then L. L adds back what we subtracted. That makes the original sensor A. To recover a position, undo L first and U second.","time":10.31},{"cue_index":5,"formula":"L = [[1, 0], [1, 1]]","view":"columns","a1":[1,1],"a2":[0,1],"x":[3,-2],"b":[3,1],"note":"The lower left 1 records one copy. This shear changes the second number by the first. The input (3, −2) gives (3, 1).","time":16.74},{"cue_index":6,"formula":"U(5, −2) = (3, −2)","view":"columns","a1":[1,0],"a2":[1,1],"x":[5,-2],"b":[3,-2],"note":"Use the second row to get v = −2, then the first for u = 5. Verify (5, −2) with the original sensor.","time":22.66},{"cue_index":7,"formula":"A(1, 1) = (2, 3)","view":"columns","a1":[1,1],"a2":[1,2],"x":[1,1],"b":[2,3],"note":"Reuse L and U. For readings (2, 3), first find the intermediate pair (2, 3 − 2) = (2, 1). Then u = 2 − 1 and v = 1.","time":27.115}],"opening":{"example":0,"instruction":"Change the readings but keep the same sensor. U records the cleared equations. L saves the step needed to undo the clearing. Play to see when each is used."},"title":"Save the elimination steps","reasoning":"Keep the two triangular tables L and U. First subtract the first reading from the second to get v. Then subtract v from the first reading to get u. Working up from the last row this way is back substitution.","check":{"prompt":"The sensor reports (u + v, u + 2v) = (4, 3). Which position should the software return?","options":[{"label":"(5, −1)","why":"Ly = b gives (4, −1). Then v = −1 and u = 4 − (−1) = 5."},{"label":"(4, −1)","why":"That’s y. The last step solves u + v = 4 using v = −1."},{"label":"(3, 1)","why":"This reverses the subtraction. The second reading is smaller, so the extra copy of v must be negative."}],"correct_index":0,"board":{"a1":[1,1],"a2":[1,2],"x":[4,-1],"b":[4,3],"note":"Test the intermediate pair as a position. Adjust u until both readings match."}}},{"id":"part_03","keyframes":[{"cue_index":0,"formula":"A(u, v) = (u + v, u + v)","view":"columns","a1":[1,1],"a2":[1,1],"x":[3,1],"b":[4,4],"note":"A singular matrix has no inverse. Here the sensor repeats one reading. Positions (3, 1) and (1, 3) both give (4, 4). Their difference is (−2, 2).","scene":"Sensor 1 · repeated rows","time":0},{"cue_index":1,"formula":"A(−2, 2) = (0, 0)","view":"columns","a1":[1,1],"a2":[1,1],"x":[-2,2],"b":[0,0],"note":"The difference (−2, 2) gives zero. This sensor cannot recover the original position. Next compare a different sensor that measures v separately.","scene":"Sensor 1 · repeated rows","time":3.39},{"cue_index":6,"formula":"New sensor · readings b\nR₁  [ 0  1 | 1 ]\nR₂  [ 1  2 | 4 ]","view":"columns","a1":[0,1],"a2":[1,2],"x":[2,1],"b":[1,4],"note":"Switch to a sensor that reads v and u + 2v. The first coefficient is zero, but the 1 below can serve as pivot. The arrows now reach the whole plane.","scene":"Sensor 2 · different rows","time":18.805},{"cue_index":10,"formula":"R₁  [ 1  2 | 4 ]\nR₂  [ 0  1 | 1 ]\nPA = LU   ·   Pb = (4, 1)","view":"columns","a1":[1,0],"a2":[2,1],"x":[2,1],"b":[4,1],"note":"P means exchange rows. Apply it to the matrix A and its readings b together. The bottom row now gives v = 1.","time":31.275},{"cue_index":12,"formula":"u = 4 − 2 × 1 = 2","view":"columns","a1":[1,0],"a2":[2,1],"x":[2,1],"b":[4,1],"note":"Solve the top row for u. The exchange changed which reading came first.","time":39.43},{"cue_index":13,"formula":"A(2, 1) = (1, 4)","view":"columns","a1":[0,1],"a2":[1,2],"x":[2,1],"b":[1,4],"note":"Substitute the position into the original sensor equations. Both readings agree.","time":42.96}],"opening":{"example":0,"instruction":"Compare two sensors. The first repeats a reading. The next has a zero at the top left. Only one of them loses information. Press Play to test both."},"title":"Find a pivot","reasoning":"A zero above a nonzero entry can be fixed by swapping the whole equations. A different problem occurs when one row repeats the other or is a multiple of it. Then infinitely many positions can give the same readings, and there is no inverse.","check":{"prompt":"A sensor reports (u + v, 2u + 2v) = (2, 4). How many positions fit?","options":[{"label":"None","why":"Try (2, 0). Both readings match, so these readings are possible."},{"label":"Infinitely many","why":"For any number t, the pair (2 − t, t) sums to 2 and gives a second reading of 4."},{"label":"Only (1, 1)","why":"Increasing u by one and decreasing v by one keeps both readings fixed. Try (2, 0)."}],"correct_index":1,"board":{"a1":[1,2],"a2":[1,2],"x":[1,1],"b":[2,4],"note":"Increase one coordinate and decrease the other by the same amount. Watch both readings."}}}],"upstream":[{"key":"1806_01","fn_name":"applyMatrix","arg_names":["rows","x"],"code":"return rows.map(row =>\n  row.reduce((sum, a, j) =>\n    sum + a * x[j], 0)\n);","unit_cases":[{"id":"case_1","args":[[[1,0],[0,1]],[1,2]],"expected":[1,2]},{"id":"case_2","args":[[[2,1],[1,2]],[2,1]],"expected":[5,4]},{"id":"case_3","args":[[[2,1],[0,-1]],[1,1]],"expected":[3,-1]},{"id":"case_4","args":[[[1],[2]],[0]],"expected":[0,0]},{"id":"case_5","args":[[[2,4],[1,2]],[-2,1]],"expected":[0,0]},{"id":"case_6","args":[[[1,0,2.5],[0,1,1]],[1,0,0.5]],"expected":[2.25,0.5]}]},{"key":"1806_02","fn_name":"eliminate","arg_names":["A","b"],"code":"const j = A[0][0] || A[1][0] ? 0 : 1;\nconst [i,k] = Math.abs(A[1][j]) > Math.abs(A[0][j]) ? [1,0] : [0,1];\nconst m = A[i][j] ? A[k][j] / A[i][j] : 0;\nconst U = [A[i], A[k].map((v,h) => v - m * A[i][h])];\nconst c = applyMatrix([[1,0],[-m,1]], [b[i],b[k]]);\nreturn {U, c, m, swapped: i === 1};","unit_cases":[{"id":"case_1","args":[[[1,1],[1,2]],[3,1]],"expected":{"U":[[1,1],[0.0,1.0]],"c":[3,-2.0],"m":1.0,"swapped":false}},{"id":"case_2","args":[[[1,1],[2,1]],[3,5]],"expected":{"U":[[2,1],[0.0,0.5]],"c":[5,0.5],"m":0.5,"swapped":true}},{"id":"case_3","args":[[[0,1],[2,1]],[1,5]],"expected":{"U":[[2,1],[0.0,1.0]],"c":[5,1.0],"m":0.0,"swapped":true}},{"id":"case_4","args":[[[2,1],[-1,1]],[3,0]],"expected":{"U":[[2,1],[0.0,1.5]],"c":[3,1.5],"m":-0.5,"swapped":false}},{"id":"case_5","args":[[[1,1],[2,2]],[3,5]],"expected":{"U":[[2,2],[0.0,0.0]],"c":[5,0.5],"m":0.5,"swapped":true}},{"id":"case_6","args":[[[0,1],[0,2]],[2,4]],"expected":{"U":[[0,2],[0.0,0.0]],"c":[4,0.0],"m":0.5,"swapped":true}}]},{"key":"1806_03","fn_name":"compose","arg_names":["A","B"],"code":"if (A[0].length !== B.length) return null;\nconst columns = B[0].map((_,j) => B.map(row => row[j]));\nconst mapped = columns.map(col => applyMatrix(A, col));\nreturn A.map((_,i) => mapped.map(col => col[i]));","unit_cases":[{"id":"case_1","args":[[[1,0],[0,1]],[[1,1,2],[1,2,0]]],"expected":[[1,1,2],[1,2,0]]},{"id":"case_2","args":[[[1,0],[1,1]],[[1,2],[0,1]]],"expected":[[1,2],[1,3]]},{"id":"case_3","args":[[[1,2],[0,1]],[[1,0],[1,1]]],"expected":[[3,2],[1,1]]},{"id":"case_4","args":[[[1],[1]],[[1,2]]],"expected":[[1,2],[1,2]]},{"id":"case_5","args":[[[1,0,1],[1,1,-1]],[[1,2],[0,1],[1,0]]],"expected":[[2,2],[0,3]]},{"id":"case_6","args":[[[1,0],[0,1]],[[1,0],[0,1],[1,1]]],"expected":null}]}],"problemSet":{"title":"Finish the linear solver","fn_name":"solve","arg_names":["A","b"],"imports":["1806_01","1806_02","1806_03"],"max_lines":6,"prompt":"Use eliminate to solve two equations by back substitution. Return null if either diagonal pivot is zero. Otherwise return the solution x, the reconstructed row order PA = LU and the check Ax. Use exact zero tests for these small examples.","hint":"The starter assumes the upper right entry is zero. After v is known, remove its contribution from the first reading before dividing. The last two lines verify the factors and the solution separately.","starter_code":"const {U, c, m} = eliminate(A, b);\nif (!U[0][0] || !U[1][1]) return null;\nconst v = c[1] / U[1][1];\nconst x = [c[0] / U[0][0], v];\nconst PA = compose([[1,0],[m,1]], U);\nreturn {x, PA, check: applyMatrix(A, x)};","unit_cases":[{"id":"case_1","label":"Diagonal scaling","args":[[[2,0],[0,1]],[4,1]],"expected":{"x":[2,1],"PA":[[2,0],[0,1]],"check":[4,1]},"board_preview":{"a1":[2,0],"a2":[0,1],"x":[2,1],"b":[4,1],"note":"These are the original equations. Test whether this input is unique, then check the output against the original target."}},{"id":"case_2","label":"Recover the position","args":[[[1,1],[1,2]],[3,1]],"expected":{"x":[5,-2],"PA":[[1,1],[1,2]],"check":[3,1]},"board_preview":{"a1":[1,1],"a2":[1,2],"x":[5,-2],"b":[3,1],"note":"These are the original equations. Test whether this input is unique, then check the output against the original target."}},{"id":"case_3","label":"Reuse the factors","args":[[[1,1],[1,2]],[2,3]],"expected":{"x":[1,1],"PA":[[1,1],[1,2]],"check":[2,3]},"board_preview":{"a1":[1,1],"a2":[1,2],"x":[1,1],"b":[2,3],"note":"These are the original equations. Test whether this input is unique, then check the output against the original target."}},{"id":"case_4","label":"Exchange rows and divide by both pivots","args":[[[1,1],[2,1]],[3,5]],"expected":{"x":[2,1],"PA":[[2,1],[1,1]],"check":[3,5]},"board_preview":{"a1":[1,2],"a2":[1,1],"x":[2,1],"b":[3,5],"note":"Both equations have a first entry. Swap them to put the larger one on top. The remaining diagonal entries are 2 and 0.5. Both divisions matter."}},{"id":"case_5","label":"Repeated direction","args":[[[1,1],[1,1]],[4,4]],"expected":null,"board_preview":{"a1":[1,1],"a2":[1,1],"x":[1,3],"b":[4,4],"note":"These are the original equations. Test whether this input is unique, then check the output against the original target."}},{"id":"case_6","label":"No first pivot","args":[[[0,1],[0,2]],[2,5]],"expected":null,"board_preview":{"a1":[0,0],"a2":[1,2],"x":[0,2],"b":[2,5],"note":"These are the original equations. Test whether this input is unique, then check the output against the original target."}}],"example":"Try eliminate([[1, 1], [2, 1]], [3, 5]). It swaps the rows to put 2 first. Subtract m = 0.5 copies of the top row from the bottom. U = [[2, 1], [0, 0.5]] and the readings become c = [5, 3 − 0.5 × 5] = [5, 0.5]. The bottom row gives v = 1. What must u be?"},"oralViva":{"questions":[{"id":"viva_q1_scale","salt":"8bae5259b5b0e2dcee0e73ee40c286d7","optionCount":3,"expectedHash":"7cbeeb623bfe75c7fa96413ed034c9067c62f33462af1c011176733b25977cdc","sealed":["50e5c898e9a49f9a5c222b2cf5ef3e55be6d634878244fbba44c308d474132b538b212d2e5c42e8aacee44119389ade4caedebe0be716a3f79e59d14c49d991a3ef40aa5a0074c5ad095bf105e12e843dbb3460d72df5d0e37f5a09a3c47","f8e1c80671ca0371eb703c4f65aac74e279b0aabe304746f10767b2fdbbedad1a4162b7d7dcba81f2b230d1c155a1b04e7aa834907952e67e1b45976af1aec2cfdec1dd48082a383eb1494ed0be0b6ef8df8fac6022fa77008bbc7","f61c38cbba2bf75c83c8d1fe30152aab7f88d0667acee0fb5823adca0d01dd40ef200abf6f2fb6bfed5da9cc5524e060d14e90dfd869ba5245211cdbe1ade9d2fc88a25cf9ce3687"],"boardPreview":{"a1":[2,0],"a2":[2,1],"x":[0,1],"b":[6,1],"note":"Hold v at 1 and try each proposed u. Check the first reading."}},{"id":"viva_q2_multiplier","salt":"b9b5d85b8505887d5281b1117723a295","optionCount":3,"expectedHash":"fd25ffb57436332db7cf5b9e2aa9d859f0cdc9262c92f9593dc7896e29590f25","sealed":["a1c42aa57e6fe1bd446effc65ac5257fb63b0a10e0c5990313b64252d00b69fcc2faf7dc6a163430c335be78a887b400e240e3d3d274b9a69674a5884f26564b0ef2fae0e217e76c2fa05bb75b90cb07c6e1cd7d0863a772ab9ce9ef","0357f29c66df3bad09cb1c9672659875bca707ef207cde786e6346831b371a66c2384654291cbfc5534ab87c66ef7b656e2cc9c6c40c2c27bb44a4a0e89fdf368582930848fe2e00bde84174f47c21ffaf81c03d57fd754fb5","ce0dc2fb8135e11b7de0d6487785bf4d6c25e9652c26f5b72a51329bfb3bc07adea217c83c0208d7535bb67fac5206c32cfecae81d16d987251b543fb432b3172499bce03c4831a23093f225c8bf136c2dc4710a814e54ddb3b15c2d37ad36311bb26506"],"boardPreview":{"a1":[2,-4],"a2":[1,1],"x":[1,0],"b":null,"note":"At (1, 0), compare the second reading with the first. What multiple relates them?"}},{"id":"viva_q3_reorder","salt":"795bbac059b11d68e456e16cb0f7c5b2","optionCount":3,"expectedHash":"4f76ee8065420684a6cb0ecd9dd5289376ccaec3045402403f25f1a658bebb6c","sealed":["7eee912deb46e37c402c2c528041473ceb3f77c549430449df2744dc11754d62c6bb1d88d7b1d957948152e7cbd2d3f3bd45bdc3de3350d46cbf0ca94a38336a93b56a496067aa4a0b789514bee2c0248f65b0bfb7619275800e64fdbc80c41659ac3c09e6","afd2e36c90b9efbb687752e8c21c03519ab6ccc1aea5f1c469e8873c981f86eacdd3335bdd4a04a28cdcbc928565892ccffb3d70f4207af03d0e2286b544153877ce02e72de51ee2f40ee401afc7abd6e88bb3607e9e46f187327648593f","0fe048616e088561623b4cfce953438b2b07edf5413c479973d7a38be49a66fdb70acc9a17aba0116f4b6766d9dec98221ec877d4336c21c850dab1d39eb2d571cbc6e27aa7e4bc2b0233e78c674b171141c1c31358714cb0c5f789dc9a27f2129226b6a0984eeef11475662c61ade81"],"boardPreview":{"a1":[0,1],"a2":[2,1],"x":[1,1],"b":[2,5],"note":"Test each proposed position against the original readings in their original order."}}],"rcSalt":"306e19c7246764ed118762d4fe6d3430","rcSealed":"a8a7ace8733c98fa5b4e704380872804e59786c9791c4fdc9106129ea7cef4b333284a18d550116c2199abe0d52f17de2b13b98349128b8c683b806f98102630ead4590068c9de26b188af8e1a968e0b82bcf246ebc1e2b6272e2ac3ad630aa4bc1aeb71789d831ef918bac44e6ddab8af29670c14096071e1298d97b4b434a9e94978d56e42cecbfd352be4f835398568166624d7e1d3e9942450f7efac0cb02c68b5327cc7bc33bca5c4b6caa7c14af4c7a6d71411579b4944c90ec6fddd1c4a6a33421f33e161d8f8743250e599d4a591cbc66d19bd20bea4162f0e10902f5f33ecc42cb6a6f1bbf11a2952f1b7d806ee0d0f8ce10f2f9be1fa1843b2a8dca38adcd25a6abb348be04cc88f0778372f9010a868dd319ffb5cc2ddd31208705f0d05c89d0995c82e0f100872938e348c14b721884306311dde6db6764a014ef89d4f14f7dad08850284740cbbcf95baf9ab5ed40c9078302472141d766f322e2f41ac4a2ed9f4e3bbda5b700f4c3fe479e2f7d"},"audioManifest":{"course_id":"mit-1806-class-04","voice":"charon","voice_style":"Explain the operation clearly, with a short pause for each change on the board.","provider":"Google AI Studio","model":"gemini-3.8-flash-lite-tts","target_lufs":-16.0,"status":"recorded","timing_source":"audio_manifest","clip_count":3,"lecture_total_duration_s":126.17,"lecture_total_minutes":2.1,"lecture_vtt_file":"lecture.vtt","clips":{"part_01":{"id":"part_01","kind":"lecture_beat","title":"Recover the position","transcript_sha256":"6503e6cec41a9136e460b75655a4f1db99681abb9eb8da60b15356045e0fb143","audio_file":"guides/part_01.m4a","vtt_file":"captions/part_01.vtt","caption_text":"Can we recover the reverse map? Put the calibration on the left of a page. Beside it draw the identity, the matrix that leaves every point where it started. The board shows the left block. Use the top row to clear the entry below its pivot. Keep the page intact. Every edit has to go all the way across, through both blocks. Now use the new bottom row to clear the entry above it. That upward step is the extra move in Gauss Jordan elimination. The grid on the left is square again, with both unit steps back in their original places. The edits on the left undid the calibration. On the right, those very same edits acted on the identity. That leaves a record of the undoing itself.","duration_s":49.35,"cues":[{"start":0.0,"end":2.585,"text":"Can we recover the reverse map?"},{"start":2.585,"end":5.73,"text":"Put the calibration on the left of a page."},{"start":5.73,"end":11.135,"text":"Beside it draw the identity, the matrix that leaves every point where it started."},{"start":11.135,"end":13.215,"text":"The board shows the left block."},{"start":13.215,"end":17.595,"text":"Use the top row to clear the entry below its pivot."},{"start":17.595,"end":19.31,"text":"Keep the page intact."},{"start":19.31,"end":23.655,"text":"Every edit has to go all the way across, through both blocks."},{"start":23.655,"end":27.915,"text":"Now use the new bottom row to clear the entry above it."},{"start":27.915,"end":32.96,"text":"That upward step is the extra move in Gauss Jordan elimination."},{"start":32.96,"end":35.645,"text":"The grid on the left is square again, with"},{"start":35.645,"end":38.517,"text":"both unit steps back in their original places."},{"start":38.517,"end":41.847,"text":"The edits on the left undid the calibration."},{"start":41.847,"end":46.367,"text":"On the right, those very same edits acted on the identity."},{"start":46.367,"end":49.33,"text":"That leaves a record of the undoing itself."}],"lecture_start_ms":0},"part_02":{"id":"part_02","kind":"lecture_beat","title":"Save the elimination steps","transcript_sha256":"3518a7241e08d2d5a4c40ec460bf8ed1617ec91b2f6c7f7e52f3327495f19c98","audio_file":"guides/part_02.m4a","vtt_file":"captions/part_02.vtt","caption_text":"Stop after clearing the entry below the first pivot. The remaining matrix is upper triangular. All entries below the diagonal are clear. What would restore the original bottom row? Put back the copy of the top row that we removed. Save that multiplier in a lower triangular matrix with ones on its diagonal. For our calibration those factors are the two familiar shears. We reuse both factors for every new target on this same grid.","duration_s":31.5,"cues":[{"start":0.0,"end":4.035,"text":"Stop after clearing the entry below the first pivot."},{"start":4.035,"end":7.425,"text":"The remaining matrix is upper triangular."},{"start":7.425,"end":10.31,"text":"All entries below the diagonal are clear."},{"start":10.31,"end":13.505,"text":"What would restore the original bottom row?"},{"start":13.505,"end":16.74,"text":"Put back the copy of the top row that we removed."},{"start":16.74,"end":22.66,"text":"Save that multiplier in a lower triangular matrix with ones on its diagonal."},{"start":22.66,"end":27.115,"text":"For our calibration those factors are the two familiar shears."},{"start":27.115,"end":31.48,"text":"We reuse both factors for every new target on this same grid."}],"lecture_start_ms":49350},"part_03":{"id":"part_03","kind":"lecture_beat","title":"Find a pivot","transcript_sha256":"00b973e2e277fb2f81f000390ad081375b6c27d4d97db7e559ddee9e39def5ab","audio_file":"guides/part_03.m4a","vtt_file":"captions/part_03.vtt","caption_text":"The two column arrows now lie on top of each other. Try that gap itself as the input. The tip lands at the origin. An inverse would have to tell that movement apart from standing still. What evidence could it use? This is what a singular matrix has lost. Its first pivot position holds a zero, but the two arrows still span the plane. Can we rescue this calibration? Look below that zero. The bottom equation can supply it. Exchange the equations and carry their target entries with them. In this example the reordered system is already upper triangular. Start at the bottom and recover the raw position. Put it through the original calibration.","duration_s":45.32,"cues":[{"start":0.0,"end":3.39,"text":"The two column arrows now lie on top of each other."},{"start":3.39,"end":6.03,"text":"Try that gap itself as the input."},{"start":6.03,"end":8.825,"text":"The tip lands at the origin."},{"start":8.825,"end":13.4,"text":"An inverse would have to tell that movement apart from standing still."},{"start":13.4,"end":15.58,"text":"What evidence could it use?"},{"start":15.58,"end":18.805,"text":"This is what a singular matrix has lost."},{"start":18.805,"end":24.375,"text":"Its first pivot position holds a zero, but the two arrows still span the plane."},{"start":24.375,"end":27.06,"text":"Can we rescue this calibration?"},{"start":27.06,"end":29.2,"text":"Look below that zero."},{"start":29.2,"end":31.275,"text":"The bottom equation can supply it."},{"start":31.275,"end":35.115,"text":"Exchange the equations and carry their target entries with them."},{"start":35.115,"end":39.43,"text":"In this example the reordered system is already upper triangular."},{"start":39.43,"end":42.96,"text":"Start at the bottom and recover the raw position."},{"start":42.96,"end":45.3,"text":"Put it through the original calibration."}],"lecture_start_ms":80850}}}};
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
