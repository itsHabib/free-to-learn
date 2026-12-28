window.__SEMINAR_CONFIG__ = {"courseId":"mit-65840-class-01","boardMode":"network_quorum_board","lectureBeats":[{"id":"beat_01","number":1,"chapter_pill":"01 · A broken cable","title":"Two printers, one promise","board_formula":"5 servers · One ordered log · Reserve only if still free","view_mode":"network_quorum_board","keyframes":[{"cue_index":0,"mode":"network_quorum_board","label":"Before the break","size":5,"cut":5,"phase":"election","rule":"majority","missing":0,"note":"One booking service. Each server applies the same ordered requests. A vote chooses who proposes that order.","t":0.0},{"cue_index":8,"mode":"network_quorum_board","label":"Two islands","size":5,"cut":2,"phase":"election","rule":"majority","missing":0,"note":"A and B serve Mina’s desk. C, D and E serve Jo’s. A timeout can also mean delay. It cannot certify a crash.","t":0.5503191723530707},{"cue_index":13,"mode":"network_quorum_board","label":"Move the break","size":5,"cut":3,"phase":"election","rule":"majority","missing":0,"note":"One server can change which side has enough support. The configured roster stays at five.","t":0.8794629099713845}]},{"id":"beat_02","number":2,"chapter_pill":"02 · Split brain","title":"Give each desk its own rule","board_formula":"Unsafe rule · Count only reachable voters · A B | C D E","view_mode":"network_quorum_board","keyframes":[{"cue_index":0,"mode":"network_quorum_board","label":"Two campaigns","size":5,"cut":2,"phase":"election","rule":"local","missing":0,"note":"A gets both local votes. E gets all three local votes. Both claim the same term, an election round with a persistent number.","t":0.0},{"cue_index":4,"mode":"network_quorum_board","label":"Two tickets","size":5,"cut":2,"phase":"append","rule":"local","missing":0,"note":"Each side accepts its own storage receipts. Different first entries for the very same seat can both appear final.","t":0.3209648901237686},{"cue_index":10,"mode":"network_quorum_board","label":"One alone","size":5,"cut":1,"phase":"append","rule":"local","missing":0,"note":"Under a local rule, A can now approve Mina’s reservation all by itself. Move the cut or switch to the full roster.","t":0.8153826723920181}],"triggers_cold_call":"cc1"},{"id":"beat_03","number":3,"chapter_pill":"03 · A fixed roster","title":"A voter neither campaign can avoid","board_formula":"Quorum q = ⌊N / 2⌋ + 1 · Smallest overlap = 2q − N","view_mode":"network_quorum_board","keyframes":[{"cue_index":0,"mode":"network_quorum_board","label":"Keep all five","size":5,"cut":2,"phase":"election","rule":"majority","missing":0,"note":"Three votes win. The three on the right can elect E. A’s two are not enough, even with no dissent.","t":0.0},{"cue_index":4,"mode":"network_quorum_board","label":"Try disjoint sets","size":5,"cut":5,"phase":"overlap","rule":"majority","missing":0,"note":"ABC and CDE share C. Six places across the two sets cannot fit five distinct voters without a repeat.","t":0.2903483470157533},{"cue_index":10,"mode":"network_quorum_board","label":"Try seven","size":7,"cut":7,"phase":"overlap","rule":"majority","missing":0,"note":"ABCD and DEFG still need D in both sets. The examples are possible coalitions, not two successful votes.","t":0.8452185489238961}]},{"id":"beat_04","number":4,"chapter_pill":"04 · An even split","title":"When no desk gets a leader","board_formula":"4 voters · 2 | 2 · Half is not a strict majority","view_mode":"network_quorum_board","keyframes":[{"cue_index":0,"mode":"network_quorum_board","label":"Strict majority","size":4,"cut":2,"phase":"election","rule":"majority","missing":0,"note":"Two votes fall short of three. Safety holds even while the service is unavailable.","t":0.0},{"cue_index":4,"mode":"network_quorum_board","label":"Accept half","size":4,"cut":2,"phase":"append","rule":"minority","missing":0,"note":"Two disjoint pairs qualify. Each desk can now confirm a different buyer.","t":0.2774430903656013},{"cue_index":7,"mode":"network_quorum_board","label":"Shift the cut","size":4,"cut":3,"phase":"election","rule":"majority","missing":0,"note":"A can win with A, B and C. D can wait or redirect requests once communication resumes.","t":0.48677856978615774},{"cue_index":12,"mode":"network_quorum_board","label":"See the overlap","size":4,"cut":4,"phase":"overlap","rule":"majority","missing":0,"note":"Any pair of three-voter groups drawn from four shares at least two voters.","t":0.8965279374568866}]},{"id":"beat_05","number":5,"chapter_pill":"05 · A write","title":"A ballot carries no reservation","board_formula":"New command in this term · Vote ≠ durable storage acknowledgement","view_mode":"network_quorum_board","keyframes":[{"cue_index":0,"mode":"network_quorum_board","label":"Permission to lead","size":5,"cut":2,"phase":"election","rule":"majority","missing":0,"note":"E has three ballots for the election. They say nothing about a later request from Jo.","t":0.0},{"cue_index":6,"mode":"network_quorum_board","label":"Waiting on C","size":5,"cut":2,"phase":"append","rule":"majority","missing":1,"note":"E stored the request and heard from D. C’s acknowledgement has yet to arrive. Two known copies are insufficient.","t":0.3418644482505505},{"cue_index":10,"mode":"network_quorum_board","label":"Apply in order","size":5,"cut":2,"phase":"append","rule":"majority","missing":0,"note":"With three confirmed copies of this term’s entry, E can commit it. In this example the last seat started free and Jo’s request is first.","t":0.7202593589429901}]},{"id":"beat_06","number":6,"chapter_pill":"06 · Missing evidence","title":"What the reply can prove","board_formula":"Current entry · Distinct durable copies known to E · Delays do not erase history","view_mode":"network_quorum_board","keyframes":[{"cue_index":0,"mode":"network_quorum_board","label":"One reply delayed","size":5,"cut":2,"phase":"append","rule":"majority","missing":1,"note":"A missing acknowledgement is unknown. These are confirmed copies, not an inventory of every disk.","t":0.0},{"cue_index":5,"mode":"network_quorum_board","label":"Reply arrives","size":5,"cut":2,"phase":"append","rule":"majority","missing":0,"note":"Three distinct copies are known. Repeating one of those acknowledgements would leave that count unchanged.","t":0.4222249388753056},{"cue_index":7,"mode":"network_quorum_board","label":"A spare follower","size":5,"cut":1,"phase":"append","rule":"majority","missing":1,"note":"E can hear enough with four reachable servers and a single delayed follower reply.","t":0.5262347188264059}],"triggers_cold_call":"cc2"},{"id":"beat_07","number":7,"chapter_pill":"07 · A stale leader","title":"Who learned about the election?","board_formula":"Term 7 · A is isolated with B   |   Term 8 · C D E elect E","view_mode":"network_quorum_board","keyframes":[{"cue_index":0,"mode":"network_quorum_board","label":"Earlier election","size":5,"cut":5,"phase":"election","rule":"majority","missing":0,"note":"A originally won term 7 with the full roster connected.","t":0.0},{"cue_index":1,"mode":"network_quorum_board","label":"Election elsewhere","size":5,"cut":2,"phase":"fence","rule":"majority","missing":0,"note":"C, D and E persisted term 8. A and B still know only term 7. They cannot form a fresh write quorum.","t":0.11992580816110227},{"cue_index":7,"mode":"network_quorum_board","label":"A refusal reaches A","size":5,"cut":5,"phase":"fence","rule":"majority","missing":0,"note":"A sends the old request. A higher term in even one rejection ends A’s leadership. No new old-term sale can be confirmed.","t":0.604875463698993}]},{"id":"beat_08","number":8,"chapter_pill":"08 · What survives","title":"A voter must check the history","board_formula":"Across terms · Compare last log term first, then index · Count replicas directly only for current-term entries","view_mode":"network_quorum_board","keyframes":[{"cue_index":0,"mode":"network_quorum_board","label":"Across elections","size":5,"cut":5,"phase":"overlap","rule":"majority","missing":0,"note":"ABC stored a sale in term 7. A new candidate needs CDE in term 8. C can vote again, but must check the candidate’s log.","t":0.0},{"cue_index":4,"mode":"network_quorum_board","label":"A short log loses","size":5,"cut":5,"phase":"overlap","rule":"majority","missing":0,"note":"Suppose C ends at (term 7, index 12). A candidate ending at (7, 11) fails C’s freshness check. CDE is only a proposed set.","t":0.2967982714594382},{"cue_index":10,"mode":"network_quorum_board","label":"A new entry","size":5,"cut":2,"phase":"append","rule":"majority","missing":0,"note":"The board’s write examples assume matching prefixes. A leader commits an older prefix by committing a current-term entry that follows it.","t":0.8356118640738558}]},{"id":"beat_09","number":9,"chapter_pill":"09 · A lost response","title":"The customer asks again","board_formula":"Request 41 · Reserve only if free · Replicate the request ID and result together","view_mode":"network_quorum_board","keyframes":[{"cue_index":0,"mode":"network_quorum_board","label":"A saved reservation","size":5,"cut":5,"phase":"append","rule":"majority","missing":2,"note":"In term 7, A gets acknowledgements from B and C. Jo’s request 41 succeeds. The client reply goes missing after application. The green arrows are server replies.","t":0.0},{"cue_index":5,"mode":"network_quorum_board","label":"A new leader","size":5,"cut":5,"phase":"fence","rule":"majority","missing":0,"note":"The old leader steps down. A new leader must preserve the committed reservation and its recorded outcome.","t":0.3929274843330349},{"cue_index":6,"mode":"network_quorum_board","label":"Repeat or compete?","size":5,"cut":0,"phase":"append","rule":"majority","missing":0,"note":"E now leads with the history intact. Retry 41 reuses its result. Mina’s later request 42 can commit and still be refused by the booking rule.","t":0.5273724261414503}],"triggers_cold_call":"cc3"}],"coldCalls":[{"id":"cc1","number":1,"badge":"Cold-Call 1 of 3","title":"The quiet doorway","question":"A and B can hear only each other. C, D and E are still connected to one another. What makes it dangerous for each group to count only its reachable voters?","initial_board":{"size":5,"cut":2,"phase":"election","rule":"local","missing":0,"note":"Both groups start from the same free seat. Try to construct two simultaneous sales."},"choices":[{"label":"Silence proves the other desk is down, so the surviving desk can print.","branch":"crash"},{"label":"Each group can satisfy its own rule without consulting even one common server.","branch":"hit"},{"label":"Reconnect later and sort the two sales by their timestamps.","branch":"repair"}],"branches":{"crash":{"clip_id":"cc1_crash","headline":"A missing reply has several causes.","board":{"size":5,"cut":2,"phase":"append","rule":"local","missing":0,"note":"The red cut blocks messages. It does not turn off any of the five servers."}},"hit":{"clip_id":"cc1_hit","headline":"The groups can make incompatible promises.","board":{"size":5,"cut":5,"phase":"overlap","rule":"majority","missing":0,"note":"ABC and CDE have to meet at C. With a local threshold, AB and CDE never meet."}},"repair":{"clip_id":"cc1_repair","headline":"A later repair cannot undo two promises.","board":{"size":5,"cut":2,"phase":"append","rule":"local","missing":0,"note":"Both sides already reported success. An ordering chosen after reconnection is too late."}}}},{"id":"cc2","number":2,"badge":"Cold-Call 2 of 3","title":"Does the ticket print?","question":"E has its own durable copy and one storage reply from D for this term’s entry. C voted for E earlier, but its storage reply is late. What does E know?","initial_board":{"size":5,"cut":2,"phase":"append","rule":"majority","missing":1,"note":"Three servers elected E. Read the lower arcs to count replies about this particular entry."},"choices":[{"label":"E knows of two copies. Wait for another distinct durable acknowledgement.","branch":"hit"},{"label":"All three voted for E, so E already knows the reservation is safe.","branch":"votes"},{"label":"Ask D to send its reply twice so E can count three receipts.","branch":"duplicate"}],"branches":{"hit":{"clip_id":"cc2_hit","headline":"The remaining ballot says nothing about this write.","board":{"size":5,"cut":2,"phase":"append","rule":"majority","missing":0,"note":"E, D and C are three distinct holders. E can commit the entry and apply it in order."}},"votes":{"clip_id":"cc2_votes","headline":"A ballot can predate the request.","board":{"size":5,"cut":2,"phase":"election","rule":"majority","missing":0,"note":"An election can finish with no reservation in any log."}},"duplicate":{"clip_id":"cc2_duplicate","headline":"Two messages can describe the same disk.","board":{"size":5,"cut":2,"phase":"append","rule":"majority","missing":1,"note":"Repeated messages from D do not add a third voter."}}}},{"id":"cc3","number":3,"badge":"Cold-Call 3 of 3","title":"The previous manager","question":"A still thinks it leads term 7. C, D and E have elected E in term 8. A receives a brand new request from Mina. What prevents a second sale?","initial_board":{"size":5,"cut":2,"phase":"fence","rule":"majority","missing":0,"note":"A has received no new messages from the other group. Distinguish its beliefs from its authority."},"choices":[{"label":"A learns instantly when E wins, even across the cut.","branch":"instant"},{"label":"A can reuse its old election ballots to satisfy the new write.","branch":"old"},{"label":"A lacks a write quorum while isolated and must step down upon learning the newer term.","branch":"hit"}],"branches":{"instant":{"clip_id":"cc3_instant","headline":"Election news also has to travel.","board":{"size":5,"cut":2,"phase":"fence","rule":"majority","missing":0,"note":"A has heard only from B. A can still believe it leads."}},"old":{"clip_id":"cc3_old","headline":"An old ballot cannot certify a new reservation.","board":{"size":5,"cut":5,"phase":"fence","rule":"majority","missing":0,"note":"A sees a higher term in a refusal and stops leading."}},"hit":{"clip_id":"cc3_hit","headline":"A can be mistaken without making a second sale.","board":{"size":5,"cut":5,"phase":"fence","rule":"majority","missing":0,"note":"A stale leader cannot gather a fresh majority. A retry consults the committed booking history through the current service."}}}}],"problemSet":{"id":"pset_receipts","title":"Can this leader confirm storage?","max_lines":9,"fn_name":"mayConfirm","arg_names":["total","leaderTerm","knownTerm","reports"],"prompt":"Repair the body of mayConfirm(total, leaderTerm, knownTerm, reports) in at most 9 nonempty lines. The candidate already won an election and proposed a new entry in leaderTerm. knownTerm is the highest term it has since heard, at least leaderTerm. Each [voter, term] reports durable storage for this request. All inputs are integers, total ≥ 3. Count distinct voters from 0 through total − 1 (A is 0) reporting leaderTerm. Count the leader only when explicitly listed. Return {quorum, stored, confirm}. quorum is a strict majority of the entire roster. stored is the count even if the leader has stepped down. confirm is true only if this server still leads in that term and has enough evidence to confirm storage now. The booking result is a separate decision.","geometric_hint":"Try a cut through the middle of four servers. Then put two messages from the same voter on a single circle. How many disks have you covered?","starter_code":"const quorum = Math.ceil(total / 2);\nconst stored = reports.length;\nreturn {quorum, stored, confirm: stored >= quorum};","unit_cases":[{"id":"case_three","label":"Enough distinct disks","args":[5,8,8,[[4,8],[3,8],[2,8]]],"expected":{"quorum":3,"stored":3,"confirm":true},"board_preview":{"size":5,"cut":2,"phase":"append","rule":"majority","missing":0,"note":"E, D and C have stored the same entry. Include the leader’s own explicit receipt."}},{"id":"case_delay","label":"One follower is late","args":[5,8,8,[[4,8],[3,8]]],"expected":{"quorum":3,"stored":2,"confirm":false},"board_preview":{"size":5,"cut":2,"phase":"append","rule":"majority","missing":1,"note":"A ballot from C would not add another stored copy."}},{"id":"case_even","label":"Exactly half","args":[4,3,3,[[0,3],[1,3]]],"expected":{"quorum":3,"stored":2,"confirm":false},"board_preview":{"size":4,"cut":2,"phase":"append","rule":"minority","missing":0,"note":"This is the shortcut in the starter. Each half can pass it. Your check must refuse both."}},{"id":"case_retry","label":"Duplicates and irrelevant receipts","args":[5,8,8,[[4,8],[3,8],[3,8],[2,7],[8,8]]],"expected":{"quorum":3,"stored":2,"confirm":false},"board_preview":{"size":5,"cut":2,"phase":"append","rule":"majority","missing":1,"note":"D replied twice, C’s receipt belongs to a different term and the alleged ninth voter is not on the roster."}},{"id":"case_retired","label":"A former leader reads its old inbox","args":[5,7,8,[[0,7],[1,7],[2,7]]],"expected":{"quorum":3,"stored":3,"confirm":false},"board_preview":{"size":5,"cut":5,"phase":"fence","rule":"majority","missing":0,"note":"Three earlier receipts can still exist. Learning term 8 stops A from acting as leader. It does not undo anything already committed."}},{"id":"case_six","label":"A larger roster","args":[6,12,12,[[5,12],[4,12],[2,12],[3,12],[3,12],[-1,12]]],"expected":{"quorum":4,"stored":4,"confirm":true},"board_preview":{"size":6,"cut":2,"phase":"append","rule":"majority","missing":0,"note":"F, E, D and C acknowledge. Count each at most once."}}]},"oralViva":{"questions":[{"id":"viva_q1_ferries","salt":"131e28da0167ec32ccd708a76551ca3c","optionCount":3,"expectedHash":"839fdb3dcca271816185aae2ff082c90436821f421712bb872387d0535704767","sealed":["155b2c66e64d4f66715d17d1c04c26b1187ce61d749ea8d6e38f7f15590007e05026044625e1148d5696f919f6614c8183ca19e16cab2df64edb77eaf18c80fe580756fd8087b40bfc369d59c17e18fe8e5eebaf5fc7d2e835eaeae44708057f667152b3df85d0d82198abdc4f","96ef875b9b9e3033a166948c24b06df5ad1dec9b134f22874266be59b66241956b7431a145034dd7a62c5c4ca6d2e3bd5dfd98150297d1d5dcf9c357daad5075872e9f70665559ca33446a1369ceb2eecc3cb5a0474ba349030608ed8a530463c6cd5dd3618938e34c381bd99eafbd96b84fc7839bb35d92f808a2f2ce085294352798228acf51e215c6a8f4bc9b60f2","d8f990f562db850ee4eb10bd2f71fb2f4927149d53592ac12796f64027fdfebcc7669b9b96304f32849417de5cc4d4be53e8ddc52f98e5b72a1780b19243857c356610ab25d392efba8cc87923d4d7103be609f8d927ea8fca5aaec64d895b13aab96eafbb8c5e81d7316266e1aee76552f02b7efb33f6b9263fc444a708b10d7daf7ed91e548cf5f5955e58ff"],"boardPreview":{"size":4,"cut":2,"phase":"election","rule":"majority","missing":0,"note":"Test a strict threshold and the shortcut that accepts exactly half. Explain what each pair can prove."}},{"id":"viva_q2_lab","salt":"b40eae0ea7ce17c6ed64b292ff6a0724","optionCount":3,"expectedHash":"be297548407be57cd5408340790bab5aa25a7fe0dd8761398bb51a199a687a8c","sealed":["9c96b1c4a28858dda45353f1e1d56bad78b7091f1ccc0938ef9c6e64cc263b8be6c90b54bf8310afad28d74f3b28d6cd52e58c1638b390de503147fd6204b79753a787a8d8828537af05a2da3b8f6ef72b787914c82fdcef720093b38a4d7de98ff5f6086f8c55f3551a6575a3fa512f50","c39ff5d5ae7fa90a4057710a2b8fc63a3112b4a4bde750bab2e273e8dd48554697d845edfca2ba8865611f2b454c732705852d3e72d079e3cd44330b38a2e3bb89fd82cc120981f6b772901db05a68ea74634eebdbd0a300669c09797f2e82b47c52dfb0e6","96453a1dc491c3b61b6508d058894b2ffdea7bc4b17fa8dd4ec7405c5ab4c3d2dede433cbc3e4554acdea9b44741c3767748bd1ff47951b7ab94c7a2b25b0dae853ec5f4e503314ff6290d4ba41feeae0122a1db69a084ac23598a0045630ff69099457661fc62526c"],"boardPreview":{"size":7,"cut":2,"phase":"append","rule":"majority","missing":2,"note":"Compare the messages with the distinct disks. You can delay another follower’s reply."}},{"id":"viva_q3_recovery","salt":"17f7770147198a79713f25caf58191f9","optionCount":3,"expectedHash":"e9c27516e6f9760f61153a84995248321e4a8d2e19bae2024bf2bb4db9d6af71","sealed":["623f42d7b01e1e81e2db482ba9346928e83739e68384c9c2c2dbda795130fa901824a0081254a2d945e1ebdf9d0d02a244bc6728f3d5e4280e02195100089e1e4f24ebbe19380c7c4f0cd98e190c83773f42232f3f4cd2a503bd60d2d4228a95e8","e811887bf20bb8f4a1fcca1ff75daf05a38d5e95422e9dc53130b8cefe803e343b7a6ccf2e81d54733da2cb77e660f7f6f25f10f7cf7ca7e5ca9e87bc90de8ca8c46ec6edc676d5d7a584746cc34fd4a3fc737b3a424eec349f57ee5abcb2910fd9b18fe84e825fc05c38970c5e777892c5e30b88b7036ddeb717639c20e5c3176d9816c7c7d365ca2adfe36067ad1c22b5d8bb2c6e10afbcd5dc228ac33813888177601db688be4d7a0f8cac056","3a0cf3d375f05af105b808a8bce1e53a3b2a11c18b8c77e240923ce90c9b2dfbdb8219a4abe1579111eea7e7f90cdba0358eeb65fdb2c6388d003943f0e3c45b225eefc4d9f6a371b3e6be885150740dc7d862c212f1dbac14a5c8ad6664d7dee2427cd8811e6037748019b523a4b31780388e5bd909eb305c"],"boardPreview":{"size":5,"cut":5,"phase":"fence","rule":"majority","missing":0,"note":"A refusal brings news of the higher term. The previous outcome still belongs to the booking history."}}],"rcSalt":"101f9e561d33de1908d4b6957fb414ef","rcSealed":"e0f4a53e711fce5e7eefcebdc2c1a4ba535e4f3b1a7c5a6525b28055faeeacef12c2eafe2af0da9a504009925175c1c5be93f3b5d9b474bc9d6533352d6f2b501ce0dbbebd44b823edbb7f9d06985959c047dc034fa1eee249a05f35ae7b835640a67b912581863648c4f09d53e1c8341487a3cf4651c81b13dd219e2d1352452d61d57e890790e06687df919a9d2f522e8a3aaeab8cf7769478ef23602278833c2d0acbecd749eeaf01b4c6d4e17eabd6fd93d68bf64cd57b3d51e4de77bacf3bd29bdb0be74969f048dc6fb41475dd5d33fabba692a8211aeda2da03436b659c54ae5853bd36966420b34f810298b106cf8803beb0617b488c61c9baff28dd2eba571d36c10446060847632d836a5f36ba867a2690bf4dc1e4c8b3a410ffb19caecc6075f48458ecd4d94a4c0add2d66a1585f4cfefad4ce68c933d8121e78af0efadbfb50b1cfbddfbc758c8b9561e3af9a7c7c56b3b57fcc5c21d57fc778709bfd49f345fb2880d64034c237858cfc9368f21b69125cb757f374ebfd615bc21fd10493d0e69220e2591e8eaae440254360b905937c955f2e2fe7376e88f026be4fe7d712ca469915e98d0038b6f6025423a0ff14372b11abd8d26acb4f742b6f99e8a61e265570c2761bb8775faf0f79fec53b097db033c269056a07d985ad34843e4b35e2c27c122f342822ec5d7de4ab3f35b1d207bf9a0d2eca0634a7de971215057040468ac151ca6c18b6979b15952fb3074504d08e9002c55bcac4175e67104375828d989e98b69444ef06dc7b124a38ae2a140cd27777163f6a57f94d9b5a7411afe552670cc7"},"audioManifest":{"course_id":"mit-65840-class-01","voice":"orus","voice_style":"A calm systems instructor at a busy ticket window. Give learners time to count the replies before announcing a decision.","provider":"Google AI Studio","model":"gemini-3.8-flash-lite-tts","target_lufs":-16.0,"status":"recorded","timing_source":"audio_manifest","clip_count":18,"lecture_total_duration_s":388.68,"lecture_total_minutes":6.48,"lecture_vtt_file":"lecture.vtt","clips":{"beat_01":{"id":"beat_01","kind":"lecture_beat","title":"Two printers, one promise","transcript_sha256":"ef5f2608bda6e61b816a89a8a0167dde459f91b2fb9ab45a1245a5ac2b590dce","audio_file":"audio/beat_01.m4a","vtt_file":"captions/beat_01.vtt","caption_text":"Mina is reaching for her wallet. At the other end of the theatre, Jo is doing the same. Both clerks see a free seat. There is only one. When should a clerk press print? Each circle keeps a list of requests, called a log. Normally a leader puts them in order. Each server follows that order and gives the seat to the first request that finds it free. Now the link between the desks goes quiet. Drag the red line. The circles on either side can still talk among themselves. This break is a network partition. Does a silent neighbor have to be a dead neighbor? Shift the cut past the middle server. Which desk gains a possible leader?","duration_s":45.43,"cues":[{"start":0.02,"end":2.481,"text":"Mina is reaching for her wallet."},{"start":2.481,"end":6.296,"text":"At the other end of the theatre, Jo is doing the same."},{"start":6.296,"end":8.511,"text":"Both clerks see a free seat."},{"start":8.511,"end":10.111,"text":"There is only one."},{"start":10.111,"end":12.572,"text":"When should a clerk press print?"},{"start":12.572,"end":16.202,"text":"Each circle keeps a list of requests, called a log."},{"start":16.202,"end":18.971,"text":"Normally a leader puts them in order."},{"start":18.971,"end":25.001,"text":"Each server follows that order and gives the seat to the first request that finds it free."},{"start":25.001,"end":28.078,"text":"Now the link between the desks goes quiet."},{"start":28.078,"end":29.678,"text":"Drag the red line."},{"start":29.678,"end":33.801,"text":"The circles on either side can still talk among themselves."},{"start":33.801,"end":36.385,"text":"This break is a network partition."},{"start":36.385,"end":39.954,"text":"Does a silent neighbor have to be a dead neighbor?"},{"start":39.954,"end":42.723,"text":"Shift the cut past the middle server."},{"start":42.723,"end":45.4,"text":"Which desk gains a possible leader?"}],"lecture_start_ms":0},"beat_02":{"id":"beat_02","kind":"lecture_beat","title":"Give each desk its own rule","transcript_sha256":"e707136b58bf3dea556a4dd7349628373b8d633db6aa8c2d8c5fc9411086c32d","audio_file":"audio/beat_02.m4a","vtt_file":"captions/beat_02.vtt","caption_text":"Suppose a clerk says, let the servers we can reach choose a leader. Each group runs its own election. Assume their logs agree so far and one candidate stands on each side. Both win. Now let those leaders ask their neighbors to save a reservation. On the left the first request names Mina. On the right it names Jo. Both groups store their own version, apply it and print a ticket. We have split brain. Reconnecting the cable cannot make those promises compatible. Try the same rule with one server stranded. What did we let the break change besides who could hear whom?","duration_s":39.59,"cues":[{"start":0.02,"end":4.551,"text":"Suppose a clerk says, let the servers we can reach choose a leader."},{"start":4.551,"end":7.028,"text":"Each group runs its own election."},{"start":7.028,"end":11.68,"text":"Assume their logs agree so far and one candidate stands on each side."},{"start":11.68,"end":12.707,"text":"Both win."},{"start":12.707,"end":17.057,"text":"Now let those leaders ask their neighbors to save a reservation."},{"start":17.057,"end":20.017,"text":"On the left the first request names Mina."},{"start":20.017,"end":22.011,"text":"On the right it names Jo."},{"start":22.011,"end":26.421,"text":"Both groups store their own version, apply it and print a ticket."},{"start":26.421,"end":28.113,"text":"We have split brain."},{"start":28.113,"end":32.281,"text":"Reconnecting the cable cannot make those promises compatible."},{"start":32.281,"end":35.362,"text":"Try the same rule with one server stranded."},{"start":35.362,"end":39.56,"text":"What did we let the break change besides who could hear whom?"}],"lecture_start_ms":45430},"beat_03":{"id":"beat_03","kind":"lecture_beat","title":"A voter neither campaign can avoid","transcript_sha256":"b4c29aee90d432b8e8bec6594e3abdcc8a2c979c7cc7b151f1aa23bfce2cda7d","audio_file":"audio/beat_03.m4a","vtt_file":"captions/beat_03.vtt","caption_text":"A quorum is a set large enough to make a decision. In Raft, a protocol for agreeing on an ordered log, an election needs a majority of the configured voters. That threshold survives a cable break. Look at the two brackets. Try to pick a winning group on the left and a completely different winning group on the right. You run out of circles. Even with as little overlap as possible, the middle server appears in both. It keeps its vote on disk through a restart and can back only one candidate in a term. For two rivals to win that term, what would the shared voter have to do? Try a larger roster. Can you avoid the middle voter when you choose the two groups from opposite ends?","duration_s":45.07,"cues":[{"start":0.02,"end":3.449,"text":"A quorum is a set large enough to make a decision."},{"start":3.449,"end":6.878,"text":"In Raft, a protocol for agreeing on an ordered log, an"},{"start":6.878,"end":10.366,"text":"election needs a majority of the configured voters."},{"start":10.366,"end":13.086,"text":"That threshold survives a cable break."},{"start":13.086,"end":15.037,"text":"Look at the two brackets."},{"start":15.037,"end":21.067,"text":"Try to pick a winning group on the left and a completely different winning group on the right."},{"start":21.067,"end":22.9,"text":"You run out of circles."},{"start":22.9,"end":27.807,"text":"Even with as little overlap as possible, the middle server appears in both."},{"start":27.807,"end":33.364,"text":"It keeps its vote on disk through a restart and can back only one candidate in a term."},{"start":33.364,"end":38.094,"text":"For two rivals to win that term, what would the shared voter have to do?"},{"start":38.094,"end":39.749,"text":"Try a larger roster."},{"start":39.749,"end":45.04,"text":"Can you avoid the middle voter when you choose the two groups from opposite ends?"}],"lecture_start_ms":85020},"beat_04":{"id":"beat_04","kind":"lecture_beat","title":"When no desk gets a leader","transcript_sha256":"472bbf7fd2ee6e778df8da419ec9ca588b2cd0c2864e285711f921c9f9f9c3b5","audio_file":"audio/beat_04.m4a","vtt_file":"captions/beat_04.vtt","caption_text":"Replace the roster with four servers and cut it down the middle. Each desk can collect every vote on its side. Neither can elect a leader. That feels wasteful when the audience is waiting. What if we accept exactly half? Now each clerk gets a leader and neither campaign needs a witness from the other. Both can sell the last seat. Restore the strict rule and move the cut by one place. One desk can make progress again. Each adjustment here begins a fresh example. In a real election more than one candidate might run on the same side and split its votes. Enough reachable servers give us a chance, never a deadline. Look at both possible winning groups. Which voters do they share?","duration_s":43.49,"cues":[{"start":0.02,"end":4.017,"text":"Replace the roster with four servers and cut it down the middle."},{"start":4.017,"end":6.959,"text":"Each desk can collect every vote on its side."},{"start":6.959,"end":8.902,"text":"Neither can elect a leader."},{"start":8.902,"end":12.066,"text":"That feels wasteful when the audience is waiting."},{"start":12.066,"end":14.231,"text":"What if we accept exactly half?"},{"start":14.231,"end":19.172,"text":"Now each clerk gets a leader and neither campaign needs a witness from the other."},{"start":19.172,"end":21.17,"text":"Both can sell the last seat."},{"start":21.17,"end":24.612,"text":"Restore the strict rule and move the cut by one place."},{"start":24.612,"end":26.888,"text":"One desk can make progress again."},{"start":26.888,"end":29.775,"text":"Each adjustment here begins a fresh example."},{"start":29.775,"end":35.215,"text":"In a real election more than one candidate might run on the same side and split its votes."},{"start":35.215,"end":38.99,"text":"Enough reachable servers give us a chance, never a deadline."},{"start":38.99,"end":41.488,"text":"Look at both possible winning groups."},{"start":41.488,"end":43.46,"text":"Which voters do they share?"}],"lecture_start_ms":130090},"beat_05":{"id":"beat_05","kind":"lecture_beat","title":"A ballot carries no reservation","transcript_sha256":"32baff3b78f19fb70e50139d52b9d408e54d505cccc8794f3fd949d6319df6a1","audio_file":"audio/beat_05.m4a","vtt_file":"captions/beat_05.vtt","caption_text":"Back to five servers. Three elect a leader on the right. Can Jo take a ticket now? Look at what those green replies actually said. They backed a candidate. Nobody had even asked them to store a reservation. The new leader writes the request in its own log and sends copies to its followers. A follower checks that the preceding history fits, then stores the entry durably before acknowledging it. Each different server supplies at most one piece of evidence. When the leader knows a majority stored this new entry from its term, it can commit it. The desk still needs the result of applying the request in order. Was the seat actually free?","duration_s":40.87,"cues":[{"start":0.02,"end":1.645,"text":"Back to five servers."},{"start":1.645,"end":3.998,"text":"Three elect a leader on the right."},{"start":3.998,"end":5.847,"text":"Can Jo take a ticket now?"},{"start":5.847,"end":8.929,"text":"Look at what those green replies actually said."},{"start":8.929,"end":10.722,"text":"They backed a candidate."},{"start":10.722,"end":13.972,"text":"Nobody had even asked them to store a reservation."},{"start":13.972,"end":19.071,"text":"The new leader writes the request in its own log and sends copies to its followers."},{"start":19.071,"end":22.097,"text":"A follower checks that the preceding history fits,"},{"start":22.097,"end":25.571,"text":"then stores the entry durably before acknowledging it."},{"start":25.571,"end":29.437,"text":"Each different server supplies at most one piece of evidence."},{"start":29.437,"end":34.76,"text":"When the leader knows a majority stored this new entry from its term, it can commit it."},{"start":34.76,"end":38.85,"text":"The desk still needs the result of applying the request in order."},{"start":38.85,"end":40.84,"text":"Was the seat actually free?"}],"lecture_start_ms":173580},"beat_06":{"id":"beat_06","kind":"lecture_beat","title":"What the reply can prove","transcript_sha256":"a6a27051060523293286375b15d68b9c262648d0a3c9000e4a47b228c05c5da3","audio_file":"audio/beat_06.m4a","vtt_file":"captions/beat_06.vtt","caption_text":"Freeze the board just before a reply reaches the leader. Did the follower fail before it wrote the request? Or is the acknowledgement simply late? The same silence fits both stories. The leader cannot safely tell Jo to take the seat on that evidence alone. Deliver the missing reply. The decision can move forward. Now give the leader access to a fourth server and delay a reply again. A different follower supplies the evidence we needed. A duplicate from a server we already counted would not help. Try the delay control. How many different machines can the leader point to, including its own saved copy?","duration_s":40.9,"cues":[{"start":0.02,"end":3.801,"text":"Freeze the board just before a reply reaches the leader."},{"start":3.801,"end":7.227,"text":"Did the follower fail before it wrote the request?"},{"start":7.227,"end":9.944,"text":"Or is the acknowledgement simply late?"},{"start":9.944,"end":12.484,"text":"The same silence fits both stories."},{"start":12.484,"end":17.269,"text":"The leader cannot safely tell Jo to take the seat on that evidence alone."},{"start":17.269,"end":19.278,"text":"Deliver the missing reply."},{"start":19.278,"end":21.523,"text":"The decision can move forward."},{"start":21.523,"end":26.131,"text":"Now give the leader access to a fourth server and delay a reply again."},{"start":26.131,"end":29.735,"text":"A different follower supplies the evidence we needed."},{"start":29.735,"end":33.752,"text":"A duplicate from a server we already counted would not help."},{"start":33.752,"end":35.524,"text":"Try the delay control."},{"start":35.524,"end":40.87,"text":"How many different machines can the leader point to, including its own saved copy?"}],"lecture_start_ms":214450},"beat_07":{"id":"beat_07","kind":"lecture_beat","title":"Who learned about the election?","transcript_sha256":"182d9a5c7f883701085cda78c083e7836ffe482ab02e9a5dc35b581c4fffbc25","audio_file":"audio/beat_07.m4a","vtt_file":"captions/beat_07.vtt","caption_text":"Imagine the leader on the left was elected while the network was healthy. After the break it sees just one neighbor. The other side starts a later term and elects a replacement. Has the old leader learned any of this? It may still be taking requests. Its neighbor may still accept them. But it cannot gather enough fresh acknowledgements to confirm a new sale. Reconnect the cable. The servers that remember the newer election reject the stale request and report the higher term. As soon as the old leader learns that term, it must step down. A clock running fast or slow cannot grant an extra vote.","duration_s":37.74,"cues":[{"start":0.02,"end":4.526,"text":"Imagine the leader on the left was elected while the network was healthy."},{"start":4.526,"end":7.307,"text":"After the break it sees just one neighbor."},{"start":7.307,"end":11.09,"text":"The other side starts a later term and elects a replacement."},{"start":11.09,"end":13.705,"text":"Has the old leader learned any of this?"},{"start":13.705,"end":15.93,"text":"It may still be taking requests."},{"start":15.93,"end":18.322,"text":"Its neighbor may still accept them."},{"start":18.322,"end":22.828,"text":"But it cannot gather enough fresh acknowledgements to confirm a new sale."},{"start":22.828,"end":24.386,"text":"Reconnect the cable."},{"start":24.386,"end":30.227,"text":"The servers that remember the newer election reject the stale request and report the higher term."},{"start":30.227,"end":34.121,"text":"As soon as the old leader learns that term, it must step down."},{"start":34.121,"end":37.71,"text":"A clock running fast or slow cannot grant an extra vote."}],"lecture_start_ms":255350},"beat_08":{"id":"beat_08","kind":"lecture_beat","title":"A voter must check the history","transcript_sha256":"e07c3a56ac905474a600b0b7172d2b6c1c5ebde14383d0519728403e68f65084","audio_file":"audio/beat_08.m4a","vtt_file":"captions/beat_08.vtt","caption_text":"Here is a gap in the argument. A voter may vote again in a later term. Why could a new leader not simply forget a sale? Suppose the earlier winning group saved the sale and the next campaign needs the voter they share. A candidate missing that last entry, with an otherwise identical log, looks stale to that voter. Raft checks the term of the last log entry first, then its position when those terms match. Overlap gives us a witness. The voting check and the rules for matching earlier entries protect the history. A lone tentative request can disappear when a different leader repairs a log. A committed sale must survive. When a new leader needs to settle older requests, it can commit a fresh entry from its own term that follows them in the log.","duration_s":50.91,"cues":[{"start":0.02,"end":2.342,"text":"Here is a gap in the argument."},{"start":2.342,"end":5.213,"text":"A voter may vote again in a later term."},{"start":5.213,"end":8.634,"text":"Why could a new leader not simply forget a sale?"},{"start":8.634,"end":15.11,"text":"Suppose the earlier winning group saved the sale and the next campaign needs the voter they share."},{"start":15.11,"end":21.464,"text":"A candidate missing that last entry, with an otherwise identical log, looks stale to that voter."},{"start":21.464,"end":27.512,"text":"Raft checks the term of the last log entry first, then its position when those terms match."},{"start":27.512,"end":29.65,"text":"Overlap gives us a witness."},{"start":29.65,"end":35.026,"text":"The voting check and the rules for matching earlier entries protect the history."},{"start":35.026,"end":40.219,"text":"A lone tentative request can disappear when a different leader repairs a log."},{"start":40.219,"end":42.541,"text":"A committed sale must survive."},{"start":42.541,"end":45.779,"text":"When a new leader needs to settle older requests,"},{"start":45.779,"end":50.88,"text":"it can commit a fresh entry from its own term that follows them in the log."}],"lecture_start_ms":293090},"beat_09":{"id":"beat_09","kind":"lecture_beat","title":"The customer asks again","transcript_sha256":"c87e87a14a4dae1b87b37e3c00b8052438e2b0317ec2e030ee0a27d3cb2ef300","audio_file":"audio/beat_09.m4a","vtt_file":"captions/beat_09.vtt","caption_text":"Jo’s reservation is committed and the ticket desk loses the reply. Jo asks again. Does a timeout prove the seat is still free? The leader may already have applied the sale. Give this request a durable identity and keep its result with the booking state. A retry carrying that identity can recover the same decision even after leadership changes. Mina has a different request. If that request comes later in the same ordered history, it finds the seat taken. Both requests can be recorded, yet only one gets the seat. Before printing, tell me which claim the ballots support, which claim the storage replies support, and what only the booking record can tell us.","duration_s":44.68,"cues":[{"start":0.02,"end":4.51,"text":"Jo’s reservation is committed and the ticket desk loses the reply."},{"start":4.51,"end":5.845,"text":"Jo asks again."},{"start":5.845,"end":9.0,"text":"Does a timeout prove the seat is still free?"},{"start":9.0,"end":12.216,"text":"The leader may already have applied the sale."},{"start":12.216,"end":17.556,"text":"Give this request a durable identity and keep its result with the booking state."},{"start":17.556,"end":23.563,"text":"A retry carrying that identity can recover the same decision even after leadership changes."},{"start":23.563,"end":25.808,"text":"Mina has a different request."},{"start":25.808,"end":31.209,"text":"If that request comes later in the same ordered history, it finds the seat taken."},{"start":31.209,"end":35.214,"text":"Both requests can be recorded, yet only one gets the seat."},{"start":35.214,"end":41.403,"text":"Before printing, tell me which claim the ballots support, which claim the storage replies support,"},{"start":41.403,"end":44.65,"text":"and what only the booking record can tell us."}],"lecture_start_ms":344000},"cc1_crash":{"id":"cc1_crash","kind":"cold_call:cc1:crash","title":"The quiet doorway (crash)","transcript_sha256":"324784a925c375c277aff64960eac845ba8f7843cf1146f91f26b00349c14ef1","audio_file":"audio/cc1_crash.m4a","vtt_file":"captions/cc1_crash.vtt","caption_text":"Stand at the far desk. The first desk sounds just as quiet from here. Could both clerks reach that conclusion while both printers still work?","duration_s":8.92,"cues":[{"start":0.02,"end":1.647,"text":"Stand at the far desk."},{"start":1.647,"end":4.576,"text":"The first desk sounds just as quiet from here."},{"start":4.576,"end":8.89,"text":"Could both clerks reach that conclusion while both printers still work?"}]},"cc1_hit":{"id":"cc1_hit","kind":"cold_call:cc1:hit","title":"The quiet doorway (hit)","transcript_sha256":"d8438ba56c4a42d5474a96a25c6080b6a89be00ca0cafee48c1b422b89fc27ff","audio_file":"audio/cc1_hit.m4a","vtt_file":"captions/cc1_hit.vtt","caption_text":"Trace the first saved request on each side. The groups share no voter who could object to the second leader. What rule would force rival campaigns to ask at least one common voter?","duration_s":12.32,"cues":[{"start":0.02,"end":3.11,"text":"Trace the first saved request on each side."},{"start":3.11,"end":7.473,"text":"The groups share no voter who could object to the second leader."},{"start":7.473,"end":12.29,"text":"What rule would force rival campaigns to ask at least one common voter?"}]},"cc1_repair":{"id":"cc1_repair","kind":"cold_call:cc1:repair","title":"The quiet doorway (repair)","transcript_sha256":"ddc40b65b104a159af3866e765cea62407b9230682aac4d7824bd30028754007","audio_file":"audio/cc1_repair.m4a","vtt_file":"captions/cc1_repair.vtt","caption_text":"Picture two customers reaching the door with tickets. A timestamp might pick one winner later. Which earlier promise would the clerk have to break?","duration_s":9.65,"cues":[{"start":0.02,"end":3.474,"text":"Picture two customers reaching the door with tickets."},{"start":3.474,"end":6.192,"text":"A timestamp might pick one winner later."},{"start":6.192,"end":9.62,"text":"Which earlier promise would the clerk have to break?"}]},"cc2_hit":{"id":"cc2_hit","kind":"cold_call:cc2:hit","title":"Does the ticket print? (hit)","transcript_sha256":"fda486c9cd1f600765552384b8bd4c0c5b75215e3e45af315a254a54b95e73b5","audio_file":"audio/cc2_hit.m4a","vtt_file":"captions/cc2_hit.vtt","caption_text":"Exactly. A vote selected the leader. The later reply confirms a particular saved entry. What changes when the missing follower finally acknowledges that entry?","duration_s":11.64,"cues":[{"start":0.02,"end":1.004,"text":"Exactly."},{"start":1.004,"end":3.156,"text":"A vote selected the leader."},{"start":3.156,"end":6.722,"text":"The later reply confirms a particular saved entry."},{"start":6.722,"end":11.61,"text":"What changes when the missing follower finally acknowledges that entry?"}]},"cc2_votes":{"id":"cc2_votes","kind":"cold_call:cc2:votes","title":"Does the ticket print? (votes)","transcript_sha256":"c8a0dc1abd5323a1780b147c27e57f1ce1743acf2f1587c637397f8ba5abf2a2","audio_file":"audio/cc2_votes.m4a","vtt_file":"captions/cc2_votes.vtt","caption_text":"Run the election again. At this point Jo has not asked for the seat. How could a ballot certify that a request made later reached the disk?","duration_s":9.05,"cues":[{"start":0.02,"end":1.747,"text":"Run the election again."},{"start":1.747,"end":4.644,"text":"At this point Jo has not asked for the seat."},{"start":4.644,"end":9.02,"text":"How could a ballot certify that a request made later reached the disk?"}]},"cc2_duplicate":{"id":"cc2_duplicate","kind":"cold_call:cc2:duplicate","title":"Does the ticket print? (duplicate)","transcript_sha256":"a7b38ff620f66e2f2b66f778d38e11172709f848e33f7edef05535963cbf6a73","audio_file":"audio/cc2_duplicate.m4a","vtt_file":"captions/cc2_duplicate.vtt","caption_text":"Imagine that the follower fails after sending both copies of its reply. How many different stored copies would those two messages have represented?","duration_s":10.25,"cues":[{"start":0.02,"end":4.979,"text":"Imagine that the follower fails after sending both copies of its reply."},{"start":4.979,"end":10.22,"text":"How many different stored copies would those two messages have represented?"}]},"cc3_instant":{"id":"cc3_instant","kind":"cold_call:cc3:instant","title":"The previous manager (instant)","transcript_sha256":"7791b691e2304745f0b9a50521cd13b4951443d91cdb0a45547920c62d5e3832","audio_file":"audio/cc3_instant.m4a","vtt_file":"captions/cc3_instant.vtt","caption_text":"Point to the path by which the news would reach the old leader. With that path blocked, which replies can it still collect for a fresh sale?","duration_s":9.55,"cues":[{"start":0.02,"end":4.358,"text":"Point to the path by which the news would reach the old leader."},{"start":4.358,"end":9.52,"text":"With that path blocked, which replies can it still collect for a fresh sale?"}]},"cc3_old":{"id":"cc3_old","kind":"cold_call:cc3:old","title":"The previous manager (old)","transcript_sha256":"ed6c19cca8b038102b44cc6e7e50516bcac74309c6d9cee603bc0f6a52778d06","audio_file":"audio/cc3_old.m4a","vtt_file":"captions/cc3_old.vtt","caption_text":"Imagine reading the earlier election record. Could it contain the name of a customer who arrived just now? Watch what a voter who heard the later term does with the old request.","duration_s":11.6,"cues":[{"start":0.02,"end":3.03,"text":"Imagine reading the earlier election record."},{"start":3.03,"end":7.024,"text":"Could it contain the name of a customer who arrived just now?"},{"start":7.024,"end":11.57,"text":"Watch what a voter who heard the later term does with the old request."}]},"cc3_hit":{"id":"cc3_hit","kind":"cold_call:cc3:hit","title":"The previous manager (hit)","transcript_sha256":"08b75bc981012f92392fb4cc8f530a73f08d22f31ac11ddbecde873f9c963d52","audio_file":"audio/cc3_hit.m4a","vtt_file":"captions/cc3_hit.vtt","caption_text":"Yes. While cut off it lacks the necessary replies. Once it hears a later term it must stop leading. If an old request already succeeded, where should a retry look for its result?","duration_s":13.25,"cues":[{"start":0.02,"end":1.019,"text":"Yes."},{"start":1.019,"end":4.327,"text":"While cut off it lacks the necessary replies."},{"start":4.327,"end":7.822,"text":"Once it hears a later term it must stop leading."},{"start":7.822,"end":13.22,"text":"If an old request already succeeded, where should a retry look for its result?"}]}}}};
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
