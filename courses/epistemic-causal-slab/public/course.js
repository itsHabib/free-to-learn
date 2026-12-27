(function () {
  'use strict';

  const CONFIG = {
  "courseId": "epistemic-causal-slab",
  "chapters": [
    {
      "id": "ecs1-append-prefix-slab",
      "title": "Rung 1: Append-Only Prefix Slabs — Why One Top Clock Destroys GPU Reuse",
      "predKey": "ecs1-append-prefix-slab:pred",
      "predSalt": "a23f668b8734befb4c43ca1ce7370168",
      "predOptionCount": 3,
      "predExpectedHash": "6374875165258376438b80625d10a81d970a186731d6499294b3c5bca2a3b453",
      "predSealed": "d6395011a004749fabeb4576369a0abd53fdba402ec6f2289f801ffa786a7a7d41c56fa3a9f3f8c1a5af0248999a516d12f19ee7403b16b8f400870d9c0830a9619e96937046ca748f00ce1cadfbc27e1ae64f3abed702888db47936d698eff3d5155a7387b9b9a840ca440853a6b30c02cd726eb4178ea1cf478412db3d0136b6f063a63bfeb3e449a33b0fd6799ffa9a682310d2778bf8309cdafc9653116b7663fe73b8473174a68a2cb756fd0503dc16c8bf246df20a857cc88ffbb2ded10fb3d3d6f86ea58f90b1a0cf4a3c6919cf50ad83654529bac168f5943b04ca7e09f5aa02bc448580c01bf9ce4597e931f41ea94bce3e57b943b31408edfa9bdfde6d3f79fc1495bd3d91a8797ff020d7aef20ad28d1a4ef0b6280138847f564f8d4608e8f0dea582771a037e50db9657e789151e706a193f754ec14e8a1ca77b2ee55495f9e3a650e35a08f156951fe995f5045da778ab98eaa491600d42b55a559bb882fc4524576c8ee016dec688542456fbcd07abe3e09167cfa012a9a36207afad7f7ec01d70f5b61d3c3ca8469b6f67678559f3ca7876f4d9409f6e6b17222ba7e562b3090c96d132e16d0f0c33f04bd5bbef5077ecb37039bc871f54b4b4fb42a03ee569f2178c44f19bfacb9efeece3ffc4347cdcd88631000d1cab022c615b739198258316b2bd5486afd7b7221e3b3c9ac0e7b93f4d720a85823a00565ac5708ccc175bd63181b0b7498822f085616ab5bb8a7017aab5d572c01eaf4c5e3669dbcbd5fee0427605e39b3bac5d6286ba790abb95720c0ef0f0552a565d2d7a5d7d61b2f1d7740a4bcadf8bdfd2e06d65bd4283b6256cac437cc3d993ff765f352e3bc1704c3f0161ba85e9bb7d580e705b5ce778b5b6761ec050b51316792b5d68681d829968f56fb06052079360b4b6b66c72789acdaff4453ceceb10c4ee2a0f5856d325549c7470bb619bb3efce32765f6145636ab182909aea9cdfe359d8e34e1cf2f9dbd4a888fe3acbd7dec7181fcb35542b503efdd9b3a81fd834ff333875b9794ac3d2aa88b13bbbd8f86feae198ed48bc9bbe6baf2859e1786754b19f1fcc2a3bf37a32c9508d20437e5b06c12802a799cf3b7408eae10fa341a752ed2e85c7a2628a3212c062a59c839087dd947a33d92d5500237b262ea14dc3f6b088306ce70a93c4dab4c34bf30c749dc7451c85ca7259a3dfee52613d421b6eafcad484504624d7e9cb463f65c095161648b107a71d1be966e1a52bc4cbbccdb13fe2bfebf9e2aaaffda0deedb593aa58ad4beb05f36fb26b948eeda9ed07f297f2255148a1d81a6afcb74f4aa3027a94468ea3fd35441ba84bcf621c60fa84e2f18994df5b4eaee1ee3ec18d92e49596e8a33bd393a044f085a69fdaecbf8be0579a35b8df",
      "starterCode": "let hits = 0;\nfor (const p of currPages) if (prevPages.includes(p)) hits++;\nreturn hits;",
      "argNames": [
        "prevPages",
        "currPages"
      ],
      "sampleArgs": [
        [
          "L0",
          "L1",
          "SUM_V1",
          "OBS_1"
        ],
        [
          "L0",
          "L1",
          "SUM_V2",
          "OBS_1",
          "OBS_2"
        ]
      ],
      "diagramKind": "kv_prefix_slab",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "TURN 1 -> TURN 2: Page 2 Edited ('SUM_V1' -> 'SUM_V2')",
        "nodes": [
          {
            "title": "Pages 0..1: L0, L1",
            "detail": "Identical at front",
            "tone": "ok"
          },
          {
            "title": "Page 2: SUM_V1->V2",
            "detail": "Rewritten in middle",
            "tone": "warn"
          },
          {
            "title": "Page 3: OBS_1",
            "detail": "Same text, after V2",
            "tone": "warn"
          },
          {
            "title": "Your Prediction",
            "detail": "Starter vs real GPU?",
            "tone": "warn"
          }
        ],
        "subline": "Compare starter's `.includes()` count against real GPU KV reuse."
      },
      "invariantLabel": "28-Turn GPU KV-Cache Reuse & Prefill Speedup",
      "stops": [
        {
          "label": "Top System Header (Byte 0)",
          "invariant_value": "KV reuse = 0.0% · Prefill speedup = 1.0x (recomputes 100% every turn)",
          "diagram_state": {
            "tone": "bad",
            "headline": "BYTE-0 CLOCK: 0.0% Reuse (1.0x Baseline)",
            "bars": [
              {
                "label": "KV Page Reuse",
                "value": "0.0%",
                "ratio": 0.03,
                "tone": "bad"
              },
              {
                "label": "Turn-28 Prefill",
                "value": "1,420 ms",
                "ratio": 1.0,
                "tone": "bad"
              }
            ],
            "subline": "Every single turn pays full prompt prefill from scratch."
          }
        },
        {
          "label": "Mid-Prompt Mutable Summary",
          "invariant_value": "KV reuse = 41.5% · Prefill speedup = 1.7x (shatters L1 files & tail)",
          "diagram_state": {
            "tone": "warn",
            "headline": "MID-PROMPT REWRITE: 41.5% Reuse (1.7x)",
            "bars": [
              {
                "label": "KV Page Reuse",
                "value": "41.5%",
                "ratio": 0.42,
                "tone": "warn"
              },
              {
                "label": "Turn-28 Prefill",
                "value": "835 ms",
                "ratio": 0.59,
                "tone": "warn"
              }
            ],
            "subline": "Rewriting a rolling summary in the middle invalidates everything after it."
          }
        },
        {
          "label": "Frozen L0/L1 + Append-Only Tail",
          "invariant_value": "KV reuse = 90.4% · Prefill speedup = 10.4x-14.6x (computes tail delta only!)",
          "diagram_state": {
            "tone": "ok",
            "headline": "APPEND-ONLY SLAB: 90.4% Reuse (14.6x Faster!)",
            "bars": [
              {
                "label": "KV Page Reuse",
                "value": "90.4%",
                "ratio": 0.904,
                "tone": "ok"
              },
              {
                "label": "Turn-28 Prefill",
                "value": "98 ms",
                "ratio": 0.08,
                "tone": "ok"
              }
            ],
            "subline": "Frozen L0 rules + L1 snapshots stay warm across all 28 turns."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ecs1-append-prefix-slab:q0",
          "salt": "dc0c64daf203a51d6aa679faff3026be",
          "optionCount": 3,
          "expectedHash": "a5692989d069bf0dd819b8441ff7da57527baec54c861e118c3387ae974200b9",
          "sealed": "cae9aca25cf3e7e3c157a4fe5a2ed408d85b3d4c2d6a3cda7c88167fae11154f5dc869799a808c1903f5fecefe5b15c0e6c94b0f911c9f7be8d1556da95cc27e94fbcfcea3d383c0bc2e5333760a109a0f3e16507c05218be779e820d143ace1b8ba04185fbae478a5fca2dbf3f49f98fe16d48ebb0cfc6e966952f4486855b4ecd306ee996ff268664784f5cb6428ca01fa1bca8828df03484b376d6e13f78e987f549fe11f23a6cb44907390ca9dcbc27d6b2e2cf3dfa5e85a2cb4f91c24656463b2bebfcb32d74e77e6b11e6a06f24239d8427f5af3d9fa7f68dfede2e7688bcc84c88df934ef8482efbff695f16a07fa9b4053937d5576ea291518dcfbd2fb36d82eaf45685d905909b0020cac86112f2c45b12f335dc22fafcdbe2a8ef660a01b684ccf2a74fb6eeae61cf71ca86a6f8153ee279c124d790596d6e192c618717d7b60505e8fde933870111d01edb20651cd3462abdfd860ee83ee005a0b3427b0041c24a8abbb1134987e"
        },
        {
          "qkey": "ecs1-append-prefix-slab:q1",
          "salt": "c51414c9418c5773a4585cd30d10fbe8",
          "optionCount": 3,
          "expectedHash": "65dbfe3a619c023765f4283698fbb0c8f66c9b943bb689010322aa89fa5d19ce",
          "sealed": "e45169e05434b00b13bbbc6386fcba3f419f67b6ee1066bd21ca5881a93447ab7611bca3d5dafb509ff30e906dd66b8ed4c6cc1f08c1f160bb07128889f69aac32d24d02f2f87c42cc76dac7270049bb12bb7548fed2e7f9ffa3e7758408cf7afdde523c4cff9791994ec9dc571763b262b606a26ea2a8e4715d4b6d641a0fa525f8bbafbbff424b80110735e6ee9d8bd5d7784cf11d52edf0dfcac91c244d4a2608c277160aa7e7d792053f37bedc680cc56372fa97bd34d5bae0c271ea3359d848becb035931af2b4944e40cb086c475e4fe65ccc1938403667c0b9dc184986201a8efc29bff4e6609b41ebe5a53576e11c061a43fdd097911770704ece05b2b8fbcc530929c5c209fca2220c5db38cf29898fe26481c1f3be4c95aa311ae8c2fd1685a1472f4896f5081efd9f66e51998dba59e2b2084a2dc9b8f0855d32a55ac7f5d011e"
        },
        {
          "qkey": "ecs1-append-prefix-slab:q2",
          "salt": "e6f1fc60afab0850f401b653a60fdc2c",
          "optionCount": 3,
          "expectedHash": "a90d8e9c2377c5a2d6bc2bc52e34a0a36d89d22a51ca6c0be27f0bfc9c1535e3",
          "sealed": "729894bbaba7ec4612d196a037154cffb8b8565d608a51a19303f6c48c89bc5a027c10d56f40b02a6b05b6559b02101d41688b175a8da0cec831519dae894a46b623c811e14b51fab1f40de5fa108cf2a092db40a41346e061244524e99bf702923d5151204e56934b240a6049e22d91b06fc6945fd36019f0f18e9d3d5fc2060b9f6d2b7e264a9ebc59b74670156f977222f7365c7a9dc84b09905c6feea51be93e5b7b9a7e1d22f67692ec98a802ef45418652f1b846cae62a37c48fcbce8ed6d128edfe96714c1e3245227a8b5d7f4eddb710f0442cb8f0b4899ab73ae99066fb5fc91acf0d49831767fc1de906615405c0e12eaabb0bba45a69a5666e75522c61da4ed92dd71f66d783de38e6df97c28ac633828"
        }
      ],
      "rcSalt": "ae4622afafbd53b8fb057cce7e741147",
      "rcSealed": "0f3f4d25bd92c21b90bb27a639908363fefbced06ff75d555e015cea370309a9199ac2ab14f6b12309b3a0042670d2d129ed44ebdb2c103408c44c64369cde0fe42eb31ccc22e1f0ede573fc083db0e270d45f4225916d005ce51286c6c913be8e1c788e7de2ee43a3e4cd3b0f9818fe51d767703049173d25f18e2e47d0d1421ab0744531a52595ff4071caca83d020cd8af3533be2d9598452bc41c77213"
    },
    {
      "id": "ecs2-causal-claim-dag",
      "title": "Rung 2: Causal Fact-Revision Graphs — Quarantining Disproved Guesses",
      "predKey": "ecs2-causal-claim-dag:pred",
      "predSalt": "bacd9a6d53a9a6a2c930ddc4aaf35611",
      "predOptionCount": 3,
      "predExpectedHash": "399517850fc16ed093428ffb28eca86d92555c107873ffae5d5fc9621ba338d4",
      "predSealed": "6746788e2acfbc5d964657618d5093ecb10bcf6d76a67778ef7404c0ebf5a4fabfae1afc2831e2649ee8e67538ca943a34741616c5a5efc3f48b56b8ce71745fdb8c48e7851cba75f248715934ecaf672ccb57fd98e34c257e5fd24f7fca8e73c5fc4632d63448d9fbf2837d0bbfa4963c96d6c88d64712aca1bfd4871d74aeacfaa2477b673402f4d36e7ab38fbbb08f6d5a04ead4876d1be2bf41ea1e7a2a73c6271525b64af01cbf71543f0db5c6fe16a53a880763f37168494f2b14bcd108a7aacfecb79408fe53cdf70f51e8a8f7d57c7c41ac68ec1938b0a0c115d3d679c76eac0ef518f0aae3930be13309f1b70916880c555f21942489ac285b00e2fe161b7b69a079824c1a6992b63f38cab896b71d589b36624de86c90b32e2e8db8f626e1767d4ab047c8bfa65df3b9a82d19bad072583941beac3abbb10d9b81dc78304e1e7c89a30e8bae65ee332d55a2eeabd4cf6f9faf6fbd876ee7aec9b3d7e6ac90d62eec97b0f2422893fd4560608a34f5cee96131e409c1e1652b28cf3dd7ec45fba21f7244f8afdb5e865868ea3c99ef1244bc702853994645bc477f53527a3eee30fac3bcc20be3108e5242cc7c0c068e3619656de862935edd49a07a19be61b580106b1d7de13011c886c810cd325b9b42b6991405a35e6cb58815ac01d0fbd4267b2e16b27062a56a27f68ec0e21d65133e6305ab1d5a28a63c90a717315bfa0e93d8508733c8d4a80583025ec09364d9e8cf8404bb56da14b5600a86e5ec6b9cff158b8418740289407b9e2c3cbf0b1655a1657f0da40c6ae05d790ebc512403ca813c13b93ded679822974c94679cf5834d3091ac110848f6774f6c02debeece0655524f2e4965d22e55d43855b6ee41a6d94444604bac4eb60315c6f2843916a1f4d7e169d38b2eb9ed48b354330ba0284b13f277ca736b5c7836fd0762d790cb83eb76b3e6da4ff9ab6f1ea8e6ab7dcced394fe4d2cc26138bc52111e86da54ab29a2988ce0a98b31d82da40bc1c1818862f04f1b30204f16352c62cc91f6af84874bbf107da6e0b537b34dcfc42e70d39b3f18afef3c4b479d7b15dfd75f2795a98ab34723c62a32f65cd518806628d1aeec1605bd817bbb1a1c69c2ccf8ee5e14a72190626cea516b570f1e9fb55c2c0705661cb840af32d92266871cc59399e2ac3448057907d6003435b69aa5c4b51817be3ef94f53cd8bb069ae193fd6991dc3b220ac75f8caefcc3ad40ccb156957c8521b579307ea2ba991b3ed9131450743a377aadf86ccbe8ba711d5b4551387595afe5bec83a5b876ebf4477d8327898877d955f37311fce667ec21271ad4dee17cd2d6bf2ab50bc6a01312a5351744457d57a8242b5a2a6c761114f67be4350d6ba389501f93e09c37f232eebbf37ab1a7136c11c401e97839d05eb3ba209fee6ea08b9bfd12e11eab0ff4869e5601a52e5af9113a478dbb025383fa520c4c3a8f91a660e18fed9e3f2b2a7001254b5386c9e3dd0773eafda6d8858861f7abc1e13f14e55860b355c54a4c86c7bd51756fbe1c5f5f5ea47c20fdf780895fd8e2f315c869fd7accfb740336168bde7627179912a5df4120707e30c66e206b7e11785dfacc4dca6c8d9a2a21f09171e158726225c909ec462fd1f5ea7f10a54b44c560513dce9616bdd525b036fe4c7d6a9e90faed5a0603d89b01fa9e7e96100b908c04188d5ad767363d7565b0c1e92883d5dfe1766843ded026d5d7288dd52e60484f51f0f9cd871d012a968d114e5e7cebf389c1a70f80e6819847da5fc71049899fa4559172795318a9bb48a37d500da6c54aa3969a12bcd9b40d1a91f357c316357d7c476b9b9ce39b49d6f444d692fb8430315c67360523ecdac1b4391702895082c4dd6bafc4289ef5e2e8de797",
      "starterCode": "const stale = new Set(claims.filter(c => c.factDeps.some(([f, r]) => facts[f] !== r)).map(c => c.id));\nreturn claims.filter(c => !stale.has(c.id)).map(c => c.id);",
      "argNames": [
        "claims",
        "facts"
      ],
      "sampleArgs": [
        [
          {
            "id": "c_db",
            "factDeps": [
              [
                "db",
                1
              ]
            ],
            "claimDeps": []
          },
          {
            "id": "p_kill_pg",
            "factDeps": [],
            "claimDeps": [
              "c_db"
            ]
          },
          {
            "id": "c_nat",
            "factDeps": [
              [
                "nat",
                1
              ]
            ],
            "claimDeps": []
          },
          {
            "id": "p_bump_ports",
            "factDeps": [],
            "claimDeps": [
              "c_nat"
            ]
          }
        ],
        {
          "db": 2,
          "nat": 1
        }
      ],
      "diagramKind": "causal_claim_dag",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "FACTS NOW: db = rev 2, nat = rev 1",
        "nodes": [
          {
            "title": "c_db -> [db, 1]",
            "detail": "Direct fact mismatch",
            "tone": "warn"
          },
          {
            "title": "p_kill_pg -> c_db",
            "detail": "factDeps=[], claimDeps",
            "tone": "warn"
          },
          {
            "title": "c_nat -> [nat, 1]",
            "detail": "Direct fact match",
            "tone": "ok"
          },
          {
            "title": "p_bump_ports -> c_nat",
            "detail": "Child of c_nat",
            "tone": "ok"
          }
        ],
        "subline": "Predict which claim IDs starter leaves active vs. transitive propagation."
      },
      "invariantLabel": "KV Reuse & Active Claim Safety",
      "stops": [
        {
          "label": "Plain Chat Log (No Quarantine)",
          "invariant_value": "KV reuse: 91% · Poisoned claims active: 6/12 -> Agent kills healthy database!",
          "diagram_state": {
            "tone": "bad",
            "headline": "PLAIN CHAT LOG: 6 Poisoned Claims Active",
            "bars": [
              {
                "label": "KV Cache Reuse",
                "value": "91% warm",
                "ratio": 0.91,
                "tone": "ok"
              },
              {
                "label": "Decision Safety",
                "value": "38% (poisoned!)",
                "ratio": 0.38,
                "tone": "bad"
              }
            ],
            "subline": "Six earlier database-lock paragraphs drown out one quiet NAT correction."
          }
        },
        {
          "label": "Delete & Rewrite Prefix History",
          "invariant_value": "KV reuse: 12% (cache busted!) · Poisoned claims: 0/12 -> Safe but slow",
          "diagram_state": {
            "tone": "warn",
            "headline": "REWRITE PREFIX: Clean Claims, Broken Cache!",
            "bars": [
              {
                "label": "KV Cache Reuse",
                "value": "12% (shattered!)",
                "ratio": 0.12,
                "tone": "bad"
              },
              {
                "label": "Decision Safety",
                "value": "100% clean",
                "ratio": 1.0,
                "tone": "ok"
              }
            ],
            "subline": "Deleting turn 3 inside the prefix invalidates turns 4..12 on the GPU."
          }
        },
        {
          "label": "ECS Tail Quarantine Ledger",
          "invariant_value": "KV reuse: 90.4% · Active: 6 NAT live, 6 database quarantined -> Fast AND 100% safe!",
          "diagram_state": {
            "tone": "ok",
            "headline": "ECS TAIL QUARANTINE: 90.4% Reuse + 100% Safe!",
            "bars": [
              {
                "label": "KV Cache Reuse",
                "value": "90.4% warm",
                "ratio": 0.904,
                "tone": "ok"
              },
              {
                "label": "Decision Safety",
                "value": "100% (0 stale leaks)",
                "ratio": 1.0,
                "tone": "ok"
              }
            ],
            "subline": "Prefix bytes stay untouched; appended tail ledger masks the stale cone."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ecs2-causal-claim-dag:q0",
          "salt": "2997a06b9794f3d59fe76fecaaaf0ebb",
          "optionCount": 3,
          "expectedHash": "c960cb7911f53728b6634cd4e33b002eb722fb02386b6b7a56eb08e9526b0214",
          "sealed": "55493cdf5f16c38465d58e3581464ee33b74682adf83a16270ca6bd0f604061e13ff1f3f6b75ae054c7d0a30b386d7abb8826f0a490314f3e5d74b91d25f5623b10140c2ec30bf67e15501a344169f5733570cae00605d01887289dcc3d357cd520cb8bd727c579600a192f278f36414005db9fceb026d376168f24e9e27b026c9abbdf24e0e7dfe6c790a62ee4399c9fbfa5d8212fee9ea7c65b6210f4dfd0dee004cf8f33fcd0f5eadced0c674c7d83eedfb02f7315b8f78ebe26c8747a6c2eff0d6564fcfbd30876777f6e95f2139378050fe01412a4e1d59c75e4ac2113bb5c2011793f884d77454dffbcd7be8ae3704f5b15f38dc9793e706a7b6f89e3168d94599d7c141961fad96a0ae921a5b384ab88378b2c7f2926cecaee54caf93fb317def55a789a6d8cf1f3176251f7bb05f0eb5e90513725d4557bb800eb7fb75d2ae1d38828031674bbad23d481c492558a48345700680cf5c37"
        },
        {
          "qkey": "ecs2-causal-claim-dag:q1",
          "salt": "811ad4b1b39ad3360392ca4d91c832f9",
          "optionCount": 3,
          "expectedHash": "5e276d04cf610a40a00e68342da850041fdff0a6dd96fe268db112da813b2f3e",
          "sealed": "0861335738a4862c92c0050393137811c0cb0709286176faf49e53c379ac6e5f82ea8c4fc95913386134c24f1c0dfc4b5f3fc5b133a352dbfde44395dbff92a9acfc5eb3502f65648bae2c9b07f988acd92154701e5a2082d56c41a28f5d4a0ed19614c7fb723ed7aded8b5057183ab968cdc69388593a8e5be5104b7a27f417bdaae122a16fdaf1ba0ba1d07412cdb2da706c42eb4732f456a08d5523e292694af6f0a4f03a0b8e76f7e4b2755a61d0d8b2ab705140064f1135206e62a212d2c6e1b4179d64c96f87e558e07460b49d51dd0ad22e431c2b71aca16b7109dc0bf95fa4248e7a2933276e022b3336add891b9ac154804214f67eb5da648f26dde21d88af2d3381bfd99d1e0166f3176eb2f279c85ad43767674dfc41952f3caf5d14dec0b94b3dbddfa2638e13fa301eede840562dfc696dc67923a5da26c845898209f63da34733b"
        },
        {
          "qkey": "ecs2-causal-claim-dag:q2",
          "salt": "259ff0299baa46f27fd8bb35b275f53b",
          "optionCount": 3,
          "expectedHash": "1838c4fb7df1c5c94341d431cf1c308efd2df1cd74f8d5cd2c94860fc4e325e7",
          "sealed": "d656c449c35007f949434b9ce17f3817d88ce9e68427def51af14a1e5feeb28fd49f1e59fcad15de909ff073fe71cf0028a61ebd34df161722748b569acbd6cc7cd4578bad462074cd4f88c8e7713a1e33591d523d371dfb26a4c9527e87af7e8aa243cc0934fdf8081cd8230d78bdad7495107cb78df8a726ffe3ef8e7cbf14784829c85212d4f71761f18541ba50c23508e5dfb31ac863e7f43f76b6676a8389ff024b36a3f586a70a48a633476fbe19d2ba7c8b986372d638e2e85d78629a3dd837a3e52418fdfb3330fdc3dd8356f30f9c38317c42105960656baafd335929def76523269d6d8bbce24f4f46d9ecda94258f43ebcb654fd11d8efbbcb081a7b89db5c17395bf38d2e2da68f50968c42c97d9ee9416991d27da9dfd1834"
        }
      ],
      "rcSalt": "738592198f6edb606bb581879fee63fe",
      "rcSealed": "bb8a77b3b62fb5d121bc1172f2896e26e788ac1491e2f96e2d1fabf1f836747719020ae59507826732c91fa0e31ccf48ef9e81ff01520ba94df00a0a75590a9fbe408bb2917b4e6d560385b071ad6c9f9007f6286b403bffd4b5e056e35f8bf88ccf1edaf3f8c62008c1381afa7a0c500f188591c2d506e869d7058c7595b93414b5c5132e7f67085dd895d6b1c56ba0f78d8f057b7234c7ad11cdc6c14a27adabf923e9a6106ff1"
    },
    {
      "id": "ecs3-uint64-bitset-kernel",
      "title": "Rung 3: Bitset Cone Propagation — Shrinking Graph Sweeps to Nanoseconds",
      "predKey": "ecs3-uint64-bitset-kernel:pred",
      "predSalt": "e0de5635bd8a2ef8cb7bb0c6fcf7d864",
      "predOptionCount": 3,
      "predExpectedHash": "690e43f7ee2223c953ba1017fc5e454ef7164e737c1bbc4eb3e26882175cb81d",
      "predSealed": "1565e77ebe24a4dcc91d11c9fc66255e03054e2b5e1e416c2117fc705088c5c6951e131ce160ea995137e136a79e8e057628a73fd7048d0c23b1a777ea95c1c44d8284868d075df338595f30813e89350a9869a32bedbc99f57469c5f686575dbda5ccab60e4e43864a99ee3a237c1a0e47dfc0b770897127baf682f67693a67cd0f3d71b9b87ddb66848f37e69ae08af3cae488c1b7a1a301d1a8e71c43cda74e5914ad762a5069343516c19212d3eaa2e1fd329eea13de6d486b18f67e100f6124e94b9c34798e6c5b9e1c501e52eeee50c1079956dd38b694051e31a938b7f42f0093065862ebd69f5820d87afb84e644ab84ad51f738ec7268bb006915a3ddb29b87250cb8f587aed4b9098785b64ebd52ede09f8ba9fbed705a4f4e970018082bc69c7542587408b92f54cb8e5b2724fe6f5866c96c2b9af9c5c879179940931d76b9a3ab9872c913441dd24b7f09cbd29e7f2fc1c4b74f70b61b22e70cef9cd3e2520764dcb6b312bcd4c5377d29fdca18a2af698b19c7d43e56fe444d4ed27c471da4264a4a1baef24b5a531f5852abc9a25f24de66b95962edd88cd6904ff6769e13afc188f055a04719ba6cace5027984fd29b87f8c8a3e2c14ed6a8da76f2acb162ad4e80a4ec407e0f89b4cb16cb06bcaa80dc403b1b095ecee91fe34c32feb9406d0c21038d671c91303ad9fcb6fed95f7d7d111498e848a13d929ce3c4ba59f53e7cde62278e82690761edc44d1b2644417d2b0f2ac653ea2eb7b5c086ecbc0a728dbc167cb29ee6b1df000b6f23e331e0543ad75073acd4decc7eed36859be1b257899a274029f7a5b8a5a1428a6adf9b086e9c9f01d25ba562aa7afeb4d78ad9a6d5d70f303d70dcfa4f6b76b94e88bc458bd7647c1f1f08a52c3e5c714015f8a2f14b8d16f5dfe1e6e1fd307b76a62be60b4bda501ece7a94e8b90657c6c8dd45006f42a50d95f074380f9eb660279a8bcd510d86dd71de30adde367dcfdda11be8f59deac462ef2745adac9fb5ef854cd7d7fb2a3295dc511f52af685c25fb797bedd39fcbb388bc1cc7d43e9ce5d64f32edfa6d6c17cd5a304d373205e81f4d90546116d8070ad248ae209b51da55c42779b4a617810e6c9a28d453ec4b504c776053a5cb628a41df518480311d70ea571aa0a462539af26c1e5fb090eee4ab276137eca59fa63ce010d391dc46faea2d582c32d82e41fe8a5db8907f4c91d6772060082adb5cada894e71812e6aac2312d97ccf70803138b37e0007734bfa3d19572f604a1c3daf283ba5d1edb1d2ff9528047094c1874324751eb0bd4119ff7b19158f8151d76b41cec8033ed59694e13f276afea8ef91bf548294ce09b04c2ce903a5fcda4e0f61346b6dc354a0e0fdd9e619138ce1ced492",
      "starterCode": "return seed | childMasks[0];",
      "argNames": [
        "childMasks",
        "seed"
      ],
      "sampleArgs": [
        [
          6,
          8,
          16,
          0,
          0
        ],
        1
      ],
      "diagramKind": "bitset_uint64",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "INPUT MASKS: [6, 8, 16, 0, 0], seed = 1 (bit 0)",
        "nodes": [
          {
            "title": "Bit 0 (val 1)",
            "detail": "children mask = 6 (bits 1,2)",
            "tone": "warn"
          },
          {
            "title": "Bit 1 (val 2)",
            "detail": "children mask = 8 (bit 3)",
            "tone": "warn"
          },
          {
            "title": "Bit 2 (val 4)",
            "detail": "children mask = 16 (bit 4)",
            "tone": "warn"
          },
          {
            "title": "Starter Code",
            "detail": "seed | childMasks[0]",
            "tone": "warn"
          }
        ],
        "subline": "Sum the binary weights (1, 2, 4, 8, 16) to predict starter vs. full sweep."
      },
      "invariantLabel": "Per-Sweep Latency & Heap Churn",
      "stops": [
        {
          "label": "String Hash Sets",
          "invariant_value": "165.0 us / sweep · ~140 heap object allocations per revision",
          "diagram_state": {
            "tone": "bad",
            "headline": "STRING HASH SETS: 165,000 ns (165 us)",
            "bars": [
              {
                "label": "Sweep Latency",
                "value": "165,000 ns",
                "ratio": 1.0,
                "tone": "bad"
              },
              {
                "label": "Allocator Churn",
                "value": "~140 objects/sweep",
                "ratio": 0.9,
                "tone": "bad"
              }
            ],
            "subline": "Pointer chasing and string hashing dominate every graph hop."
          }
        },
        {
          "label": "Integer Adjacency Arrays",
          "invariant_value": "18.4 us / sweep · Queue array allocations + neighbor loops",
          "diagram_state": {
            "tone": "warn",
            "headline": "INTEGER ARRAYS: 18,400 ns (9x Faster)",
            "bars": [
              {
                "label": "Sweep Latency",
                "value": "18,400 ns",
                "ratio": 0.22,
                "tone": "warn"
              },
              {
                "label": "Allocator Churn",
                "value": "Queue array allocs",
                "ratio": 0.35,
                "tone": "warn"
              }
            ],
            "subline": "Avoids string hashing, but still loops over neighbors one by one."
          }
        },
        {
          "label": "64-Bit Bitmask Words (uint64_t)",
          "invariant_value": "71-241 ns / sweep in C (~1,000x faster!) · 0 heap allocations",
          "diagram_state": {
            "tone": "ok",
            "headline": "64-BIT BITMASKS: 71-241 ns (Zero Allocs!)",
            "bars": [
              {
                "label": "Sweep Latency",
                "value": "~80 ns (C uint64_t)",
                "ratio": 0.03,
                "tone": "ok"
              },
              {
                "label": "Allocator Churn",
                "value": "0 bytes allocated",
                "ratio": 0.03,
                "tone": "ok"
              }
            ],
            "subline": "64 dependency edges unioned in 1 processor register instruction."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ecs3-uint64-bitset-kernel:q0",
          "salt": "47d2cc9110e68f1613e27abfeafd69f8",
          "optionCount": 3,
          "expectedHash": "0f493d1a422ab6a113e126bc03f47662cf0584c4ab185368b41ffc681a7ee758",
          "sealed": "2b00792da358876ded33bee9c9a3e5edb81a8fba79bc2f2e391f2a0dd0d271aa3de8a48d191962cd77e4aa76d6eea060df097fc29ca571a2104dbae31fdabcdb090e2dc88882956045534e495303b9a21c86df3233041fdcae133ac6535f94b6ef620aac53cc7c3da0666e4430e78d007353b48c2d63edcae7751e237a3a737b0469c37f6d5895fa9fbba6c989023d377994dabf91636c8d271ca8ba64f4257600e2798371aded574f12fea2e82c7da30bec021f3ec6151a2850dca8e50fdcd43d48cc90f1f54ca31648f38fca0fc21765fc0e2f9746824fcf0a0a3455961d85d0b1e06f5cba4bec02450058ebff1ab7902328cb8d686715e1b7f8e34908497d8c02e68b338d7421338c69adb941006f737470315ddb296cc12cd84830cdf53ee62dd5cc24c3484c247b34f46bbb087f13b9e71cf1e797fa2b29cd1ebb1d3f4555452bd8124ff3bfed3ed0ae4f8f414a2fb45235d75e8e4c19abaf6493fa77bdffb90e996de185bba6bbc53609d97e96364c9729d427a9fc"
        },
        {
          "qkey": "ecs3-uint64-bitset-kernel:q1",
          "salt": "eb56a382ae2d9f88a2a8bd1d55756a40",
          "optionCount": 3,
          "expectedHash": "3d309d582450de7d626c0b92f3fc84323294b298ddf25d43ffbc9c61a3025aa9",
          "sealed": "f790719bd1df45d5c088e2592580523537f79fd6586294b30edbb3e73198965c82fd5d83e72503832d98599cd811739d9c33ee8dcfebd00b38100166f64fb36bba95011ca119b50f17fd218239ea088c4be1b438b3897a74259644dfc1c13a8e0abbd7470ed6f39a0a310e7b6e179d8a0b7bd81d64ea39c781a5a784df6a1bb7b2cd2fa584f093d7dea1a9429dffb5cdace171b2ea332f1380115029484ae8210aecc6d33cfdee6be41926ecc132ec493331c5f7476d4897eceb2392b3e5ca5e8aa9d1a996a23b9e92d42664d27dd8bbbb01edee3139a2a4d70a389ff5c99b8a2dcf86a128473b236ffe0d2e7dfea4630557e3830ff6cc591a5c25d23a79de16987bcc51d645dda3ceb8dd3dc4f8d2cf2e6c8adb5e0d1c"
        },
        {
          "qkey": "ecs3-uint64-bitset-kernel:q2",
          "salt": "4edfef4cef7dbd442fa3499aee598101",
          "optionCount": 3,
          "expectedHash": "7da42c98763bf63fa9235cfa4d8ebeefcd01db4c4dbe08fa4bedfe6427571a6f",
          "sealed": "2914ecaad0a162881f9a00ce6e42255fb17502265b426ffa73ccf29bb3280835ed78e59ad3a21f803949556cd7eedf7a275df35be086a14c771eaa1fd391ee8a8ba952310d5cef243e11b7f72db044f087a6038cecd4cf9093cb253bd04368ba23b398564b10a8776ea7920939f81f7e7415563c0fca8c4b7ef2535734812debdf48b874bcc7b04f957b7c764a3a51d5807248814003e9412ffbd9a1d9f7af6971c729cba889807b60508c580ae4b2a618c1f0eab59fde500ca95bf9de872192587648f6c1bf430d665dd4cfeecb4788729a3b81609fac20acf2144d79f73a0ba865301b43afdf290fc0378d72fd4faaf1f852e308b695ccb81f8648ff3472ff08bf6c7a741449627a50ebabd4e9c72173cea6da332c73985d397cfac9f2aa4c5ca636709e0580371aef99104e21539cc04b7c01b36f75befa002e945c005b845a980f"
        }
      ],
      "rcSalt": "f2daa57b6d743c5e09840e7e98156cff",
      "rcSealed": "4072d787459ae719b870deff35caf0cbdb599fd7fd22c0c2ecbf0596c4deac8af45ea01810bdaca79e5af99348e60c476d054b6721dceed3f6d7dc10649270f6052eb1d776679b138e48db24acd25423e496458912454375edccc269f74af227f710a5970be4b34b16db923d5589e31977785fd14e250bf4ff807c6ebdd8830da2ad82723c74644b250691a17c4a3df7a8a7886550097136f2223697331276d7"
    },
    {
      "id": "ecs4-tombstone-handover",
      "title": "Rung 4: Tombstone-First Handover Capsules — Zero Repeated Dead Ends",
      "predKey": "ecs4-tombstone-handover:pred",
      "predSalt": "a1e21839e2308444378454f40304d692",
      "predOptionCount": 3,
      "predExpectedHash": "e4bb6db90c1adf3037538e9cfbbef4a31903a7bd8333a36a61d7b09996e16843",
      "predSealed": "443b4a54149e7d1c7dbbe9b31468e666261763831fa7d4348cb5b123ca86c3c082a7b37c90b8ba122aaa3688fc3273fa73ecc945a77af213d316baa9adbb03a44ee08438875826cc008eb539299faecf1dd33b21a7fb72087422a1097c3ecb8dda05e5bb99d8e6c5493c1324ea9b7efec5807023fbab58f40bca199a1e456818c4a75ed09b6673e39d584436b91548be4df8b9948cdbed8fc1ea30cf7ab03456372677883c8ffc9404f80eb144c9291f52f203df0281a8cf1630e94290ea553c2e81231ff994c893218241baea9a8f3e672f7dd7ddf0bffe11e14cf9344bb5ef206739842a76570bcea17513bd9c7c9d2d50bd0c4dbe0237e315c34add069154e6d73d13d0a54392d829138f3674e3954e744f15c3be4f34a5f2127555439bf1fe3d5b4b91ae36c326bc9dc134db33eb6a11afb1efffa5c99e4ac2d348dfdd691bc4aabb4851cf98803cbb4db62b3dd45627a262d27fc646253ced3caab23db2f53cf0f38879bb267149e7b73beda456ec3ad96df4bfc67bfee65ab02cbcdfefd2aafa4edce9339c351ccc972198f19c6009fa6ba290d788fd27ba1343f02ed650df772e3ff84a04b91fa0b69008ae6c00929b0a74e7b25fb49c41ef345014098c5ad4f2613e082bcd638091e1e09f04bfe2eddfdee29bfd9e66f46365f1a650094110a735c7dd39434882a9348eea76ea77fa4d1f09fc87632be31ebd9c4ac45bb0e9a33a607dd0f03f1d9877a08185f5542132a06b9e424920c538b557f9a469ba3a4210cf7c269204d8501e5dc430561d969cca0c8b5fcccaddc39af19bc78df59d8c5871ed705a1124e0325c44099d01c5a648d9eb1205a218ecddfe9fe56c05dd954daf12c819cfd4b7e39aebda2b5979d30430c18ca6afdfc0211eded8adb7db68adb4f4dd5b213b99b63c6f9b1b075d581cbe1f45fa023cb3bffdf97ae1dbb58c1ee429b1ff33bbe0c93e0f07e7b0b4b807a7824fbbba137d8bc62db9020f6f6eeba5189f6a9f06445c8e99f28c5d69aacdc2acd119e01b2d195cfc54531b260477f47b4a77850361b18431d97f4847f99fb3c6400d317d8d00e901fa5270f2e6a28016474ba33b27bbc0027db65f24b79b986e3c1fc7e656e3ae416e0bf5a0c07072b9afefcac86369726bfcda1db264fce515f1496377ebabb04bf9e886a55d3270bc5e63ae0398e4a34710d1eab6346493a769448869fe23c97519972dd216f39cec22adb21600c9b02f9282854f543a8b91b99827af3eded708af2fbe8d1af61b1e8fe0278e75b1ec1dae8af758e6c1b6ef384c0ab697c508c4442fb834cdc60da39286c8e80dac90efb72a6f3210a8fe52d10a3cb3c79793da8314fa0ec478b796c52b278a0f66907aada4ea0d99c4f073da387417b763044834a0b2734f3f0355741b8644a558c22999ca",
      "starterCode": "const out = []; let used = 0;\nfor (const it of [...items].reverse()) {\n  if (used + it.bytes <= budget) { out.push(it.id); used += it.bytes; }\n} return out;",
      "argNames": [
        "items",
        "budget"
      ],
      "sampleArgs": [
        [
          {
            "id": "L0_RULE",
            "tier": 0,
            "bytes": 35
          },
          {
            "id": "TOMBSTONE_NO_PG_KILL",
            "tier": 1,
            "bytes": 40
          },
          {
            "id": "LIVE_NAT_FIX",
            "tier": 2,
            "bytes": 35
          },
          {
            "id": "VERBOSE_PING_LOG",
            "tier": 3,
            "bytes": 95
          }
        ],
        120
      ],
      "diagramKind": "handover_capsule",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "CAPSULE BUDGET = 120 BYTES (4 Candidate Items)",
        "nodes": [
          {
            "title": "Tier 0: L0_RULE",
            "detail": "35 bytes (created t=1)",
            "tone": "ok"
          },
          {
            "title": "Tier 1: TOMBSTONE",
            "detail": "40 bytes (created t=2)",
            "tone": "warn"
          },
          {
            "title": "Tier 2: LIVE_NAT_FIX",
            "detail": "35 bytes (created t=3)",
            "tone": "ok"
          },
          {
            "title": "Tier 3: VERBOSE_LOG",
            "detail": "95 bytes (created t=4)",
            "tone": "warn"
          }
        ],
        "subline": "Add the byte sizes carefully under budget = 120 to make your prediction."
      },
      "invariantLabel": "Fresh-Agent Task Score & Repeated Dead Ends",
      "stops": [
        {
          "label": "Chronological Tail (Last 3.6 KB)",
          "invariant_value": "Fresh-agent solve rate: 42% · Repeated ruled-out dead ends: 2.8 per run",
          "diagram_state": {
            "tone": "bad",
            "headline": "CHRONOLOGICAL TAIL: 42% Solve · 2.8 Repeat Bugs",
            "bars": [
              {
                "label": "Fresh Solve Rate",
                "value": "42%",
                "ratio": 0.42,
                "tone": "bad"
              },
              {
                "label": "Dead Ends Repeated",
                "value": "2.8 wasted tries",
                "ratio": 0.85,
                "tone": "bad"
              }
            ],
            "subline": "Recent terminal dumps crowd out early ruled-out hypotheses."
          }
        },
        {
          "label": "Positive Claims Only (No Tombstones)",
          "invariant_value": "Fresh-agent solve rate: 71% · Repeated ruled-out dead ends: 1.4 per run",
          "diagram_state": {
            "tone": "warn",
            "headline": "NO TOMBSTONES: 71% Solve · 1.4 Repeat Bugs",
            "bars": [
              {
                "label": "Fresh Solve Rate",
                "value": "71%",
                "ratio": 0.71,
                "tone": "warn"
              },
              {
                "label": "Dead Ends Repeated",
                "value": "1.4 wasted tries",
                "ratio": 0.45,
                "tone": "warn"
              }
            ],
            "subline": "Knowing only partial facts still leaves tempting false hypotheses open."
          }
        },
        {
          "label": "L0 + Tombstones + Live Claims First",
          "invariant_value": "Fresh-agent solve rate: 100% · Repeated ruled-out dead ends: 0.0!",
          "diagram_state": {
            "tone": "ok",
            "headline": "TOMBSTONE-FIRST CAPSULE: 100% Solve · 0 Repeats!",
            "bars": [
              {
                "label": "Fresh Solve Rate",
                "value": "100%",
                "ratio": 1.0,
                "tone": "ok"
              },
              {
                "label": "Dead Ends Repeated",
                "value": "0.0 wasted tries",
                "ratio": 0.03,
                "tone": "ok"
              }
            ],
            "subline": "Compact negative knowledge ('tried X, disproved by Y') blocks traps upfront."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ecs4-tombstone-handover:q0",
          "salt": "8968bdda42e124c6e55f3c71ce3aa247",
          "optionCount": 3,
          "expectedHash": "ebced0002a2a195847558674e2bd3756fb79f5d10c15c058926dca983e8db70e",
          "sealed": "c2ee31670c85bd3acb0951b928d828e8cdb8d39fcc7a2f4f167d5260efc8d121ae1a89b747271250cc81ff7177da54c001041ea2e9a04b6edcf016585b08831209c2fb53c92a19471a7d3e72c02486c97cbc2c69049bfe752c5890a66595328e29a745a2fb3006708f45b0bea74c218ecc2e1c895a42fb7a83fe1a2bfd6d85f4a9843f27623c38b529fec6ee2f877e70a075528c43646ed9a9de9bbcd3013240100509b5db59f4795fac448727ceabbd949252a9b40b0b9511acc803b283a9daed3097b9db8e4e23de2ac0d82b3a894d5f60bf3a02607633cb9804ccb14d1b0882b1f8050b5b2eec288bf4676531eb7cdfe8c69321b4e43053972c5f23bbfffdc7d520c104bb83139a4622ed98daa9de5688c8e37758ae90d8f622296059348de0a394c9f7b475f83adab743ec3bb6a1984038ae7d9b"
        },
        {
          "qkey": "ecs4-tombstone-handover:q1",
          "salt": "e730d39004fcdd93c1636f3d4127a64e",
          "optionCount": 3,
          "expectedHash": "eedafd378860a8b8e71c3d659d151ebc85da63a1aecee36a50f5465e68516135",
          "sealed": "5cec8fe02b0cbb03a8458901a57b374964f5cc02647416e544fb1cbd3b3f278e5322b815e88ed99be31f5c539b7011349b98428c4599d937783c9c1d2ba11e4ec0e702c1eb4e1c34660ad2ba474549d3c3626ddf6f0e5442b4362b071845d642bcadc63454813e21763b6b7f73e500f26ce4330c11cb90b693bba093d9c47789b487ae8fdd24bc3af48f887be6d8c94a53fe97229092ff850fa6fbebee029f681a0a44452a1f5f24cb858f52ee961c8d32329345cbda07634ddfb1599910089a070f292cd6052a13fa5c532919b7d4f0b43a5ebd7db9688fb2902ce0786e2e23dd6ab5aaf9b2396d68334aaade716e"
        },
        {
          "qkey": "ecs4-tombstone-handover:q2",
          "salt": "5d32b50fa5096c3a9a4599421671ef22",
          "optionCount": 3,
          "expectedHash": "6dc6e550e0bd0f134ffa330238abc2f3dc3c310efacefe43315ba469404c4844",
          "sealed": "54bd62e99dc7a0a6b7dee3018eaac7b03c66dbb340f67c796164c1e246eed08a588dfd2e1e8415934d274f91780eaf34bea9d5596b7aafe0771aeff631cd5390c48c99469207bcfe3173cd559eeda91002d28ab471144124bd2bc09406357ef1983bf2ba162ca10ad55032643f54019e5d119705845c72d48c0050d6578df67f566086de3e81ec6d541f1426d8a867726824480be9a2a469909b95bbfe7a45545604a01bdf0bf246afc1ba643bf67ffb341af8906f998764e8d8b1a3031f7885702fa3a6ea5a0d6b0caa4829605c5f3173bca8284bb44efc6c25a8f82f5e43f78034723be3873a9f72f1e512dfb0951e2aacb2e687c7f7f855765a284b95079eb61c9b3655d0eeacf36f0a6bb01230aaa703e4238fd8d2b5cfb818af2fdf2980d4b3a4c0c0aea8d7f78c89f25ee485507f51d0f8fd777a5453f4687ff8e6e6a31352f09f4832800e9fe0aec33b5decf885662ad0361a8bff7bcd734d41b00f4f6389b4b9c3a25be6d3be7f7c"
        }
      ],
      "rcSalt": "a1d1c61a00f473264d5f89393caeb88f",
      "rcSealed": "a7aa478152c8b44f74ce7f746b7d0fb84ec3f5ccf8b2d33d89ec416a531864f3938d288e2e517ae1eaf0444b688b94df3c555844e43478e1c288b27cac53a1d48ff1acd468bc8cbc8d43011899e5176794bc3716d16c68caf47c09bc4f322451b2ad7126a555ae5a51e88f06977d666d1cd8354e7aefa0c3a95499a34706dccb1dd5dc3a05d6f4fa636cbe2ddcc20f43f44cc18b141387bba586247d14f0bfe62a3d"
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
