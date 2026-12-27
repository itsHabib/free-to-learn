(function () {
  'use strict';

  const CONFIG = {
  "courseId": "frontier-inference-lab",
  "chapters": [
    {
      "id": "ch1-dispatch-bandwidth-wall",
      "title": "Chapter 1: The Per-Op Dispatch & Memory-Bandwidth Wall",
      "predKey": "ch1-dispatch-bandwidth-wall:pred",
      "predSalt": "15bc89520797b4f6b9a5df93d40d21f5",
      "predOptionCount": 3,
      "predExpectedHash": "8df31143306c5207536f70c22fef19386865c18ce091b07527df48142645bd0e",
      "predSealed": "363759c62021f993e7b23640c9a37f0c0916c3191af6d6ff592ebc02f65ca75ca8c636d4e84ca5ac5d361e8dda0a08849920f6bb7ec0d7d9289f863393102cf65c3bcca4d4d7b73dffd631d6a01fdf193cf7a8305214aea51482c88206a9b2876df4c1f9dac2aa01d1d312e52ae7c1e1c89bf230a9324338ba48816ee0a66fcfd1ebfda0a26ddd7f4964a9a88907e71c9e2a82b428b1086ddf08ff3df2133fdc092a4991411e974c161ad0012d8b5175aff533fe5b4a001c2885cf8868e5742926f7c8a5ca33c93c30e986be0231e8ad0c9058455cbe92b9dd804944089f5f1245b6dfe10542308fee3bc125044bbfbc132b75d8dd09ffa929fc0210e8a7ddae0ce035b704a5e35bc808f207d6b7a449fbaf34c86f4981ab43184cbaed62902a3304c2334ab9d7434aa22b8ee97b8528d53d2a15642d714636e6651f47dea587797cf844f3e01747f048796af0f59cbe122c52619e160b9f68f2b87fe6e83c10dd1b970f414c62f630dc27b53be080dda99662e43da1642e660561fcdc65a6d1c5bbadfe9129ace4ddf4f2bd403588f125933a09c28b1961088a3be1510fe524e74c0b6c4d148b1b6c7d6c88564ed805c72e2e6aab4d906f65c416e02c9d07707f6bff1d2bfbb7aa1573b65cda13390df5b07b19b1eb314fe1778ebab0b2fdacb8787a177a2b2d97ec3532e29e6c4a3a811d94f92ed29e33d174c0ef920e76b204416cc8e591a9866a89666725557c70fe32354f1156a6db33620bdc093eb7dd214920fe5bcbe04e36bffc1f10b0bf017df455465ffd6e6a97d4673248e27c7a52c370af2e06b5317df05a6a72732173b9f3a6cb98b39bad01dc8096cd58a47721c6892e90508004829023a0e54c60c7330abd1558a0c23990d6a16f8eae3e8e33cd6b5fef02749614bfac55611a0ff52308d8444cfba7f5e94723dff3328827bb337058489cd609a29a8ed98337734572bcba0ae0aac330fc766caa052d203c32941a4e55c52188030737ff08fad1085dc5369a6d33ba814086480e6ffe78a393e1dc584dc5a79421a080b5faad5366cd87dfccb46881b4a52fd5613fb0e09dc967b5176bd01fe3ad6aad936d9fd449e5bbaa4346d910f5a8a8fd8adb8b13888521a553bce9cbdd0e4237b7dd9f727b758330bfaaffe67ee27d6ed3912ff3344fb8ffdf6dda3566e20641d7d3228861b38fac3ea21b3fa7fff257df5b75e1e6304b7960700f2b43ce7aaff8c42af385c3fa0dfdd5396763509620dcf70ec1ff9cd3d3bf82c8c6f0a99180ee440b276add6c1a949d60c4a0a3ec81362c06cc84194115051b8bcd0e24f461ecde750b7509f37559313ea225f36bfbe0801b6030b63870710255fdce2c7ed1687e0d39c1cb60ba08302e3a6a12d6e185362123de7f267e983caacc9a671992f97e614d724918a143f61a23e87033b3a7b22fb5773ed4f422b5143005859a21d96456bbff69770a3f85453604b383dcb15f12a9ec2be5294b0a96f20abfdef3",
      "starterCode": "return stages.reduce((t, x) =>\n  t + launchUs + Math.max(x.computeUs, (x.weightKb + x.actInKb + x.actOutKb) / bwKbPerUs), 0);",
      "argNames": [
        "stages",
        "launchUs",
        "bwKbPerUs"
      ],
      "sampleArgs": [
        [
          {
            "weightKb": 0,
            "actInKb": 32,
            "actOutKb": 32,
            "computeUs": 4
          },
          {
            "weightKb": 32,
            "actInKb": 32,
            "actOutKb": 32,
            "computeUs": 12
          },
          {
            "weightKb": 0,
            "actInKb": 32,
            "actOutKb": 32,
            "computeUs": 4
          }
        ],
        15,
        8
      ],
      "diagramKind": "roofline_dispatch_timeline",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "UNFUSED EAGER: 3 Calls + 224 KB DRAM",
        "bars": [
          {
            "label": "FFI Launches",
            "value": "3 x 15 = 45 us",
            "ratio": 0.62,
            "tone": "bad"
          },
          {
            "label": "DRAM Roofline",
            "value": "max(20, 28) = 28 us",
            "ratio": 0.38,
            "tone": "warn"
          }
        ],
        "subline": "32 KB activations bounce to DRAM per op."
      },
      "invariantLabel": "16-Layer Decode Wall Time & Arithmetic Utilization",
      "stops": [
        {
          "label": "48 Eager Python/FFI Ops (Batch 1)",
          "invariant_value": "Step latency = 1,168 us · Math utilization = 7% (93% FFI & DRAM stall)",
          "diagram_state": {
            "tone": "bad",
            "headline": "48 EAGER OPS: 93% Stall (1,168 us)",
            "bars": [
              {
                "label": "FFI + DRAM",
                "value": "93% of wall time",
                "ratio": 0.93,
                "tone": "bad"
              },
              {
                "label": "Useful Math",
                "value": "7% active FLOPs",
                "ratio": 0.07,
                "tone": "warn"
              }
            ],
            "subline": "48 FFI calls + full DRAM activation bounce."
          }
        },
        {
          "label": "16 Fused SRAM Block Kernels (Batch 1)",
          "invariant_value": "Step latency = 420 us (2.8x faster) · Math utilization = 46% (weight-read bound)",
          "diagram_state": {
            "tone": "warn",
            "headline": "16 FUSED KERNELS (B=1): 420 us (2.8x)",
            "bars": [
              {
                "label": "DRAM Wait",
                "value": "54% weight stream",
                "ratio": 0.54,
                "tone": "warn"
              },
              {
                "label": "Useful Math",
                "value": "46% active FLOPs",
                "ratio": 0.46,
                "tone": "ok"
              }
            ],
            "subline": "Bounce gone; batch-1 weight reads dominate."
          }
        },
        {
          "label": "16 Fused Kernels + Batch-8 Weight Reuse",
          "invariant_value": "Step latency = 475 us for 8 tokens (59 us/tok, 19.8x throughput!) · Math = 88%",
          "diagram_state": {
            "tone": "ok",
            "headline": "FUSED + BATCH 8: 59 us/tok (88% Math)",
            "bars": [
              {
                "label": "Launch + DRAM",
                "value": "12% overhead",
                "ratio": 0.12,
                "tone": "ok"
              },
              {
                "label": "Useful Math",
                "value": "88% compute-bound",
                "ratio": 0.88,
                "tone": "ok"
              }
            ],
            "subline": "1 weight read feeds 8 token streams in SRAM."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ch1-dispatch-bandwidth-wall:q0",
          "salt": "691b22947d05d8f58e5209bcd33e0efa",
          "optionCount": 3,
          "expectedHash": "b41ae1aae3f98a81ccaa4a6e31117520a44cc69a59ccf9ab4e592a5367c5bf11",
          "sealed": "609c1f8a9c2086de82aa27ab0ae4ca09db7c3ae3da53be130a75f31c1d781e368a4ce38aab656ae1f02a2ba3b403aab49c62c4e6dbf40f715fb51f2934709a3bb036e3f430935558ea1784009be88ad419c3ba2c203735402e3f3704174b60df84839653509a9cd2fa7165cd66464d34b3170aab091bfbfa539d714786a3e05c27470cfec3ec673268dfca543495d04c480a7e1251a2a354a6087b0f1eb38fd1ce0bf0d15d015069eb514741490b96a16da408ba4451b383fcc3187c1d7b44eb1ee4f2bb01d549c304c1f786978d7234d085b0110476f3b3eab86799b9f537522ff787e5b288aa6ad0ea62345e4e366322005c5ff1e336806b30458e50e0d42b7653e590d310a30d7a9f1744ae582a3f5863bc354ebfae19ee3dae5b02048e3f95a2e482cf27c035b3e298edd1516242b3c15f2f70e98ae6dfe605ff1a4d7fdf34025dcf82497721e1a6a3f4a650ce0787e6aca9a46f4d6f006e1611f2445875dfa749f7c76b2f8d7aa06fc37e74b9ebab081851fb33"
        },
        {
          "qkey": "ch1-dispatch-bandwidth-wall:q1",
          "salt": "329af7fb23f345c060bafe3a3ce6693f",
          "optionCount": 3,
          "expectedHash": "f9c447dcfef1a2d8c6914080b2fcc5cf086de2f5c1917b0d24b46d9fe18a50c6",
          "sealed": "13e3c7641f7fa6c42602976fee1ac0cbe0e86741a627878ce561aa766e4c170a5ecce001d77805ae37cb3461f07eb3c105db8d700d6eded5762e4a63417c63fee6c30c5f4f14872276a767f5d5a572a39645e94a91a60514536e6b8643c27e24fd00285163b861edca6204a6b70cedfe43a0571aee81fa74cbcc9825f0a720893b321f588d408caa37317c4c40b2fe95b16faa81c64adffee89128f8446eea0a1c81f41898fb0a4fce904d42bf37e3c14647fe6ffb3cde2926aab1a85d527385a035681033777179d3190c08c23e244ae76ce87edb8792ffd7d5b5f3cc751080622c5f6435499e03e65fcd56fd59fe1995c1c7c2825fd1f529d0b55fbb869edf0f50c9100bb4570231a54fc095d1f69e639676c6b27e02add04cae24ca94df2a0d038041ae8b00285aae753962352ff06e8209cddf323d06e3832365e7d7ff9342a2556b130bbf00f3f0635ebdbbe7ff80b7a4473d6837ebd88ba3864d9636e4d5dd4cc588e69a42c74edaad8cfa42354679b5c6e0007d7b0a2197d3ec290c0b42"
        },
        {
          "qkey": "ch1-dispatch-bandwidth-wall:q2",
          "salt": "be7a63f693d17b272259c049a5531474",
          "optionCount": 3,
          "expectedHash": "dbcc6b7be408df911df86f2c19f5b9207e7090b7da3d714bd205b15d137df801",
          "sealed": "ae320646b362a0997646270460b7450bc7acce69c2d45997a2aaad28d8369a36db745939564ea3834341c6a13f6e324e45fcedda0ee002282a51ab0e9e3f3ffa3aec96361fc0b6d602f00b1fbe14e4ce4b5c56f91d5fbfd7ecf7c71aac2bd55c7435e9a228e41c66d8639d24f94cca2dd9f6e2a6060bc946be15b51207ca4d1380edde167e44d8726efc94e038a002fecbbddedcdc713c4d2e5cdfb7152229b10b12ded98ee9fe0f88689b57c2cbc0f2ed6ae13e89a8b859f513e771e983fdc459d165032129bb789fd81e973feb6113e53a5c1daa7ac41d07daefc5af76ddc026a09e185d3ba824cb4fc2cf6c5f873c4488f897ea182782106c20a5004ce4eb815c2c55dedc542c0e4b8aaf9752d76c1626eab7e7b98361a65d67e862857302c9413b2590cc0d96e8d2c6618c3942b4b0c754a0a66a424b4cde1c55fbfead2bb0c2119072e820cd3b0f88e824384071fbd68b361b4a432e72a57e215947104600be3ec750cf95f892c670eed893143e723b2d92c3eac6cf7fe98d59e1565cf058d0333bd0ce"
        }
      ],
      "rcSalt": "582e3dd777cf64392a1cc705a84e9c15",
      "rcSealed": "08cbea9fd5d964398614a845d859f8d063e7da0f596c126359cd624fe8694e328a2fd4314112ae50b085ab3a697c987a17af9904fe0943ccab8663d0793929b954bc0ce7a955e9ee8874a059c03c999928333014dd15ee9245d2f9601ea957822a8970ef136e7c2a81e527ab38ca0a2ffa56f6a0feb67471d717563fb16e638fd7e434f9e62b27dd8500bbe2b9ff6b46ce060886206c6f195b28c87ffd33806cd2e804d5df98"
    },
    {
      "id": "ch2-arena-int8-quantization",
      "title": "Chapter 2: 64-Byte Cache-Line Arena Packing & Group Int8 Quantization",
      "predKey": "ch2-arena-int8-quantization:pred",
      "predSalt": "5405603775fd5d330ba6793d79004e52",
      "predOptionCount": 3,
      "predExpectedHash": "f691627813db967ef8bb48027c7d3550a2442f52b1263559e733bb79e2e6fc8c",
      "predSealed": "caef90345315add60142841172269782172d3b555f502fb34203ecc347f6ea2b3bb4ec7db345fcf93707ec61c14122ec462fc0e8453d0cb26af413258bf1d428ac66bafddbeae9830c29c7a09e81f0e02156e9a19617dfc7ae7e5cb6dce2d6a27725d01cd0efc86545f6909f54ff167d69a34d5a012173226c8dd502ca7a0b8e0d6742c1f112b30ddf9de0fe08c9a682ed89c8391467fa55825c9ed03828d07edd3bd72715e47595f2c57bdfa70bac7fa179d703da0a34bea8452123d88e80c6ab4477787bfad638d2901064298319c5ae4a009937c677d45fa48d920f028a02c1f142be43342fe24006f5a7d11540ee6362060d8e022b54997387ed4dbe8eb1ada2868a5aab23f3f0f2099337cb0cf71abf98ad9fd4723a14d15608dfc8d3673d0cd9b67dc08c0b7f15b394ee8f707bc05e980e35ad9b33ee6c3be823ed96497ddc151c25f4a7c12ae12b7f765add10eb0e3b1b3c3aabb7c14f25df3ec4086adf2fce4edd80202eb95376becfb6e3902f57b77a27897295a1d72a662c2dab5b28c785c995ac8873780a8c5758975e23e354cd51435e0d2ad2f17fece7978ee5c1f2c3b81e265dc87561f43cfe2ec00fb80cfe408675cc92bbe485f7f5479da32ce287491264507a69cff8f2f86dc090cfa1d8c15f50f91291ce31a0ab823a488d9bb2e3f49d2544cfb2474941db933908278f35ce0ba194584c2e5edfd8f7192ccf957ff440d613e6148408268a495cfd8f922a677260e172cf3e1e154928c3ad98c7a36107131f5b415402ba13be31935a3d79d154ad2189f3645eac73f609d726f36a0291f721b838b94dcff02124c2ee8f52b3c0b127b9c52425c5c51bc3cd69a5e40338f93a05eb6d3c0563ad3589318342053c2cf6a7a8355ff8d2f188353b9b974ccbf68e02b5130c018563cbd92f279f791f8f0c8718b73508c9d8e8b21ff1559f8c7c9e674ac210801d4592ed12c229d6459d3a0f3ae6c8dc645578ed6c5296e461af6c99d9f357dc2f188b71a63991ef70393a8032a956c449226bf274324044d331884713d94887106cf850dcf2d44ce653253cd9c2e27441ccee684ba4017cfb957b9123b0ad8ad04efe583443b01c1957fee4d462fa04afb85c3f8e07406761f905d7872630990e9e340345a783525ca2d82009b6ca74545fabe044dca55fe38407980d390ce13eb06783a186a72321409b7b507e3952e924229ea3b4bc58a46e9315e8251131504e8001854e10d8768d88cc46f3ae07ab8e31dd6f0498067b5ddc998da7dc2b856c3693014b99fa04309f8e4d51a8d397422d6f59f8ba8e78232f0fd65e875bbc3dad110088f9f8f79e246d93f86b561d0656a07cfe7e7ec65f4a8331872c3c0a019a65e96bbc833525",
      "starterCode": "const scale = Math.max(...weights.map(Math.abs)) / 127 || 1;\nlet sum = 0;\nfor (let i = 0; i < weights.length; i++) sum += Math.round(weights[i] / scale) * scale * acts[i];\nreturn Number(sum.toFixed(2));",
      "argNames": [
        "weights",
        "acts",
        "groupSize"
      ],
      "sampleArgs": [
        [
          12.7,
          0,
          0,
          0,
          0.04,
          -0.04,
          0.04,
          0.04
        ],
        [
          0.1,
          1,
          1,
          1,
          10,
          -10,
          10,
          10
        ],
        4
      ],
      "diagramKind": "arena_group_quantization",
      "initialDiagramState": {
        "tone": "bad",
        "headline": "GLOBAL INT8: Scale 0.1 Zeros Group 1",
        "nodes": [
          {
            "title": "Group 0 (12.7)",
            "detail": "q=127 -> 1.27",
            "tone": "ok"
          },
          {
            "title": "Group 1 (±0.04)",
            "detail": "0.04/0.1 -> q=0!",
            "tone": "bad"
          },
          {
            "title": "Float32 Target",
            "detail": "1.27 + 1.60 = 2.87",
            "tone": "ok"
          },
          {
            "title": "Global Int8 Out",
            "detail": "Collapses to 1.27",
            "tone": "bad"
          }
        ],
        "subline": "12.7 outlier steals all 255 int8 buckets."
      },
      "invariantLabel": "DRAM Weight Footprint, Hot-Path Allocations & Logit Error",
      "stops": [
        {
          "label": "Scattered Float32 Heap Arrays",
          "invariant_value": "Footprint = 4.00 GB · Hot allocs = 320/tok · Max logit error = 0.000 (slow DRAM)",
          "diagram_state": {
            "tone": "warn",
            "headline": "SCATTERED FP32 HEAP: 4.00 GB / Token",
            "bars": [
              {
                "label": "DRAM Traffic",
                "value": "4.00 GB (1.00x)",
                "ratio": 1.0,
                "tone": "bad"
              },
              {
                "label": "Logit Fidelity",
                "value": "0.000 max err",
                "ratio": 0.98,
                "tone": "ok"
              }
            ],
            "subline": "Unaligned heap pointers split cache lines."
          }
        },
        {
          "label": "64B Arena + Global Tensor Int8",
          "invariant_value": "Footprint = 1.00 GB · Hot allocs = 0/tok · Max logit error = 1.640 (accuracy collapse!)",
          "diagram_state": {
            "tone": "bad",
            "headline": "GLOBAL INT8: 1.640 Logit Err (Broken)",
            "bars": [
              {
                "label": "DRAM Traffic",
                "value": "1.00 GB (4.00x)",
                "ratio": 0.25,
                "tone": "ok"
              },
              {
                "label": "Logit Fidelity",
                "value": "1.640 err (bad)",
                "ratio": 0.14,
                "tone": "bad"
              }
            ],
            "subline": "Outlier channels zero out normal weights."
          }
        },
        {
          "label": "64B Arena + Group-32 Symmetric Int8",
          "invariant_value": "Footprint = 1.06 GB (8.5 bits/weight) · Hot allocs = 0/tok · Max logit error = 0.004",
          "diagram_state": {
            "tone": "ok",
            "headline": "64B ARENA + GROUP-32: 1.06 GB, 0.004",
            "bars": [
              {
                "label": "DRAM Traffic",
                "value": "1.06 GB (3.76x)",
                "ratio": 0.27,
                "tone": "ok"
              },
              {
                "label": "Logit Fidelity",
                "value": "0.004 max err",
                "ratio": 0.97,
                "tone": "ok"
              }
            ],
            "subline": "1 fp16 scale per 32 int8 weights in 64B."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ch2-arena-int8-quantization:q0",
          "salt": "a8b5fdd1554e62db7fda988808da0cba",
          "optionCount": 3,
          "expectedHash": "fb36e9f74c072887ba900788c6a78c884ad8f707940c744c58936cdf5cc86ead",
          "sealed": "65917fb824c01dd9b6c38d555203aafeeb2315c0fe11a957af04ba5e360ae474603d6ba5404232cb4f493e9d4633d2867ce756bc6b3de3becd6ec675a38b83f2fcdecd44e11577448daa4b7ab217184558c8bb61668d7b2c07c0a89a9a72e64d69f5759b8c650f9cf7be6bc09a451346d6cb17569f524370b762152db0a00e13c9b9f1acc98190890f8b4593fb63489b13b55c6d04afe6a1ac916600c40c58dcbe33ff0dc612ee14e95b338d2281b782f73cc48be7d1dd353804eaeb7f369e6c3041c395baae5b6ae231937824eeaf26dfd9f26eeed307069dfc1100e7b3c5ba259e696b0a0be2bda25300f2f1c0dfd922a67d918cf27e8235900cd624571e910d240629afb357cce5c0af6cd24a26e20a20ddebf2b0146b54dda9ef9cacfbf71d7cc960669b11a8a285b8569e0390fa4262a3b381d3eb9eda52973883c5db4010959e805d8463c17256c8b9e43004f4c0e38c9afb6033346e10c3b2"
        },
        {
          "qkey": "ch2-arena-int8-quantization:q1",
          "salt": "1ac960dc7858718ac29c4a9a17d24c6e",
          "optionCount": 3,
          "expectedHash": "ebbaaeeb7a37e12b282c02be576a784b8b9c43db73d2295406de258916d73cb0",
          "sealed": "584ec2afc3d80e9c7e2a8afc09b41d3ca7096a427460bb178724b79b8c731a2384e1e35c459b02d26f04bc6e1814144dc54091b2f07b9123a3260d06b10d89a08412ec3b98e11e7b8bdb47117cdd7a8cd978c9d76b86030836a4732295c11aac4ab0203ba9201d318a7dfc03bbbf61b7d49f992b5f09d047cf63f1cd7a75640a41655eb682ef0dca1cfa64029d7efef2f2779bfa14621f31376fd23ad43212b97d286677895111419669c405fe08560d774bc5ae03889d49c85ad1ba052713a0d208634c88674bc7f714c9d45c9b6787860db4b9a46cb79379364b5c3ba30d02621ed37ff7ff10ec2561866dcbd4b63fad4f3ebe4aa86e18b9d8d2d414c67256be15db5603eba1d2226afc5f13c871d7617d6567f7a09537fb247339f52800a44987a386ce6f57d617115dd35994718334a14057d1a9fac82a869efb9699096abba26ff2daac5955dba4a92d7b4717b1b49727cfba2407afa36e09b41945"
        },
        {
          "qkey": "ch2-arena-int8-quantization:q2",
          "salt": "0f6ab4ec334f525f52b7bfdaa9b9eedc",
          "optionCount": 3,
          "expectedHash": "4b4a2cc8f3b83a2a67ec1be33cd7747e75bfd07614e06627c99919cb4b274958",
          "sealed": "0b64658f42163bd593419c6d6394bad5d2e245c6e708e54da1f48bf8a48af6d4febdfaa41c1f6e9bc5af6d48fe802aa4447d11418c8cb974cd13ad82ea904eff439dd2c0a669cb30b5b3e448d615c7e97f1b6da0fd2028ab48254ae5c5c19bbef1a0ed14581b42a4ec0e8cf4c48eaf5be2ce49abaf582c9eb3e375a927dd7216b3a755754de06f5695e5a16e7b4c0849d877c114b803cd01fa22183559d929cb1082c893913a677e31bb1cf948eb66d7c519b02fe481051b4e1e73d17e7576d832cd68b388ce5cfd44f089219010bb4c6fa268406f4f18a6aff8a720a0255d9c14c06f2bec1778734cac6712061e2028d4d9e478461171fa879a24103dbda8236a1d7ab99bbc9f1824ba00a9bf5052ebbbcbfc6a9b55df018b0e67cd4e12b55db7900ada50b2fcd41a06fcf4769b6bba226c66200cb727aebe4c1aacf33ddd2592e2c014e6c60de65efdfd01c1edb808d8779030a95a6a317dce7d034ef91836065f61300c6b3ddf58d0ec6f739c2722d4234309f4d9100b6b5242e4f1cca16d77c37cfd09b76612bf8d7baf788fbb79a0a7ba41458e5b638ef862f98aed2e04313f9fb65df3bc3863667dce98f3836659c937a4fdbbdf00"
        }
      ],
      "rcSalt": "8bb54d2eec3225fb39605bd169b5305e",
      "rcSealed": "c92ec748b64933c4a5431b1092bb70eda25294b5a4043869e4e3f70ccdb76abc288f8c1e11bda3289dd0caf4fb66b5895206655b4793618ee6a05392fb34aec2219e79cb38a992b4eb7ae4bb888ae67eb13529ff6f5f511ef2c2dbc08e66b5964a8515f35d5a082eccece8ed61120387a3207edfa22d6cad61d373c7b42349ad052e1ce3ac4d76030af4eae4606c6995b3ee08c31bd0c52295b4eb0e488d0bcf5c15efccf8c98a"
    },
    {
      "id": "ch3-tiled-online-softmax",
      "title": "Chapter 3: Tiled Register-Blocked Attention & Single-Pass Online Softmax",
      "predKey": "ch3-tiled-online-softmax:pred",
      "predSalt": "6cc137919ecce766b0792ca45ee2fb2d",
      "predOptionCount": 3,
      "predExpectedHash": "909b81c238805514ed796ff0bd7b89c64da38a1ace3161732b9a72fb30df9d93",
      "predSealed": "d3b50e0da36aa5c24e4016fb9731cc42285b5f9eae00bd555a235036e0102799d14eab5ef4f674d52af8f8d89a6da4a090f280f265cdd5b41dae3044fcca5ee5119b997a7490f41379cac32a47d899b62d01a076ab5226f7f48d243b4903afb679f7307851a9680b3528253027e9e8dd717ef65f95f81fb81a3375abacbc7d84c03466ca7b1c67fbada26eec6c137273ef50ee3efdf4365501dbfbbc04c1fc63e5fa332e6aadef43f6e6a051027812d4bac2cbf84d354322f087908378c7ebbe7b5ef0757956762d22223f5d0605c0edf64123ae94d923933ef9544b1ed291e2632003208c99899d4f9f634455d3a4f65a24440f30403986e4c7b60644856c1418796a26293dbb39d237330c945ef1062c57264a61a535b867016d475e6110e8b2196c2c76ff8311b2028b760db492dc16bd4ff833d655acc966336e4d69a3f1ded82224a77c5ca2f3c966227327771b554bdfe7524359c373ea8119d3133643fcf17c84ad38737d75557cddac47ee1b2450f869f809e7aa13660af801b94a25fd82ec09a8f36a8ff04c34f7156b9811a760f8c2bff65ff808791b68238188a3e039c2fb2af995e8a125a6414d19655fab4838764a0c05b1801ea203c0d00a0f2149c120f40de0d1128b0d2a7e5ed0b4f54d679bd92f733462b197916bbd44ba0c783578e31f540cd0c04ffcdf3b84e8f899b298e20606bac2db6adfaa05275a601060cc5c6977f0329df4e81537bcbdf1f7e197ffd78f3b50159d8e18d273c7bf246d17634e56f7333f0414e6d73c17e177b588366f1bb4ce15e7bc0f13998065c6b434ad707268d379ad9098a2e03d688d6a5debe2c94d6076a00dec1791cdfdfbf3e87fd0cd32604aaebe33b6525d01b2ecd3adb9342257110f4b1b465f90cfccfac0b2f0d0b994034af6d21b2abb712be97bdea36165316a2a91ec7178c41a70f057d2557cd82e29712a2f43404a4b8019b8a6f7dd550ba5ddc41e14fd5d012024219153eaf6e77d15d10bc6116f08184acbfd7d77f6fbb18b4c614875d98e4f61320171fa86331f38d921e7029ea2c6f767e476424d13f8448a05513609bb26826870e5fd03fe4717c994ae4836d063c7528f1069123ce54cc8dc61c514fa649836cd79e3626bd9123cc55785c69a763f53ce67eb36c1f3c6fdd4b177398bdec4534f8102a2135504f0edb9c963fc36bbbd78367cefce94fe47b053d06ef5868f867e96987b0c0eadbc414592a5542bb5f6e7ac01df6a726aa95958a6f28435cd60a7a182a1ba573c4b03a3706ca49d2c627bd7ac656a80742d33040e018e4ed049ec58d49e48454eb797a1ee9934d65cfc79e7bfea426f32c76a7f6558c90604960aca64693f831224423c5231f10627e5151ae1d59d2b176eb757334d4a69a63dd5d963a40769dadde1e2a428183579e5952c65831c6c421213f05fd45353166c6b13a49814ccf55b780be01e51fc489c55b0610662d99d6c63f1e5dfaba4e31224d93d7766981888fc459f8145b40be38f5bc05d328f9b8e4a341d8e7591d016ffbd28",
      "starterCode": "let m = scores[0], l = 1, acc = values[0];\nfor (let i = 1; i < scores.length; i++) {\n  m = Math.max(m, scores[i]);\n  const w = Math.exp(scores[i] - m); l += w; acc += w * values[i];\n}\nreturn Number((acc / l).toFixed(2));",
      "argNames": [
        "scores",
        "values"
      ],
      "sampleArgs": [
        [
          1,
          2,
          5
        ],
        [
          10,
          20,
          100
        ]
      ],
      "diagramKind": "online_softmax_tiles",
      "initialDiagramState": {
        "tone": "bad",
        "headline": "NO exp(m - mNew) RESCALE: Out = 43.33",
        "nodes": [
          {
            "title": "Tile 0 (s=1)",
            "detail": "m=1 -> kept w=1!",
            "tone": "bad"
          },
          {
            "title": "Tile 1 (s=2)",
            "detail": "m=2 -> kept w=1!",
            "tone": "bad"
          },
          {
            "title": "Tile 2 (s=5)",
            "detail": "m=5 -> l=3, 130",
            "tone": "warn"
          },
          {
            "title": "Broken Output",
            "detail": "130 / 3 = 43.33",
            "tone": "bad"
          }
        ],
        "subline": "Without exp(m - mNew), weak keys keep w=1."
      },
      "invariantLabel": "Per-Head Scratch RAM & 32K Attention Latency",
      "stops": [
        {
          "label": "3-Pass Materialized N×N Matrix",
          "invariant_value": "Scratch RAM = 4,096 MB / head · Latency = 148.0 ms (out-of-memory or heavy DRAM thrash)",
          "diagram_state": {
            "tone": "bad",
            "headline": "MATERIALIZED 32K x 32K: 4,096 MB RAM",
            "bars": [
              {
                "label": "Scratch RAM",
                "value": "4,096 MB / head",
                "ratio": 1.0,
                "tone": "bad"
              },
              {
                "label": "Wall Time",
                "value": "148.0 ms",
                "ratio": 1.0,
                "tone": "bad"
              }
            ],
            "subline": "Writes & re-reads 1.07B scores in DRAM."
          }
        },
        {
          "label": "Row-Chunked 3-Pass DRAM Buffer",
          "invariant_value": "Scratch RAM = 64 MB / head · Latency = 52.0 ms (still 3 passes over K/V)",
          "diagram_state": {
            "tone": "warn",
            "headline": "ROW-CHUNKED 3-PASS: 64 MB, 52.0 ms",
            "bars": [
              {
                "label": "Scratch RAM",
                "value": "64 MB / head",
                "ratio": 0.24,
                "tone": "warn"
              },
              {
                "label": "Wall Time",
                "value": "52.0 ms",
                "ratio": 0.35,
                "tone": "warn"
              }
            ],
            "subline": "Still spills row scores or re-reads K/V."
          }
        },
        {
          "label": "64×64 Register-Tiled Online Softmax",
          "invariant_value": "Scratch RAM = 0.03 MB on-chip SRAM (0 MB DRAM scratch!) · Latency = 12.9 ms (11.5x faster)",
          "diagram_state": {
            "tone": "ok",
            "headline": "FLASH TILES (64x64 SRAM): 12.9 ms",
            "bars": [
              {
                "label": "Scratch RAM",
                "value": "32 KB SRAM only",
                "ratio": 0.03,
                "tone": "ok"
              },
              {
                "label": "Wall Time",
                "value": "12.9 ms (11.5x)",
                "ratio": 0.09,
                "tone": "ok"
              }
            ],
            "subline": "1 streaming pass with (m, l, acc) rescale."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ch3-tiled-online-softmax:q0",
          "salt": "0cdb264e1e8257c8ba833ee18ba6300a",
          "optionCount": 3,
          "expectedHash": "874311ec5523dc026598b26be2930e02b99cc2a484888ecf634cc6f161042350",
          "sealed": "08f870c5a0c44653f7e4c03fabb4de58eacd60bdd879142767aa2ea12e4a01643b209c47ed1b30fbad15a39792aeba7fbaaa2b90ed7204fa42fd63f503d00b788ba859414d8a6bd4b638ed5d1bb2c78fb34c2ccb2ca172ed6705ccca1e5bf84eed6a33006aeb7d3bf32b1594be514a661f1554950f92a32e018a7e5066bdfbd6ea49219474c64b5cf920a467ee430bdb33bfd41085c1404de317454ee20352081057c5109c0d2c590c2a345bffde67288e440bfb0b82c724c44c928d8a2fe05d6d49f7e588ac366db3e1782e6a3d917829914de28a6e2c67d337b22b43c82c6b4bb34f81f922d50f2483310943b63f0874c38fbdee2dd64e78c3966822c0df08bd8cd55f3faa3c1192de96aab753f2fb2673bd2ae3ce696f235493b7a5c414f23911914889ed3ea8efb6691042c02438015644996eb90e1c8991ce6a28d4f7c4c81aeaed5647cee4ed30cb8b"
        },
        {
          "qkey": "ch3-tiled-online-softmax:q1",
          "salt": "f0391feed30ed1da28d3751fd5a96ab3",
          "optionCount": 3,
          "expectedHash": "8e72682f24ca5937818186349ec281680512972eb87d5d402b795294c1b15c63",
          "sealed": "3d15464df3da9e62cfa27e86be6b0066c9ce54a8fc55d0b6367e2c54af91b2667bb23fa29479f7e0f62fde4d2af05fed67ca1a0f6b7380ef36fbc8ee59dec06c9c4375b888b7490c7e8a1dcf653791ed495e69a28635b76481f595c2d46314549c9b97452e2b63b8d0bba416a7c52394dddef032a2f1e6a6072dc715282f5e9a8aa047355d10a6023934fb1f3646854604d95c3f664050b5650235b6d53ed8954ad55d0ea8184328e1ed6d826d79c30776a50257e36e459874b4e4d5612bb1d153927a2f590a3648fa243b3f0745794e4d37259aa15c8d728a35a4f3b9505d0f5f72b4167e8428e1c4ae26dc31a92da15a07581e2337fa9c0d6a4c6ac26c4e68be9e4c61dfa9aa9d7b84616266120eaa1d25cda56bbf4b924eeb1696ea5fb8888b3933adc5baf77d35ebe9048b0b2f00b98a432c14dc73d493f709780edcb3332871851a5a9725de297d1a1038ff4ebc56f8aacdb169f305"
        },
        {
          "qkey": "ch3-tiled-online-softmax:q2",
          "salt": "cdb078b26227c1b6a676c0eb6b53bcfb",
          "optionCount": 3,
          "expectedHash": "a81a59f333e3dc29287f423b16109c5b043b1436504b84a506a07c670b033f08",
          "sealed": "0ac5083f9928c9d880b34764f86a3febbbd42cbc4f100ea6843b81a1d7405f4f2ffa49a55a5570dabed22705e7ddf824a13dadec10762fdf97767d38f434684a43345c0d9d30c4608d1a48f28821366dab2ffc1ad02463f28d9d37e5999c3830ec85bec1afd21c28458a28f42a0fc01274d18dd320484c380d8196b5f1f8142bd31ebba877cc3839c1f3f24dbf6e921cbb565eea253e12c3b404c2a070e6d40eb2a84e38f79a287aa7606baa41ca714d36c68972a20e07727864e0d7fc49bfa03b2da35e39a9cb12cc1d1b961554209f72895387e7eebfcf9139d9a46e498fcd8a262f4036fa5fcbd16e9699d91291e44494385ef9f16d4c8bd64c5e080d3df338d4eb5edbbe6fefd39258d0418d1e4a70ac2c98c3867f0fe5d8212ec8aa47e19eeae152eb08f5d43c990f282a7afaf11ffe3df67c94a03f3e0c7b14007119a4c14a45f9c0c8e6b96326172556f32559b7cd995944a513c01a93b98de160effaa91b58119e845962c57cea872b851d74bb84bf24089de1703fd62c49281de1a035b7dd5460dfb32c3f2f31f34dfbeaf5fda9a7"
        }
      ],
      "rcSalt": "0a8f151525982c5fc962a4802530a55f",
      "rcSealed": "0fca6e47c1641891bb0c4b14c028bdc7665b1921ea5223a464b7579f9e02c000f181984e0705d863ff881d17ed9d642ba14a2c077925ceddc52a5d7b7761285007d4bcc52310cce33ae3191e20fe4c80e2ba6ed00466ee049e64cbcb6bbb8cbedd574f644f9189222a8fe7ec59fa49aa4224b3733c02903037b8a7506734f60a9d6440260c561b5c67ee58a6b08bad0d4ae0d1e73d2b2e"
    },
    {
      "id": "ch4-causal-kv-slabs",
      "title": "Chapter 4: Causal KV-Cache Slabs & Surgical Dependency Invalidation",
      "predKey": "ch4-causal-kv-slabs:pred",
      "predSalt": "1933e4173d7060a50be6e27af1750235",
      "predOptionCount": 3,
      "predExpectedHash": "ba43b35d89c95c820a0d91c3840cf7a21ef2b95d17b6d21e394f7050ab0a93ca",
      "predSealed": "c600f6145cb6d812af9aa10e06f3757e75c05381d75e70ddf5bb5997e04b4aa25fb61f5f9deccb659fe4cd31f86712a6e242eed7189dd1f8a21038c737d34adb74030bc084daab91ff7a013414b474289f75f594d2d07152d1bcc847582f71053416d02d9f391130993dcd30266cb79b16e5c858df001704a788c6f5a3bccfad4603c5fcd0eae1af4b8bd8d259c498bf87d86baddbc69865e35de5e356cbe6e45d3399e568e9316821e92c98aef7577f2d7885dcfb6b3f6678dac9ad2e88e3c3f40044f98e4f998268ea2168e65b439a85e0f25644b2722d1ca38b7eed660a2f2a266239f4c6bc807f5dcc338657d959279b01ba758622e9a2fed43c1a47eed3dbf03e197b344bc0b5ccffb690420451baf9480e59ed396cab51d5bf24d1e95d902161ab29c6aa4608a81dc712acea2f0d0a813f4e751859e0aaab5424fdacb44b051c77b68cbb648c1c1d4ce3ecde1685e618c99dd3517b3525fc40be683c68b3872924edff33aa97f380f6750421a11989febdd2741edd6bf26588759b2a10987931ffcce24ec81de2c9452ce521fceef0bb47361340d147035893730cad78d79c71328c896524d8dd5da0f052fe00c4b2721d266c81f063c1620f598abbb7be68e1f5f0783dc57d55f9f75b858016feca70a70ae621f04f195b6dd5e933cd4391f158a34d8ce37f21ce9dbf3e75f95d4128e45b7b80bf0c0f9708618f629cb33cff63db55020f8bae633db17b3485f9fde2b7e740cd6c13d42409d00102f44398594feac2af1c8870fb4f15e9f3264e2106f5ffc72b8ef8cda71b892d39a36ccdcccf0cb5046807b8598bf1fc088999bcfe0d5abe5b0523e699cf3d8de984970c72927de102712a5a8996d9f6fdd45dea33f8590d5d6190a1ba381bf20c507b275d4848724a4b69eae47a53ce3887c1008df9c4fdb31fb6306b8c0b401c72db22add59c669039bf78c436089ac9778ee3722689d105706706bb728c72f3437c5568433138cb342241dbc787aee204ddd2aec89b354ccb82328efd88754b276da4a5480924fad6700863cea057c27a154553b0d925e44dc5307f721c2d0e78929eaf3045ef2d201c206559637b8b3672bae302772fd01698ba62fd9a5d954008bba42bb5caa28acd6c2c201c627d3c8fd3d4a33359176543be192354914b62be961323cf47ac7ce933a26490b49fafd5e4594c4bcf621d8fcf7b7204ae436cf1c105e5a9609089bd34148ad024513ffdff5ae1354602692ac836aef6727e1413894c5983f789c8cf51fa2577192d894647b41955d5d45babd8d351334cf23e4299561310e9bd5abf9e9a9fc20dbb79cd1e1a96f6e4e76d23b3356d2dac2d5c0dbcefe33649e8f5e30c8d377dda35362669aaf86e5d335aed57494f9540ea4f94abd741126033d14c6b05a4f01c5a2ecddbd1188d9692f8e1b0b16f003685d0e5db502115bed7c381e46ae953995f98553d78b57bf504ba44527f709f1852f442b741fa667cfa59f1f3e3503e904a4e77db38ecd475185e9d74d32a3f08d7b15c565f8762c9c1630e5ed31a20f3819742885edcf5458929c04fd16372857573083e1e",
      "starterCode": "const cut = slabs.findIndex(s => s.id === changedId);\nreturn (cut < 0 ? slabs : slabs.slice(0, cut)).map(s => s.id);",
      "argNames": [
        "slabs",
        "changedId"
      ],
      "sampleArgs": [
        [
          {
            "id": "sys",
            "deps": []
          },
          {
            "id": "tool_a",
            "deps": [
              "sys"
            ]
          },
          {
            "id": "f1",
            "deps": [
              "sys"
            ]
          },
          {
            "id": "f2",
            "deps": [
              "sys"
            ]
          },
          {
            "id": "f3",
            "deps": [
              "sys"
            ]
          },
          {
            "id": "f4",
            "deps": [
              "sys"
            ]
          },
          {
            "id": "plan_a",
            "deps": [
              "tool_a"
            ]
          },
          {
            "id": "act_a",
            "deps": [
              "plan_a"
            ]
          }
        ],
        "tool_a"
      ],
      "diagramKind": "causal_kv_slabs_dag",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "REFRESH: 'tool_a' (Index 1) Updated",
        "nodes": [
          {
            "title": "sys (index 0)",
            "detail": "Root (unchanged)",
            "tone": "ok"
          },
          {
            "title": "tool->plan->act",
            "detail": "3-node stale cone",
            "tone": "bad"
          },
          {
            "title": "f1, f2, f3, f4",
            "detail": "Siblings -> sys",
            "tone": "warn"
          },
          {
            "title": "Flat Prefix Cut",
            "detail": "Evicts f1..f4!",
            "tone": "bad"
          }
        ],
        "subline": "Flat cut evicts 1..7; DAG evicts cone only."
      },
      "invariantLabel": "Warm KV-Slab Preservation & Turn Prefill Time",
      "stops": [
        {
          "label": "Stateless Full Re-Prefill",
          "invariant_value": "Warm slabs kept = 0 / 16 (0.0%) · Turn prefill = 640 ms (recomputes 32K tokens)",
          "diagram_state": {
            "tone": "bad",
            "headline": "STATELESS RE-PREFILL: 0 / 16 (640 ms)",
            "bars": [
              {
                "label": "KV Cache Hits",
                "value": "0.0% (0 / 16)",
                "ratio": 0.03,
                "tone": "bad"
              },
              {
                "label": "Turn Prefill",
                "value": "640 ms",
                "ratio": 1.0,
                "tone": "bad"
              }
            ],
            "subline": "Every turn recomputes all 16 slabs."
          }
        },
        {
          "label": "Flat Positional Prefix Cache",
          "invariant_value": "Warm slabs kept = 1 / 16 (6.3%) · Turn prefill = 600 ms (evicts 13 untouched file slabs!)",
          "diagram_state": {
            "tone": "warn",
            "headline": "FLAT PREFIX CACHE: 1 / 16 (600 ms)",
            "bars": [
              {
                "label": "KV Cache Hits",
                "value": "6.3% (1 / 16)",
                "ratio": 0.063,
                "tone": "warn"
              },
              {
                "label": "Turn Prefill",
                "value": "600 ms",
                "ratio": 0.94,
                "tone": "warn"
              }
            ],
            "subline": "Slab 1 edit evicts untouched files 2..14."
          }
        },
        {
          "label": "DAG-Indexed Epistemic Causal Slabs",
          "invariant_value": "Warm slabs kept = 14 / 16 (87.5% preserved!) · Turn prefill = 82 ms (7.8x faster)",
          "diagram_state": {
            "tone": "ok",
            "headline": "CAUSAL DAG SLABS: 14 / 16 (87.5%)",
            "bars": [
              {
                "label": "KV Cache Hits",
                "value": "87.5% (14 / 16)",
                "ratio": 0.875,
                "tone": "ok"
              },
              {
                "label": "Turn Prefill",
                "value": "82 ms (7.8x)",
                "ratio": 0.13,
                "tone": "ok"
              }
            ],
            "subline": "Evicts 2 stale slabs; all 13 files hit."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ch4-causal-kv-slabs:q0",
          "salt": "f8138fb77a6cb6b94389e67a4f54e89a",
          "optionCount": 3,
          "expectedHash": "5010e1f587eb385e584d6e0eda3cf1d43e2692f45d833634ec67deb01c2d9d57",
          "sealed": "f48d4974a765f16eaae56076751b5c51be246be86f480cf39dba149d4f141b0b9af6fdb421c0d4efb7fa117c9d0dc6c2844f2fbb74a5bc4c96a574a879dc023653073d6dd432b14e0fe9629c25f7e1580fea5f0d9a0ce5ac5eaf79be25acfcc43e7b20707aea16a23d3b80e01d0d9864b69b68dbde596a34bf3f3916d3f1bf30b26a2dca66927fa8a5c02032f386470feb3b0cfb939bdd414bdb99088000aa5d5b7bf5ebf8e9136c22a944019ed5b926e461e5180b010bb6d44a12af08f1c38fa793ecf4cf7541b169d40b1bb7c6ed50123a2c78eef2c50fa33b9b76cfa8e994bd4521e29a0d048a459428923089040c648b23ab1b07f6500a79cfc96a8aa4fd4705a609f95dbd59d840928a3c291820fa22c47a406de8bbc113c3f38550a856dc154050530d092118bd3ca2d77ee3ee02d7ddc028689bc442365b736adb2dc369bb646c9db5a582609928c81bff61d9fab8886e20f9181fc35a04f495a4db004e00edf4051415a51284ef56b12de2340c64f48a0e9f76b0b29a7c2551c7410d00f6dc9ad2d83d17b11b730a891bc339562d4ae9a68dd556e655f0"
        },
        {
          "qkey": "ch4-causal-kv-slabs:q1",
          "salt": "bbb827140c74a9c934de0525c9681dbb",
          "optionCount": 3,
          "expectedHash": "9eacea673534b052569bf3bc3572c93d7703f3ddf84fa037914bcb8a403aec7e",
          "sealed": "92ab1afc108b68f9953118f6c83c94e2798ccce94af4aa633990705a90f71050a787aa25bbe35d167f3f0fe69ed46f90368742184b1f8a45e73e8af94d46b6a29c5c755f8a4ecdf326b918d51ae9e09b662156fab6399b5a92597290e67c593a3cf03cc0d4f4d3f34b4e629cc036508af5921754f841f986547904c7d2668ec95f96d74687d9c16bf38f9ad3860ce978624633094cb961b28012bbd15ded5b5e419c2266241b398f76310860cbf42e85e7650a5441f6aca3199cba2eea3341713eee3eb06a9c1224d68c39f6246f9fc756380c9cd021a7bf5a28da4eff68374df5b9a11840190358e2c7e796352912b01a32cd82569021738ebdd13f5f1d5794ead468e2cd894fe6f9a2d3459bcc9bf665639e2ecb1039df5f41815ee10786668c306eff543140b96cdbb20607a031611b2de6ef77ff3bf832c8f2c9a593412b7dc538c9e9b1b775caf6da26aae8b857ba3f2551"
        },
        {
          "qkey": "ch4-causal-kv-slabs:q2",
          "salt": "e13d17c24572e2fc664239d321f7ab80",
          "optionCount": 3,
          "expectedHash": "a1deaaf80626d76b020f6c3dbd04e74d718923b6bd06fbc2dc8786de1c42ede3",
          "sealed": "140278ac4536e84a7281a228553a0eef947a49c26f2bf3302320e81cf073a8007fee6a96624b5a98389a7f7e3d144cce6d9a11950c431cc5e4c1eb0675042b8691d4e28ae11b55d70910f0dcfce9aab0443e15291ccd524710b3de62993407e9e4fa8fd8388fac6a24aae6bb79a9952e6641a194fbe065052f2e01fd5a2605de779f42f025146666abf284d42554c7393ccb0c3e490d526de594914ca01502bdf1b6c26cf7e93e6ecc4d9e4dc348b2f66a33924e623e1a5cb9717312807c4fa512de871361143d7a787d4d4b49c781b917a5f6cdc730159a5fba9ffa7da7e57c66ca2a4f35cd4f29f1b1d530f6dfac4d63e8f435db68487a9a23ec488a49c94c64771fef12471887cb6450e91678561acf82feb2e758415b3f2c5d2f65190f66a6a44eafb556a47cf30447fcfa0dcfeb70d02e2c1eed97a9a3fed118e5782cbe386b02c460cae109a55a5028de20d1fbb7a18b71bf2c21b488e9d88e897a7d1195e1bc6ff0b336eb186291616ddcec1246aef2bd17256117b8b4a02d30f19ca22a39212ffbdfcf804940efa08f5ad2"
        }
      ],
      "rcSalt": "63f7a0374d64acc71a8b1d1554447a6c",
      "rcSealed": "9dc9135eed2f27a85cc0e7e15fbe21e02f3704aff3cf827f1dacdb84c466c5875ef537e10659b175712587c118eb16ea86c4dfcd5c08e88ed246952730b52473d949aae56d6daa79a630da4686ebe703d3eb5835d79d67c7fe93ed76fd2c1aad50fb917f9dcf41be5a52c8276b7d0a1d8387feacbd8f49f1c0d026cba83fd6e3947af5b6fa3f49fccf144a32802dfe6da63df58075a989cf07913780fe178ab692978dcca1246a"
    },
    {
      "id": "ch5-speculative-specialist-routing",
      "title": "Chapter 5: Lossless Speculative Draft-and-Verify & Sub-0.2ms Guarded Routing",
      "predKey": "ch5-speculative-specialist-routing:pred",
      "predSalt": "6f799e1196451f3ca7186afc1819cdaa",
      "predOptionCount": 3,
      "predExpectedHash": "26d6ae74d9abc0ca08c07e21d329879e1cc6d1a2ec70ef753af761757bc8e7e8",
      "predSealed": "d868a9ecaf0a58818fc5a97fff397bb769cb0a0b5494f6424c27d2197ee3b9b1e39cdc7dba9cf8e610c6e0401a051b619f5de12876b705e9e533ad8174e2600224f730c5ddce0b6a754da32bab42097a9ddfdf1d78f5e79d76b960c679d4055ac7a45ffdfaaa8865045cbafa8a0d7024ba3660374eedb69cedc4921bd49e39ab2124a642ae78777da4dc3b2647eb4fc9ce217462645ab926390f0b27ed17b45b3334d20cf6ab68206c0de6eeed2de636b34dfcf47c9aa89b30da387bf43e6eec27e3fc09f032f93befc3b2c3697392eca5a2360d707c3655de3ede7786b018e36713fdef0e8c4dea080e6e3f39b842690aa991b70b8bf9e0f46d0d9ad5639de6dac58befb6e72ef78a5f96ef0ba00b57faa3a50ca4aa90be862d17bf84c0e6b13691b429786b05edec7f62f5a4d74a2a987a65e39dafc021ef07d3899a31f80d287cff29b66acbe736f2ea5cc878ee1edb401ee7b61dc9e7817176cea5833b080abf3212087f956ec357012cb41afbf565d4eb567800de174a73bbc1e924264a8a942bb21814bc70960919e626de101abaaccb6f049ddde9efe672ceb241afe9a96335c6bf1f4ecd455f56977b7f16f504db01d119e1229aa95e685a7ed421ba65502594e90a3620e67d9db490a5a8d2a56ac9da0caf42531cbddb99753066c0a9cd1274af10bfb525c5c4076cdd7070446d061690d1ae3d3c5b2dcc1628ed45a45012569913416621640849d0ced24d5beb37778a4bf36fda11344914c750ab4b76c11795e9dbe0a079ca73a90740f1e40c328bde6b1d7f3b2ef1cc36b344b8676dcd1cb2fee42b9de55722fd533fd597ec9f976ae0ebc2aeb8f6fd764504552f8a171ba51a7502883434f6107174d59dd6668d70892e87f9546a04c578f07757f28d63f47d7d2e1126c2ed5bc0d36e33fb9786a81220ef68f64f0336933b216dde6ff3458894671efe8957ad31614c85a5ca20f5f64dbb2ffc598c7ab3cda560fae27a54ad0a6704148addfe40a0236366d986c00c799a2231b76a9b214d52dda934045d0a65ba04943518004ee18775c0a4620e6ae43ff332f80fab8be34ef92e28ac9aa871bb3a9d8c1f8096a3de8343bdaa4677c21330503fe8dabb24b9c4d6892366c66db4f14e70e8577b7088ee78a7e89a088f0fcf456b96f0a768f68d1d8b314a996d7c84655230f915627cfb5492e2291db40b7c1a9e62eb4a8ce54a4b0346c52c8e73f60575b32c91b965d92549f46d6d005aa5dd5731aca9a1c66901a2bea58f89cf890d23db76ec80dcddfbb86fffb42fa97f35b00f7397c0d5a694cd2f07d96ab191756b7f8348a0baec8faf99436c5cddde0ed82e8458f2910d48e33264ce1a54bbf717199bf270052d10c0af414a54b45dc629579d455cf9978aa25099c8bd012d3355f57d6e0330fbc4d5678587e24022634179bee4998acacfb318d725e9538c90f8f072e2f7491d75f218544a8bb7a6fa4ea9dcb433dcc31a34c508c077646de6091242547bd7ac73928613e51883ce700299c0d9262053f40c28d9ee8efd9059fb4196212caa496521e3608c289a1d0407e7275a262a843319a65e54cf09fbc53f3b5bba6f3895989349be05e127d305ecf779631b71fe1a5bb21b5362f2344bf4252b259411156534a39dbf8e9b4e6bfdedda463988c6c257e4b27b3047237af6a3",
      "starterCode": "const acceptProb = Number(Math.min(1, p[draftIdx] / q[draftIdx]).toFixed(3));\nconst residual = p.map(v => Number(v.toFixed(3)));\nreturn { acceptProb, residual };",
      "argNames": [
        "p",
        "q",
        "draftIdx"
      ],
      "sampleArgs": [
        [
          0.2,
          0.5,
          0.3
        ],
        [
          0.8,
          0.1,
          0.1
        ],
        0
      ],
      "diagramKind": "speculative_rejection_residual",
      "initialDiagramState": {
        "tone": "bad",
        "headline": "RAW-p FALLBACK: Tok 0 Drifts to 0.32",
        "bars": [
          {
            "label": "Target p(0)",
            "value": "0.200 exact",
            "ratio": 0.2,
            "tone": "ok"
          },
          {
            "label": "Raw-p Reject",
            "value": "0.320 (biased!)",
            "ratio": 0.32,
            "tone": "bad"
          }
        ],
        "subline": "Raw p double-counts over-drafted token 0."
      },
      "invariantLabel": "Effective Latency, Verifier Distribution Drift & Safety Violations",
      "stops": [
        {
          "label": "Sequential 70B Verifier Only",
          "invariant_value": "Latency = 28.0 ms/step · Distribution drift = 0.000 · Unsafe actions = 0",
          "diagram_state": {
            "tone": "warn",
            "headline": "SEQUENTIAL 70B: 28.0 ms / Step",
            "bars": [
              {
                "label": "Mean Latency",
                "value": "28.0 ms (1.0x)",
                "ratio": 1.0,
                "tone": "bad"
              },
              {
                "label": "Safety & Exact",
                "value": "0 drift · 0 unsafe",
                "ratio": 1.0,
                "tone": "ok"
              }
            ],
            "subline": "Streams full 70B weights per single token."
          }
        },
        {
          "label": "Lossless Speculative K=4 Draft+Verify",
          "invariant_value": "Latency = 9.1 ms/tok (3.1x faster!) · Distribution drift = 0.000 · Bonus token free on full accept",
          "diagram_state": {
            "tone": "ok",
            "headline": "SPECULATIVE K=4: 9.1 ms/tok, 0 Drift",
            "bars": [
              {
                "label": "Mean Latency",
                "value": "9.1 ms (3.1x)",
                "ratio": 0.33,
                "tone": "ok"
              },
              {
                "label": "Safety & Exact",
                "value": "0 drift · 0 unsafe",
                "ratio": 1.0,
                "tone": "ok"
              }
            ],
            "subline": "1 batch-4 verifier pass checks 4 drafts."
          }
        },
        {
          "label": "<0.2ms Guarded Micro-Specialist + Speculative Fallback",
          "invariant_value": "Latency = 3.3 ms blended (8.5x faster!) · Specialist = 14.8 KB / 0.14 ms · 0 unsafe · 0.000 LLM drift",
          "diagram_state": {
            "tone": "ok",
            "headline": "<0.2ms GUARD + SPECULATIVE: 3.3 ms",
            "bars": [
              {
                "label": "Mean Latency",
                "value": "3.3 ms (8.5x)",
                "ratio": 0.12,
                "tone": "ok"
              },
              {
                "label": "Safety & Exact",
                "value": "0 drift · 0 unsafe",
                "ratio": 1.0,
                "tone": "ok"
              }
            ],
            "subline": "14.8 KB guarded fast path + K=4 fallback."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ch5-speculative-specialist-routing:q0",
          "salt": "94bf571da6be36c4341462165ea03b12",
          "optionCount": 3,
          "expectedHash": "51271f8a0d69a853313f075860300b7a2908f93b464442cfbd822c6b480d14d5",
          "sealed": "5c8bacea26976e93bd4551726610078cbcb70364eb708afec117d672dfa4c051dc48fb6d85315031242634bdd10b67e8f87f7bf3f571ff3fc6fcd17d1e5e07fdce36dcd6c6a7939bbdcbb84c4a78067d8b97521ccf0ac45fa228c7720467b40daf4e154fe337be547534f1b99c784f0262736ffe806065535a4f37933afc60138db42dfa7b550737260a1d97cf5e98b2cefbc29980c245c038b14117fb13ecbbf0b62d0829ef83dce87aeab9f4f5b984c16b195ec64bdf3fcb87bbbbdb8eda1c885ecc09240cbbfd30031cacab62459136ccf2b3031dbbd50537d1916623ae29d667ea631db62636f77ba3e266afc81d5ce922eaa03bf7a324e87fe32f3e4fbaa5f620edb5b510f0af6b8ecbf34b8f8e2f614116b8af90ae2ebe174a61df32bbbaf00f615235375c1826edef0a5c94921838884507d416696fd546b7e766afa58d5e3e165dd0e0101b7d03974b1be94adb12632e5a9359b6c407c119c2203b0c83ed5bae5a8051732b13373b4ee3c14ea3ff2a4ad8fa3e86411189baf56ef1dfc90e72d3b5a34692456e2c4af6d3aa4d79bc76dc1072ff4b329926"
        },
        {
          "qkey": "ch5-speculative-specialist-routing:q1",
          "salt": "97d8d2050f94927eb67aae9be621b161",
          "optionCount": 3,
          "expectedHash": "c94ca4375f2e3217b507190ccc1cbd144731ebeab0d8f350bebf7795a8878bc8",
          "sealed": "ed3b09fc8f2a32d55f64866dbb18412732d67991ea582d635c9c908ce667d65550c99e57cc3866889d811dfcff968bb018ef5bf46c207fa4de2411104ba2040b4d32935cc075f778dcfd5df92e286775a1b94526bdc15befd9fa61c16d6d6df2cd001c475f32bb10f614f51fdd33c70c097c191d445f5beb3f7e3692bfb97ae5c5911175183a63708d59cdec61225afe60e51401bfcdad843467ddc687bbe30ef5ba2ca9cc9d364b7e189092435431ccd731b330ff45fc246ce15e45cb5beddf71b1ef33064ca7554253285501ecd04caa7a3764e08b1a895134a2abb865f4c8c513888bb9f6b4ca6dcd1fbab78b65042845ba41cde8d2141145b8249ae63ff49acc9ebdbc32e6393d1e13bcce96f76725b434a7c0b1fdbe90947211cef10f15ba0f571ad34657dbd1c74f4e727abd8fbc3d2b313d5a8fd076b2f3d45d8f8db1860290d16bd7b2aa73406c8e32e9ed4aec5a5a78da6f74d0d7c38753ab553fb3b13753811cb31af4c42ac41410b9ef640893a4379a2b0750cfbf5e42f3f8b8fac20912e15129039b"
        },
        {
          "qkey": "ch5-speculative-specialist-routing:q2",
          "salt": "6d788caab7192b7ac460612ca8f835e7",
          "optionCount": 3,
          "expectedHash": "231e19b0644b0418e474b232fb89d3214fef8b2c23960771bef2566f3017153a",
          "sealed": "e386625f8ae1a6ab2f0b006c072255401b2fcab6145ff3ad44bf086000baf9d688111a2ca3be7c6ca197bc45a4b75402fab87bfc08bf59890d0f7814b7d6b21ebf59ce472c0c6484fc1c838fb822426c33993b83f3f34399c788c1c40e086116bf3f47e4b2ee9464fc6f23af9d991e0818e5497f7139ee2252df81d517dce804cfccdaa4660404d522c0e3a1da254a16755bca1826994245db8215fa9fbfe73df233084e38c3dd847b3c4eccd78f3c6593c7a21c2a08e64d63a27b8054fd597e52bc0c73a20b437769f48a24b02ac00f0ad43070b96b91f1ef7307523970dec705c48e4cb274ca6ebc9bc358bb6256b4981e224ff564dcd235f1509e22e5f28f12d2037142f9b3a3836da95d3c3201ec20979e18b60aa60b5753b4be75f8eaf4cde20ee557f0f0984bd5859b6e49e49abee21a5899b6d5a28e9b62eb974305d2ddab3bda0388b9e982e884acf3ff4021c8f92a83449577dd8d3f9b8d4ba0fe0b64f5e1072ca83e95edad42c83f25289c0bbb5f80fbdcd664f8caca238ad9bed54a3031b6f95e32b1135de9f33ebdc885780a664fab27ebf95b31aac765c276e57c71e557cac7c731a233d2520d4746884f99c005814354a631d0035c08f498ae7a426c2ed2ed6cc03cb9cb9f705dc25203d92f076ddf6089b9d502777f0c2ae51b79e2e1803cb3a60f6b65d14f0f5426409ff4f2d5dcd88b3aac0c14e895c5945a341e6684b0592929c9a3d405b2479bc6d9254d8b2435c1"
        }
      ],
      "rcSalt": "05608d8ce968dcdf9901d08cd01929e0",
      "rcSealed": "d6d5876119f3ac1c69b810de823f10e333be8ceabfc42f0e50537ecbc3a1c8c800f6d09700b56151d0dacb472019996bc486278e71f80a592bc18dcb1753f280588f1bf6f4b6b8cc2b366008f1f7bea44b124424c907be09dd409ae5ab9c1b5b44d495d56724cc8e8fe1e033d5821f246ac28a6ccc4dcb223e3b3b86c0bdcff98f12de9bc7c360cb9dde6471f5054cc2d7387784627d659cf1d797fff6731df73eb84c15424a3fcdd9eb94ff6fbdd1b587637a794ee219ebc39e6cbbddfae68b0caaca297c69cdd5d91fbd8bf24a8404c522f193a69afce47a7face23cb62c02b7d2d606"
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
