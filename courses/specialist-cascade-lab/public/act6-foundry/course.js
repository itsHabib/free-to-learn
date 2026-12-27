(function () {
  'use strict';

  const CONFIG = {
  "courseId": "specialist-workshop-act6",
  "chapters": [
    {
      "id": "m22-regime-xray",
      "title": "Stage 1: 5-Regime Bottleneck X-Ray — Why Retraining Fails on a Missing Column",
      "predKey": "m22-regime-xray:pred",
      "predSalt": "74dacba1c06cd32db3aea1068af29ffa",
      "predOptionCount": 3,
      "predExpectedHash": "5304540f8404a936a451b9a80bce417a0ca54ba7bf8ca3f12730eba25aa869c2",
      "predSealed": "0fd762dc007c5f93e483c657ed3b24d263049c8a0a548d9a24bb21f371bccd8c5c63eb6b6693e4f005a478d426b3f0b3dd5c08b2c89b90a32908256ca59a481834f643ad9788ba379562cb58ca84c4c6c3078a321a510e9cc69a9ba69cf296735589e09d6e964984b935a252ac8c076023a47a146e03cfd02a128d685786dd2c68fb24ae23d14ae68bb110737b9c78cced1467844d25181609aa699b88a761e555bfeefda7261f1bd3c702b9b2fc83443e291e443b139814e39d3f0e668d6de6fb8b6ed8d4756b9f91ecde388c6f41e53ff9c828e083b59d0ae404b738bab73059e5d90b4933754dda87ee54290c97e2773fc2aa1d08ecd7f9014bf885a095173731738fd7e6e617b75199730343b9393cecc51426c971a6e8037d01bff7a9da6c02a4e2a9f416017ff0055d84d7cb19b14f8c8751c1f4ab1185b3fd31b1801cc77b460e5daea6fec3e61d528550b5f84ac07abc07600d00a2c2e56a6a6cc3b3e48c94198212c20d5929b98e18a13f7c69180b467472bddb34f5d4f390fa87b7064b1210646cd9ad0112c1a069d803551183165619477fdee5f1056c869f21c2697def453551cb133e5b0bc37c9d8be85d80fe8b45dc2a5074c23647d43cb9abfe9132f19230fefec90c19a2e31c122b415c9ff67dea7b534dc86b01bf2903bf060f9943936dac9c94a4c0caceccbec2e0330d106604696d0031d94eb79d6728589414a7c8bf743c405e2fe98a2e122d447f90fa2c4c9577cd343490b6285ad5b6fea4080fef4bc25d8578877287e0f279db8d0ac9a800e79eeb8da6bf019affff2d8465dbf9c12e29e78f05bb69a0247d6af7a7a5a02a026d1acc9ad3eb9c5ec5ec2f3d1b8ecfcff0ce67672597d8a093b7c84fa74b9485eaa70a992230ea5a76fb936e1db854f3dc96d5deac2a7e0672a094451ded3c45cffab1afc7ad23cebf2e3c55ebadea4e93857f081af16d59519598242e93fab2ef449d4163875471dbcc63b0d0627645186cc2f25efe40ae090c4c4bc7f6ba43357193df3cba2ecb01b9ef204df74cc9c8bf77f5cafcecebb7d532a2f4db5d8b066f7f8054eac0e1cf6d75847c0536e7b5c5d90c39c9eb32899842ab85c7ff18325afe54907b8b8377e0df0130f8f782a79a9e5c559081e82846df0b4a9d5b94ae4426d6d857d99274ce80a8d900d9dd870e2d62befd4d3302bf411cdef61effad04f4bcf8aced7192320a6680131e437909a9496f0bffa20438db6ae87777eee6099f9eed8fb9f75354bc796dc852ae5562cd0b68c2501354dfac729d062fd3d3038a657b07539376b9750e5a9a3c25dc04db1abc26695377b176380fde3901ace774f36cfebbca09af1a010ae251de16bd4ba96eb4bf2bf414f5c884acee68a5bce1ba2a299ae02218973792b71db71cb7d3017e7e8aebf10c61832398b4bb37a45b366440fecfbb7bb85574888d8ad961d6b6e3443ea96473fe586def3f5c6703445e117ce150ce69321e72cb02be382dd5f48b5072a791f5a654852d467bc5078b05c7b1f01c88f2ee346301c6e8efb2f4643f4db6871048107a2060421ed4ebe789f45de55c5cc6b8f9fa6d04b6fbb2b8b1be899d6d61b614f9b35c0344289cf06fcbd1ac8bff674508e11fab0cbe0c1167b19c8b5ec5fc9f65e10a1d244395f36c25f4498e4ecea0e0e40a9f96a2793aa1d2b28a10d69aba27e2cebe757d76882ed9b80a5e2a1b2d3651473a90244c12a1f3e5bdfba42e8adf277abb3141992b7d58f451da38f63f082d88d62cd81cc44fa057dc7ee2ef86136d94f8036b5ec1b5835000b044faf522e31235947d668c06f020",
      "starterCode": "if (slice.trainCount < 25) return 'TAIL_UNCOVERED';\nreturn 'CAPACITY_POST_TRAIN';",
      "argNames": [
        "slice"
      ],
      "sampleArgs": [
        {
          "illegalRate": 0,
          "twinClashRate": 0.48,
          "eceDrift": 0.03,
          "trainCount": 900
        }
      ],
      "diagramKind": "regime_xray",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "INPUT SLICE: illegal=0, twinClash=0.48, n=900",
        "bars": [
          {
            "label": "Illegal Picks",
            "value": "0% breaches",
            "ratio": 0.04,
            "tone": "ok"
          },
          {
            "label": "Identical Twins",
            "value": "48% row clashes",
            "ratio": 0.92,
            "tone": "bad"
          },
          {
            "label": "Sample Support",
            "value": "900 group rows",
            "ratio": 0.85,
            "tone": "ok"
          }
        ],
        "subline": "Compare starter's 2-line diagnosis against the 5-regime waterfall."
      },
      "invariantLabel": "X-Ray Verdict & Required Fix",
      "stops": [
        {
          "label": "Checkout Overload (19% Illegal)",
          "invariant_value": "GUARD_STARVED -> Add Tier-0 pre-guard before scoring (0 training steps)",
          "diagram_state": {
            "tone": "bad",
            "headline": "REGIME 1: GUARD_STARVED (19% Rule Breaches)",
            "bars": [
              {
                "label": "Illegal Picks",
                "value": "19% breaches",
                "ratio": 0.65,
                "tone": "bad"
              },
              {
                "label": "Twin Aliasing",
                "value": "2% clashes",
                "ratio": 0.06,
                "tone": "ok"
              },
              {
                "label": "Fix: Pre-Guard",
                "value": "Breaches -> 0% instantly",
                "ratio": 1.0,
                "tone": "ok"
              }
            ],
            "subline": "Never ask learned weights to approximate a hard safety law."
          }
        },
        {
          "label": "Blind Queue Spike (48% Twin Clash)",
          "invariant_value": "FEATURE_ALIASED -> Information ceiling; log payload-size skew column",
          "diagram_state": {
            "tone": "warn",
            "headline": "REGIME 2: FEATURE_ALIASED (48% Identical Twins)",
            "bars": [
              {
                "label": "Illegal Picks",
                "value": "0% breaches",
                "ratio": 0.03,
                "tone": "ok"
              },
              {
                "label": "Twin Aliasing",
                "value": "48% clashes",
                "ratio": 0.92,
                "tone": "bad"
              },
              {
                "label": "Model Ceiling",
                "value": "Capped near coin-flip",
                "ratio": 0.52,
                "tone": "warn"
              }
            ],
            "subline": "Flash crowds and scheduled batch jobs look identical until payload skew is logged."
          }
        },
        {
          "label": "Curved Clearance Cliff (Clean Logs)",
          "invariant_value": "CAPACITY_POST_TRAIN -> 0% breaches, 3% clash, 900 rows: ready for Stage 2 GRPO!",
          "diagram_state": {
            "tone": "ok",
            "headline": "REGIME 5: CAPACITY_POST_TRAIN (Green Light!)",
            "bars": [
              {
                "label": "Illegal Picks",
                "value": "0% breaches",
                "ratio": 0.03,
                "tone": "ok"
              },
              {
                "label": "Twin Aliasing",
                "value": "3% clashes",
                "ratio": 0.08,
                "tone": "ok"
              },
              {
                "label": "Post-Train Gain",
                "value": "+16.4% verified lift",
                "ratio": 0.9,
                "tone": "ok"
              }
            ],
            "subline": "Signals separate cleanly—counterfactual post-training will pay off."
          }
        }
      ],
      "questions": [
        {
          "qkey": "m22-regime-xray:q0",
          "salt": "176ebc2b118af14cfd44354fe5be5c94",
          "optionCount": 3,
          "expectedHash": "91facc0adacfb7c5d3f78b3f0df6177e02c67b114411946a2b252564ba80ca3f",
          "sealed": "4618036a06e78fe7921bdb90823e61f68c68c553988797dc4ca7cd687ebc91c4feb908cb0f4e7702b5100d0958c7031748f66bbe895c8e36492fe7f28681fa0edd1769d4ca79009513012747ab5e733f3d152fa2f268730c81e9d2c128eac618eeec6b90f8411e3b56b068a442ac0cfc30bef230326ef7f29caf19aac082d737cab739bc105defaf89e7b5d96647f83c863d7b90d4acd2a1a6b8afe2c0f4b347df891a198debb34f7c2c8f5f6253fe8a1b66d7247d43f351714d4236b4d1f9808a64fcf127b80afbff9a6d4786d57df743134b3f51073e24d0c2361dcb05e6432fa87f24b733a74c0b2f69cdae4bf18df2f2240dd21dee75bc9522313f4f3f80da67e5e08c2b9a5033e0fc25845e03853e4bc8b3d035cfd65e8517c7e482b4b1c82a68b9d66776201ef5e88db6d931e36a592d0f75c02e5e68673b52af9bda6d62"
        },
        {
          "qkey": "m22-regime-xray:q1",
          "salt": "9cb855e6c2deb46e347e2429c7467a91",
          "optionCount": 3,
          "expectedHash": "da22a42f0986996661bb06e7dd5de709a62aec15c9575e31fca792362d0d48f8",
          "sealed": "fa1cd926fba2a833f277b8685d07482353060bf2a564145d438562bd74a73ebf5594da34f2b8f7163b684b1438be788ca6d2323ab10deefa8c6a13a3788e927d3b97f129ab40a5d8610631cb207ac90fbffd62f22196a7b8453988f9670a53eefe6bc0bcd9a202fc9b5e7afec33bb1062eadb198f9e0238683a61c8deec9b7beb522dc457e25e754af6be870ac77ff3335361eabc5fff9082aec8f713108325f2b8081527455aba8af778722ee6a33a172a21e168c1120e9b436f10a0d15a34392285c5d84c9eb5e6aae34d01c6853d05f4c7109229a62c5783a09b784c30d333d66214db0feddabf7fcee1de5ffc3e425094533f43fb23465bfe2535899f7c0779485dbceb8486e136330a73d96a0734925af8ad8d6dd0300d42bfd11a4c755aa47d415bd90c54065c0cb6d18a60ec6f001d3439aff1e7cc002202ff0aeadd68b194b9d5140eb440a749a98ace054547c8dda5297d9aac59701cc9036dced79e25e9f"
        },
        {
          "qkey": "m22-regime-xray:q2",
          "salt": "bbd2e924113d7625349138594e24772d",
          "optionCount": 3,
          "expectedHash": "70b53b3c2ee8e0d6bb1da854e33aa4e51befc82329a8db64d38700a8ce0c07b9",
          "sealed": "57dcc7167901f94ed146a1760d14dd3bef4f103a2ab7f13243f0ec66f58a555c038d9d1fc0e2204bdc337eba8791343093cdc05a545d864670399eb6b3ac768d75d051cb0a2c7863c5a7f111e14b3fd061c9841e178c036db0d9dec591a549eec8585428c37844e5357fc2d6e4273111ec6116a329b2024078236c2cf503ad9ed68f4130c9ab3ce43b425cc270521866f031cf0155829226e9498233a0ee93fccc346efe170ce8a79a418b58b1a8a486e500deb25dd02ab6398891174a6bb6e5c53f4f864441447ad31dfc550f591d170e21568a512775f7bb527ed3643569cd827773af07d21381e24ff07c301f9f70cff6f9792dd8c0ea954f108d03d4983fed022f331e49547e8af9d6d39ebf70312d7701ecdf194270ad0e3a65572c1f14be7f2af536aa0eb4289534f6ee064e5b50c264c26838f47b09c1e345357c4d336459dab56b18ad42d0286d"
        }
      ],
      "rcSalt": "c43ace4ad25a1178126cc9d5e231aed7",
      "rcSealed": "d976e81560f6cce59eaa18ed20c86ce565c966ad00d92f967f7169bafe3b70f585bab2ed510acd638759babe0aa6f8140c50f79781e3b512041a78f2acd1edb8478dced0402c8ead01073cb77aee331a404a16ff6d4736aa07e39b4d24cd3065c2f1b2a488afd63e47c5c646b1322857c812f4f58e098270c9c904e029e8ea3f95e59aa400ea4287b9c5ab026c9b695d3218763ac0925c1a"
    },
    {
      "id": "m23-quarantined-grpo",
      "title": "Stage 2: Deceptive Hard-Negative Mining vs. Quarantined GRPO Noise",
      "predKey": "m23-quarantined-grpo:pred",
      "predSalt": "4ab1a36e5d6de702d8394325ad79e1eb",
      "predOptionCount": 3,
      "predExpectedHash": "81c4b55a7050027fc29675729d314747a169c7a8d5c9b71d7432ed330da4d063",
      "predSealed": "21c6b20cc6112faab54c8e3b7d5e9a9d73366285e7bb7ab18111f4edde97938fc62704e3a7d853bfa77c2e585dcac7e38cdfd06efeadd3179b79fccaffcd73bf57f90f32a0d301c13dba5574c9d8e347658211952f30daaf196252e6ef45d132146d39ce06d7323fc88f04496bf9cf5204477af575b956b69edea6dcea90c87e78a74f500e02a0512babc7239756e5baee850fc2a07859847a6dda904085c7a177ec198d76caf7093644394e7ec4d0510f61779d00c48b4f8eb12a88334d5d6a2ac09c88e59d5aaf1f106105e0bac3b120545fab1b196bd854d80f016dcd535947bd836e7026abfcbf3a07c2d4fb701fcadfe1f55f0980dbe0ffbc9bae2e827dff4535f2bffb60ecda1dbf9fdc7ce66b8e9f22fc928bbb4891f40cc841205d8feae35964d8101647c0a69d86f6625782951992f89e00810e2561bb2037815917f6bce15abd5e14a7d945a88b9d7b2b7a56f36b0a3b8276a6eb0f9717be5002e737816fd324d3cb99b8c37b7c6cdc97878978378c34130be4ef2d8b94d4fc6c5551da871d59b80e2896695b0ac46d064637dff7d64b03e3c322d8267d263fe45c9fc52cf9607c40785eb8218267f5fcf7e3cd8e34a2f5e25a2dc2ed7891ddb39068b83b7fe6a8ca4f58bd0144956ceda90e029a7b788ae5a0aa64939a75b9c19103832cbc9519f838766b262dee6f012880d146f7deabda6924f192345e8a82059412fa8349719e46853e8fa17b9699f15632dad71c980b973bd07fa821bd637f2892643e48ddf4af95c77395896de2a95c011004f8c2ec8457936c3ad5157be21f72db722efd795ec1be92933e7a66b7d1f8b976480d74d0897e0bc24c54ed58531102649f41e73326837acace7f4da1fcfa2bf4ed68c4fd804c99f522f87cc654e0f8feec5df9845d75814c2827a3fa14132105626a5a78f6262a058f81a07aa2edb516a733f8d1873276daa0da19e6cd01f86ed5673e6630ec790f3ae1fa31380ec830e5a5c54116c9e8acc8c8bfbf71187105d9ff6253542982a45ae538b565fff97523bf1b6957c1f5950dd3db1804decd09fe7f3a6667e94b56d0b67b4c9cd3eb765a91cbcc7c07e2ca1e11aa1a3f431415f0795fba1bb45afaa9729fca87fb97456d467127af5163f50bdcf8b38364bc9db4ac7db7793fffa3b8ee48a5ef287e3878115ae347cfd9ad6432af7e95d5342de442ba8cd67d935034f80132904751ebb1ca0745443baed7c51da532b6eb3367068a5b5f41759e0a554b5faa0367510d4ab3fb0e1a8a2e8a285197a7a8c9cba1f4b23c324bf23a92182dfe96e27717c6fd82b1d9c5b0717298ef9e8c99b931c653e4a6fafa98da3e7ee9",
      "starterCode": "return candidates\n  .filter(c => !c.verified)\n  .map(c => c.id);",
      "argNames": [
        "candidates",
        "winnerScore"
      ],
      "sampleArgs": [
        [
          {
            "id": "easy_bad",
            "verified": false,
            "envNoise": false,
            "oldScore": 0.12
          },
          {
            "id": "noisy_glitch",
            "verified": false,
            "envNoise": true,
            "oldScore": 0.88
          },
          {
            "id": "cliff_trap",
            "verified": false,
            "envNoise": false,
            "oldScore": 0.91
          },
          {
            "id": "clean_repair",
            "verified": true,
            "envNoise": false,
            "oldScore": 0.74
          }
        ],
        0.74
      ],
      "diagramKind": "grpo_quarantine",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "ROLLOUT GROUP b-209 (Winner oldScore = 0.74)",
        "nodes": [
          {
            "title": "easy_bad (0.12)",
            "detail": "verified=false, noise=false",
            "tone": "ok"
          },
          {
            "title": "noisy_glitch (0.88)",
            "detail": "verified=false, noise=TRUE",
            "tone": "bad"
          },
          {
            "title": "cliff_trap (0.91)",
            "detail": "verified=false, noise=false",
            "tone": "warn"
          },
          {
            "title": "clean_repair (0.74)",
            "detail": "verified=TRUE, noise=false",
            "tone": "ok"
          }
        ],
        "subline": "Predict which candidate IDs starter keeps vs. deceptive hard-negative mining."
      },
      "invariantLabel": "Holdout Cliff Error & Stability",
      "stops": [
        {
          "label": "All Failures (Unquarantined)",
          "invariant_value": "Holdout cliff error = 14.2% · 31% pairs corrupted by transient noise",
          "diagram_state": {
            "tone": "bad",
            "headline": "UNQUARANTINED: 14.2% Cliff Error",
            "bars": [
              {
                "label": "Cliff Error",
                "value": "14.2%",
                "ratio": 0.71,
                "tone": "bad"
              },
              {
                "label": "Gradient Purity",
                "value": "69% clean",
                "ratio": 0.69,
                "tone": "warn"
              }
            ],
            "subline": "Within-group z-score normalization amplifies transient timeout penalties."
          }
        },
        {
          "label": "Quarantine Noise Only",
          "invariant_value": "Holdout cliff error = 7.5% · Easy negatives dilute boundary sharpness",
          "diagram_state": {
            "tone": "warn",
            "headline": "NOISE QUARANTINED (Easy + Hard Mix): 7.5%",
            "bars": [
              {
                "label": "Cliff Error",
                "value": "7.5%",
                "ratio": 0.38,
                "tone": "warn"
              },
              {
                "label": "Gradient Purity",
                "value": "100% clean",
                "ratio": 1.0,
                "tone": "ok"
              }
            ],
            "subline": "Clean labels, but 80% of pairs are obvious failures already scored < 0.2."
          }
        },
        {
          "label": "Quarantined + Deceptive Hard Negs",
          "invariant_value": "Holdout cliff error = 1.8% · 100% budget focused on score inversions!",
          "diagram_state": {
            "tone": "ok",
            "headline": "DECEPTIVE HARD NEGS ONLY: 1.8% Cliff Error",
            "bars": [
              {
                "label": "Cliff Error",
                "value": "1.8%",
                "ratio": 0.09,
                "tone": "ok"
              },
              {
                "label": "Inversions Fixed",
                "value": "94% repaired",
                "ratio": 0.94,
                "tone": "ok"
              }
            ],
            "subline": "Every step repairs a real case where a bad route outscored a valid route."
          }
        }
      ],
      "questions": [
        {
          "qkey": "m23-quarantined-grpo:q0",
          "salt": "6c5c1dd846acd1e132321a1b1fe2b9a2",
          "optionCount": 3,
          "expectedHash": "ae110ea7087a6f34444f576b73f09d0b08c8959a88a6d5c3d59260124c9aa9d0",
          "sealed": "e3211efa4a53da80afa6421943e90f2ca61fc847b19f595a0b3ee87e5825de5b4bfe01e0427543d74a420b245ee950ba7ffe8b02680a8b2b997ab7b836bae39d547938db8cdead0d9c48f3358b6f89c0b52d5903410eb9ae1890e4a136ec668b467cd12f17498d17cad7b9cc4829c8084aa06fd7609ee17e5b8c0310d96cedcfe16c82ac33956f0ad16d07476ab5cf979370fa2814cd75f87e87e35f9718b9a3f800ee824e9202c1b7d063c9e91994d6eca36ba70be68154d8e309ae4745c6db2cbe873ff828c9dda36651cfbe5a82f7aac47c6cf0aea690ce9b0ecb3a77ac9430f64b0cc07ac282d5d66b23620c04d38b5967703172f1fd267115fe1f0ee4087443980233f2285f9d90e83c752ecfbb85a3a40e1abe9efbb8a85902c16abeed4cc79b1453a48be7fd5a2eb7829ddf4c25cf58a3671511f7742feba0f3a380a7c9554be04281b3e70d971696e969e0d6a552034f10917c776066762436ae4cfc4bce4bb6039e7ddc97"
        },
        {
          "qkey": "m23-quarantined-grpo:q1",
          "salt": "13f9a7e81f28577bd7c8345478c21fd2",
          "optionCount": 3,
          "expectedHash": "8f807fb88aa57dfb1377c6df683371b190079e73e789e89b6dea18d0b8ba1f8c",
          "sealed": "97b288f1fe80ee927cd1d7bf0317b5a0f4213619879f288ff2618e0427470947a3d53da0a319daa1585ba152eea4f90634d89c6d1874273b3819f7a893beb625d5f6f34d5ada1e18b98765c3ffccb9609e4c0da673d1811bb5cf9354a2a865ee0bbfb063bbbe10104c4d0535fb8f1d4b3a55c6c55728ed252c8d41a2b6c6ddeca7135d7c4ccdd7270d0af56b4329e949a0f939d711f35dae71cd9bb942a2d994768d4a0d222a4639a0c2d7a9a09c04f668acfea290e343bbbe61929420fde85356ca2f42931137968bf1212eebeeeeb284c45b85ae5cbf4bb4f048f0741aa4d421ced9c5db6b6ecdd1e46770b400b6f55b222152ecdc6807a0b7b238f575be78bcac7b3a1ab00a59f51dabac34bea32e57b9d045386cb735824f484f5b8fabb96749752684a8d48b2e27d68e1e734dc28860f712e631a632f340bed2c6677be0deffbe8b418da1825e910b1e10b56daedfe3376e3ecaebc014331cdec15d6fb7654729fd6ac109dc167e13d83efca8d1e9d8576e8dcba9071e78b845"
        },
        {
          "qkey": "m23-quarantined-grpo:q2",
          "salt": "61f37bb060747261642f4ba2b1005e02",
          "optionCount": 3,
          "expectedHash": "031bc850a2d3a719b3d7b6b69aefd84aafd3504cdcb5193860410c5b6e0039fc",
          "sealed": "dbc227f5a7a295fcee03e7c09a5098c0ee7a536be31fd194670fb6798d5e2ecae80d6f52f8fd5276bc2c262e2721c242a1501c28ce318f1a72f99a9f5f625dc9078aff7762663d38234d6ee7bf3e0a16be3807b76595945be90c02f9ca526a3d12cff5413d3bf889179425adb833e4c95e0b3a6e15819091b398b5915ee5c249810b2da0e0a8954807383cea63587f5c59b230a310e7354976ff9a4a41bc80eea7498b23715a14daff3028a569e7ec5c2c6c7e55255c8b8779992df6eb8a79c14b3ee26ddcb8a50e5ac6b2b5c77862a0b12c9250b097728f2addc730fdce35f5197b0f7b4811b444acfc7ec35b354934f4d626f84f0e65c0e165e4c4dde1c077c4f902c40fc42820ef962bfa8347ee1092b451ba4618308413cefe277513524ea2bf7a5217d839cd06b59a83140dace360e561d074e64a6789fb3f9e335050b962c02a8a0734efe98fe508dc2beaa0ff43757ea02452246af22778ef96ac3e91b05b30674a4d58b3fc8da4c686d1df"
        }
      ],
      "rcSalt": "5148c0f461173e1b356c07cc502864ac",
      "rcSealed": "4719f24e13066fbf5183850537ed05425b41559388554491301b09a46deb1f23a310a05fbcd6954401a6676fbfcb03f874a4d8e28b7cb0906d06b96543919761e1712fc7ad296827262031c112d0ad6f1b71c3b0698a1c36a4abd95ada096afcf91a753357b8b8d34514f7b85b501e2b8b95e9cf46faa8f17c8369bbfb84c1006c31473de5423c5df9faec1bbdb8226e4678781a5b16671eb1125241f9262a09a25b36cd7ed43a1fb8a94557b1eaff4e3e"
    },
    {
      "id": "m24-zero-forgetting-replay",
      "title": "Stage 3: Zero-Forgetting Replay Anchors — Fixing New Slices Without Breaking Old Ones",
      "predKey": "m24-zero-forgetting-replay:pred",
      "predSalt": "aa138f10c6667cef521f3b731bd37ee7",
      "predOptionCount": 3,
      "predExpectedHash": "0a0ff42c34db32620eb997c43a85c5583fa6db751077f28c7f1086c2150299df",
      "predSealed": "d7e462beeb14aa94f1f5a3836bc7fbedec5a48c81c3476167605eb0e982bac2f5d744bf2a8c18ab7f2642adcc7c678ab1db55077eb86b2d91e643ce612fad49f97075f8a360a1a65ef0532c55cef8ef4fbf301c6e360df63bc7b73c5174c88f5cc2bd55fe0260a80c2a95fde94c7e2962dc8fe8f217157c66f6540dc19daf18729a86625ce550b8092f0314f952946a4234352b021a97e82a52ad60f3bd2dfa3f6859b8bb148628eaa3e8d1134e1084dff86ab33d723a93c2f091c9de121ac0af81390617e39a90d25fa950e844fabb5207c73e66ec5a66be96863e0fc85455b7cb7083528ff9075d67a33e395a6d1715b5da855794732b7f0c2f327266a6c1a335c8b91bd463f5ec82e03da2556ad8a3ed82ccbbfe2b5a562410dfd1c2595b5dce2f0719ae002e1e79c5fa65036dcea163bf04d0871a3193217f14fda8418b4ee57fdf8548802dbd97afb4f32f96affab3640bbf1a39c328b5aebf22628edd1c0c0e4c54967d1d3ac72b7abc43a7b2a5d349ab99a6c0ccf0eec3f70aa384f5da272a3e27b3d44c709d16fa1f7f8ae27aa369410fbe26007e247cb9f0f6ca64eeec997c65cb9f428d8c048a5a509b5fbc7a4f59e48abe406310a10016948a26efcd264db2a6e530b88a2f91ee7d3420db9497a22053d0854ec6064a6de25de46e4b5ba200d8563e6f0c913a26d2866d75b7168e4f371bf7ff98ce2531401b3c763190546e7d566eeba9e37672965fce3c86d202608f4a2b5f8be301f01ad0776a09f1a115a27d096ddc34f18189409aa8a1d672014386fa9f78e6183acd5f44f20709b1cf50bfdb92ed285d145ac9e061509df25ee856cbc54882765ad2f4577597beb32405d43714ff5abeefccdc5a45a8af25d1383d0da9228faa62b3188e766de9dee358779ea3634a757604d0af61ad01bb0f46a4d9787ceb09f70f3588bad57c3cc2b9783a88061066f12a66e32c9d4c4fec7502cae547603ea9701be0d6efd203d8c0696d4883730549fac8741f1c77e50d1237df1313bd28e9a8f6da6df61c6c1e20fd6d254b0c4580ab0e47cf6b7572facd966cdaab4120e5b0cb8f77ecb0f5c146e346de9e3a67ca835b93af3e226341491b5d1c55b0dddb8855902413fd43c1a3ef959d5dea05555e9e4f6729746b5961cdc0df2464f95e884ccd278caafec7e724d9a8419e7fde9c6c2e50acdd3717434f08ec09b5f6a104eaae3c47dc17a8fdb04ae8e302d4cdfe956b9958334e2aa371732a6b4c5005ada42e38a940c2585d6c3d0faa7147e353e0a4489ea6a90aa46e8ac4a99aeed971b2eaa22253e71440a06e997a5f9ef739fff6492faf55926eaf2fd0e22f6f13fccc2ae935004ca0c2d4fde3015d7291d8707c51b5cada90e4ed3ad37b7a812f767db9bdfb3b5cb37",
      "starterCode": "const avgOld = (champ.steady + champ.cliff) / 2;\nconst avgNew = (chall.steady + chall.cliff) / 2;\nreturn avgNew > avgOld ? 'PROMOTE' : 'KEEP_CHAMPION';",
      "argNames": [
        "champ",
        "chall",
        "tol"
      ],
      "sampleArgs": [
        {
          "steady": 0.96,
          "cliff": 0.78
        },
        {
          "steady": 0.85,
          "cliff": 0.95
        },
        0.005
      ],
      "diagramKind": "replay_retention",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "CANDIDATE CHECK: Steady 96%->85%, Cliff 78%->95%",
        "bars": [
          {
            "label": "Challenger Cliff",
            "value": "95.0% (up from 78%)",
            "ratio": 0.95,
            "tone": "ok"
          },
          {
            "label": "Challenger Steady",
            "value": "85.0% (down from 96%)",
            "ratio": 0.85,
            "tone": "warn"
          }
        ],
        "subline": "Predict what starter's unweighted average returns vs. per-slice retention."
      },
      "invariantLabel": "Retention & Promotion Verdict",
      "stops": [
        {
          "label": "0% Anchors (Hard Negs Only)",
          "invariant_value": "Steady: 85.0% (-11.0%) · Cliff: 95.0% -> REJECT_FORGETTING",
          "diagram_state": {
            "tone": "bad",
            "headline": "0% ANCHORS: Catastrophic Slice Drift",
            "bars": [
              {
                "label": "Steady Retention",
                "value": "85.0% (breach!)",
                "ratio": 0.85,
                "tone": "bad"
              },
              {
                "label": "New Cliff Accuracy",
                "value": "95.0%",
                "ratio": 0.95,
                "tone": "ok"
              }
            ],
            "subline": "Shared internal leaves shift entirely toward edge-case thresholds."
          }
        },
        {
          "label": "10% Anchors (Light Replay)",
          "invariant_value": "Steady: 94.1% (-1.9%) · Cliff: 94.8% -> REJECT_FORGETTING",
          "diagram_state": {
            "tone": "warn",
            "headline": "10% ANCHORS: -1.9% Residual Drift",
            "bars": [
              {
                "label": "Steady Retention",
                "value": "94.1% (-1.9%)",
                "ratio": 0.941,
                "tone": "warn"
              },
              {
                "label": "New Cliff Accuracy",
                "value": "94.8%",
                "ratio": 0.948,
                "tone": "ok"
              }
            ],
            "subline": "Much closer, yet still violates our 0.5% golden retention floor."
          }
        },
        {
          "label": "25% Sealed Golden Anchors",
          "invariant_value": "Steady: 96.2% (+0.2%) · Cliff: 94.5% (+16.5%) -> PROMOTE!",
          "diagram_state": {
            "tone": "ok",
            "headline": "25% GOLDEN ANCHORS: Zero Forgetting + Promote!",
            "bars": [
              {
                "label": "Steady Retention",
                "value": "96.2% (+0.2%)",
                "ratio": 0.962,
                "tone": "ok"
              },
              {
                "label": "New Cliff Accuracy",
                "value": "94.5% (+16.5%)",
                "ratio": 0.945,
                "tone": "ok"
              }
            ],
            "subline": "Every solved historical slice stays pinned while the cliff closes."
          }
        }
      ],
      "questions": [
        {
          "qkey": "m24-zero-forgetting-replay:q0",
          "salt": "7baa3a464868ee702aceb239e3981a06",
          "optionCount": 3,
          "expectedHash": "0f65406e953053d9556b7aac0e90a4de15d60c0aec8d37990c17d902a56a9e51",
          "sealed": "539742879d60db13844ee1ef4c2934a30cd93bddc7247e2962b355165a8aa7fbe0f0a4138a318a86e6c479c0aa8e9a23c782c671e128cd3a0edaa21c1bec017372af4372e1ade0553510df7a1d6c7296a5503928861dcf1a06ab2ae34b120aeebbb7ff73d3cba295e303eb565e7700ed729c68e0657bb2dc7fb70e7be0984c9a8038db35e98706355a4e8e73dc003f4f39e92192e9bb86dbf770e55f38b0ffd75d4689f9b4f62887b0fc4d1ddac2d334b7b0f8830c77ce52ef41122b6928aba50be97698da8a859164cc46757bc279e7a5858b0f70d210fc39d37b30fd9e33d654348d73a1ad6cb7e1a74a263658f451eda40dd9b569d433debe7886fa665c75dc45570f739431c255017fb2acf85d93b6250af8e079266e2bb2ad97ea3459ed63b8d97bb9394d6ed61c5035f92c697a7e16ad5ed37a09bea58ce931df767c1655807ac3615d0940ee2a9272299f14135a52cacf623e52a06d211556d9d9218fc0d8"
        },
        {
          "qkey": "m24-zero-forgetting-replay:q1",
          "salt": "8e4f318e1cea5bb24ca8235d09616d0b",
          "optionCount": 3,
          "expectedHash": "a290a300beaf351ec806ebba55229c98adbb8946f04c2b01be775667eb184779",
          "sealed": "0a7b4097951ae1928e876ac509a5ae01d89e1754c807f4d7c8238558d5db869d841ce98460518749137ed7f4b083cedeee57840f439f6153b019511ff2cd420a1db829d678a465e60823ecd56e884d7ed6851d096233afc62113f2a7394556c3891614fc8e743d84eeddcd8ab49500e43b67eb0c019b20f56417ee9916bffd4b0767e2588c1dea31d457c94f369cc10585c083ad030d6172a3c9b4a5b7d77ff514c0b5c330641ae44161d8438c2f3260c6496cc1f2f46e9cf4ec280949d45630def191a0d8605d26ce221b160f009fbcf16c386e7b94d5eca4ffbbcb23cea2f65e327940eac81b83060fd27fff6578327241b06dd252018e61d506f949f6c9d3ce95579c3f5ed30af882c159eec3c9504bbf6e23c09d4c382bffe30cdca4d8c2c19e9b41e136e33accf5656c56ec728da347f74efa10eeb1b41da00b7ecf95dbb6c5bb6aa54a8ecb2e14f676d2c3df7799c06df4a0a17f6ba6d21192f5cecd27fabfcb0f877719efeb31e717d4d2a00f0f2757545eaf4dfa3b88"
        },
        {
          "qkey": "m24-zero-forgetting-replay:q2",
          "salt": "37cda0629236577b0cd12cbe2b04632e",
          "optionCount": 3,
          "expectedHash": "d782523b3f4cc335d3b546dd6383cd97d504d4c0263919c2392e305b5bdda11d",
          "sealed": "f6a793640825b4f8fa189b0e1789c1ca1220439533fa29f28331d2c509a2553d761d0b6a7d749b4e05aa99b43c38e4ebf74e344d099e996b16f65ee89c95ec21371a08a0317d2a7d749ec316458c1116725344525853111261c221133a74e181721301a6bfaaae958d8fc8d87b57ca8d6bd9619d8dc84896b9f9d55350ff0c278b7628090e1443eb0d5d03e2597660a8455adda96558f9c347634222e301eda3ffd1061274ccc7a9e1e5dad9ed38d63693cde6adbdf1ff0bb7584ca61b6a8a91e47a20b339286aed1f9d97126e0dd6df7d2ff05696929ac069d35054113a144bd7d66e18b6e3994dbf6a495fd73362dff54eeb50e64e24d55a5a219bf0a974b7968769c63038f3caf04d2809eed617c37b72974dfe12f3dac102f652248b42ab9130c33e209768a155f2a48c8cc4f0559318d795e6da084993f23bbd568532c7ebe233513451e043cf5c24cf859bbf612d6ed410457025bd83b581a807e82f9bf12a1291f0d8ff0cda78c7705df1632b48a605ece1f4f10e83e890"
        }
      ],
      "rcSalt": "f4421ee2faebf41ec385cc095a26c0f8",
      "rcSealed": "1fa46f9e8adbd68082c511933806c302823f8941a772fd6e500d7b7d3e17ec0f22e6e43886495f4f7c7039949620627a6dca9037d3afbf0078b8fd923c8f696e45c6f4b2c14a6b3cc68bf285884aee343510bc9d9b2070116abc28938827ed57bef278354bda01a598fc41335d08b9ca222545d938d4000d9b284e1efe23b5047253d71a77d797f37d3f0f8f3652640e0358fc176ef483695176873b09109d5932"
    },
    {
      "id": "m25-modality-dropout-edge",
      "title": "Stage 4: Single-Snapshot Modality Dropout & < 1 ms Edge Compilation",
      "predKey": "m25-modality-dropout-edge:pred",
      "predSalt": "697b1bd2ef42795e52b103ec07aa7234",
      "predOptionCount": 3,
      "predExpectedHash": "a3cd02c697edc00fb3c0e19b550deda52cf0ee3d2d226da4d7482f03224ad470",
      "predSealed": "047223337ae8a58414e487d7d84c8189611c9d58d714698519f74822e900a10fb7319c3a6e6d00d2107c9d6bf57cf124bf5dc6d75578285120a17594012d0e90b18689ada94a53a820acef1dcab3de0e089f2d7d19b1a47904c493d3a110c9448485abd211bc8ea969ccc888eb6d539a4ca9e641c900979fb5e4d9bdc1aba4cbfbaba9c5583984fea418cad5e6fb57b729e7c7865e6f05376860ab77fa569a23c91bebf8045443db0798b63e626a77125eabeccb8674bcb07f546057b066ae67369cc22df6fd421da688d1d3f7b316b7a12d9b564f778103de78a5b28d708053ea8c403ed7ca8c13d5496edf55248bef2d9d6372df219a5b0f08127eb425318c2fc6918de3c6c8ef1d0deed36265edf37dc09af710e92330dfcaad739535a94c7521f9b357e6611b2dff1c9043ac80fc97dc1b25db44cee6f1e1904cb729f0583f0511e0f337c77ab336a63899b947e84a330d1a519d78305f7befcd4f857e1bf2b3b77d9dbf7b8091b971cc94f38c5d8a0a3abb107ecbdd3620c1fa6a86dacc22b8da3d8a9b509c8b29329a70e619863f56cdc33b16be40cc47c3ce6b2d3cc9671c3ec481ebd15effcf46d2e60f708e60b18f19b3dde8f4be38fa89d243daa22c1870f130f65109b655be205639f8fd7f604bec30bd68cd333926efb1d74d6843ce114aac1929371eaade150fd7fcd9661ff201628f013dcb7234f0ea00058333f01afbdfe20981baff6eba83156788a3c7c8faf04d99ba478c87c8952df12b8b27a6e74c8d7607bfa4e16b5dc16f0249f7780836968daf69bb57ff37797743ae5419e77a3d9f66e04b4c62d9ab608675c79ee4cb36bbcedbaf3650da18b209f73ef433b2e4b612b65a0eeede32008ea82c1b7b8eedfd1c6bd2e1eab065c43d8d2916cbb7706fadb48b13dc0ef5a94a3029dda2b1a6b089a68cc888df58904e869049341eaf6326ddbeed75342394b7e5660ac8907e10efbe19aff89319e176d0fbf42cdec9fe9afe9bb7b6b7e0c1fbb648e789c65a491f45a4d851bc13f8cf1714c678def511a63191dd5d636eb06477bab9823ca521e506309b5590569e9fbf54368e45c813dc95b63306b87143883318fb37ffac2e52f01a19faa542db413032ef42790e568a95a56b68cf29b967d07b7621c68a2ec74640788a4adcccb04ff5a9cad3e3075f4d5a6b2c72c1be2d25bca62bb69056a698893db41284f2059cfc28dac7d50fdae929f4497a98e131dbb6a1a05cd2702a4d503ba0e1d6e0896079954a90566dd03bfb5308ce0a1125bcc2c9645cb703e16979a7e7aad0756a831d7274de1f37f0240edc138d9b420c0653c16b6c9bd5ddf7f9f0261794c81015aa28357e10b606643ef17298590ea91515400240318713299669d1603f634afa46634f8680637205af815968955eddeaccdabd1041b4deca68ced084fd9ca53a82369f497e9b3775c08cd035edf95522492240905d0e8485b9818fe704b66ee1448c3eaf26e919cab55a6984102ba793ac9dfea045db1a4dd9b074bfd1ba8030d2ed29444012aca925678da2722d0baf536d5e03703b6a72aa3df2123ff6982490e9656d53ea172312bc87f1c67e364ecf88",
      "starterCode": "const score = 0.35 * snapNow + 0.65 * (hist5m ?? 0);\nreturn score >= 60 ? 'SCALE_UP' : 'HOLD';",
      "argNames": [
        "snapNow",
        "hist5m"
      ],
      "sampleArgs": [
        92,
        null
      ],
      "diagramKind": "modality_dropout",
      "initialDiagramState": {
        "tone": "warn",
        "headline": "COLD SNAPSHOT: snapNow = 92, hist5m = null",
        "nodes": [
          {
            "title": "Live Snapshot: 92",
            "detail": "Above 60 burst threshold",
            "tone": "ok"
          },
          {
            "title": "5m History: null",
            "detail": "Feed not warmed up yet",
            "tone": "warn"
          },
          {
            "title": "Starter Formula",
            "detail": "0.35*snap + 0.65*(hist??0)",
            "tone": "warn"
          },
          {
            "title": "Your Prediction",
            "detail": "SCALE_UP or HOLD?",
            "tone": "warn"
          }
        ],
        "subline": "Trace `hist5m ?? 0` carefully when 65% of the weight sits on history."
      },
      "invariantLabel": "Full-Feed vs Cold-Snapshot Accuracy (0.08 ms P99)",
      "stops": [
        {
          "label": "0% Dropout (Fragile)",
          "invariant_value": "Full feeds: 96.4% · Cold snapshot: 54.0% (collapses at minute zero!)",
          "diagram_state": {
            "tone": "bad",
            "headline": "0% DROPOUT: Minute-Zero Collapse (54%)",
            "bars": [
              {
                "label": "Full-Feed Traffic",
                "value": "96.4%",
                "ratio": 0.964,
                "tone": "ok"
              },
              {
                "label": "Cold Single-Snapshot",
                "value": "54.0% (broken!)",
                "ratio": 0.54,
                "tone": "bad"
              }
            ],
            "subline": "Tree splits rely heavily on history leaves and never practiced hasHist = false."
          }
        },
        {
          "label": "30% Structured Modality Dropout",
          "invariant_value": "Full feeds: 96.3% · Cold snapshot: 91.8% · Size: 24.4 KB · P99: 0.08 ms",
          "diagram_state": {
            "tone": "ok",
            "headline": "30% MODALITY DROPOUT: 96.3% Full / 91.8% Cold!",
            "bars": [
              {
                "label": "Full-Feed Traffic",
                "value": "96.3%",
                "ratio": 0.963,
                "tone": "ok"
              },
              {
                "label": "Cold Single-Snapshot",
                "value": "91.8% (+37.8%!)",
                "ratio": 0.918,
                "tone": "ok"
              }
            ],
            "subline": "Zero loss when history arrives, crisp single-snapshot fallback when cold."
          }
        },
        {
          "label": "90% Dropout (Over-Starved)",
          "invariant_value": "Full feeds: 92.0% (-4.4%) · Cold snapshot: 92.1% (under-uses history)",
          "diagram_state": {
            "tone": "warn",
            "headline": "90% DROPOUT: Starves Full-Feed Precision",
            "bars": [
              {
                "label": "Full-Feed Traffic",
                "value": "92.0% (-4.4%)",
                "ratio": 0.92,
                "tone": "warn"
              },
              {
                "label": "Cold Single-Snapshot",
                "value": "92.1%",
                "ratio": 0.921,
                "tone": "ok"
              }
            ],
            "subline": "Dropping history 90% of the time starves multi-minute trend splits."
          }
        }
      ],
      "questions": [
        {
          "qkey": "m25-modality-dropout-edge:q0",
          "salt": "715b1ebf00b0a0035ce8dd734765c4bb",
          "optionCount": 3,
          "expectedHash": "1ad235110e34f33788b7e639187b3b72eeb9204f198707ab7374e1dea37b7af1",
          "sealed": "6e81a1fbe5d1628cc9908baf423cd499e01d919e6460ef902f1419ccc5c48456f2fecff0ac25d8a6b1e938a4f96a8af6ac350a0a7fd1cb920aea41135150a7052eb45b8dc17cb1c9df54fea884aab54cee1255ee2e3a21d39ca319ed4fbf340b7d5b107bb31d99c183952c2b5bc3465fb4f7f435531eb0d43a1e64fed9c171a927b6a372d678e075f5baba85d1bae3786ab6c2229ebb54385ac1aabb9425c9a448fe9e1f35d11786fb664096a03cfc583c644b8d935a39eb1aa61cb2cdce6129f6de70b56fd3122986627b43e23af8a5e28c912381c4b59dd95a3d249bb90953e6614ed9e29be4a9027411f099f25c799cdb7af75eb6439d5d8d4738f55f7a3b053f9b636619946a1872037e4dd93d70f41f474c420a07b710894a8ad1b528643b7980732fd5411b9242dadec7e4b8fb7aae7fde0893b818d7b681d49e7d4e61343857ae11636a2b825ef76edf3a55fc29518b23ecb03ecb2160264be9"
        },
        {
          "qkey": "m25-modality-dropout-edge:q1",
          "salt": "317423ad45693092f97a5b34c2ea8177",
          "optionCount": 3,
          "expectedHash": "6386a9365b19e967400d109d8b14d329cbcded925e821f3fd0fb7a19d5131ef8",
          "sealed": "71ab9ea4d669a6874f46c8287ba0dbcba397ea2f3e47e2c9f022f0c19deae7bbc2da8fdd8fd5ddf00bb9cb337d1ffdd3ef9a07a705bf4c0ab36ebe9b95bf49a909bc80d456af68ef4e9352b4f0158099b7eca49b0ce35fe4b5a961ae698cdecdfe132051405c6ef4a98b032965a0f1196ff840b58ad3b791a683d7007b5d7715370df7388294a60033ec7a5eb9cfbed191092754d07433d1564e252ae78a723004672dcfc5b0043088d28874714c8383d25eafe8de0480567c082d49ac7572cf0ec043d964b0bd36ed242f3a4a49d148421d7d7939878cf849d944bac8cca32ff84a9fe8a265410d9ecec2b1d402a6470132ad54e64421804c0697253d7ac54034a4aeeed3b3638550b4c117410ea975f57c73dc17f751204fdaf0a66a2fd1911bd0d3fa0ad41c0f29551f73508c0c402812f9b597a5806c460f4547090fb06f6e1d2b29d580965ad68d2b46ee17bae3c7c5a372ccae6149e635957e9b2d25c1389a0bf06a11e7f2946de67a729b714a1da3e02483b6ea78080adbc6428983c2a21d59fd15"
        },
        {
          "qkey": "m25-modality-dropout-edge:q2",
          "salt": "f2f510a9c775f8a37476b4a6a7efaac3",
          "optionCount": 3,
          "expectedHash": "94d21dc591ce1ccc97c1ca64d9d47ac6c0413ef12dff6cb091547ea85584528d",
          "sealed": "56a1f7e6f905071958313ff75ac8f9a305393a9c672e9ceec22e0c608c6dcc144c6a784bc213ec69c473804036ee557d949acfeb6c4ae4ecd185b7d36c942a77875626b401e8b1fd44f6143e05b2b775fdbe16570a7f9cc85e742eec2e83fd73db2ebd7e7fda2bde722d68da2314bf719267f53039055a29e5c808c7bf57ea6dce980034cc46642d09d5b449aab53a97c8969db3ba6a9dbbefe2a266c64c36cc8119a4b07a5e77ffe2f440db23a317f8e105cf77a69aafde4ce8088a5bacb10f07debca22fb90a2cdbed298ff4cd8176847c572b440c70055d26fea9b16ba136220cb0cb79fe445a72156ca6af6030fbc8d9e72ef9743259433f0a9ec89dc85452ea8a85eab75beb12e33a349594ec052ed91609331b767909060a129bbaa4ee78069be01ae3bf8fe6d03c3558c08add6e9fc1bb52a1d06182eadb76bde70f8b89b3d43dd2"
        }
      ],
      "rcSalt": "a4fbf1e5a19b6a62fb9de33495f41274",
      "rcSealed": "63912a7da0396d3522abf7f709a94b81a67a3b071255d1609793b273400a2fdfc55f8c4a9b494dbd43f7f8d486529883aeea37cc7d4213d645f2c1504a43d74e841be5052f19bd3aefef372864fbbe445abb6bdbff47be8b941fe588862329988ba65ee933c9175b8c0fadec086eed3dbbae32fe456cec6067bff1306c3ccde6060c6aa7786a0c5f1968f35081aba9976cd5941dc4821b104eac868eb32b3d20c28365139f98046a0a3c7d6f92bf6bbb5b0db99df63fda03f1821da2"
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
