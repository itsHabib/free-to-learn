(function () {
  'use strict';

  const CONFIG = {
  "courseId": "algo-rungs-clarified",
  "chapters": [
    {
      "id": "rung1-discovery-seen",
      "title": "Rung 1: Equal-Step Routing & Why Marking Seen on Pop Swells Your Queue",
      "predKey": "rung1-discovery-seen:pred",
      "predSalt": "0133a9ab5c5f3c7594b053c12c6495ca",
      "predOptionCount": 3,
      "predExpectedHash": "6615ffb8de55f2ab5d12464ec9e907f3e8c0c414579bc8bf6b406a1966ffac64",
      "predSealed": "a360de132d0de1cd98aad01b87386659d98b0d4b5f32092f76eaaff790eefbbb2934577976ec5121636546eb39eee5b4656abdec5b57709fc8691452de782c585473a6fcc31bd3d04df38ccaf588acad3a7c1089582d4b92f95601fa80ec985310e3df1559976e8c0a5145d0f1f979eb4219cb4b3b32a5bfc5a0fa12c23339a889ac5ce96b257a547d059d35d89ee5d087adc8b30d3a26c2c3da5f2a99d510ea7d889f18cbf1bbbb6ab45f9c00750e1b92cfafa463fb6a7d4ae3b1f20280a751189c95152aae47d75ab0a306445a6f8f024f312514b59d1b50b59d915d3c769700975fbad557be3b5aa0e016fa19f1730461408ecee8b52eda6250a4df0431b89dd6f222e051200bdcb5d4008ee5afa6467bf7a993dccdc82b1d8a77055b2d1a8ae1ece85017aba09d37ebc3e40c558166c5005920e38cc38dbf3fdae85608903c04f6cbb6d8a0dee3bdc9b5e9d84747c2105967f4db0342fb83f1ab9c62b186fe276ec0bd7c2801ad183b66c2b5f1b0e4ba1196f1b52ed7c3b07d5bc05cb09f9d312a97c8401259962fca43765d9edb0466d2ee8b6c7cae479331a304f7649bd0ac77ab9004be9bd6971ea064834e3b2e61b438fb5da050ac54dd3f458eadddf289364bf219abdb3c33e3e34d13d5f0b17d46f0250cddf476c0c2c605a64c20c2ce875d2a4496407743beae6ec75458c83da9497acb1cc03dd5075c71c1a34cac35b0851272b846756dbd504bfc27682fbbaf5c3a6912db70275a273dc3f912843796fdfa55aae371c0bf8cbead82703a6924daca86230c548361b7b8005e3c90a3f07ab394badf90d0628d5d659b566084af9759ef9f16c9895d23cb5f44e89f6769a4e5b93197dc6ddcbb94d1328e76d6aeb0683e4fe0f160098c1979d1e4f2b3c962cdcf12f7251910cc8ca435e1f6858c06cba5c002d9d07049da60c23c0a5a1ab2db6bd64bd81c8d4d7f4c547f91845c1ed739a3c229d43db818e152dbb7d666232c854850e77df8d5cf2486c036acff3945d6ce93f3b2f72bea89bf5b5554f3b7d9fcda3875427c7926c3c5dde22dfd973d06942385789f1d6d8d007a4069d54f408e747f6250d03f86dac9602b42d8997e7ed685ecbab2ca8df2f69b7b9392cf0251d73906b242e26dc07aff4b47bfc0766731026413c43533090c47eb830ee58fe0bc1b3402abf1bce134edd9280d63f14daf005d1f1ecc989fc37b75c06b6a1797aa0115628be155c41ed71b5df643eb6d9836da93ff04cef6b0dd6b9c560490da337d87780b2f1f753f2ec82914a45638e008b3405f5acdde95e4545dad94e1077e69b3e6d8ac4e188ba6e1385451f21ea2574be703ecd799bcdd3ce9a5e88337bf3347e5646a8c254bfc4d5d60881f60d5ea8a19ee777d3a8742e39ab45f5da2bf0e0412ac878a86fbf164ed281b03ec2331410affb03c843f17afefbd3f9bf171318e8f57a813a933596e32345f2964112211f5b79d22b8f80385f7d0d7167343b4bf783b97c3954e7160be5f1c83c39af763167a344814047d140920b978bfa45f14fcdbc9",
      "starterCode": "const q = [[start, 0]], seen = new Set(); let pushes = 1;\nwhile (q.length) {\n  const [u, d] = q.shift(); seen.add(u);\n  if (u === goal) return { steps: d, pushes };\n  for (const v of (adj[u] || []).map(String)) if (!seen.has(v)) { q.push([v, d + 1]); pushes++; }\n}",
      "argNames": [
        "adj",
        "start",
        "goal"
      ],
      "sampleArgs": [
        {
          "0": [
            1,
            5
          ],
          "1": [
            0,
            2,
            6
          ],
          "2": [
            1,
            3,
            7
          ],
          "3": [
            2,
            4,
            8
          ],
          "4": [
            3,
            9
          ],
          "5": [
            0,
            6,
            10
          ],
          "6": [
            1,
            5,
            7
          ],
          "7": [
            2,
            6,
            8,
            12
          ],
          "8": [
            3,
            7,
            9
          ],
          "9": [
            4,
            8,
            14
          ],
          "10": [
            5,
            15
          ],
          "12": [
            7,
            17
          ],
          "14": [
            9,
            19
          ],
          "15": [
            10,
            20
          ],
          "17": [
            12
          ],
          "19": [
            14,
            24
          ],
          "20": [
            15
          ],
          "24": [
            19
          ]
        },
        "0",
        "24"
      ],
      "diagramKind": "grid_wavefront",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "STARTER: seen.add(u) Runs on Pop",
        "grid": [
          "S....",
          ".....",
          ".#.#.",
          ".#.#.",
          ".###G"
        ],
        "metrics": [
          {
            "label": "Open Floor Tiles",
            "value": "19 tiles"
          },
          {
            "label": "Mark Timing",
            "value": "On q.shift()"
          },
          {
            "label": "Queue Pushes",
            "value": "Predict below"
          }
        ],
        "subline": "Both A(0,1) and B(1,0) inspect shared corner C(1,1) before C is popped."
      },
      "invariantLabel": "Queue Invariant",
      "stops": [
        {
          "label": "Never (No Seen Set)",
          "invariant_value": "pushes = unbounded (A <-> B ping-pong; halted at safety cap)",
          "diagram_state": {
            "tone": "bad",
            "headline": "NO SEEN SET: Infinite Ping-Pong",
            "bars": [
              {
                "label": "Queue Pushes",
                "value": "624+ (capped)",
                "ratio": 1.0,
                "tone": "bad"
              },
              {
                "label": "Unique Tiles",
                "value": "19 open tiles",
                "ratio": 0.12,
                "tone": "ok"
              },
              {
                "label": "Duplicate Share",
                "value": "97% duplicates",
                "ratio": 0.97,
                "tone": "bad"
              }
            ],
            "subline": "Start pushes neighbor A, and A immediately pushes Start back."
          }
        },
        {
          "label": "On Pop (Delayed)",
          "invariant_value": "pushes = 29 on 19 tiles (11 redundant frontier copies)",
          "diagram_state": {
            "tone": "warn",
            "headline": "SEEN ON POP: 29 Pushes (11 Duplicates)",
            "bars": [
              {
                "label": "Queue Pushes",
                "value": "29 pushes",
                "ratio": 0.55,
                "tone": "warn"
              },
              {
                "label": "Unique Visited",
                "value": "18 visited",
                "ratio": 0.34,
                "tone": "ok"
              },
              {
                "label": "Duplicate Share",
                "value": "38% duplicates",
                "ratio": 0.38,
                "tone": "warn"
              }
            ],
            "subline": "Shared corners get queued by both parents on the previous ring."
          }
        },
        {
          "label": "On Push (Discovery Lock)",
          "invariant_value": "pushes = 18 <= 19 open tiles (at most 1 push per tile)",
          "diagram_state": {
            "tone": "ok",
            "headline": "SEEN ON PUSH: 18 Pushes (0 Duplicates)",
            "bars": [
              {
                "label": "Queue Pushes",
                "value": "18 pushes",
                "ratio": 0.34,
                "tone": "ok"
              },
              {
                "label": "Unique Visited",
                "value": "18 visited",
                "ratio": 0.34,
                "tone": "ok"
              },
              {
                "label": "Duplicate Share",
                "value": "0% duplicates",
                "ratio": 0.03,
                "tone": "ok"
              }
            ],
            "subline": "Locking on discovery checks each corridor link once with zero duplicate queue entries."
          }
        }
      ],
      "questions": [
        {
          "qkey": "rung1-discovery-seen:q0",
          "salt": "d904c15d0097436f37eb69bb3650e585",
          "optionCount": 3,
          "expectedHash": "f897077ac1570f0518b35d1cd215b646759536938ff4a82da03bbd208bcf9781",
          "sealed": "59efeaa7c951650d71746cb6931e3925c01d9e4cc717c3f45ea4f4585d8693e42bbb63cd7068b7c1855717d8d5321b721da12f1d3e9df6f93030a40ce88dc028c437603f39c6b1d30f0a7036598e4bffb5d1aa0acc97cbd2d2658f875a79de1ff91942c41ef0997f93c3aac69af6f12e1defe0496f7ad961179fb5736766afef7aac52bd536b7d3a9b6988d529ad408720f4bf15608b69e8de25f211f0b9f60706ad30d8f4375aca3a8aaa53480475684eb26883e21925d2cedceec4dfde1a4c4f9910bd673edfcd56057655aa7bc97f72e85c9f59ee427399a7ec9c792e5b3a933f34b3e99c002931eb6bb563e3c60b0ea7a189174801b8f8a868eddf8666d96e575a4dd3a150c8e9bf6c69e6a12aec2d09d2ae6ab39b6c8053b11e700e97694a7d5f65314f03776bf842a6e4c2b5e48d93dad379f324e028100d9e258afdc3a04701527dd3f96179e2d3c597db4f641baa7f0f7866f3cca899477bb07a2fbee7ec5062bd1f"
        },
        {
          "qkey": "rung1-discovery-seen:q1",
          "salt": "b80e96ad12235fe05c6f2712e4447bf9",
          "optionCount": 3,
          "expectedHash": "66fd0d9242e05d79ed8ab51363d334a4165c26ccb0191dc81e5cbc826ac8ee0e",
          "sealed": "bbbfe95eeaa32724c24364d8794c7769d36d33c1c8ddbe6c47ae1d3a454537d13c22b52c65baa8a7e45fe713c73666393b59ec336e7db71ea571d3ea1efd94ac8fd85b039e9b6b0836c7f0145144d932d994ba6ead56227a75c2cf305543d47d3e6687bba7e9ac871d185523bd9b16afcf434ac7b0e079447e053e51a9ea0ebc5561f676e445d264679cc2715e0877f0fd9954a6e2751b26cbd6d03c67212861633c108e89dcc3dc23128620b70d5c4d64f65974f0f0f8e56b8e2072cbd2092d72d68d287c8c9825d119c3300c5a877aea9a34a06ac13a6e057cd77a7d0599940656470e86ea9d961eea489377c5b5aac92c90b311cfa91e82fb020ef45fe4d5d230fd04d79ff25035254ee0c75f4987436f204141f35fce4b9c7ed524ce87bd1494303c2aca1673e941720aa201374f6cedfe7891aefb70ca595226e499a46b55b51676"
        },
        {
          "qkey": "rung1-discovery-seen:q2",
          "salt": "0c69022584df17375bc40b4cbe788194",
          "optionCount": 3,
          "expectedHash": "e1a7af0aed449353e0c0cd20e91e193eb0dacfd5a54c05dc7ac4cc8128561ca1",
          "sealed": "33f2357c42898303e68428bd5b710a00b04047f3193be8f16c572e861156614cde0163177dfc7c83af35568e694813de2144341c995759271e1e4e68154d48591caf50db6857767043f116f2a90580aad5c9221deeb12a5729e08ecb7ac49b810c2096e1f2a7f2408c595554566a9ca95bd5a80d6e4dbc4e5e78ca9f70a884ec49cdea25dd05f26750589aaa03c439d1c1e98a79529cc8148d8cf7a805fcf8bb4d60d96bbccdb02499de87585b6e344c57ff7ba7326340635908a74ae1dac0f9236d730da47d7f13cbe00d844dbdcabaec332a3c580fe20cd4be815b8375178cde0061a2b15a7dc9945d92185d7bf8be493148c44332c2d76d8271eadfffe03ed33405514875acc7682efc6f8b0c03674467e8f0f0ca5d2b38a86522d965ce6eb9a93cd1f9cdf1a3a6cad6f618ffa1d1650f49d67a746444b63a2dd242f62029188acd638d0b17dcfd0420b1349915a0229d"
        }
      ],
      "rcSalt": "8e965250e7c5b6128e38c6d3ddcc1663",
      "rcSealed": "b71be03f547cf1e7a6c1bc4ad932c6b9dd063574f143a19943da693bd82dd7610b3b6dedb23c1fa41330cba133eebb981e0681c56c8f7a3bbb45fb8b3f7569f482d00a79bfe6e4602028238774f259b36f13bdf8172e10213f6db4df14019e8798913b6830c420689d6cd0325899f80de8c6e3a339acd8a074f3bd6a23f87d238a9858982df98a75"
    },
    {
      "id": "rung2-state-tuple",
      "title": "Rung 2: State-Tuple Search — Revisiting a Corridor After Grabbing a Badge",
      "predKey": "rung2-state-tuple:pred",
      "predSalt": "8bfbea6fa1fec056f091e9ba3d30f723",
      "predOptionCount": 3,
      "predExpectedHash": "418c2df702a22fffb02ec42b887fa5767399da3eb630e69294048affd29a5433",
      "predSealed": "0e70856621131b33cb8dda3d8aa529d9b6d681c07632efbc4fe63c605c5de9daf51e189cd0784db057dd2db65f31ca10f6b3691bffe2c6fae103ef9989be8965775a51b80441625156bdef1aaeefdcdf59efdf076e2357e63197183484abf7f09155cff490cfd69c2634cf7d43fd5ba9cf4d4d7ece5cc3be18e337e2fa18daab822e213c70fcff4100df8f13f1ba140422f75e044487f0bf3a3f5432325c1ffc994c34e4498a00a45d93a0f3c458f86c89f7e2d1d904a4dcb8d18e65c32794376faa9d29f693852878c6138a1dc03898b99986bcb700f5fb4e0d2864c1eb70dce6614c9bc81d2a59188a4ba6656c61020edf8b37646cc9d7d145b101cac62a32fbf6d8cb29729708b97d77ad4df5e0e9103914df86c2519519bca9669974533301967914afaa8176a54bab88a96ce63c66a4172594e5bee3ee85d34f3530fcae942dd80f3429a425dc548406070cfa3ffa200edceeab2aef1a3f733fdd34b008f1418cd497ae3f276eb7413bbd94baceb00d9041e2a0390fa4382c0c85d77cb8bac3ac7b19a7f0942f3d07f2b3237af50d28c3c5894af0bf7a2e5c9bf297fbf28a278508b929e18f3da4f348f1eef629b755fb1f60421d0fcd8db6fb5293f6c1895d728fab0d0e9ee35bf0dc52dbf29b57a1fc5f1746113ad67efe55b89a5576634d9a964f17cb98c5b71f3532493110e00fd9efd444e43ad502401fd88f43d6bd86f467cf4a0f214b724dd7df85f040f37b27dd12ed1957a08e34bb439409504642dd92d553f9c6ff306e3ef84d348522f4fac75384c334c2422a4518a7262197c1a769af1bf2f2002b9a24406ab45f5f8616802c7482a8dbc8055f4377c6cf80baa3400dae8f8e401d1ac1c8d02e1fd9237cd18c0162cb3bd775ce6aeef7f65f5709999fdff22bc7fd8b49fbe3c28a99d655d610d7c8c2f1d617518751fd500b2c1d21fff2724c4c23dff17c4b86ca8a630c739e4339b02970eb22c550bc9059ac28601f22730b3208fec5b6658b627c2b001864f9847048421a149651bf9ac56f19e9b12ea40277ce1afda03beeac64ebfa17504ab6f7ffa451dc666ac80e52e33d7ed1e6f1432c278931ca3ef64ed9e9d2b661c26f54c9184edbbce0b3db4f449f716658a6a14fbef9f2749476c37b291c3acedf26557be7664f3e6a59451b3585414187f58825b29d7ced6ab07244bb4b3123cddd62f88b4041a89b5c1f2a181f626c0afb4ece346fa04b2cb377410ceb3850af74d56af8be85bc4c93bc5e2244696dcf2962617657f31a8e2b87a7b9b39a67b794ca15ddd86271da5a3d526ac4fd0609b3516c9b0a3156b4bf76115ddeaaeb2023b8b68d6ddf00bb369060e3392b5991fa7a13f63b469bb6e24d46c6362a3e3902325cfc1e7e21d41cc2380921a3b0cc6d43d29f772c01b5f557a95c1dfa66444788fb34c7d26061adb5e9f69ce1b0215600b5dd5926a3b9bdb6759d31728bb4860c63bfa1e386e052a240f2940b69d795378c3318181ba0c0d558f42efdcf40392f8cd8f30dc4aaad0937114560b1f703ac1d42801fe094c14ab3e74e014210964475582520724c6ded2d934b6e536e99cdb840a5565394d278faecca8ab89bae8cc73d7b994e2600af5803fb501c157a5f0b9bda355d45b7bdc5fb29a154f5fb83a37e6aa5b7aced9f4d57e6f859c469efb56914f353094841c4c94c30bc7437cf090c9dde719cb59efdddb895540ee608a3e6149aba1030eebf146424468bf5c6d710b05b5ed95cf4397b8f8c23c8abbe2283923f42724815337a1accaebf5a3b89018efeba5ee9c19b06772877",
      "starterCode": "const q = [[2, false, 0]], seen = new Set(['2']);\nwhile (q.length) {\n  const [i, key, d] = q.shift(); if (hall[i] === 'G') return d;\n  for (const j of [i - 1, i + 1]) if (hall[j] && (hall[j] !== 'D' || key)) {\n    const nk = key || hall[j] === 'K'; if (!seen.has(String(j))) { seen.add(String(j)); q.push([j, nk, d + 1]); }\n  } } return -1;",
      "argNames": [
        "hall"
      ],
      "sampleArgs": [
        [
          "K",
          ".",
          "S",
          "D",
          "G"
        ]
      ],
      "diagramKind": "state_layers",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "STARTER: Position-Only seen = Set(['2'])",
        "nodes": [
          {
            "title": "Hallway Indices 0..4",
            "detail": "[0:K, 1:., 2:S, 3:D, 4:G]",
            "tone": "warn"
          },
          {
            "title": "Outbound Walk",
            "detail": "2 -> 1 -> 0 grabs key=true",
            "tone": "ok"
          },
          {
            "title": "Return Step 0 -> 1",
            "detail": "Checks !seen.has('1')",
            "tone": "warn"
          },
          {
            "title": "Your Prediction",
            "detail": "Does it reach G at 4?",
            "tone": "warn"
          }
        ],
        "subline": "Predict what starter returns vs. keying seen by `${index}:${hasKey}`."
      },
      "invariantLabel": "State-Space Budget",
      "stops": [
        {
          "label": "0 Badges: (tile)",
          "invariant_value": "100 tiles x 1 = 100 max states (cannot double back)",
          "diagram_state": {
            "tone": "warn",
            "headline": "1 LAYER: 100 Max States",
            "bars": [
              {
                "label": "Max Queue States",
                "value": "100 states",
                "ratio": 0.12,
                "tone": "ok"
              },
              {
                "label": "Backtrack Legal?",
                "value": "No (blocked)",
                "ratio": 0.05,
                "tone": "bad"
              }
            ],
            "subline": "Smallest memory footprint, but blind to badges, switches, or charges."
          }
        },
        {
          "label": "1 Badge: (tile, hasBadge)",
          "invariant_value": "100 tiles x 2 = 200 max states (2 parallel floors)",
          "diagram_state": {
            "tone": "ok",
            "headline": "2 LAYERS: 200 Max States",
            "bars": [
              {
                "label": "Max Queue States",
                "value": "200 states",
                "ratio": 0.25,
                "tone": "ok"
              },
              {
                "label": "Backtrack Legal?",
                "value": "Yes (after badge)",
                "ratio": 0.85,
                "tone": "ok"
              }
            ],
            "subline": "A 2x state multiplier cleanly unlocks badge-and-door detours."
          }
        },
        {
          "label": "3 Badges: (tile, 3-bit int 0..7)",
          "invariant_value": "100 tiles x 8 = 800 max states (8 badge-combination layers)",
          "diagram_state": {
            "tone": "ok",
            "headline": "8 LAYERS: 800 Max States",
            "bars": [
              {
                "label": "Max Queue States",
                "value": "800 states",
                "ratio": 0.88,
                "tone": "warn"
              },
              {
                "label": "Backtrack Legal?",
                "value": "All 8 badge combos",
                "ratio": 1.0,
                "tone": "ok"
              }
            ],
            "subline": "Include only capability flags that genuinely unlock future doors."
          }
        }
      ],
      "questions": [
        {
          "qkey": "rung2-state-tuple:q0",
          "salt": "2d00e6e71a58fa41eaaf239394f612e1",
          "optionCount": 3,
          "expectedHash": "aa26ef042b99a36b6d2ead18473a8c750e335a263cc219234337d9b0c4130d2f",
          "sealed": "f4573abd73c575935dc1c808f1db8892049aca8d34594852b9a8f7c471c994f4cd039bd5806b19cae56d093c37eaef06a62715a9d2c0e1e690abd6d28f86bbe842fad66416db3ab4702bcb8d9e1f0d58abcf5683763b3e50679296d2db8133024dac077146154e204cbc07c97d8df0fe5ba545a2266bf92d18ab0f12e4427087b8afe2c9a0ad6ac22771d67fa55eaa4186bbfc330f01fdf15d754b3d37a3c29e8deef28b2660fe863589b3634f93f88728a597de44f9c1f807558ac420aa65ceb3fd1b689673483cebb521172a3e6762c5b23852ac9cd2ce3231426de9fe94b4d9ddce143567866404724f7163dfd77eee21285684339645c8904a1469dcec6bbcee0b1e24314403a2289644c89b4df142b66099416a438aa216c4e27147e78282e808dab94d42fcc4fb62cbf331de4e108d0f8e0c841f04e8001d0b631c91db94e44357cd8ba8f14a6f6b3a2af90c1f21e66550391556ae0ffa8d6fd63589159c38051f372d228708816167025b8c0e7715632b0dfc97a846ac3aaa8abf9ac8e56f4ede0fe6bc6c4e456067181d9033c5e687ed315934a55577fbfda8a265b6222d1bc4ac"
        },
        {
          "qkey": "rung2-state-tuple:q1",
          "salt": "49f3df2877c262367d6a5248e94cdaec",
          "optionCount": 3,
          "expectedHash": "9b37df92695e295f753b50668b37ee7176ce6f797249ff8c03868e05999e6989",
          "sealed": "32279161849c2bfd7a298f78c43ecc591be751db46dc0de7764769d28c06ec24cd8a640bf5cebadf4828ed9f0f7c8cdc5f9e8fd3cb23507832492d66b1841829b070817d25ff440274e2b98ea92e7c6e45dcf3823dff8d22c085851cb838c020f70864fea6b84669e4c8bc1f2d4cec0c83d57909aef3ca8c2555449197f52f1b1151112cc14327a9a9acff621ca9cc6f35c9e9e8b1d25f9bff9a1edb8cdc32946cb7e7c8c67b042d07e373fd73438e4825c5671c1ebd817346aa4ce7fabcf1dac2d036daef85437244beea249a70006672c0becceca1ff2f9d946fea01789fc89514ba498e0b4c0b31621cd0727446e01f8314ee2b4962b49d0a68ba931d4b54a711cdd7fbde728d20d4d58a006f8247854bedc036e58c85d3412aff8025c4c8dc0ba59b0d5816d6ce26b00ce90b8d8c208b1d0831837782207025effe9320b69fb6744eedf717bba41fa75ad7a3fa67"
        },
        {
          "qkey": "rung2-state-tuple:q2",
          "salt": "d81b79b5842929051d0f4639f18e4caa",
          "optionCount": 3,
          "expectedHash": "31f723f74fcfee5200b9518699da89aead0e2c009758d947bcf6056f16cff010",
          "sealed": "fa3b16de11f4714ab42cf0550a43a96588296eadadfff216ac56aae8e3ff70f9c851559e406dec0591a7021dcd0b23cb4e6f3dfb272f082b8c59913916e94ab7b59470e7566f36b40161670b8fad5c8012508fa937d6fe3744efec872ed3c6a58ddd82380661361987b4c2c276f72b53eb33ebeb4471ba3aab969e7686f8bf308eb15b69fa21939f958224b27a774a86c85e6a5f942b5a23cc365027468846cca39f1c2bc80c110437b636abf05cdb938a802a5445846b1d316513758d9da25f0ee850b4ba59551fc7cb9d6cfdd8a2e7defcb9b8617bf00190e2a9ba9bf302743779aa1c57902b57851be894c003b38591c57620a6c3df3a1f002c011cc7a1f89b199a6642045e3d239f8cb5371526db6fbf0d1e7357fa8967ebbaa518b96263e76eff2c1c185e2d50e84562149fd462ecd1d79ce507fb930e6cfcfa58d770b39756e3ca1c5d11572d146d73a00f47e7fd299da6d4c19ef2b5f255e45e1fe63769e5098d4757cdf94cb9c7f5cc5b21056ed16a9b3bdedb9ebdac6677e31ab04dbf69273f2c137599844d5a8ec08a79f4a624518399cc"
        }
      ],
      "rcSalt": "98911de0712cba439423a216c335ccd3",
      "rcSealed": "8d8afacf23f83b20cf4d4a16f2872d56b88cf0a4e99ecb22bab2d93263fcc48e0c65086bc5c7d56d84e51414e5383b147b25f0d333c5830c09ff16f85780a9e4cb54cf9fddac9091794d465f972a8e9b9c5d3405b43f88683bdf41d99d025231801581f4ca5412d59ea6a49c35c573d3fa1c8943c2bca03c215edb0d82ce5022cf4e1a94f16457f76c6b1e462b3e9c590cc44764"
    },
    {
      "id": "rung3-weighted-costs",
      "title": "Rung 3: Unequal Step Costs — Why Fewest Hops Loses to Fastest Minutes",
      "predKey": "rung3-weighted-costs:pred",
      "predSalt": "eb5868df0306b437d8e04c0b42ed2892",
      "predOptionCount": 3,
      "predExpectedHash": "91e7105481c5aec49f02662e860923a47b60d1180bbdaabb3774a4a367bf3a87",
      "predSealed": "e97aab31bab78ca77b380f7f2f79bc23aa971ce13aeb41eb8ee0ec4300d902b6637c6a239ae01f021a94f2e3617e094feb2587f3c1349ffc80441e9fd6340205d196a4a1250c532796b9df47f6b963e2a8295eb3df55bcdf20fd9ef6c2170bbaae1f4f450419b3d571b8199758025dfa89a7e154971623e9a0ecde584cbcde6e035cf8d770346b64241892c7afcee1986426cd4fb2f207f6efa027dea8a571d29784d7704f5c4b4cf837d092b47c48de3de6e9b231eb3f32f26fbfae922e2ee79325ed6a4a17e04a0aa2b8b364710b46261ead4d0500e390d9713f7d9c3a1550f587cf08adfded186c9f401ff2ba8bb048c5d21d387e153473cc3bf0920d7c9bde9877361c902a22351642328ea758914468be66605b4b2f93e11810ad5d2e1819c43289f6a48beae8ef910c57818872717fc85ad3782924ddbce948cb31d396f204eb7d3c2d098e81375e25a2bfed0463c17e3d9b991c3a2cd9f5fa1e6226ecde84a7a745f656adcc094fa884eb5eb11a9dcd48dd965540f854d7f1d6dfc56ac86b1834a29843b65391dafd7e54e63adef51aa52599f92058bd0f092609263533cf7440202b9795575ac10a7fd8ded8b60c71c00b5d0c8f09d2f46197eb98169c74227999a23c41108db1be4cb66c490274afdb6614a74092d1a2b7b11c49aa9f6d2293991f4b0c1af7955362a5aeed83ec6bb10257fd5967eaa707c2a0e93b066ba60b5719c0c3acda871adac23f96e9c0c3b316e2d5186ed05f8f00d3b0335c3ddc3e09c1cb1f3ffc643d8593cafb76a366f0b6cc9a35a666219590e26debad5dfef67b4108519af24803fc444728ae9e8cf18ed6daa716ef6283ae247203feaa72450bd3931f75efd7a8807828724aa3a3924fad14212838b0a2d4ffdb29ce066b912493e6428ae5cb1d33671ac14f60b262fe4af6a765f5b5cc382ec9f470b4feb6e1e95782c5ac850e8df3b0ac176851b6bb78cb33c1d7756dbbd2a6b2b27f6196303a68fd82829201216db8624f12faff831bccfe17ded9a73b3b68f92601c8befa8b79b389673926a85b5606c0a852f2f91643d04eab4cc8ff53a64cafdee01184101a0b249dca8bff996a397f025990b03ef4e40d2348de8c5131d971a325fabe4da922c5d5ef503daed627f83d06ece024e219076d3cd5d8d4e6f247cbf94fc6ee85051921ece11e51ef5c37c0eaa21b932470a50aeb71445754dfe35701088a7f7e9d8382658181c09ced266215cccf536887fc754e854ffe606baec60cfed27423855fe459428d1561fe54532d35443331bda0a849fd97cfb95d753f8cb28fa75f7cc7594b821202595c660f0fb49508e4c1fa1c6cdf6b3dad010c425e30300d16f379503d1121fd84d93086b2c0226e59cfb1babc3f45bf1682d3bc53df9519a20acdf14b0bbd869dfd8731b6d792d9a9dc81ace2a067dadea9df511baa67381e34a7f9dd1da0e32b79be8c210150045aae75024497a7f2e41112344e75d9987108632f459575dbe6cb3e090cac6ae04cf49b0f92ef05ddfb8b48f25cabb68c702d19cc",
      "starterCode": "const q = [[0, start]], seen = new Set([start]);\nwhile (q.length) {\n  const [c, u] = q.shift(); if (u === goal) return c;\n  for (const [v, w] of graph[u]) if (!seen.has(v)) { seen.add(v); q.push([c + w, v]); }\n} return -1;",
      "argNames": [
        "graph",
        "start",
        "goal"
      ],
      "sampleArgs": [
        {
          "S": [
            [
              "M1",
              5
            ],
            [
              "P1",
              1
            ]
          ],
          "M1": [
            [
              "M2",
              5
            ]
          ],
          "M2": [
            [
              "G",
              5
            ]
          ],
          "P1": [
            [
              "P2",
              1
            ]
          ],
          "P2": [
            [
              "P3",
              1
            ]
          ],
          "P3": [
            [
              "P4",
              1
            ]
          ],
          "P4": [
            [
              "G",
              1
            ]
          ],
          "G": []
        },
        "S",
        "G"
      ],
      "diagramKind": "weighted_routes",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "STARTER: FIFO Queue by Hop Ring",
        "bars": [
          {
            "label": "Alley: 3 blocks x 5m",
            "value": "3 hops to G",
            "ratio": 0.85,
            "tone": "warn"
          },
          {
            "label": "Avenue: 5 blocks x 1m",
            "value": "5 hops to G",
            "ratio": 0.45,
            "tone": "ok"
          }
        ],
        "subline": "Predict which total travel minutes starter code returns before running."
      },
      "invariantLabel": "Optimal Route & Cost",
      "stops": [
        {
          "label": "1 min/block (Dry Alley)",
          "invariant_value": "Alley = 3 min < Avenue = 5 min -> Pick 3-block Alley",
          "diagram_state": {
            "tone": "ok",
            "headline": "ALLEY = 1m/block -> Winner: Alley (3 min)",
            "bars": [
              {
                "label": "3-Block Alley",
                "value": "3 min (fastest)",
                "ratio": 0.22,
                "tone": "ok"
              },
              {
                "label": "5-Block Avenue",
                "value": "5 min",
                "ratio": 0.36,
                "tone": "warn"
              }
            ],
            "subline": "When all weights equal 1, min-cost search agrees with Rung 1 BFS."
          }
        },
        {
          "label": "2 min/block (Light Rain)",
          "invariant_value": "Alley = 6 min > Avenue = 5 min -> Crossover! Pick 5-block Avenue",
          "diagram_state": {
            "tone": "ok",
            "headline": "ALLEY = 2m/block -> Winner: Avenue (5 min)",
            "bars": [
              {
                "label": "3-Block Alley",
                "value": "6 min",
                "ratio": 0.43,
                "tone": "warn"
              },
              {
                "label": "5-Block Avenue",
                "value": "5 min (fastest)",
                "ratio": 0.36,
                "tone": "ok"
              }
            ],
            "subline": "Even a 2-minute alley penalty makes 5 fast hops beat 3 slow hops."
          }
        },
        {
          "label": "5 min/block (Flooded)",
          "invariant_value": "Alley = 15 min >> Avenue = 5 min -> Saves 10 minutes",
          "diagram_state": {
            "tone": "ok",
            "headline": "ALLEY = 5m/block -> Winner: Avenue (5 min)",
            "bars": [
              {
                "label": "3-Block Alley",
                "value": "15 min",
                "ratio": 1.0,
                "tone": "bad"
              },
              {
                "label": "5-Block Avenue",
                "value": "5 min (fastest)",
                "ratio": 0.36,
                "tone": "ok"
              }
            ],
            "subline": "Min-heap pops G at 5 min before the second flooded block even finishes."
          }
        }
      ],
      "questions": [
        {
          "qkey": "rung3-weighted-costs:q0",
          "salt": "f685b38ab27b2a38b3325b191d272cc3",
          "optionCount": 3,
          "expectedHash": "9bf10241c3c3cad2e5054bdb76e552a9e8f0a1ccddf65566e4f2891425256ef6",
          "sealed": "64b9fd8d8f8f96e286e11946cd8b634dec5a99dcc08e8ded9158a7c3f53fc9a8f2f40042d2a1706f691ea91b09f2c57459184473bc8cc67833554cd36c304bd759fb7826cbdc8d08417d409e17e8564107838476d87231dd45f2cbfb94acc22d38c1de53b84dad5a0be201edc547a999424dd867fc010d4281ac39ce3ae35f87060def08d71b7d017e1fa39f4551cd0d171ae60862ad19dfd66a0c23d10ab2f2bc3646f1efea5ffd11f600a3ac6c155941f163a5ee922f9244f95aa1a8a9641270b802dff80a2d3755146e3e7b8ec70724d01b4d2e5f79e59c528f3bf6f6763813444a632783aec10a6da1dba7bacfc4ceb85daefd4eaf12ce8bd92e215ea883228bf07addf3970be5219dc89ca475f08073c8fadc03e6bca5ef1197aeac57ab2cc90bdcc699f8a447998cc6a96e29094797a3448fca5a2b02df5cf3599333a1b7a90507a8e8059a3438a78acc0eca0d78b832ce0c7c77a0e088da73b975714b9e0c79ddc9b550f70d8814383904a4cdf7a7f2f54760d068c0a803c1ff420010588078b4bf1711271a6beb8e901c0b8ea0cabc39687e5940fdb192e822a0d642aba10518e8bbe0b6db2a610863cceb202d79b3dfeb67eeeabd8f"
        },
        {
          "qkey": "rung3-weighted-costs:q1",
          "salt": "331050bddec58fa528ad81249b60815e",
          "optionCount": 3,
          "expectedHash": "2a50ce0b3ccf1900f43183e3f0fcd3e544748de58a919c32966f2e620397ea38",
          "sealed": "89d1528b58bcee9221cfc5998e23589b97cd7401b3e9c0ea642365a0022d189b4da9bedf8d94d7fef51a2c2346bc169e4afefa276b92b6adeb8a05a8c11aa70a47462f96c5588ecbba05b3e7b38067f5057af60b77aa5da0c1f5aaf18326dc718fe5ece4432326832909a171a870aadc11e42a5656d96dd15bc6b8169b6d0841cddbbff238d2dc5f99388471b4b417784e4d21213a805c502203727c8f154f8d86f66c5d0dac1ba80abca7c2f52d346bf75e7d0661ccf4ac3d81deeb1843a73aa45a0c807151d9d3ee046c4a4fde86afbf9b9c40d0ea1f9502c7da1e43da654c8d85380b96d78b91dba733678a75e871d08fab361f8d51a3807bd469aa145cdaa486f2cfcf0736963f437c0de8a8de3b04f4b8b1183aab79b96988841c7b8020776088d28638b445eb4785b10a05843efb76e51f4ff3d7d2572ad39aae3fed"
        },
        {
          "qkey": "rung3-weighted-costs:q2",
          "salt": "6620cd9aa0c78c19124b798cfe2f4944",
          "optionCount": 3,
          "expectedHash": "f9aafe474d2b9994b824b29b257bc2625737b0e2c3ea38c7b20c0350887b860e",
          "sealed": "d3a719187d7554752926d044e83c66b6ce53cf5a58962d6313cf0d1ad652b2d7716718d0cef7aae55e12f165dc3714d03d7485617d7564c85bf88613b8d7e13eccc6d344d9cae59929703e1233e53c0f3b025036c8ce0936c240220c860558b7e667967dad2eacf8f2848d3bb7c76c11393d7c58f05add8525e1ff6d72e323d07f37c7ac9a52ce9f6d93f249c16c77428285e8d9fbdfc2964015279c546dd68b5a354ae4bbec57a4072a9ef91baaa534a98d24949d5de6000e2d5c3f94b0fe20200d1e220a0223d7139a4472b40f961e897dbc4f265bb6031edf97e67a748414d61c89a2a496bb1c7b833bba8c2101cef3194470f3714ebd669f062e6baec623ba4a5c1a8c1b671e45c3719ec756d20c5d1035af90275d05c3736087775eb7a8c7efbcc0d85b88ea92109cb45c948df244f965d5f95614b19f92c8addc1178cfbec8219c176ff966d8c0df2f7c567d5e3e364c388b2d5c06e358ee64bcf7397b6ed680c3f336f80fc768a6ebbdb677930ad0afa03b33ec5a84352fd944a984bceda8fd"
        }
      ],
      "rcSalt": "809b4758514c500d1a0dd256adc2a7b8",
      "rcSealed": "32101dd6b1d01f6dc0a775ed3a8d1736a6ff721739a40e85d6c16a7038aceaaa327dceec91c0558589bcf1d14b00e2186c6a172503764cdf682c8651b9894fcdafef5ff20158b2ff27314af96ad06ebc005e7da3ea697866e2c7d7c44ecbab9c31832dbed793b39cfe639f96e41c28782e876a0393ec73a4463c6ffc7ce4a7c7273558a2a5326d155b971f83cb85064ed3afed4f89037da4071ef8d7e27563a363d0813c69ac012642bccf3c49"
    },
    {
      "id": "rung4-multisource-wave",
      "title": "Rung 4: Multi-Source Wavefronts — Nearest Emergency Station in One Pass",
      "predKey": "rung4-multisource-wave:pred",
      "predSalt": "6d658eda6b2c1186328e6fcf38635d03",
      "predOptionCount": 3,
      "predExpectedHash": "dec209175b2f03df59f4f8fea80448d7daadec8c37b36304a4fb4668f452aafb",
      "predSealed": "3fb0ce59413dede51a8376c30a5cd184017e8c95214c10fe94dcbe978c77620bf72197fabd7395d248235b03c5d3eb23754c66bdc1d785ecc508a8c39e3cc92d68d3ffa8b0170cc64ca05566f2586e3ddf7382661ed9adafa6bcfc944b52119afc6a268b0fb30d14e4c352ef3612b8ac7ee871bff7b43d45956582430bf738a70239ae34073da4e805e9be1b02e61b92227dc2e8ac58265545374145b3eb6bd63208c494a1dc960ca834895dfad4b4f519dd83bcabe97de8f30ea4d5476b957ee22388b525e6f70b605b8075764843db2ec02a819c376e74d12bb595edf57d04f674dfd2fdcfa06814926ff26f099814ba0e3ed95fcb502fc462bfafe55a42b8d3a69fd9563bbd80d05ed3eea94a2ffad5d86583655df7c0978f93c9e2814a1062377b2a3b3577c2b31a068a681b452a2e9f9e6a23a5f8d38202b78d1453155ac65de2f4c671f2a50d8c77d05d5d857d129eb4d37669bdf619872c2247dfff45a261531fc2e36e115b79809b0e33ed518d398b58d536cfa545a2da6a05a1ab7bd257238a2cbde7e66f1e5731cc79508d0d5d4ff1b8b1e21d25866fc64a5f122aec0df4cc35a80ea20852f52e9b895db49edf5d097fc5f64c51d78b001c0ed0f9c5dba01466273e86a64c639c11724f19e08993c77d0a2732920fe8ec721ef2ce71c37505a11af971a2f2e6892ff87363794c5ca4371098f273c3724ecf2a67dff360928b99009bd4f16427f1db2b796f111b7068bbeb29b5e9b16187e0657ca425b17d5f0c8856a1d3b115d996ebd6c06ebf3b6932043f89a1ca82035383a420da27102a74b14f8de9777574ffc4563b9985054d98d985d518b4c04af7c85ae33b452d7f60c6aba6ed0ebfe7a39060cdc09849c5199ebecfec85f66a0561996bd0ae86a15dd91bb9f3926ff234ea9c5e298c680791ed7ab74b112a6cfad972f93db1a0e5b47fa033efcc91acbfdd28acb570829199fe061a6d3a7d58b3074ba43fbe06078b83c4f9d82b3f9216950f635b1cfcadd585795a450ed8e985a65181d64ac6ff37d7f621799b7b8b7b5dbd63119c06e090a55da77dde6b8eb490b7929f0f3aec3f25863b0c319db45b03248972f636f0d2265e971a8436bf59bcf16e58ac9ab17b085f5ac9603bc4a9fcac7408cd07b57c77a3cbfd84da5a595380eedd16afc40c42f07b3b66ed9e93a4f5b7038a1b75848605a58dbcbacce8fcd1e9ff0a5391dbdbee7bfbc67168f9f6e0c9e3f838c12b462450e6338481deb3b0039ff047359549031f8012f14c8e36c6f48223d91993041d55c856018ef88fd5729bad063a551986b37dbd489c3479db0c22aa1b0920267b07a8d1fc3cb062f71c5605c23561bde1de14b4dfd3184b98010d8358f831e0fc1fb317c3c3ac625657e44efe8778dde1fbf06b84eb5a4ca6470fab16242721e8e4f9090187d67678c49f3aa83ad89ea190ddb044ae067237b0027f953c8c04aaa624db11ed99e7344873178485e100c7ea47c32bf03d15631bc4bd055bc73b2c8f4c73d687eb94962cb993",
      "starterCode": "const dist = Array(n).fill(-1), q = [sources[0]]; dist[sources[0]] = 0;\nwhile (q.length) {\n  const u = q.shift();\n  for (const v of [u - 1, u + 1]) if (v >= 0 && v < n && dist[v] === -1) { dist[v] = dist[u] + 1; q.push(v); }\n} return dist;",
      "argNames": [
        "n",
        "sources"
      ],
      "sampleArgs": [
        7,
        [
          0,
          6
        ]
      ],
      "diagramKind": "voronoi_sources",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "STARTER: Only sources[0] Seeded at d = 0",
        "bars": [
          {
            "label": "Avenue Blocks",
            "value": "7 blocks (0..6)",
            "ratio": 0.7,
            "tone": "warn"
          },
          {
            "label": "Open Stations",
            "value": "Blocks 0 and 6",
            "ratio": 0.3,
            "tone": "ok"
          }
        ],
        "subline": "Predict the 7-element distance array returned by starter vs. multi-source seeding."
      },
      "invariantLabel": "City Coverage & Work",
      "stops": [
        {
          "label": "1 Station [0]",
          "invariant_value": "Max wait = 12 hops · Total queue pushes = 13 (1 per block)",
          "diagram_state": {
            "tone": "bad",
            "headline": "1 STATION [0]: Max Wait = 12 Hops",
            "bars": [
              {
                "label": "Max Response Hops",
                "value": "12 hops",
                "ratio": 1.0,
                "tone": "bad"
              },
              {
                "label": "Queue Pushes",
                "value": "13 pushes",
                "ratio": 0.3,
                "tone": "ok"
              }
            ],
            "subline": "Far end waits 12 hops; single wave sweeps 0 -> 12."
          }
        },
        {
          "label": "2 Stations [0, 12]",
          "invariant_value": "Max wait = 6 hops · Total queue pushes = 13 (1 per block)",
          "diagram_state": {
            "tone": "warn",
            "headline": "2 STATIONS [0, 12]: Max Wait = 6 Hops",
            "bars": [
              {
                "label": "Max Response Hops",
                "value": "6 hops",
                "ratio": 0.5,
                "tone": "warn"
              },
              {
                "label": "Queue Pushes",
                "value": "13 pushes",
                "ratio": 0.3,
                "tone": "ok"
              }
            ],
            "subline": "Waves meet at block 6; total work stays identically 13 pushes."
          }
        },
        {
          "label": "4 Stations [0, 4, 8, 12]",
          "invariant_value": "Max wait = 2 hops · Total queue pushes = 13 (1 per block)",
          "diagram_state": {
            "tone": "ok",
            "headline": "4 STATIONS [0, 4, 8, 12]: Max Wait = 2 Hops",
            "bars": [
              {
                "label": "Max Response Hops",
                "value": "2 hops",
                "ratio": 0.18,
                "tone": "ok"
              },
              {
                "label": "Queue Pushes",
                "value": "13 pushes",
                "ratio": 0.3,
                "tone": "ok"
              }
            ],
            "subline": "Every block reaches a station in <= 2 hops, still in 13 pushes!"
          }
        }
      ],
      "questions": [
        {
          "qkey": "rung4-multisource-wave:q0",
          "salt": "e819cd1ccd0b2e4b2a3b9cef6b0f29ee",
          "optionCount": 3,
          "expectedHash": "55f4c181e6d5156c7dc3bccb95f2f4f9da8a813dd75a40132892a430f3211357",
          "sealed": "8e3d3d529f7c661f1351919aad0f5fa97f7fd3dddb0856af52cf8432b27e815ef3506800945c63d3aace4cdb8e2779b58eddcd2d0a903e540e28ef858c1a364636b0fdc2c1429c4f9a11f9e80543f6b9370045055e0d5cfcce3e632466854f1491487e79183b4ef436a24964e22634890a8415251e611333d69cefd029820dbf9e1aedc43269469030eedd8bf8ea3d9af334cf073e015b62ce07ef58a6e17ef1f7e7a140ee6e7dc5babb17110e5a9fd46774c4454cd0b31d1f49b169e803b015300063dff92834605d24555a56af070550d5775b59726e5882ca5413f0d363a9a6c20ea725b5e7e52ec6564d55137a8a1ccc4963a21e1a54313c02a304e188515a5c22a8449b9e94ade7d46110f4ea6ad275058a0fd7bdf90fad33be6bffc0254a32a1664bee2d06cd8dacd139e5ace7105d100deeb5318612b3ed1850992ee66da99f"
        },
        {
          "qkey": "rung4-multisource-wave:q1",
          "salt": "d5cc2240c32ef83284561d52019cb57d",
          "optionCount": 3,
          "expectedHash": "d84101e23287cd1d693abbf0fc7666e024cf18507b0fb129588343acb73035b2",
          "sealed": "427768687efeb8242d37036b3395634fac492242b5f941f39553e10f1618971e99f3f69abdc983acb1a5db7aa13ab2560c9280d7116d56cc3097f0e9235dfa6f3a72329ccd1a53784e94213b341eccb542f125abfc96e696139c13725b66b65824c67fe6634ff13d4bb73e96e9cdb20819ed3b758a6005f1760d0c69e5a10152e3768b77abbf9d9cbe9ae7c17af71305d9d3845283d2d679ab95910d9d767d26f38a200133545b3a6f199a97d53610529b2c371629bc7ea7a75138174c60c651e1a3ebeebaeeb5727bdf7cdac1fa2963d6efccf30f28ba2854e83fd6e32a3e3c693949c97281cd464ae14af9de82fe8d30df982dec4c27d09c0e8550b259d449d7d30b4c840d82e3bf6477aa200e05d5978ddfdb94e29fc209c784f25682286bf6338d9323f23ee07625449267a36c1a3c91bd203a34ee1ab8773a4092b11434233e6e396ee4b085c36e"
        },
        {
          "qkey": "rung4-multisource-wave:q2",
          "salt": "f5ba297805b359c79a7fbbc145eda23a",
          "optionCount": 3,
          "expectedHash": "f9297d82fd094651a8ab01efe3a9699ff407ef89500f1e2f17ef9bdb86f89a16",
          "sealed": "671817a625891a67a8f697d89c0739eb77cf102b64515dc8c69d673030cadee1433f39b682e70660f8b12924e3ffeef65b4fb9b074a635f95c8a06ab33a5deb1c8e48d51faa7d160dd504b420d5a730d495eb618c27462605806c9ab1b00f854f4c62d106377e6d3dc3119aca3f34d6d849e0b22aa0eb73a4e7f6e72cb89786a4f52ff8213f837aee94edf7fd0a2aa5443bb57fd5de8de327287777cfc778d3e29600364d418d15c44fdf9f04b7c68afa5b62cd873d716b0c9d0dea393defd3b158db674897e9d24ed5c2208da6f46e59d085121c0b1ece8949df2ee20651ce73f37b0e36a8fa61809e634178fe557d03a7701f0777600150f82a64348ebd5da0e9bcc1b6e4771632b38d146f349143182f543308aacc62fcc45d4afd10cf5fd2c6b2b8361b9e92b78da4649153e7e07e86c971c5a9e6207db51bbbb32dddea54b12495eeb2646035fae4f386d022af0646ddb55393da9b38709540164a4508ca2369b70857e50fb3de0e3848f7f35b5b134e845ce07782b31ceacc129a2d776f7dc7425327f1646d0f66012dee2231d0a713ec4"
        }
      ],
      "rcSalt": "96414a8360dfada5686690ef085fe431",
      "rcSealed": "2193bd458386afdbdca48a6763951a45038b0af395db65f7fd9cb483874d69c5e12c4b99cd1c7da71dd7296237c9d646ae72995136d1bda8a443b15f35c0dd1d5a961fdf8e278e6c3294dfd341a212268aa60a3993ccbc96da87e8e1510c57afb58b7d339ed94d72efa4190e59b0d6415f3baf37183fad4e15425f2affb0b1c39e43a49b69c5c7c8c7a4920f174c77d9d67e"
    }
  ]
};
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SANDBOX_TIMEOUT_MS = 250;
  const UTF8_ENC = new TextEncoder();
  const UTF8_DEC = new TextDecoder();

  // Pure-JS FIPS 180-4 SHA-256 (works identically across file://, http://, and https://)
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
    const padLen = ((len + 9 + 63) & ~63);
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
      for (let i = 0; i < 16; i++) {
        w[i] = dv.getUint32(off + i * 4, false);
      }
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
    for (let i = 0; i < bytes.length; i++) {
      s += bytes[i].toString(16).padStart(2, '0');
    }
    return s;
  }

  function hexToBytes(hex) {
    const out = new Uint8Array(hex.length >>> 1);
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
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
      for (let i = 0; i < take; i++) {
        plain[pos + i] = cipher[pos + i] ^ ks[i];
      }
      pos += take;
      blk += 1;
    }
    return JSON.parse(UTF8_DEC.decode(plain));
  }

  function resolveSealedItem(salt, itemId, optionCount, expectedHash, sealedHex) {
    for (let k = 0; k < optionCount; k++) {
      if (computeChoiceHash(salt, itemId, k) === expectedHash) {
        const ukey = computeUnlockKey(salt, itemId, k);
        return { winnerIdx: k, payload: decryptCtrJson(ukey, sealedHex) };
      }
    }
    return null;
  }

  const WORKER_BOOTSTRAP = `
    self.onmessage = function (ev) {
      const { argNames, code, args } = ev.data;
      try {
        const fn = new Function(...argNames, code);
        const result = fn(...args);
        self.postMessage({ ok: true, value: result });
      } catch (err) {
        self.postMessage({ ok: false, error: err && err.message ? err.message : String(err) });
      }
    };
  `;

  function svgEl(tag, attrs, text) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        node.setAttribute(k, String(v));
      }
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function countNonEmptyLines(code) {
    return String(code || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).length;
  }

  function drawStateSvg(svgNode, state) {
    if (!svgNode || !state) return;
    while (svgNode.firstChild) svgNode.removeChild(svgNode.firstChild);

    svgNode.setAttribute('viewBox', '0 0 340 208');
    svgNode.appendChild(svgEl('rect', { x: 0, y: 0, width: 340, height: 208, rx: 8, fill: '#FAF8F4' }));

    const headline = state.headline || 'Live Mechanism State';
    const subline = state.subline || '';
    const toneColor = state.tone === 'ok' ? '#1F6E43' : (state.tone === 'bad' ? '#A62626' : '#214FA8');

    svgNode.appendChild(svgEl('text', {
      x: 14, y: 24, 'font-family': 'ui-monospace, monospace', 'font-size': 12.5, 'font-weight': 700, fill: toneColor
    }, headline));

    if (state.grid && Array.isArray(state.grid)) {
      const rows = state.grid.length;
      const cols = state.grid[0].length;
      const cellSize = Math.min(26, Math.floor(136 / Math.max(rows, 1)));
      const ox = 16;
      const oy = 38;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ch = state.grid[r][c];
          let fill = '#FAF8F4';
          let stroke = '#D8D2C5';
          let labelColor = '#1F2328';
          if (ch === '#') { fill = '#1F2328'; stroke = '#1F2328'; labelColor = '#FAF8F4'; }
          else if (ch === 'S' || ch === 'H') { fill = '#EEF3FC'; stroke = '#214FA8'; labelColor = '#214FA8'; }
          else if (ch === 'G') { fill = '#E7F4EC'; stroke = '#1F6E43'; labelColor = '#1F6E43'; }
          else if (ch === '*' || ch === '+') { fill = '#E7F4EC'; stroke = '#1F6E43'; labelColor = '#1F6E43'; }
          else if (ch === '~' || ch === '!') { fill = '#FDF3DF'; stroke = '#9E6007'; labelColor = '#9E6007'; }
          else if (ch === 'X') { fill = '#FCECEC'; stroke = '#A62626'; labelColor = '#A62626'; }
          const x = ox + c * (cellSize + 3);
          const y = oy + r * (cellSize + 3);
          svgNode.appendChild(svgEl('rect', {
            x, y, width: cellSize, height: cellSize, rx: 4, fill, stroke, 'stroke-width': 1.3
          }));
          if (ch !== '.') {
            svgNode.appendChild(svgEl('text', {
              x: x + cellSize / 2, y: y + cellSize * 0.68, 'text-anchor': 'middle',
              'font-family': 'ui-monospace, monospace', 'font-size': 12, 'font-weight': 700, fill: labelColor
            }, ch));
          }
        }
      }
      const statsX = ox + cols * (cellSize + 3) + 14;
      const metrics = state.metrics || [];
      metrics.forEach((m, idx) => {
        const my = 52 + idx * 34;
        svgNode.appendChild(svgEl('text', {
          x: statsX, y: my, 'font-family': 'system-ui, sans-serif', 'font-size': 12, fill: '#57606A'
        }, m.label));
        svgNode.appendChild(svgEl('text', {
          x: statsX, y: my + 16, 'font-family': 'ui-monospace, monospace', 'font-size': 13.5, 'font-weight': 700, fill: '#1F2328'
        }, m.value));
      });
    } else if (state.bars && Array.isArray(state.bars)) {
      state.bars.forEach((bar, idx) => {
        const y = 42 + idx * 36;
        const pct = Math.max(0.03, Math.min(1, Number(bar.ratio || 0)));
        const w = Math.round(186 * pct);
        const fill = bar.tone === 'ok' ? '#1F6E43' : (bar.tone === 'bad' ? '#A62626' : (bar.tone === 'warn' ? '#9E6007' : '#214FA8'));
        svgNode.appendChild(svgEl('text', {
          x: 14, y: y + 13, 'font-family': 'system-ui, sans-serif', 'font-size': 12.5, 'font-weight': 600, fill: '#1F2328'
        }, bar.label));
        svgNode.appendChild(svgEl('rect', {
          x: 128, y: y, width: 194, height: 18, rx: 4, fill: '#F3EFE7', stroke: '#D8D2C5', 'stroke-width': 1
        }));
        svgNode.appendChild(svgEl('rect', {
          x: 128, y: y, width: w, height: 18, rx: 4, fill
        }));
        svgNode.appendChild(svgEl('text', {
          x: 134, y: y + 13, 'font-family': 'ui-monospace, monospace', 'font-size': 11.5, 'font-weight': 700,
          fill: w > 58 ? '#FAF8F4' : '#1F2328'
        }, bar.value));
      });
    } else if (state.nodes && Array.isArray(state.nodes)) {
      state.nodes.forEach((nd, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 14 + col * 160;
        const y = 40 + row * 66;
        const fill = nd.tone === 'ok' ? '#E7F4EC' : (nd.tone === 'bad' ? '#FCECEC' : (nd.tone === 'warn' ? '#FDF3DF' : '#EEF3FC'));
        const stroke = nd.tone === 'ok' ? '#1F6E43' : (nd.tone === 'bad' ? '#A62626' : (nd.tone === 'warn' ? '#9E6007' : '#214FA8'));
        svgNode.appendChild(svgEl('rect', {
          x, y, width: 148, height: 52, rx: 6, fill, stroke, 'stroke-width': 1.5
        }));
        svgNode.appendChild(svgEl('text', {
          x: x + 10, y: y + 20, 'font-family': 'ui-monospace, monospace', 'font-size': 12, 'font-weight': 700, fill: stroke
        }, nd.title));
        svgNode.appendChild(svgEl('text', {
          x: x + 10, y: y + 39, 'font-family': 'system-ui, sans-serif', 'font-size': 12.5, fill: '#1F2328'
        }, nd.detail));
      });
    }

    if (subline) {
      svgNode.appendChild(svgEl('text', {
        x: 14, y: 196, 'font-family': 'system-ui, sans-serif', 'font-size': 12, fill: '#57606A'
      }, subline));
    }
  }

  const solvedChapters = new Set();
  const progressNode = document.getElementById('course-progress');

  function updateOverallProgress() {
    if (progressNode) {
      progressNode.textContent = `${solvedChapters.size} / ${CONFIG.chapters.length} chapters verified`;
    }
  }

  CONFIG.chapters.forEach(ch => {
    const b1Svg = document.getElementById(`svg-b1-${ch.id}`);
    const b2Svg = document.getElementById(`svg-b2-${ch.id}`);
    drawStateSvg(b1Svg, ch.initialDiagramState);
    drawStateSvg(b2Svg, ch.stops[0].diagram_state);

    // Per-chapter isolated Worker lifecycle state (at most 1 Worker alive at any instant)
    const sandboxState = {
      activeWorker: null,
      activeTimer: null,
      activeBlobUrl: null,
      runSeq: 0,
    };

    function abortActiveSandbox() {
      if (sandboxState.activeTimer !== null) {
        clearTimeout(sandboxState.activeTimer);
        sandboxState.activeTimer = null;
      }
      if (sandboxState.activeWorker !== null) {
        sandboxState.activeWorker.terminate();
        sandboxState.activeWorker = null;
      }
      if (sandboxState.activeBlobUrl !== null) {
        URL.revokeObjectURL(sandboxState.activeBlobUrl);
        sandboxState.activeBlobUrl = null;
      }
    }

    function runChapterWorker(seq, argNames, code, args) {
      return new Promise((resolve, reject) => {
        try {
          const blob = new Blob([WORKER_BOOTSTRAP], { type: 'application/javascript' });
          sandboxState.activeBlobUrl = URL.createObjectURL(blob);
          sandboxState.activeWorker = new Worker(sandboxState.activeBlobUrl);
        } catch (err) {
          abortActiveSandbox();
          reject(new Error('Worker sandbox unavailable: ' + (err && err.message ? err.message : String(err))));
          return;
        }

        const localWorker = sandboxState.activeWorker;
        sandboxState.activeTimer = setTimeout(() => {
          if (seq !== sandboxState.runSeq) return;
          abortActiveSandbox();
          reject(new Error('Timed out after 250 ms inside isolated Web Worker (infinite loop prevented).'));
        }, SANDBOX_TIMEOUT_MS);

        localWorker.onmessage = function (ev) {
          if (seq !== sandboxState.runSeq) return;
          abortActiveSandbox();
          if (ev.data && ev.data.ok) {
            resolve(ev.data.value);
          } else {
            reject(new Error((ev.data && ev.data.error) || 'Sandbox execution failed'));
          }
        };

        localWorker.onerror = function (err) {
          if (seq !== sandboxState.runSeq) return;
          abortActiveSandbox();
          reject(new Error((err && err.message) || 'Worker runtime error'));
        };

        localWorker.postMessage({ argNames, code, args });
      });
    }

    const predBtn = document.getElementById(`pred-commit-${ch.id}`);
    const predReveal = document.getElementById(`pred-reveal-${ch.id}`);
    const runBtn = document.getElementById(`run-btn-${ch.id}`);
    const fixBtn = document.getElementById(`fix-btn-${ch.id}`);
    const resetBtn = document.getElementById(`reset-btn-${ch.id}`);
    const editor = document.getElementById(`editor-${ch.id}`);
    const lineBadge = document.getElementById(`lines-${ch.id}`);
    const workerOut = document.getElementById(`worker-out-${ch.id}`);
    let unlockedBeat1 = null;

    function refreshLineCount() {
      const n = countNonEmptyLines(editor.value);
      lineBadge.textContent = `${n} / 6 lines`;
      lineBadge.classList.toggle('over-limit', n > 6);
      return n;
    }
    refreshLineCount();
    editor.addEventListener('input', refreshLineCount);

    predBtn.addEventListener('click', () => {
      const picked = document.querySelector(`input[name="pred-${ch.id}"]:checked`);
      if (!picked) {
        predReveal.hidden = false;
        predReveal.className = 'prediction-reveal tone-warn';
        predReveal.textContent = 'Select a prediction first so you have a concrete hypothesis before running code.';
        return;
      }
      const chosenIdx = Number(picked.value);
      const chosenHash = computeChoiceHash(ch.predSalt, ch.predKey, chosenIdx);
      const matched = chosenHash === ch.predExpectedHash;
      const opened = resolveSealedItem(ch.predSalt, ch.predKey, ch.predOptionCount, ch.predExpectedHash, ch.predSealed);
      if (!opened) return;
      unlockedBeat1 = opened.payload;
      const whyText = (unlockedBeat1.explanations && unlockedBeat1.explanations[chosenIdx]) || '';
      predReveal.hidden = false;
      predReveal.className = 'prediction-reveal ' + (matched ? 'tone-ok' : 'tone-warn');
      predReveal.textContent = (matched ? 'Spot-on prediction. ' : 'Productive surprise — check why: ') + whyText;
      runBtn.disabled = false;
      fixBtn.disabled = false;
      const b2Sec = document.getElementById(`beat2-${ch.id}`);
      const b3Sec = document.getElementById(`beat3-${ch.id}`);
      if (b2Sec) b2Sec.hidden = false;
      if (b3Sec) b3Sec.hidden = false;
    });

    async function executeCurrentCode() {
      if (!unlockedBeat1) return;
      const seq = ++sandboxState.runSeq;
      abortActiveSandbox();

      const nLines = refreshLineCount();
      workerOut.hidden = false;
      if (nLines < 1 || nLines > 6) {
        workerOut.className = 'worker-output tone-bad';
        workerOut.textContent = `Refused: Beat-1 sandbox enforces 1..6 non-empty lines (currently ${nLines} lines).`;
        return;
      }
      workerOut.className = 'worker-output';
      workerOut.textContent = 'Running in isolated 250 ms Web Worker...';
      try {
        const val = await runChapterWorker(seq, ch.argNames, editor.value, ch.sampleArgs);
        if (seq !== sandboxState.runSeq) return;
        const gotJson = JSON.stringify(val);
        const expJson = JSON.stringify(unlockedBeat1.targetResult);
        const passed = gotJson === expJson;
        workerOut.className = 'worker-output ' + (passed ? 'tone-ok' : 'tone-warn');
        workerOut.textContent = passed
          ? `Worker output: ${gotJson} — Invariant holds!`
          : `Worker output: ${gotJson} (target fixed invariant: ${expJson}). Inspect the bug or load the 6-line fix.`;
        drawStateSvg(b1Svg, passed ? unlockedBeat1.verifiedDiagram : ch.initialDiagramState);
      } catch (err) {
        if (seq !== sandboxState.runSeq) return;
        workerOut.className = 'worker-output tone-bad';
        workerOut.textContent = err && err.message ? err.message : String(err);
      }
    }

    runBtn.addEventListener('click', executeCurrentCode);
    fixBtn.addEventListener('click', () => {
      if (!unlockedBeat1) return;
      editor.value = unlockedBeat1.fixSource;
      refreshLineCount();
      executeCurrentCode();
    });
    resetBtn.addEventListener('click', () => {
      sandboxState.runSeq += 1;
      abortActiveSandbox();
      editor.value = ch.starterCode;
      refreshLineCount();
      drawStateSvg(b1Svg, ch.initialDiagramState);
    });

    // Beat 2: Single-Variable Live Flip
    const invReadout = document.getElementById(`inv-${ch.id}`);
    const stopBtns = Array.from(document.querySelectorAll(`[data-flip-chapter="${ch.id}"]`));
    stopBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-stop-index') || '0');
        const stop = ch.stops[idx];
        if (!stop) return;
        stopBtns.forEach((b, bi) => b.setAttribute('aria-pressed', bi === idx ? 'true' : 'false'));
        drawStateSvg(b2Svg, stop.diagram_state);
        invReadout.textContent = `${ch.invariantLabel}: ${stop.invariant_value}`;
      });
    });

    // Beat 3: Answerable Mastery & Unfamiliar Transfer Check
    const solvedMap = new Map();
    ch.questions.forEach((qItem, qi) => {
      const checkBtn = document.getElementById(`q-btn-${ch.id}-${qi}`);
      const fb = document.getElementById(`q-fb-${ch.id}-${qi}`);
      checkBtn.addEventListener('click', () => {
        const picked = document.querySelector(`input[name="q-${ch.id}-${qi}"]:checked`);
        if (!picked) {
          fb.hidden = false;
          fb.className = 'feedback-note tone-warn';
          fb.textContent = 'Pick an answer choice first.';
          return;
        }
        const oi = Number(picked.value);
        const pickedHash = computeChoiceHash(qItem.salt, qItem.qkey, oi);
        const ok = pickedHash === qItem.expectedHash;
        const opened = resolveSealedItem(qItem.salt, qItem.qkey, qItem.optionCount, qItem.expectedHash, qItem.sealed);
        const whyText = (opened && opened.payload.explanations && opened.payload.explanations[oi]) || '';
        fb.hidden = false;
        fb.className = 'feedback-note ' + (ok ? 'tone-ok' : 'tone-warn');
        fb.textContent = (ok ? 'Verified. ' : 'Re-check the mechanism: ') + whyText;
        if (ok) {
          solvedMap.set(qi, oi);
          if (solvedMap.size === ch.questions.length) {
            solvedChapters.add(ch.id);
            const rcNode = document.getElementById(`runcard-${ch.id}`);
            if (rcNode) {
              const seqStr = ch.questions.map((_, idx) => String(solvedMap.get(idx))).join(',');
              const rcKey = sha256Hex(`runcard|${ch.rcSalt}|${ch.id}|${seqStr}`);
              const rcPayload = decryptCtrJson(rcKey, ch.rcSealed);
              rcNode.textContent = rcPayload.takeaway;
            }
            updateOverallProgress();
          }
        }
      });
    });
  });

  updateOverallProgress();
})();
