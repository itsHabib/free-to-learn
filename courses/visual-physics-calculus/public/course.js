(function () {
  'use strict';

  const CONFIG = {
  "courseId": "visual-physics-calculus",
  "chapters": [
    {
      "id": "ch1-broken-speedometer",
      "title": "Chapter 1: The Broken Speedometer — Secant Slopes & Instantaneous Speed",
      "predKey": "ch1-broken-speedometer:pred",
      "predSalt": "5dee70f65a153a647b47b740ff67ec78",
      "predOptionCount": 3,
      "predExpectedHash": "fe5368f6c0f4e4a117baa2e799de935afac4f1014bba25bc1f79c1132d5fceba",
      "predSealed": "872e85720c70da1edc6c6db1916017d002f916d1c7582abbd3b5a81cd8f45370d9cf7322c98860220d0dab67b5602c70df38a91494eaf829058ed3eb0efbf1821fe1cacef240bf806b94acd82d5c22760825aabadbe39e4745a6cf0d401e298237c66b3a75968a8be8b671c8705261a718de14f4ae52a9b9a8d0ab47fe7e0d7b3212eb52298bd9cba92f6e2372f552e9388d3ab374b99b410d8df307aa2fd51e5adad63339372c7a2b3a777d526ca3d3eefc0277056e14bca0d5c91eeb2cf71902305bfcea5c82bb7fedcbaec63ce419260d6c5261e6b2bf2260a70632cdc837c4325876d0cf142a0362c24f72be8292d7a0a5065798027c31a76a20ab2297d18e27ba9cbf7e78445788294f6dbd7707ff9c8c4c0e9a41af1dc52ce8448291ceef829b17504318a137c6fba1b10365cb0a47cb67fde0f1d64732ac254eaa79e92d4aa062507d39afce74fb5d25ae479162c4b6f0bcaf52d5f926ddff98170795be904522be67ab9b5f34cee1cabd4fb77154a7eb7a393f4f5010d24260a3411b857c38a54af5d0546e7d9bcc6fefcadcdbd5b90a45ab4be571f29af6916758ac997eb62d71851d383d51d08f525389b1a0449453ce8eb29daf39bf2b6f2e974c2f27ee3dfc68f98017352bad7fe899ba9fd7dde4b5ed56bdeea16d087af8bfb86380325bd7c82b488782e51a6542c15a522f397e51eaa5a4dcf668f96f1b600ab7a8f54e745afb60ee55b0c7dfbda721b67c935778c46b06f3d087face9de8eca8fc766b29b7bb7b62213566202f2f5828da1d8f521fb9018dea978c63e9554900a92f03f97381d554505980a4fd7e70198be269a1803795bc9ee1a150f4d073d1c0c4fa5ce260d3d23137cff6d0d50097bce35690e5cac5478572567a90b5a94ca754a5364a3385c8bb2038ea8bb866979c883c7ebe1053a8dde6d5c72df2b2f7b8c4ee8bcf9834c109134181abf6ff40e213de05d05a45ac46d72cc48e101a1d02b44c6d13a4bbb597dddc809e6300e74f2832090b0df747077d8c5f02b70bccb8d2a513b7f7ddd4357522fd41c91e22f4dbb05580759fe229e458c8292b4f2b44105a74ffe3f409849615bdc5625bf56c01b1de7d675a412db3c20283fb8caf7073b309c87e352f4f4f77db78fe7db8290f4fb84787e5a2824d0992bdf76f788cc6aace304f839d74b0e348a9360123b22510c13fe0e6da555d086e0bd35aca6db0af225347daf036e07551fd9bb9301bbcd6ae1d1b8ba1c53f2820b8932b4b49b22052f1d0265f84ec1c304727efe03af8089d5b2150f930bf2982c685815babdfa5ef66fcd7060f87f06959646b598ac339ad52fb396d97c0b814485ea31388c82eb61b13927c8179d556dca52f732620339882ab4abaa883f8be17abcc3032ac76c430827ce00ae503bc12d4b561bbcfe96401298f9b81b1c84888c5acec08df8c8cf7024ae6f6405deac8d88561f9ee6fc424854487a95e3458ab4a2884485bb40c0b3aba2b1f9d56d5c2a8b47b90fc0f13cd6ab8f3e3ebd30450f7a8882ff97f2210251ed8439b3907cf37a598de5215e69db6b03f562a9d9a759736356767c907df0182edbf",
      "starterCode": "const pos = (t) => 3 * t * t;\nconst speed = (pos(tHit) - pos(0)) / tHit;\nreturn { impactSpeed: Number(speed.toFixed(1)), safeLegs: speed <= 15 };",
      "argNames": [
        "tHit",
        "dt"
      ],
      "sampleArgs": [
        4,
        0.0001
      ],
      "diagramKind": "secant_tangent_lander",
      "initialDiagramState": {
        "tone": "bad",
        "headline": "BROKEN SPEEDOMETER: Whole-Trip Window dt = 4.0 s",
        "bars": [
          {
            "label": "Reported Avg",
            "value": "12.0 m/s (says SAFE)",
            "ratio": 0.5,
            "tone": "warn"
          },
          {
            "label": "Leg Safe Limit",
            "value": "15.0 m/s max",
            "ratio": 0.625,
            "tone": "ok"
          },
          {
            "label": "True Impact",
            "value": "24.0 m/s (CRASH!)",
            "ratio": 1.0,
            "tone": "bad"
          }
        ],
        "subline": "Early slow seconds at the top of the drop hide the steep final plunge."
      },
      "invariantLabel": "Secant vs Tangent Speed",
      "canvasSim": "lander_secant",
      "stops": [
        {
          "label": "dt = 4.0 s (Whole Trip)",
          "invariant_value": "secant = 12.00 m/s | true tangent = 24.00 m/s (12.00 m/s blind spot!)",
          "diagram_state": {
            "tone": "bad",
            "headline": "dt = 4.0 s: 50% Underestimate",
            "bars": [
              {
                "label": "Secant [0, 4]",
                "value": "12.00 m/s",
                "ratio": 0.5,
                "tone": "bad"
              },
              {
                "label": "True Tangent",
                "value": "24.00 m/s",
                "ratio": 1.0,
                "tone": "ok"
              },
              {
                "label": "Error (-3*dt)",
                "value": "-12.00 m/s",
                "ratio": 0.5,
                "tone": "bad"
              }
            ],
            "subline": "Two-point line spans the entire curve from rest at t = 0 to impact at t = 4."
          }
        },
        {
          "label": "dt = 1.0 s (Final Second)",
          "invariant_value": "secant = 21.00 m/s | true tangent = 24.00 m/s (error shrinks to 3.00 m/s)",
          "diagram_state": {
            "tone": "warn",
            "headline": "dt = 1.0 s: Crosses 15 m/s Danger Line",
            "bars": [
              {
                "label": "Secant [3, 4]",
                "value": "21.00 m/s",
                "ratio": 0.875,
                "tone": "warn"
              },
              {
                "label": "True Tangent",
                "value": "24.00 m/s",
                "ratio": 1.0,
                "tone": "ok"
              },
              {
                "label": "Error (-3*dt)",
                "value": "-3.00 m/s",
                "ratio": 0.125,
                "tone": "warn"
              }
            ],
            "subline": "Falls 21 meters between t = 3 s (27 m) and t = 4 s (48 m)."
          }
        },
        {
          "label": "dt = 0.10 s (Tenth-Second)",
          "invariant_value": "secant = 23.70 m/s | true tangent = 24.00 m/s (error = 0.30 m/s)",
          "diagram_state": {
            "tone": "ok",
            "headline": "dt = 0.10 s: Curve Looks Nearly Straight",
            "bars": [
              {
                "label": "Secant [3.9,4]",
                "value": "23.70 m/s",
                "ratio": 0.988,
                "tone": "ok"
              },
              {
                "label": "True Tangent",
                "value": "24.00 m/s",
                "ratio": 1.0,
                "tone": "ok"
              },
              {
                "label": "Error (-3*dt)",
                "value": "-0.30 m/s",
                "ratio": 0.04,
                "tone": "ok"
              }
            ],
            "subline": "Zoomed into 0.1 s, curved motion barely bends away from a straight ramp."
          }
        },
        {
          "label": "dt = 0.001 s (1 ms Lock)",
          "invariant_value": "secant = 23.997 m/s -> 24.00 m/s (exact derivative of 3t² is 6t)",
          "diagram_state": {
            "tone": "ok",
            "headline": "dt = 0.001 s: Instantaneous Derivative Locked",
            "bars": [
              {
                "label": "Secant Slope",
                "value": "24.00 m/s",
                "ratio": 1.0,
                "tone": "ok"
              },
              {
                "label": "True Tangent",
                "value": "24.00 m/s",
                "ratio": 1.0,
                "tone": "ok"
              },
              {
                "label": "Error (-3*dt)",
                "value": "-0.003 m/s",
                "ratio": 0.03,
                "tone": "ok"
              }
            ],
            "subline": "Blue secant line and green tangent line sit right on top of each other."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ch1-broken-speedometer:q0",
          "salt": "c8001368b3934c87efbf07113d82e3c6",
          "optionCount": 3,
          "expectedHash": "c2819e6e5f39467c51f420e5f0da0a9090de69f83f68ecb4a0358dfa2e9ad921",
          "sealed": "64e2b69584b8a31584d4b4ad6ec2a65eec9be920602b6ae6a73101285a4a6fc2a5805ac162ba99229bdbc3afc2bd8ca3e1eee606b51b42129dc97b33501d37b89f4838ce49bfa9287e4610b23bff426790a29bc88c4c2c433685c8dee07e6dea43cebd0d92e9f519810ba402e64b79014bd985e9bbbc269d017a853aac4e2e9979e801f11d9771f3999c227385a5ba20dad94e0b12f96f9644f476b9857cefbadf7109fa169a1fd2033c93e84fe6bef439fb7bff48c5f9352ae9c424ddcd5da3377620a77e73da9baf96087b48faecc087f1b851a81a83d4243df01045345c1577f0f45ce0ca422aa7de1b0a7bb00bb7306bba3132696fa0fcf62f4fb10ab81c61d577dd493bba145c5c091090a26c08b15871e93ee96a5be7a2745b632595eed4fb39c84c348edda79b8e4e1c136cf9f542d1741306f21410be8c52a138ecfce7d7b2a119194fda8fa77e55cca42fcd4d79260a2396f942a409a1b4b12dbba4a93eb18ea2383996e8f5732e1c05c6e7d2f1440ea3c2be158cf6f09919735357"
        },
        {
          "qkey": "ch1-broken-speedometer:q1",
          "salt": "8275730dbaae8946f3ce7d712963ecfe",
          "optionCount": 3,
          "expectedHash": "19e69cfbb721c6a81965ba817a9f7de55c06e8145b8ce15a4824410fa95fa2dc",
          "sealed": "3434a6563ba5367b4ad37201988117b4a0af284721c6943de5ca38c4513345ce8da2e8ad62b22dbc29ae51553781616653229b1726decec821016586f7c4acd430d75bcac223aeee4a688788cd4a36c52aa763d526d8f558f1a6482737ba2bfd66fd02ffb3513d2be068cd28db314e342455c848575b5670cdf5060fa3ccc2d4b949b3b3a06cbfa1c6682ddb81f6e2e1f8841f7da2b2e5c592d22c104f4f8c4a7c4ad728aa0461a5822c0129fd48f728184d9262b3b4298d77afd6f1a8fec2fd5e0946d72536b49407cc3bd4084a27591c191d5c8ed1579a60d3d005ad98f0894b4ba9b87af5c3dd5a4fae47fe33a13fe084c1ed8f1833d4b1ce86f355111f29b63bd2e4e9a6ae07cd41fa2899e423be8d3b8609ed043348ab9c4ea371fcd56a070350439312079d39810d94fc29395ea264c4c98d5e0789aac8069bb42b428f20c7d25c2214107281221a6df7"
        },
        {
          "qkey": "ch1-broken-speedometer:q2",
          "salt": "2390da0669fc05b8d79e2ddfc211fec1",
          "optionCount": 3,
          "expectedHash": "ad4f096a66497c64ba92e49d347928fff14f85bfdd4d005508ecf4a3da9cb80f",
          "sealed": "b1b945bdc94aacd4942533ffb0a71c485ae4f0fcba435500d30cfb01da4ddf52ef84eff52285d245909aed4717c8760d8a80b44a60cf9fa48ddedf9f2f79312bdf63f9ff19dbc1d5259d9e61dc82fa4aea1fec8e15ff604489c3b5a797b3a7e3b0daf6f8ef65d11e2d92c40cc7fee656e330e9fb537aa4da2fcd61b02b9ea490929f10f057dca0789416dd718d658eda2de00909c7426a0d114778b5c0e8821557e6db5fc6db9c7fd360345f14e18b95f72385ba08d41e5858e073bbdd8a62cdddb7de52de147969be6c1183044a8262177c49014d084df13820886ed7d92cef2f4687d51bcaf0ce7b3d6236f7f36e7cb4a03c004fe5fd4bec716bb4f54813e43911da168154bcf93768b209ef778bf98c1e9ef1200082de7ae0d073d7e2717838b64c8ed4f43487f8bd93f9df5c76638000d41ecdf8851ee2158f9718e7b75c2e7c93bb6a4287b39de986b40681df7f2dbe7182276e11d670795e9055113b2a8f4e17a1c3355ee6"
        }
      ],
      "rcSalt": "9a5f0465788e28104d8aa4f5b9bb1a2d",
      "rcSealed": "4328f560bf404427f01e88bff234c85c21749f68a4de6126f52247fcf34af01c9d324eb45ae1259ad71cb5f5446dc5bb774d5adecfa5aa99781ef577e54d7314ae690761eaa066d10c2aea5dd491ff737bf1ee3569e55d7bdaf6d2a8d041fefb588aafb9169cfe3dd8d93128925d97b7df5150b306faec2a5ce0310638ad962072a034c7c09e380ea3fcb99cfbcabba8c6a5a5dbf0dbc4947181def7048159e348b9d2352a704a6fe98c0ff3faac275ba365ffde2cd6fe13f9dd99dfa342044917af85701d686414c8aed9026d133b4e902b516df6"
    },
    {
      "id": "ch2-thrust-pulse-integral",
      "title": "Chapter 2: Rebuilding Distance From Thrust Pulses — Slice Sums & Slope-Area Undo",
      "predKey": "ch2-thrust-pulse-integral:pred",
      "predSalt": "a5d1113b1915144cc89f9089ce0206c6",
      "predOptionCount": 3,
      "predExpectedHash": "011d370b9b8673c7012bdddec66ab69ffe635c7ee1cae6f9e98487e767f41161",
      "predSealed": "45594829bbd7087e04008a1311d715db86b6943582d9a1b3df4e95dd1ec2a04e83748e78508f2861a634542f78c4dd635119d753faff59c1e4a192b662cfc4a0c516d2b31e01fc4e8d40c3a0edb8f650652b4f93c99ef275f7d7dbe99fbe55b663c02ff2dffab98e4291e890b2e6bdf0dd8d3d5f2604b51f1bbaa18df1f30547211886cb1c35c4011577eda949130c22b764a47f394d8f911d799205d62435ab6ced7d9d7a4f748389fb84940811b29eadd54432b737e9e3d0fdf00496044cb6625a518402d105bed95bbcd85a9d1af8e99b4cc45644434bb93e629042ad8dd1ef6c3e44fce7abc4dbc947bfc987600f449a5521e2d7a6c1ccc0eac41ec77a24e9ba6efc55c9549cc784460c6f487485bb68ee064f12565ddce5791cacf3d57e585779684812b47161bbfbcd0ffc12e61b9c295f6b75a3a9e03f0d9fa23872585f2d12ef9f19577ad9132fe37603644fe7f0f72ffa51277cfb9b8aa1d6ba7b8bbe3350ec5a81cf5935b4f776f6cf008fa77a00e44d497b7993e0be75dbaaa03f3e7ab92fc070ba828b0b9e5ddb08c2d046677cc4b837621101fec8e93c9a292abdc41d3d3f1f39a0609d634c3248df907cdf443d0e076064779acc817136802908067e5a20f2f165e8316c6223765ae2b73f1e0244bf1e39c3c64d92f0d88435a1aaf142472df617fe3fca96f182f80c8352b74a8967ecfac7268bbfc6bdd636c450338f7ae8c4855f4f968825b2f04f76c0ea6b7e29aebc7af3128cf7763bcd92705ab6595e440686f025b738751a9aa608b8e845d4aafc4b23a4a6c6298b5b677a9eeef47bc51450942ba047c43005f655a3ec6385be8bf110d937aca819773120139713c0b8d0a5873bf52ba8f1d8f917eeaec4a36cb86f35d65e9ed4165a3fd4762fc80ea1c17cea57ec0f749721f75275ea53cbaa211e29b27207f86ab73437f69d112209fe1ff16647f086b29fbc4a01f9dfa2d55346d88728e99196d4e071acac8ec848164c18e85af667cffc79d721aab06960f80b565cffcff533062b840a7ff09568ff4e87dea29ed0d92ce06bd629b7ff44a5fb8b7943aeed1667f7011bac0484929da2139f11eefbbbdc347ac5ab8349d2485a87d1eba19f532cdecda07a104d729716612b2281df135ebd7d981cae55030e3f9c21252c69f5549fac77c5b59df8587f3d9c5f101381b09e5705203d980e5c9ceaf7a3569b3dd2f3d5227a649cad6f5c1bf25eb05784d11b0e8156a614f15dcf228d62cdeda6b68e202830bdca901f459ffc89cee11b8b7320aaa8e7dff0ae062e9af7b87b5e373ef1b4924568ca1e6b471cd51ace30b541174ee6c21577e09a974e084182f2bd3146592eef7a7d9755772756265b35655db277af860d0c25f6df5c0cf965ed81c9fbda9899e1ee6cecad4f9178c9c8146aab82f6a06b5eb61f333452ce1d288c137caf121da6059bd4cdd5c46cf64eb7564c338bc3e0a3dbad2ac561eabaddfde818054988b425681582206d761007503ac8c2d9259a8c05610b0ed993fca80de66b48d405d831a0944eb18e5403872c22eb1f1750b38ba24ee3a92e6e7a6791a3e59e74f9621891e8b7100f07179210b746d46ed1dd04b3fd4105d2e72bd03f5b7aeb6086603f25da47baed683f2933041a9b9fb59b2c6b",
      "starterCode": "let v = 0, y = 4;\nfor (let i = 0; i < n; i++) {\n  const a = -6 + 6 * (i * dt); v += a * dt; y += v;\n}\nconst err = Math.abs(Number(y.toFixed(2)));\nreturn { yEnd: Number(y.toFixed(2)), padError: err, onPad: err <= 0.5 };",
      "argNames": [
        "n",
        "dt"
      ],
      "sampleArgs": [
        100,
        0.02
      ],
      "diagramKind": "riemann_thrust_accumulator",
      "initialDiagramState": {
        "tone": "bad",
        "headline": "STARTER BUG: y += v Missing * dt Time Width",
        "bars": [
          {
            "label": "True Pad Height",
            "value": "0.00 m touchdown",
            "ratio": 0.05,
            "tone": "ok"
          },
          {
            "label": "Starter Drift",
            "value": "202.0 m error!",
            "ratio": 1.0,
            "tone": "bad"
          },
          {
            "label": "Safe Target",
            "value": "<= 0.50 m error",
            "ratio": 0.12,
            "tone": "ok"
          }
        ],
        "subline": "Adding m/s directly to meters without multiplying by seconds dt breaks physical units."
      },
      "invariantLabel": "Thin-Bar Area & Touchdown Error",
      "canvasSim": "thrust_integral",
      "stops": [
        {
          "label": "4 Slices (dt = 0.50 s)",
          "invariant_value": "touchdown err = 3.50 m (chunky bars overhang curve -> crash!)",
          "diagram_state": {
            "tone": "bad",
            "headline": "4 SLICES (dt = 0.50 s): 3.50 m Height Drift",
            "bars": [
              {
                "label": "Height Error",
                "value": "3.50 m (> 0.5 m)",
                "ratio": 1.0,
                "tone": "bad"
              },
              {
                "label": "Pad Tolerance",
                "value": "0.50 m target",
                "ratio": 0.14,
                "tone": "ok"
              },
              {
                "label": "Slice Width",
                "value": "500 ms blocks",
                "ratio": 0.9,
                "tone": "warn"
              }
            ],
            "subline": "Half-second rectangles stick far outside the smooth braking curve."
          }
        },
        {
          "label": "10 Slices (dt = 0.20 s)",
          "invariant_value": "touchdown err = 1.24 m (error drops ~3x, still outside 0.50 m pad limit)",
          "diagram_state": {
            "tone": "warn",
            "headline": "10 SLICES (dt = 0.20 s): 1.24 m Drift",
            "bars": [
              {
                "label": "Height Error",
                "value": "1.24 m",
                "ratio": 0.36,
                "tone": "warn"
              },
              {
                "label": "Pad Tolerance",
                "value": "0.50 m target",
                "ratio": 0.14,
                "tone": "ok"
              },
              {
                "label": "Slice Width",
                "value": "200 ms blocks",
                "ratio": 0.4,
                "tone": "warn"
              }
            ],
            "subline": "Thinner rectangles hug the speed curve closer, trimming corner overhangs."
          }
        },
        {
          "label": "40 Slices (dt = 0.05 s)",
          "invariant_value": "touchdown err = 0.30 m (CLEARS <= 0.50 m safe landing gate!)",
          "diagram_state": {
            "tone": "ok",
            "headline": "40 SLICES (dt = 0.05 s): 0.30 m Safe Touchdown",
            "bars": [
              {
                "label": "Height Error",
                "value": "0.30 m (SAFE!)",
                "ratio": 0.09,
                "tone": "ok"
              },
              {
                "label": "Pad Tolerance",
                "value": "0.50 m target",
                "ratio": 0.14,
                "tone": "ok"
              },
              {
                "label": "Slice Width",
                "value": "50 ms pulses",
                "ratio": 0.12,
                "tone": "ok"
              }
            ],
            "subline": "20-slice-per-second pulse summing lands comfortably inside the 0.50 m pad circle."
          }
        },
        {
          "label": "100 Slices (dt = 0.02 s)",
          "invariant_value": "touchdown err = 0.12 m -> locks onto true -4.00 m area",
          "diagram_state": {
            "tone": "ok",
            "headline": "100 SLICES (dt = 0.02 s): 0.12 m Precision Lock",
            "bars": [
              {
                "label": "Height Error",
                "value": "0.12 m (pinpoint)",
                "ratio": 0.04,
                "tone": "ok"
              },
              {
                "label": "Pad Tolerance",
                "value": "0.50 m target",
                "ratio": 0.14,
                "tone": "ok"
              },
              {
                "label": "Slope Undo Err",
                "value": "0.000 m/s",
                "ratio": 0.02,
                "tone": "ok"
              }
            ],
            "subline": "Dividing each height step (y_new - y_old) by dt recovers v with zero mismatch."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ch2-thrust-pulse-integral:q0",
          "salt": "fdffc336700f4129a809ec9bd47b3916",
          "optionCount": 3,
          "expectedHash": "d97cab81401f5643a3e73b74dc47b0b003dffae390ee577a5b1312e0e05e1b32",
          "sealed": "438d19f32072ccc0c1c3ba6c9ad267cd8d230f25442551dd6751b28d1e8ef960d85a0a24a6687a25c3e137c3d9b2f3ac719b720f528ac58cca0dd3d57cf155138d4fd07c910b460496c391639871c797532ee6fdfb5767e34d96742cc62f1b558fcf3e5b8cfecba5b1151d2f3c1fa437de4adae0a2fa5e6f5a0f7a9b47afae1ce0453486e87e109e3a1abcf0a661e424bd834b9741e970efdcf6663d1110da536133d32c50ca416e2511a91fac5a6552efb780abea29c1be15996718ee38f11b2747d3ee22e0bc89e4a0a97dc0223d778deb13bc741b4468414847b12ec0bdded89974275855d2164106683d4a7b8a7e76fa174f0461ba9d3812fff11f20446382e266e2089f42623e9e27addd03427a795522c7ff0aea41a0e262b5ce09d6aa92ab78c78699e4a4147db6e9955349429f13bee25e9c6eb21eb553527c"
        },
        {
          "qkey": "ch2-thrust-pulse-integral:q1",
          "salt": "c9f7d70fcbc3fb1a6d9db0f871859408",
          "optionCount": 3,
          "expectedHash": "e9f25890a9035775006ad4de64d18966d64f004636f0d950bbedae78828438f4",
          "sealed": "4f326b153c35b5ff15e4fb62bd3c50e0c5c84d90e5440f36476ec62be94bcc7577ae148f8dc977e84eef78da52f5a5fc3ebf279416dfb3c04d24200af450c20f8fdc7cbbae1bba8a8c27a3f394eedd8e8ab1c495e9987a1e608b6ead1b762461f260b31c14f2eff7bdedbb870308a1b91297821c7e7e200997e991fdde6b90593e027c181d5d0d0db30c75ccdf26c3e1cef471035191dca42133d3986309b69cf4527eb69239a09f7fb1fbee1a7ed0e6d46163c3589378fd74707b0735d695b88b43e2a47af322153b5c64ef0585fa427ebd457e24205e1ad6df79d313cf58b14f017d69847e978a3c1d0e963c602a449b6ee7ae7eed3ea5acc2ac137298fe54d231702655401c70ba7a4e0bb2517e91b85c3adec17a8cdcd06120f263f060796957949b6228ca386a4224d1ba4d4179ff1c44914ce7e81f5fd4c28956be9c2a249662ed7811565872e219e7b619157ddc5b22676072df6643d7654c232237a85274bd7f3006b84268d96381005c5270333a"
        },
        {
          "qkey": "ch2-thrust-pulse-integral:q2",
          "salt": "dc751af5f569bc9e2a2c754639f8e45b",
          "optionCount": 3,
          "expectedHash": "4ce49eb17f5fd50d392ad8bc6f52b131d74a268381a0f7100af3968b04d92e1b",
          "sealed": "2a1eca773e5a1bf49110cf194248673bc01d84f00748a5195d09bbc80300d4262876be05b84b8813fb003d36be835c4381b570c4f0091676eb9cb3e4bae296cfd7c7fe883f7b47f587698deea73e61147795b436013ed1ffd5b299be30b481bfc661543355a8523b9f6d8a8413549382025805bad57dfd4dd983518873362b49b36573e14cc563bbefceddb7dfaf1aeceba6efaa638663dca98371e92f7007a03e6e9e4e32ba2f031dabf85fddd44490775ff308bc8b83acaaa54f8513e3e878244b075b0adb28f6f25b3ef7d740efca7f7875f1dabab52786d85becbba097b2c8ebdb76f303429da782aaa1dbacccbb066c111586ffb9dfb7affb40617a1c0e649607939449a1ec12b59ba2a10b622fcd22a0e6a0579fec1784ce3146a5b51262db1dcd8cecc9166cd6558f631aaa2b2486da0f80d1204750e75c39127b0925721d185d88e066252a780378732a5ca295dce8d7f5e14479930c777cb9853f2c1bddb6e54e0aa5f953"
        }
      ],
      "rcSalt": "fe412280003464af1fd4941064760e6b",
      "rcSealed": "c109a0cf5195c83be7e89a387877309af757316fc56611962e2259e8db1ecd5c2e89aa2f3b68d4d207f045ec123a612b7d1cd44927bac6f7d9921dab3a0a5675403bcdaece202c88605b5c50bf3e05039797ade2ccfdc2ba14e19f4148e2d68af748af31a96dccfb9a3ad841685d569e9b9747ee604a39ddfb52b348fce6a3d792c49dbf2f855cc5ddc99eb0db3227157d78e6e5b72dad4274ac2cffb4362259d5519d185595222a353ef81bf63bbb31eec530164f9bb33e82d3379e7c97115dade87a0567ad799a7589"
    },
    {
      "id": "ch3-springs-invent-sine",
      "title": "Chapter 3: Why Bridges & Springs Bounce — Sine Waves Without Trigonometry",
      "predKey": "ch3-springs-invent-sine:pred",
      "predSalt": "6d759e5cdf12fb5f034065f65b42847a",
      "predOptionCount": 3,
      "predExpectedHash": "7e977c368dd296a7c33c02d7310418ce2c67a5334b6402276db159ebbb71618c",
      "predSealed": "89ee901e2a2649bb33e298d6044ec7452f7ff88f00af4737f261fa056ee80142a29054a776ce5c206917e3036895f6d9aa015b17d6d2645e63041dbd56551f3542357f9aac78419052070d91598686f8d29995e7e2c42c616692bc3ebc487774eef06fe22b659b688adaa797412970d0b97f650e4d80ea8b6e27703ae07d567eb600fc8b57b32d5eaace2b0ec4412c4706aa6c7d625afe5a8e4dcc759d195b413e00d0cee5fc5a432436ea47178abaa6a350ef2e137dbab92358a44cdc2bda6b3144beb3abde65253cfa0a9f2967641447060a85d4682e31c4ad8d956ececa7b66f0acce6438ab0caff4cc3d13cc2199b0955a8578ac1d09ce3d886d9cc12c218866af51f6d0e059431174d6c3524ca006386915d4e1d7d9840e3a92086141d8b4b2931233bd7b2c9cae01070d71563df2180039641e5f335bef371c19bf1d2d01e5fcab60cf48ce8cfcd029fbe9ab388fab46b483e7cec61dab139ffadc68b4b2b284f2410839cdba391cb3c17797e6eda99d5ff802fac0967568318dc6e99094433eb2a37a127bee2c1b5ccbb012ab9fe15745e7ebf8e99bab98cae7ea8904404e45f5f5302ef6ba0c88cff988183db98772208071efdda327b5812e3295bc4a2789c2d67b9ad4c6b36b0505e0cef02ef75c6d75a1a701fb341a19230dd8cd7a599fc0e300a333cd3b331818c5d65f33de161863f7a16aa4d93cf54bdc51bfcd3f9db9c6d47f6954ad191578a45243287a64912a8a714c332096a2f344cf03b94de47bba758a543f1b8215b4e04d78f3aabab3cd026dfb91e45d520c8facd5c8e8a2149879ab4306342f83154a989aff25d39bbbec4c3278439cf09793ba534428fdc05a174d088879917604786ba5292b1ca1ac8dde52ebffd580bfcc44ea7e83df82c1efdfd00210bff88f4769ca930a766753bbd8ff65f413623088c301cca1a7640d69448960515becdcbc7c04940f2166f00fe1b6ecb6d5c4e153c8350be26c330f238b66744b177107cfc3b3dce273867dc5ea739125c350d583bd5491a2a5793eb3d7b831538866e2b50f300b5f2815d807b184d6d26149173ca41bccc61e5c7030f2416f6a41e588b86fa81d87d2b001df0081c58a9071c0f8fe5554b0107a818302dfa9cd26f8cbbbe9385b82a8a9b6862632f1a6a81594869a15ede1780a4bff0c1cf523c569edc4a79a707edb4fa9f620dd1bba8b943448be5f921d1dac74856d0ee2e74f30e1a24fba746a844ebe9a1e0e497589e3461e359d52c8480471148380906364a3d45ecb43eaab2e938b9d143e1fbab012a4190a7c6f47919d2e1f2b761bd979852688e4bbe308ba57ef1394d0252d4d758c55dcef170b413328be935a780b11436cbec85e9e4295076195a45d495b02abc9085fe6d9533ff93c5d90a27a27dc7624321ad81c085dcc8722beffac9475a9e871621c9cb8b846f6cf7fd22090e2ea7e93b43df045498f6c80ca43a4466f1d7bbe8c9cec14a11ea04341772e32a3d66d7d408364448698f98152c7ff8d4cac4a32e6ed9ee38d834e48825db431a55e63bb593d90739176ac4f1dbcc402e2cc9e570f539e37ce6bd7709748669af911b7d60469524970939705ab2f6a442d9b02f42cc818a5496aae89e0e9e26c64d46545973698ced2cd63d2ea8db3f2d9cd2592f5cbca8d7d0dd0a76cc21a82f55b739268d65b4e44c508c1c723c773496ede",
      "starterCode": "let x = 1, v = 0, crossings = 0;\nfor (let i = 0; i < steps; i++) {\n  const prev = x; v += -k * x * dt; x += v * dt;\n  if (prev > 0 && x <= 0) crossings++;\n}\nreturn { xEnd: Number(x.toFixed(2)), crossings };",
      "argNames": [
        "k",
        "m",
        "steps",
        "dt"
      ],
      "sampleArgs": [
        16,
        4,
        630,
        0.01
      ],
      "diagramKind": "spring_ode_wave",
      "initialDiagramState": {
        "tone": "bad",
        "headline": "STARTER BUG: a = -k*x Ignores 4x Bridge Mass m",
        "bars": [
          {
            "label": "Starter Bounces",
            "value": "4 crossings (2x too fast!)",
            "ratio": 1.0,
            "tone": "bad"
          },
          {
            "label": "True 4x-Mass",
            "value": "2 crossings in 6.3 s",
            "ratio": 0.5,
            "tone": "ok"
          },
          {
            "label": "Damper Risk",
            "value": "Tuned to wrong beat!",
            "ratio": 0.9,
            "tone": "bad"
          }
        ],
        "subline": "Forgetting / m treats a heavy 4-ton loaded bridge deck like a light 1-ton deck."
      },
      "invariantLabel": "Emergent Bounce Period (scales with √(m / k))",
      "canvasSim": "spring_wave",
      "stops": [
        {
          "label": "Baseline (k = 4, m = 1)",
          "invariant_value": "k/m = 4 -> Period T = 3.14 s (2 full waves in 6.28 s)",
          "diagram_state": {
            "tone": "ok",
            "headline": "k = 4, m = 1: Baseline Period T = 3.14 s",
            "bars": [
              {
                "label": "Ratio k / m",
                "value": "4.0",
                "ratio": 0.25,
                "tone": "ok"
              },
              {
                "label": "Bounce Period",
                "value": "3.14 seconds",
                "ratio": 0.5,
                "tone": "ok"
              },
              {
                "label": "Waves / 6.3 s",
                "value": "2 full waves",
                "ratio": 0.5,
                "tone": "ok"
              }
            ],
            "subline": "Light 1-unit deck on k = 4 cables finishes one full bounce every 3.14 seconds."
          }
        },
        {
          "label": "4x Stiffer (k = 16, m = 1)",
          "invariant_value": "k/m = 16 (4x ratio) -> Period T = 1.57 s (√4 = 2x faster!)",
          "diagram_state": {
            "tone": "warn",
            "headline": "k = 16, m = 1: 4x Stiffer -> 2x Faster",
            "bars": [
              {
                "label": "Ratio k / m",
                "value": "16.0",
                "ratio": 1.0,
                "tone": "warn"
              },
              {
                "label": "Bounce Period",
                "value": "1.57 seconds",
                "ratio": 0.25,
                "tone": "warn"
              },
              {
                "label": "Waves / 6.3 s",
                "value": "4 full waves",
                "ratio": 1.0,
                "tone": "warn"
              }
            ],
            "subline": "4x stronger restoring pull snaps the light block back twice as fast."
          }
        },
        {
          "label": "4x Heavier (k = 4, m = 4)",
          "invariant_value": "k/m = 1 (1/4 ratio) -> Period T = 6.28 s (√4 = 2x slower!)",
          "diagram_state": {
            "tone": "ok",
            "headline": "k = 4, m = 4: 4x Mass -> 2x Slower",
            "bars": [
              {
                "label": "Ratio k / m",
                "value": "1.0",
                "ratio": 0.08,
                "tone": "ok"
              },
              {
                "label": "Bounce Period",
                "value": "6.28 seconds",
                "ratio": 1.0,
                "tone": "ok"
              },
              {
                "label": "Waves / 6.3 s",
                "value": "1 full wave",
                "ratio": 0.25,
                "tone": "ok"
              }
            ],
            "subline": "4x heavier mass resists both speeding up and stopping, doubling bounce time."
          }
        },
        {
          "label": "Both 4x (k = 16, m = 4)",
          "invariant_value": "k/m = 4 -> Period T = 3.14 s (4x stiffness & 4x mass cancel!)",
          "diagram_state": {
            "tone": "ok",
            "headline": "k = 16, m = 4: Ratio k/m = 4 Restores T = 3.14 s",
            "bars": [
              {
                "label": "Ratio k / m",
                "value": "4.0",
                "ratio": 0.25,
                "tone": "ok"
              },
              {
                "label": "Bounce Period",
                "value": "3.14 seconds",
                "ratio": 0.5,
                "tone": "ok"
              },
              {
                "label": "Waves / 6.3 s",
                "value": "2 full waves",
                "ratio": 0.5,
                "tone": "ok"
              }
            ],
            "subline": "Only the fraction k / m sets bounce timing—multiplying both by 4 changes nothing."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ch3-springs-invent-sine:q0",
          "salt": "40627f857a13e364d006a08ad337c9f3",
          "optionCount": 3,
          "expectedHash": "05ae004a38ccce330db94cc1fac9f1639f35a99a402c564f262d4d4bee68b499",
          "sealed": "5586a44d7afd839a62aeb4a5acfba9eaf043e2a13cc785efea50221ca92f16a628735a636c05cf5bdc3acdc0a483006eba53f5d95c19a7e851d3233f11f265f760d8e9fd8018a05990ae02e112a8e2d52ca4907879662a788be8803fe9c9f58cd640abc3b12da49a4cec25cd0d818d3223c451892298d10afcfc00dc90b6b19734e5b7f6f687269a72e513464b925d6cbc23d572662d41baf1d1cdaaa156dd52415a39431204711c2b3ecca5acfcc7cebd6717c689788e23595d25e56790fd05daca5055fe1349da1b84a1207e0d4b38d2ac7eb22abe49b03258bd30b977bd53e378d6ba33d52a88de1a2f746ddb1327e5debac863a54173433a2c9559d5d4ef4bd06d25440d19a0c8ca546a38abb4ba72c8f661d0b355e284ccf221c9e510d69ae197edcbdcdc424e269b050023d5f7e5848b4d1236f30a372454e33923ace86309241fa77fe20014ae9efbe4805a"
        },
        {
          "qkey": "ch3-springs-invent-sine:q1",
          "salt": "97949519a24c8112d2d38685df03e504",
          "optionCount": 3,
          "expectedHash": "5d5750b7f1666bd24734899a605028d4c0c2d0c4a2445d55a6dcdc373e94cea2",
          "sealed": "ff2e92ef32d396f15c8843ab5a4c41c1f002567dea4483dca72741e4b72855f4de224842a196075abea609c4d15a63324249e58faea41c388f49062422d91432dffbf78f9963d1f9d67971c28825f0fb0561a8f4e97c727f7437b3b67277efe6ee1ac20d021f1aea93809f2805bf79b16f5afd2c9e511ad0ce6e41123220f63cf8242591899c9a9235916d46629f64ec176b60434850eb1cde2a3fa0293e50b78dd8bcba1cf2555c79c0a62f518098e3f06c0fd468d0a293d0f88127dc33b73257e0b405746d0a72c1de5acc3bf6ea444b6f183c96c3f23665af8122db764e7819a7d1c703057dcd45598de7f4b651a762882c670ee5d7e83dfcb20380c603b154c18333367b715c8795398dd8a87edc01420f825853668e97aa851cc3b0a357f60d88c9e5157ff0f5f773d8e0111b80b0ed7dc7e2af106ecd5b388432bb493b7010aa7a64a5d07a2a1dad1ce0898cdc97ac04542f672bc4dd3253ad81e8a1"
        },
        {
          "qkey": "ch3-springs-invent-sine:q2",
          "salt": "f67da120b4b3560b8a051046c6a011d9",
          "optionCount": 3,
          "expectedHash": "a2f9eacb210b9abaee3f9e21cb7911db1a8e78a01caab3804ff2e762904d0b38",
          "sealed": "92650fb30fc6da21ffac94e206360f7eada2cc0559702fb6a232c7265f6267454dfbbe761370ffdf39efc132df5802a8263f6bcfbb4a4d21bf2b208b4a45c072293cf3f110eb8b5a6b39dc7f4b2897aa0f247fdbdcdd6602f8958fcba510e5a8bda40d377dcb26a169eaadaf6d848b60eb9abbf2d5c9d18a3ec1b9eb279fcd8f59c9a45ad863e67f7ae6ad2997e232b3038e475a2985fd21abd5a116f00f5da1e5e32fe0d5ca7b66d7da67c870c4bb4fe21e0a23f5dc5c62b21584574e3853d652e92cf45180766357f7930b67118925dfd567ed72754cce2c4bbd81bf35c76de5582055166468ec79a7f79cfa02c130dccc629326672d4d8fe1202ab12835b6ae3e83097e8f23727b64db0419634694a29d092e668107dc1643c6e2ddd33ba02e5245a5baa188cc64a404724996f7498113cebbeb3b7c50b5014032025e4eb6bbc8b97ff5eb8c788d80368dd7d1f304c97c4aa3ebe56b9bbbd09a6299b5f8bec400a68e866e27c20eaf2aeaf9ec4570acb5514fced32d59"
        }
      ],
      "rcSalt": "616a0410113b8dffb4281f6d1ba90541",
      "rcSealed": "8636027b9c7bd1312ec8fb6f9b62a75e7ec9fd8cb2697cd2b7e5f4f0372165b30527b3c4902519a812764807129e69b6626c08851853e0717c9c9ecbe16c85d5d17f098622d0649dc97f4bc9f54f12e059757391b799da1c63c9a3075a68960a81d8135187812e443d74673037b84bcb9b17ffe2a555474d99a780f32c6bb2307d75c6cb182f2199ed73fd5db3a3bdfbc92ef4f308cf8e7a8026b92ed3549aa5cdcbb25df4b7ddf0236e99b96c946860c8ed"
    },
    {
      "id": "ch4-slingshot-symplectic-orbit",
      "title": "Chapter 4: Slingshot Orbit & Escape — 2D Gravity & Stopping Fake Energy Drift",
      "predKey": "ch4-slingshot-symplectic-orbit:pred",
      "predSalt": "d29bcc7df4863ca53730c3949fda67c5",
      "predOptionCount": 3,
      "predExpectedHash": "0771d904d1a6d903a2965d08b72ae2a267cf9e99f5fd3c5a64ecd743ce213032",
      "predSealed": "047888ab5fbebb5cf99fd1c1d26547cf777a51bcbc992551d5a2f353eeacdeb6de1dc9af1ac15790c3b172696853155da31c13dd15adbc416a61889f8960019f3d5a5b453633832c4cb3db565fa26925369d17fc70454564382eedeec31933dde4d525f37412a3ef31d1139a153b2ebadf72d9b4045805f7f03dc457452735fecb25729c3b06e87c8be7aab5ed0a15f66837535ba5518f85d3282259c96724a234e2f9682bc625f64dcdb9de69106286a118ae535aa2eca8f20fd34b122a2476e1a5cfe7e01bf3d610bd5101cd9261a31fe6fe6fae0a9658cf096ad2926d198e9de40593df200c7eb153ffb5f57d444fdedb2ef24228db35f8035eea5826cc23538d6054cbec5bb011a69ed26d077f895f815c743ba920d7158386aea39d3447b5d257efe49a7c773d170b94bedce4233ca9c5d7738f7bef53a5b58e3a59fe44aa45679b1461243df5fee94abc587f77a32fb1532941bc747bfe3529e28f3737c3b5c2315e6714624ae7eba2549167d286b7d9187653af530606769c66189d0ae74270ba454c6cab12e440efd66aec7d4c781bf2e997807fb01e7261553d9eac7d5242167ccc03026590846b68afe43cbd796b7b3a8f8d9947070ad64b2f1563111da2ca3c000c361ef56d375a1d1f840c12e1e7fdc542f9fba53f9fe57c5bf6e1901fe62ed159f1c25814cb9684fa87e30a23a86bbf1add664671979caff62fae06a26719128439f5b7b26a5c6a8c935ac13a552b35fd06e6314c352cfdd4cec1dfa98cd41fc11f54d53c41c8f93e7b69b13ef28c6e6717f86705f0606789c3a5d4de99a5193bcf9a0c269664de1f64aa5023a36c4d5b1a69f85e81932aee3b6f46fbd3fc05fac689c5facf77ac8b8bce984c7df6fd8984bb3784d0cdb0fe3fda0e6e214d238ec0ca58f61396de7335fe87ad3493be43286b4a485ca6a0375fd1d9dcb194533ecab0a2db2f30a5a6e1ddfeafa30658c3b91b790973ddbc8252bc3046cb033e9dde390562b5db1ec91f3287a3240a4d0998315d3b563c02a49b15ee49d01c78743dddaab8b00b58b61628311d4540a37b17147bbec11a14adf0f01c50583ed833935cb95090b6acaf8455698add6c2e4a4c83090647873d9eb10d0037acdc9fd0e46d42fe92023db987032ef687d3ffb048fe6a3505bc3308a690155ed347425b8031d94f9720fadab7e5680ce4cf323bbdd4b90afac11c644a268aaa6d12d3c9e265b488e730106514cf8c18fe04b23c6fcf18a4b633fbf3ed1c70578996878e38daa770d66afcbe855bd52400e221017a675748555836e54ab25be10305cae5f5d3b40f2722739a9089734f993466633b3cd10357ec4d5610bf49d2704ddaca10c21d7175d1ab80d312f0a3a5768f81568fec075c6cfd68c10fb7a24d1721639a71d241b6d3a9d554dcfcc300e956ed1c431f1113af688d0f20922b1d1303a42c7c4103b81daa54739519bc43294340268877e130f925f6f98da31323a751812e5baa47d2fdbf137075421ce83276eb98ee4a8cd58bdd5861acb548b47b8cfe912270cf14b38364b955eb32f7d46440041660318562150c33aa7304359e44ff15367696698abe1a700224fc46bfa36daee1479eff0d56a1c8453218f7da71f61a3eba1e2bbbaa85e9ea4376ab0961ec0b3a4dd59dd949d17a1e7400af305338ef9cd3e398c3a45ece9948a3d4e05c348605dd6e48f6cd64460aa216589554b7bf86e9131bf11b29bc0dfbf5a2422076212e4a5e445e8016732029103c8644dfe458b153d50d81174434bfb553384eed42dcc949d492fc28119653a1472b96ad3069bf18359b0eabe2bcf7acdec788053401d144daef245198b539e13a58d52907d63671ef",
      "starterCode": "let x = 1, y = 0, vx = 0, vy = 1;\nfor (let i = 0; i < steps; i++) {\n  const r3 = Math.hypot(x, y) ** 3, ax = -x / r3, ay = -y / r3;\n  x += vx * dt; y += vy * dt; vx += ax * dt; vy += ay * dt; }\nconst r = Math.hypot(x, y), E = 0.5 * (vx * vx + vy * vy) - 1 / r;\nreturn { rEnd: Number(r.toFixed(2)), energy: Number(E.toFixed(2)) };",
      "argNames": [
        "steps",
        "dt"
      ],
      "sampleArgs": [
        942,
        0.02
      ],
      "diagramKind": "orbit_euler_vs_symplectic",
      "initialDiagramState": {
        "tone": "bad",
        "headline": "NAIVE FORWARD EULER: Outward Spiral (Fake Energy Leak!)",
        "bars": [
          {
            "label": "True Radius r",
            "value": "1.00 circular",
            "ratio": 0.42,
            "tone": "ok"
          },
          {
            "label": "Euler r @ 3 Laps",
            "value": "1.44 (spiraled out!)",
            "ratio": 0.88,
            "tone": "bad"
          },
          {
            "label": "Euler Energy E",
            "value": "-0.34 (leaked +0.16!)",
            "ratio": 0.72,
            "tone": "bad"
          }
        ],
        "subline": "Stepping straight along old tangent speed pushes r outside the circle every tick."
      },
      "invariantLabel": "Total Energy per Kilogram E = ½v² − 1/r",
      "canvasSim": "orbit_symplectic",
      "stops": [
        {
          "label": "v0 = 1.00 (Circular Orbit)",
          "invariant_value": "E = 0.50 - 1.00 = -0.500 < 0 (locked circular ring, r = 1.00 forever)",
          "diagram_state": {
            "tone": "ok",
            "headline": "v0 = 1.00: Bound Circular Orbit (E = -0.500)",
            "bars": [
              {
                "label": "Motion ½v²",
                "value": "+0.500",
                "ratio": 0.5,
                "tone": "ok"
              },
              {
                "label": "Gravity Well -1/r",
                "value": "-1.000",
                "ratio": 1.0,
                "tone": "ok"
              },
              {
                "label": "Total Energy E",
                "value": "-0.500 (Bound)",
                "ratio": 0.5,
                "tone": "ok"
              }
            ],
            "subline": "Inward gravity bend balances sideways speed at constant distance r = 1.00."
          }
        },
        {
          "label": "v0 = 1.18 (Slingshot Ellipse)",
          "invariant_value": "E = 0.696 - 1.00 = -0.304 < 0 (closed oval orbit: fast near planet, slow far out)",
          "diagram_state": {
            "tone": "ok",
            "headline": "v0 = 1.18: Closed Oval Slingshot (E = -0.304)",
            "bars": [
              {
                "label": "Motion ½v²",
                "value": "+0.696",
                "ratio": 0.7,
                "tone": "ok"
              },
              {
                "label": "Gravity Well -1/r",
                "value": "-1.000",
                "ratio": 1.0,
                "tone": "ok"
              },
              {
                "label": "Total Energy E",
                "value": "-0.304 (Closed)",
                "ratio": 0.3,
                "tone": "ok"
              }
            ],
            "subline": "Ship coasts high, trades speed for height, and swings right back to r = 1.00."
          }
        },
        {
          "label": "v0 = 1.44 (Escape > √2!)",
          "invariant_value": "E = 1.037 - 1.00 = +0.037 >= 0 (beats 1.414 escape speed -> one-way hyperbola!)",
          "diagram_state": {
            "tone": "warn",
            "headline": "v0 = 1.44: One-Way Escape Curve (E = +0.037 >= 0)",
            "bars": [
              {
                "label": "Motion ½v²",
                "value": "+1.037",
                "ratio": 1.0,
                "tone": "warn"
              },
              {
                "label": "Gravity Well -1/r",
                "value": "-1.000",
                "ratio": 0.96,
                "tone": "ok"
              },
              {
                "label": "Total Energy E",
                "value": "+0.037 (Escapes!)",
                "ratio": 0.15,
                "tone": "warn"
              }
            ],
            "subline": "Motion energy exceeds the entire gravity well—ship bends past planet and never loops back."
          }
        }
      ],
      "questions": [
        {
          "qkey": "ch4-slingshot-symplectic-orbit:q0",
          "salt": "d265739be736556841f04f4cc695fffb",
          "optionCount": 3,
          "expectedHash": "dd70b758210460c18abfc7651245712b28f1f6dac804f754db8c89838d550454",
          "sealed": "617993e860e85dc71d7e9a0d8e16408c086b2e9edb658d69322a47f6999a6d0f1a0c77d4c551dd8dfc4938a1356d055caa3ffb89291d2004fd297eaae9b3f02ae74753d9fed8120e6a7b32adc6cb9a0a10579626549b665a932dfc29f38d4f30b9efabbd1d825c49b746e83103d1ad7539096bc02380d655723c05ac7ae760da3f12f53be717f20603c501897334e9fc7084a417141378ce2641de16f80a7393e2bd6e544fc24c4e9c54a119c899cddd792d92b7facb823e9e748b96286841c0e3c2820be5a6b230777d348b8804c5fbb99a5a9e248e5779aa7397103e16ec1a030659f9301cf43f666814551b1bbd359662a8c72c8d210b85628433bf58feab92be55173529694ebfe2e8892795679face1230e957eff24ac674d6cf8d2ca31fa77de41782ddccca4cba19162a2f592663bcb63e710ae62a63d697d5c7a67ee89e1748dc82fd9c65048865c4a5ecfad838e87d0a71eca78e923e62dc7061fe6c859be9b17bcb0190070340a8facc758"
        },
        {
          "qkey": "ch4-slingshot-symplectic-orbit:q1",
          "salt": "a958481a18bad411923940ab44f5ec0c",
          "optionCount": 3,
          "expectedHash": "4d37535f2d16e32405035801f9b9968462f843c74f9f475843735a06c940520e",
          "sealed": "95d307fb8c73f31034b094bd170313a243e5a0db28367b34ee10db7deb24c69961bc9c18f3b9586bf5b5dab93052c3212ab9581419e83d83c22092b1f7900b3df87dd018b338d4e91a0e7a6202660115f6a3921b8e0e781254b496f7719b72854207275b9d07a8af07be8963e46a37968d8f26c46435a4126353ab1ddcf01895aed3d6cdb7cd06c181f2000b5cf9f3ae2c7520a72ce59ff1bc95d63141d4dd8d9c48998d2a498a3543b2ba6a0836b4884a7bca3a0ffe3efb5cf4c575198443b8165249b622910932d37db94f861abc6fc9017deb89d23c720d7fee9394488b6ccfb2d4583e638e3227816c166ac510a8cefc2088b7448ce7df1337a545a12989f23c8ef307c8dad7590fd750ad35452b270253df2514ab573571d4d37047a777abc276ee572648fd9fee59dbdf10849cacd70a752c2bc610c0a7e46c538a833f53"
        },
        {
          "qkey": "ch4-slingshot-symplectic-orbit:q2",
          "salt": "8a78bc2c0c9161b145f1659b01a0b80c",
          "optionCount": 3,
          "expectedHash": "a505f02193fd7350feb7cf616525edc7a495b53c83efd183c23035be2fa8f038",
          "sealed": "d278a082b13fe9c6c2138a76697c277aa144e077b1fd00f8a00843aac22c1fef15fcd310734967ce67321206cf55619e4855306e3671c530f60dbe439b80880e36adab76fb688885f12aceada1593b1fdaf6ac11a7ad79e1495c329ed3cb80e309cfc694eb4b94e0d57a8e0a1cf582cea13d5ca929ae9df400ab9b4cb05d01eef43b6c9f12a12e34ec0a710fe6d04055748d2ab64ba89609f11232350dde682869804698f4aa0c966a18d5cb5a304972ad6d053e7392e75fd4b1120e66358712d162649f7aff16a5c380a08c1c7c615b1ca7b4ab1a38652c80e5e3b9abac507e7633d49c44fea1a7fd199553aa2e0b192e7c5022339d2c7cd59fa733253d7d89b63d4c41a36e80ecfc44028179e4bbc26e779e29a1ba45631c2b93354d39dc1cf52c15da221ec9760c3aa1ba80fcfe323d1501c7c1408f15a24d7256d763d729d30945fe0891fae9662d9459dbebbf27287fef7787216a3061295ad8c371ba673432345c5883f9aa0ed69d4ada52c81cecb78e97f07b52edf823d1668ace24cd76fcefff4a6aefbb987aeb3a49afca644a22d5fee92db44d835b77c387b5aca57f6e37ed8a0f82e264c7b16602e7f403d25e86c93bf8cc36b1c2a4"
        }
      ],
      "rcSalt": "c796ce42c1b7b058179bc060dbb846c1",
      "rcSealed": "77bbc784975ab52f4d88aee416d5b325d2a242332d88dcc362fd4b06023a18ad01c455ef4ed7af7a64196649c31219efc6cd1aa86abd84c1bd0c41ad9cacf295b960f9ed57b2ae0fc4bec859dd9d674ff0b2090487746cd90781a83eda00a69ee4fc677d38160b8245f0fcd17158cd4789520b46390c02f793b0936b1cdcc5571a291b3d3791350050fa99c8bbfa4816282d0649c72b2ed74cb390b49701c48326664b265ed95fdcb88ed069d8b80cccbd3a8deeb3242f7b4bc8810f793df9542fac07ce8c9a67dcd39b11080de2"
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

  function buildWorkerScript(argNames, code) {
    const params = argNames.join(', ');
    return [
      '"use strict";',
      'function __learnerFn(' + params + ') {',
      String(code),
      '}',
      'self.onmessage = function (ev) {',
      '  const args = ev.data.args;',
      '  try {',
      '    const result = __learnerFn(...args);',
      '    self.postMessage({ ok: true, value: result });',
      '  } catch (err) {',
      '    self.postMessage({ ok: false, error: err && err.message ? err.message : String(err) });',
      '  }',
      '};',
    ].join('\n');
  }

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
  const activeCanvasLoops = [];

  function drawPhysicsCanvas(canvasNode, kind, stopIdx, scrubNorm, animSec) {
    if (!canvasNode || !kind) return;
    const g = canvasNode.getContext('2d');
    if (!g) return;
    const W = canvasNode.width;
    const H = canvasNode.height;
    g.fillStyle = '#FAF8F4';
    g.fillRect(0, 0, W, H);

    if (kind === 'lander_secant') {
      const dtPresets = [4.0, 1.0, 0.1, 0.001];
      const dt = scrubNorm !== null
        ? Math.max(0.001, 4.0 * Math.pow(0.00025, scrubNorm))
        : (dtPresets[stopIdx] || 4.0);
      const tHit = 4.0;
      const pos = t => 3 * t * t;
      const secSlope = (pos(tHit) - pos(tHit - dt)) / dt;
      const animT = (animSec % 3.2) / 3.2 * 4.0;
      const alt = Math.max(0, 48 - pos(animT));

      // Left column: Moon lander drop shaft
      g.strokeStyle = '#D8D2C5';
      g.lineWidth = 1.5;
      g.strokeRect(16, 18, 152, H - 36);
      g.fillStyle = '#E6DFD1';
      g.fillRect(17, H - 42, 150, 23);
      g.fillStyle = '#57606A';
      g.font = '700 11px ui-monospace, monospace';
      g.fillText('MOON PAD (0 m)', 34, H - 26);

      const landerY = 38 + ((48 - alt) / 48) * (H - 96);
      g.fillStyle = secSlope > 15.5 ? '#1F6E43' : '#A62626';
      g.beginPath();
      g.arc(92, landerY, 13, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#1F2328';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(81, landerY + 11); g.lineTo(74, landerY + 20);
      g.moveTo(103, landerY + 11); g.lineTo(110, landerY + 20);
      g.stroke();

      g.fillStyle = '#1F2328';
      g.font = '700 11.5px ui-monospace, monospace';
      g.fillText(`dt = ${dt < 0.01 ? dt.toFixed(3) : dt.toFixed(2)} s`, 24, 36);
      g.fillStyle = '#214FA8';
      g.fillText(`Secant: ${secSlope.toFixed(2)} m/s`, 24, 54);
      g.fillStyle = '#1F6E43';
      g.fillText('Tangent: 24.00 m/s', 24, 72);

      // Right plot: s(t) = 3t^2 parabola + blue secant chord + green tangent at t = 4s
      const ox = 216, oy = H - 36, pw = W - 244, ph = H - 64;
      const mapX = t => ox + (t / 4.2) * pw;
      const mapY = s => oy - (s / 52) * ph;

      g.strokeStyle = '#1F2328';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(ox, 20); g.lineTo(ox, oy); g.lineTo(ox + pw, oy);
      g.stroke();

      // Curve s(t) = 3t^2
      g.strokeStyle = '#1F2328';
      g.lineWidth = 2.4;
      g.beginPath();
      for (let k = 0; k <= 80; k++) {
        const tk = (k / 80) * 4.0;
        const x = mapX(tk), y = mapY(pos(tk));
        if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();

      // True tangent line at t = 4 (slope 24)
      g.save();
      g.setLineDash([5, 4]);
      g.strokeStyle = '#1F6E43';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(mapX(2.0), mapY(48 - 24 * 2.0));
      g.lineTo(mapX(4.15), mapY(48 + 24 * 0.15));
      g.stroke();
      g.restore();

      // Shrinking blue secant chord [4 - dt, 4]
      const t0 = Math.max(0, tHit - dt);
      const s0 = pos(t0);
      g.strokeStyle = '#214FA8';
      g.lineWidth = 2.8;
      g.beginPath();
      g.moveTo(mapX(t0), mapY(s0));
      g.lineTo(mapX(tHit), mapY(48));
      g.stroke();

      g.fillStyle = '#214FA8';
      g.beginPath(); g.arc(mapX(t0), mapY(s0), 5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1F6E43';
      g.beginPath(); g.arc(mapX(tHit), mapY(48), 5.5, 0, Math.PI * 2); g.fill();

      g.fillStyle = '#57606A';
      g.font = '600 11.5px system-ui, sans-serif';
      g.fillText('Fall distance s(t) = 3t² (meters) vs time t (0..4 s)', ox + 8, 28);
    } else if (kind === 'thrust_integral') {
      const slicePresets = [4, 10, 40, 100];
      const nSlices = scrubNorm !== null
        ? Math.max(4, Math.round(4 + scrubNorm * 96))
        : (slicePresets[stopIdx] || 4);
      const dt = 2.0 / nSlices;
      const sweepFrac = Math.min(1, ((animSec % 3.6) / 2.8));
      const activeCount = Math.max(1, Math.round(nSlices * sweepFrac));

      // Left plot: v(t) impulse rectangles; Right plot: accumulated y(t) + recovered slope dY/dt
      const lx = 34, ly = H - 36, lw = (W / 2) - 56, lh = H - 68;
      const rx = (W / 2) + 22, ry = H - 36, rw = (W / 2) - 46, rh = H - 68;

      g.strokeStyle = '#1F2328';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(lx, 24); g.lineTo(lx, ly); g.lineTo(lx + lw, ly);
      g.moveTo(rx, 24); g.lineTo(rx, ry); g.lineTo(rx + rw, ry);
      g.stroke();

      let v = 0, y = 4.0;
      const yPts = [[0, 4.0]];
      for (let i = 0; i < nSlices; i++) {
        const t = i * dt;
        const a = -6 + 6 * t;
        v += a * dt;
        y += v * dt;
        yPts.push([t + dt, y]);

        if (i < activeCount) {
          const bx = lx + (t / 2.0) * lw;
          const bw = Math.max(1.5, (dt / 2.0) * lw - 0.5);
          const speedMag = Math.abs(v);
          const bh = Math.min(lh, (speedMag / 3.4) * lh);
          g.fillStyle = 'rgba(33, 79, 168, 0.24)';
          g.strokeStyle = '#214FA8';
          g.lineWidth = 1;
          g.fillRect(bx, ly - bh, bw, bh);
          if (nSlices <= 45) g.strokeRect(bx, ly - bh, bw, bh);
        }
      }

      // Exact continuous |v(t)| = 6t - 3t^2 reference curve on left
      g.strokeStyle = '#1F6E43';
      g.lineWidth = 2.2;
      g.beginPath();
      for (let k = 0; k <= 60; k++) {
        const tk = (k / 60) * 2.0;
        const vk = Math.abs(-6 * tk + 3 * tk * tk);
        const px = lx + (tk / 2.0) * lw;
        const py = ly - (vk / 3.4) * lh;
        if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();

      // Accumulated altitude y(t) on right
      g.strokeStyle = Math.abs(y) <= 0.5 ? '#1F6E43' : '#A62626';
      g.lineWidth = 2.6;
      g.beginPath();
      yPts.forEach(([pt, pyVal], idx) => {
        const px = rx + (pt / 2.0) * rw;
        const clamped = Math.max(-3.6, Math.min(4.2, pyVal));
        const py = ry - ((clamped + 3.6) / 7.8) * rh;
        if (idx === 0) g.moveTo(px, py); else g.lineTo(px, py);
      });
      g.stroke();

      // Pad zero line on right
      const padY = ry - (3.6 / 7.8) * rh;
      g.save();
      g.setLineDash([4, 4]);
      g.strokeStyle = '#57606A';
      g.beginPath(); g.moveTo(rx, padY); g.lineTo(rx + rw, padY); g.stroke();
      g.restore();

      g.fillStyle = '#1F2328';
      g.font = '700 11.5px ui-monospace, monospace';
      g.fillText(`${nSlices} slices (dt=${dt.toFixed(3)}s): area = Σ |v|·dt`, lx, 18);
      g.fillText(`Touchdown err: ${Math.abs(y).toFixed(2)} m (pad = 0.00 m)`, rx, 18);
    } else if (kind === 'spring_wave') {
      const presets = [{ k: 4, m: 1 }, { k: 16, m: 1 }, { k: 4, m: 4 }, { k: 16, m: 4 }];
      const km = scrubNorm !== null
        ? { k: Number((2 + scrubNorm * 18).toFixed(1)), m: 2 }
        : (presets[stopIdx] || presets[0]);
      const dt = 0.02;
      const simSteps = 320;
      let x = 1.0, v = 0.0;
      const trace = [];
      for (let i = 0; i < simSteps; i++) {
        const a = -(km.k / km.m) * x;
        v += a * dt;
        x += v * dt;
        trace.push(x);
      }
      const liveIdx = Math.floor(((animSec * 50) % simSteps));
      const curX = trace[liveIdx] || 0;

      // Left: mechanical pier + zig-zag spring + mass block
      const wallX = 22, midY = H / 2 + 8;
      const blockX = 112 + curX * 42;
      const blockSize = km.m >= 3 ? 38 : 28;
      g.fillStyle = '#1F2328';
      g.fillRect(wallX, midY - 46, 8, 92);

      g.strokeStyle = '#214FA8';
      g.lineWidth = km.k >= 12 ? 3.2 : 2.0;
      g.beginPath();
      g.moveTo(wallX + 8, midY);
      const coils = 7;
      const span = (blockX - blockSize / 2) - (wallX + 8);
      for (let c = 1; c <= coils; c++) {
        const cx = wallX + 8 + ((c - 0.5) / coils) * span;
        const cy = midY + (c % 2 === 0 ? -13 : 13);
        g.lineTo(cx, cy);
      }
      g.lineTo(blockX - blockSize / 2, midY);
      g.stroke();

      g.fillStyle = '#E7F4EC';
      g.strokeStyle = '#1F6E43';
      g.lineWidth = 2.4;
      g.fillRect(blockX - blockSize / 2, midY - blockSize / 2, blockSize, blockSize);
      g.strokeRect(blockX - blockSize / 2, midY - blockSize / 2, blockSize, blockSize);

      // Right: emergent wave trace (zero Math.sin in integrator!)
      const ox = 204, oy = midY, pw = W - 226, ampPx = (H - 72) * 0.42;
      g.strokeStyle = '#D8D2C5';
      g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + pw, oy); g.stroke();

      g.strokeStyle = '#1F6E43';
      g.lineWidth = 2.4;
      g.beginPath();
      for (let i = 0; i < trace.length; i++) {
        const px = ox + (i / trace.length) * pw;
        const py = oy - trace[i] * ampPx;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();

      const period = (2 * Math.PI * Math.sqrt(km.m / km.k)).toFixed(2);
      g.fillStyle = '#1F2328';
      g.font = '700 11.5px ui-monospace, monospace';
      g.fillText(`k=${km.k}, m=${km.m} -> a = -(k/m)x  |  Emergent Period T ≈ ${period} s (0 trig calls!)`, 22, 22);
    } else if (kind === 'orbit_symplectic') {
      const vPresets = [1.0, 1.18, 1.44];
      const v0 = scrubNorm !== null
        ? Number((0.88 + scrubNorm * 0.58).toFixed(2))
        : (vPresets[stopIdx] || 1.0);
      const dt = 0.025;
      const totalSteps = 340;
      const animLimit = 40 + Math.floor(((animSec * 90) % (totalSteps - 40)));

      // Forward Euler (spirals out!) vs Symplectic Velocity-First (conserves orbital geometry!)
      let ex = 1, ey = 0, evx = 0, evy = v0;
      let sx = 1, sy = 0, svx = 0, svy = v0;
      const eulerPts = [[ex, ey]];
      const sympPts = [[sx, sy]];
      for (let i = 0; i < animLimit; i++) {
        const er3 = Math.pow(Math.hypot(ex, ey), 3) || 1;
        const eax = -ex / er3, eay = -ey / er3;
        ex += evx * dt; ey += evy * dt;
        evx += eax * dt; evy += eay * dt;
        eulerPts.push([ex, ey]);

        const sr3 = Math.pow(Math.hypot(sx, sy), 3) || 1;
        const sax = -sx / sr3, say = -sy / sr3;
        svx += sax * dt; svy += say * dt;
        sx += svx * dt; sy += svy * dt;
        sympPts.push([sx, sy]);
      }

      const cx = 185, cy = H / 2 + 8, scale = v0 >= 1.38 ? 34 : 52;
      // Central planet
      g.fillStyle = '#214FA8';
      g.beginPath(); g.arc(cx, cy, 11, 0, Math.PI * 2); g.fill();

      // Naive Forward Euler trail (red dashed outward spiral)
      g.save();
      g.setLineDash([4, 4]);
      g.strokeStyle = '#A62626';
      g.lineWidth = 2;
      g.beginPath();
      eulerPts.forEach(([px, py], idx) => {
        const vx = clampVal(cx + px * scale, 10, 365);
        const vy = clampVal(cy - py * scale, 28, H - 12);
        if (idx === 0) g.moveTo(vx, vy); else g.lineTo(vx, vy);
      });
      g.stroke();
      g.restore();

      // Symplectic Velocity-First trail (solid green closed orbit / true conic)
      g.strokeStyle = '#1F6E43';
      g.lineWidth = 2.6;
      g.beginPath();
      sympPts.forEach(([px, py], idx) => {
        const vx = clampVal(cx + px * scale, 10, 365);
        const vy = clampVal(cy - py * scale, 28, H - 12);
        if (idx === 0) g.moveTo(vx, vy); else g.lineTo(vx, vy);
      });
      g.stroke();

      const sR = Math.hypot(sx, sy);
      const eR = Math.hypot(ex, ey);
      const eSymp = 0.5 * (svx * svx + svy * svy) - 1 / sR;
      const eEuler = 0.5 * (evx * evx + evy * evy) - 1 / eR;

      // Right pane: Live Energy Conservation Readout
      const rx = 388;
      g.fillStyle = '#1F2328';
      g.font = '700 11.5px ui-monospace, monospace';
      g.fillText(`Launch speed v0 = ${v0.toFixed(2)}`, rx, 44);
      g.fillStyle = '#A62626';
      g.fillText(`Euler E (leaks!): ${eEuler >= 0 ? '+' : ''}${eEuler.toFixed(3)}`, rx, 76);
      g.fillStyle = '#1F6E43';
      g.fillText(`Symplectic E:     ${eSymp >= 0 ? '+' : ''}${eSymp.toFixed(3)}`, rx, 104);
      g.fillStyle = '#57606A';
      g.font = '600 11.5px system-ui, sans-serif';
      g.fillText(eSymp < 0 ? 'E < 0: Bound closed orbit' : 'E >= 0: Hyperbolic escape!', rx, 134);
      g.fillText('Red dashed = Forward Euler', rx, 166);
      g.fillText('Green solid = Velocity-First', rx, 186);
    }
  }

  function clampVal(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  let rafHandle = null;
  const tOrigin = performance.now();
  function tickCanvases(nowMs) {
    if (!document.hidden) {
      const sec = (nowMs - tOrigin) / 1000;
      for (const item of activeCanvasLoops) {
        if (!item.canvas.closest('[hidden]')) {
          drawPhysicsCanvas(item.canvas, item.kind, item.getStopIdx(), item.getScrub(), sec);
        }
      }
    }
    rafHandle = requestAnimationFrame(tickCanvases);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafHandle !== null) {
      cancelAnimationFrame(rafHandle);
      rafHandle = null;
    } else if (!document.hidden && activeCanvasLoops.length > 0 && rafHandle === null) {
      rafHandle = requestAnimationFrame(tickCanvases);
    }
  });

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
          const blob = new Blob([buildWorkerScript(argNames, code)], { type: 'text/javascript' });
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

    // Beat 2: Single-Variable Live Flip (+ optional 60fps #FAF8F4 Physics-Calculus Canvas)
    let currentStopIdx = 0;
    let customScrubNorm = null;
    const simCanvasB1 = document.getElementById(`canvas-b1-${ch.id}`);
    const simCanvasB2 = document.getElementById(`canvas-b2-${ch.id}`);
    const simSlider = document.getElementById(`sim-range-${ch.id}`);
    const simReadout = document.getElementById(`sim-readout-${ch.id}`);

    if (ch.canvasSim && simCanvasB1) {
      activeCanvasLoops.push({
        canvas: simCanvasB1,
        kind: ch.canvasSim,
        getStopIdx: () => (unlockedBeat1 ? ch.stops.length - 1 : 0),
        getScrub: () => null,
      });
    }
    if (ch.canvasSim && simCanvasB2) {
      activeCanvasLoops.push({
        canvas: simCanvasB2,
        kind: ch.canvasSim,
        getStopIdx: () => currentStopIdx,
        getScrub: () => customScrubNorm,
      });
    }
    if (simSlider) {
      simSlider.addEventListener('input', () => {
        customScrubNorm = Number(simSlider.value) / 1000;
        if (simReadout) {
          simReadout.textContent = `Live scrub: ${Math.round(customScrubNorm * 100)}%`;
        }
      });
    }

    const invReadout = document.getElementById(`inv-${ch.id}`);
    const stopBtns = Array.from(document.querySelectorAll(`[data-flip-chapter="${ch.id}"]`));
    stopBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-stop-index') || '0');
        const stop = ch.stops[idx];
        if (!stop) return;
        currentStopIdx = idx;
        customScrubNorm = null;
        if (simSlider && ch.stops.length > 1) {
          simSlider.value = String(Math.round((idx / (ch.stops.length - 1)) * 1000));
        }
        if (simReadout) {
          simReadout.textContent = stop.label;
        }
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

  if (activeCanvasLoops.length > 0 && !document.hidden) {
    rafHandle = requestAnimationFrame(tickCanvases);
  }
  updateOverallProgress();
})();
