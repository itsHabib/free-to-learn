window.BENCH_DATA = {
  "cases": [
    {
      "id": "good",
      "title": "First delivery",
      "description": "The operator receives a frame and the station's installed state.",
      "hex": "575801070000002a0053776561746865722d00000001534c05c3ca9f49d12b1f05fbbee9114882b9206f59611e9cdeaf8ed80f98bc89eb930b3155841738b92cc4b3e076f19392965d99d57f69aa458864cb4a13b3b06bb4a54e3e98c30a60df9bf64f054b35a05e80e29e00fdd1434c5a5a23e7ec560ef1c9",
      "fields": [
        {
          "name": "Magic",
          "offset": 0,
          "length": 2,
          "detail": "WX identifies the local classroom format. The tag covers these header bytes."
        },
        {
          "name": "Key slot",
          "offset": 2,
          "length": 1,
          "detail": "Selects a configured key. The tag covers this header byte."
        },
        {
          "name": "Product hint",
          "offset": 3,
          "length": 1,
          "detail": "A routing hint bound by the tag. It must match the signed product."
        },
        {
          "name": "Release hint",
          "offset": 4,
          "length": 4,
          "detail": "A big-endian hint bound by the tag. It must match the signed release."
        },
        {
          "name": "Sealed-body length",
          "offset": 8,
          "length": 2,
          "detail": "Big-endian ciphertext length. The tag covers these header bytes."
        },
        {
          "name": "Nonce",
          "offset": 10,
          "length": 12,
          "detail": "Public input to AES-GCM. The sender reserves it within this key's scope."
        },
        {
          "name": "Ciphertext",
          "offset": 22,
          "length": 83,
          "detail": "Encrypted manifest, image and signature."
        },
        {
          "name": "Tag",
          "offset": 105,
          "length": 16,
          "detail": "Verification binds the header and ciphertext to the key and nonce."
        }
      ],
      "key": "fleet-a",
      "nonce": "776561746865722d00000001",
      "device": {
        "product": 7,
        "installed": 41
      },
      "events": [
        {
          "stage": "authentication",
          "status": "pass",
          "detail": "AES-GCM accepted the tag against the nonce, header and ciphertext."
        },
        {
          "stage": "signature",
          "status": "pass",
          "detail": "Ed25519 verified the exact manifest and image bytes against the trusted public key."
        },
        {
          "stage": "agreement",
          "status": "pass",
          "detail": "Header product 7, release 42. Signed product 7, release 42. Declared image length 12, actual 12."
        },
        {
          "stage": "policy",
          "status": "pass",
          "detail": "Signed product 7, release 42. Device product 7, installed 41. Both device rules pass."
        },
        {
          "stage": "release",
          "status": "pass",
          "detail": "Released 12 authenticated, signed image bytes."
        }
      ],
      "verdict": "release",
      "releasedBytes": 12,
      "releasedHex": "5758494d003cffff00000003"
    },
    {
      "id": "repeat-same-key",
      "title": "Queued delivery A",
      "description": "A sender schedules another seal after issuing the displayed frame.",
      "hex": "575801070000002a0053776561746865722d00000001534c05c3ca9f49d12b1f05fbbee9114882b9206f59611e9cdeaf8ed80f98bc89eb930b3155841738b92cc4b3e076f19392965d99d57f69aa458864cb4a13b3b06bb4a54e3e98c30a60df9bf64f054b35a05e80e29e00fdd1434c5a5a23e7ec560ef1c9",
      "fields": [
        {
          "name": "Magic",
          "offset": 0,
          "length": 2,
          "detail": "WX identifies the local classroom format. The tag covers these header bytes."
        },
        {
          "name": "Key slot",
          "offset": 2,
          "length": 1,
          "detail": "Selects a configured key. The tag covers this header byte."
        },
        {
          "name": "Product hint",
          "offset": 3,
          "length": 1,
          "detail": "A routing hint bound by the tag. It must match the signed product."
        },
        {
          "name": "Release hint",
          "offset": 4,
          "length": 4,
          "detail": "A big-endian hint bound by the tag. It must match the signed release."
        },
        {
          "name": "Sealed-body length",
          "offset": 8,
          "length": 2,
          "detail": "Big-endian ciphertext length. The tag covers these header bytes."
        },
        {
          "name": "Nonce",
          "offset": 10,
          "length": 12,
          "detail": "Public input to AES-GCM. The sender reserves it within this key's scope."
        },
        {
          "name": "Ciphertext",
          "offset": 22,
          "length": 83,
          "detail": "Encrypted manifest, image and signature."
        },
        {
          "name": "Tag",
          "offset": 105,
          "length": 16,
          "detail": "Verification binds the header and ciphertext to the key and nonce."
        }
      ],
      "key": "fleet-a",
      "nonce": "776561746865722d00000001",
      "device": {
        "product": 7,
        "installed": 41
      },
      "events": [
        {
          "stage": "nonce",
          "status": "fail",
          "detail": "The seal was refused before encryption. The displayed hex is the first issuance."
        }
      ],
      "verdict": "hold",
      "releasedBytes": 0,
      "comparison": {
        "label": "First issuance",
        "key": "fleet-a",
        "nonce": "776561746865722d00000001",
        "detail": "A sender had already reserved this pair and issued a sealed frame."
      }
    },
    {
      "id": "repeat-other-key",
      "title": "Queued delivery B",
      "description": "A sender schedules this frame after an earlier issuance.",
      "hex": "575802070000002a0053776561746865722d000000016558a0902df0374cab2bf501c53a0c0b93612911d367d806722ecb2f07eb1b35a68710388bd522361a6a0097e9e49efe1438189ce3668be1bff4150b49f18e536923e1759d791fee9ff47b964cb66f5178c4bf161cbf09981a4bb1a0cdfde706e28331",
      "fields": [
        {
          "name": "Magic",
          "offset": 0,
          "length": 2,
          "detail": "WX identifies the local classroom format. The tag covers these header bytes."
        },
        {
          "name": "Key slot",
          "offset": 2,
          "length": 1,
          "detail": "Selects a configured key. The tag covers this header byte."
        },
        {
          "name": "Product hint",
          "offset": 3,
          "length": 1,
          "detail": "A routing hint bound by the tag. It must match the signed product."
        },
        {
          "name": "Release hint",
          "offset": 4,
          "length": 4,
          "detail": "A big-endian hint bound by the tag. It must match the signed release."
        },
        {
          "name": "Sealed-body length",
          "offset": 8,
          "length": 2,
          "detail": "Big-endian ciphertext length. The tag covers these header bytes."
        },
        {
          "name": "Nonce",
          "offset": 10,
          "length": 12,
          "detail": "Public input to AES-GCM. The sender reserves it within this key's scope."
        },
        {
          "name": "Ciphertext",
          "offset": 22,
          "length": 83,
          "detail": "Encrypted manifest, image and signature."
        },
        {
          "name": "Tag",
          "offset": 105,
          "length": 16,
          "detail": "Verification binds the header and ciphertext to the key and nonce."
        }
      ],
      "key": "fleet-b",
      "nonce": "776561746865722d00000001",
      "device": {
        "product": 7,
        "installed": 41
      },
      "events": [
        {
          "stage": "nonce",
          "status": "pass",
          "detail": "This nonce is new in fleet-b's scope."
        },
        {
          "stage": "authentication",
          "status": "pass",
          "detail": "AES-GCM accepted the tag against the nonce, header and ciphertext."
        },
        {
          "stage": "signature",
          "status": "pass",
          "detail": "Ed25519 verified the exact manifest and image bytes against the trusted public key."
        },
        {
          "stage": "agreement",
          "status": "pass",
          "detail": "Header product 7, release 42. Signed product 7, release 42. Declared image length 12, actual 12."
        },
        {
          "stage": "policy",
          "status": "pass",
          "detail": "Signed product 7, release 42. Device product 7, installed 41. Both device rules pass."
        },
        {
          "stage": "release",
          "status": "pass",
          "detail": "Released 12 authenticated, signed image bytes."
        }
      ],
      "verdict": "release",
      "releasedBytes": 12,
      "comparison": {
        "label": "First issuance",
        "key": "fleet-a",
        "nonce": "776561746865722d00000001",
        "detail": "A sender had already reserved this pair and issued a sealed frame."
      },
      "releasedHex": "5758494d003cffff00000003"
    },
    {
      "id": "tag",
      "title": "Relay delivery",
      "description": "The station receives a frame forwarded by a relay.",
      "hex": "575801070000002a0053776561746865722d00000001534c05c3ca9f49d12b1f05fbbee9114882b9206f59611e9cdeaf8ed80f98bc89eb930b3155841738b92cc4b3e076f19392965d99d57f69aa458864cb4a13b3b06bb4a54e3e98c30a60df9bf64f054b35a05e80e29e00fdd1434c5a5a23e7ec560ef1c8",
      "fields": [
        {
          "name": "Magic",
          "offset": 0,
          "length": 2,
          "detail": "WX identifies the local classroom format. The tag covers these header bytes."
        },
        {
          "name": "Key slot",
          "offset": 2,
          "length": 1,
          "detail": "Selects a configured key. The tag covers this header byte."
        },
        {
          "name": "Product hint",
          "offset": 3,
          "length": 1,
          "detail": "A routing hint bound by the tag. It must match the signed product."
        },
        {
          "name": "Release hint",
          "offset": 4,
          "length": 4,
          "detail": "A big-endian hint bound by the tag. It must match the signed release."
        },
        {
          "name": "Sealed-body length",
          "offset": 8,
          "length": 2,
          "detail": "Big-endian ciphertext length. The tag covers these header bytes."
        },
        {
          "name": "Nonce",
          "offset": 10,
          "length": 12,
          "detail": "Public input to AES-GCM. The sender reserves it within this key's scope."
        },
        {
          "name": "Ciphertext",
          "offset": 22,
          "length": 83,
          "detail": "Encrypted manifest, image and signature."
        },
        {
          "name": "Tag",
          "offset": 105,
          "length": 16,
          "detail": "Verification binds the header and ciphertext to the key and nonce."
        }
      ],
      "key": "fleet-a",
      "nonce": "776561746865722d00000001",
      "device": {
        "product": 7,
        "installed": 41
      },
      "events": [
        {
          "stage": "authentication",
          "status": "fail",
          "detail": "AES-GCM rejected the frame. The helper returned zero plaintext bytes."
        }
      ],
      "verdict": "hold",
      "releasedBytes": 0
    },
    {
      "id": "signature",
      "title": "Mirror delivery",
      "description": "The station receives a frame forwarded by a mirror.",
      "hex": "575801070000002a0053776561746865722d000000028eded1881470c2453fd40448ffc0ca89f1c13fc2a9864c1bad0742084502dc585cbe2541d27763f904e4f25498522bd0803a458cb9c9442be422acb6b299dadb3b34daa0c6aa8ced0fc125bd54402e258af1e4aaae9a464333c503a907d0a8d5de2d1f",
      "fields": [
        {
          "name": "Magic",
          "offset": 0,
          "length": 2,
          "detail": "WX identifies the local classroom format. The tag covers these header bytes."
        },
        {
          "name": "Key slot",
          "offset": 2,
          "length": 1,
          "detail": "Selects a configured key. The tag covers this header byte."
        },
        {
          "name": "Product hint",
          "offset": 3,
          "length": 1,
          "detail": "A routing hint bound by the tag. It must match the signed product."
        },
        {
          "name": "Release hint",
          "offset": 4,
          "length": 4,
          "detail": "A big-endian hint bound by the tag. It must match the signed release."
        },
        {
          "name": "Sealed-body length",
          "offset": 8,
          "length": 2,
          "detail": "Big-endian ciphertext length. The tag covers these header bytes."
        },
        {
          "name": "Nonce",
          "offset": 10,
          "length": 12,
          "detail": "Public input to AES-GCM. The sender reserves it within this key's scope."
        },
        {
          "name": "Ciphertext",
          "offset": 22,
          "length": 83,
          "detail": "Encrypted manifest, image and signature."
        },
        {
          "name": "Tag",
          "offset": 105,
          "length": 16,
          "detail": "Verification binds the header and ciphertext to the key and nonce."
        }
      ],
      "key": "fleet-a",
      "nonce": "776561746865722d00000002",
      "device": {
        "product": 7,
        "installed": 41
      },
      "events": [
        {
          "stage": "authentication",
          "status": "pass",
          "detail": "AES-GCM accepted the tag against the nonce, header and ciphertext."
        },
        {
          "stage": "signature",
          "status": "fail",
          "detail": "Ed25519 rejected the exact manifest and image bytes."
        }
      ],
      "verdict": "hold",
      "releasedBytes": 0
    },
    {
      "id": "header",
      "title": "Catalog delivery",
      "description": "The station receives a frame from the release catalog.",
      "hex": "575801080000002a0053776561746865722d00000003d3774be752dec24706b29decc9195d7b272be23b73eee86bc2c23d5e4180193c729eaee0e6c9cad01b0e5f6ef5c8e864625a1a0a8c91fb6628af3c0d3a3928caf9ca88216b4b1e1e229a3ac4baf6ec8aba3825a1dfd3448a5a2cbac98a5eb168f59082",
      "fields": [
        {
          "name": "Magic",
          "offset": 0,
          "length": 2,
          "detail": "WX identifies the local classroom format. The tag covers these header bytes."
        },
        {
          "name": "Key slot",
          "offset": 2,
          "length": 1,
          "detail": "Selects a configured key. The tag covers this header byte."
        },
        {
          "name": "Product hint",
          "offset": 3,
          "length": 1,
          "detail": "A routing hint bound by the tag. It must match the signed product."
        },
        {
          "name": "Release hint",
          "offset": 4,
          "length": 4,
          "detail": "A big-endian hint bound by the tag. It must match the signed release."
        },
        {
          "name": "Sealed-body length",
          "offset": 8,
          "length": 2,
          "detail": "Big-endian ciphertext length. The tag covers these header bytes."
        },
        {
          "name": "Nonce",
          "offset": 10,
          "length": 12,
          "detail": "Public input to AES-GCM. The sender reserves it within this key's scope."
        },
        {
          "name": "Ciphertext",
          "offset": 22,
          "length": 83,
          "detail": "Encrypted manifest, image and signature."
        },
        {
          "name": "Tag",
          "offset": 105,
          "length": 16,
          "detail": "Verification binds the header and ciphertext to the key and nonce."
        }
      ],
      "key": "fleet-a",
      "nonce": "776561746865722d00000003",
      "device": {
        "product": 7,
        "installed": 41
      },
      "events": [
        {
          "stage": "authentication",
          "status": "pass",
          "detail": "AES-GCM accepted the tag against the nonce, header and ciphertext."
        },
        {
          "stage": "signature",
          "status": "pass",
          "detail": "Ed25519 verified the exact manifest and image bytes against the trusted public key."
        },
        {
          "stage": "agreement",
          "status": "fail",
          "detail": "Header product 8, release 42. Signed product 7, release 42. Declared image length 12, actual 12."
        }
      ],
      "verdict": "hold",
      "releasedBytes": 0
    },
    {
      "id": "wrong-device",
      "title": "Station B",
      "description": "A second station receives the same frame as the first station.",
      "hex": "575801070000002a0053776561746865722d00000001534c05c3ca9f49d12b1f05fbbee9114882b9206f59611e9cdeaf8ed80f98bc89eb930b3155841738b92cc4b3e076f19392965d99d57f69aa458864cb4a13b3b06bb4a54e3e98c30a60df9bf64f054b35a05e80e29e00fdd1434c5a5a23e7ec560ef1c9",
      "fields": [
        {
          "name": "Magic",
          "offset": 0,
          "length": 2,
          "detail": "WX identifies the local classroom format. The tag covers these header bytes."
        },
        {
          "name": "Key slot",
          "offset": 2,
          "length": 1,
          "detail": "Selects a configured key. The tag covers this header byte."
        },
        {
          "name": "Product hint",
          "offset": 3,
          "length": 1,
          "detail": "A routing hint bound by the tag. It must match the signed product."
        },
        {
          "name": "Release hint",
          "offset": 4,
          "length": 4,
          "detail": "A big-endian hint bound by the tag. It must match the signed release."
        },
        {
          "name": "Sealed-body length",
          "offset": 8,
          "length": 2,
          "detail": "Big-endian ciphertext length. The tag covers these header bytes."
        },
        {
          "name": "Nonce",
          "offset": 10,
          "length": 12,
          "detail": "Public input to AES-GCM. The sender reserves it within this key's scope."
        },
        {
          "name": "Ciphertext",
          "offset": 22,
          "length": 83,
          "detail": "Encrypted manifest, image and signature."
        },
        {
          "name": "Tag",
          "offset": 105,
          "length": 16,
          "detail": "Verification binds the header and ciphertext to the key and nonce."
        }
      ],
      "key": "fleet-a",
      "nonce": "776561746865722d00000001",
      "device": {
        "product": 8,
        "installed": 41
      },
      "events": [
        {
          "stage": "authentication",
          "status": "pass",
          "detail": "AES-GCM accepted the tag against the nonce, header and ciphertext."
        },
        {
          "stage": "signature",
          "status": "pass",
          "detail": "Ed25519 verified the exact manifest and image bytes against the trusted public key."
        },
        {
          "stage": "agreement",
          "status": "pass",
          "detail": "Header product 7, release 42. Signed product 7, release 42. Declared image length 12, actual 12."
        },
        {
          "stage": "policy",
          "status": "fail",
          "detail": "Signed product 7, release 42. Device product 8, installed 41. Product must match and release must be newer."
        }
      ],
      "verdict": "hold",
      "releasedBytes": 0
    },
    {
      "id": "stale",
      "title": "Late delivery",
      "description": "The same frame arrives after the receiving station's state changed.",
      "hex": "575801070000002a0053776561746865722d00000001534c05c3ca9f49d12b1f05fbbee9114882b9206f59611e9cdeaf8ed80f98bc89eb930b3155841738b92cc4b3e076f19392965d99d57f69aa458864cb4a13b3b06bb4a54e3e98c30a60df9bf64f054b35a05e80e29e00fdd1434c5a5a23e7ec560ef1c9",
      "fields": [
        {
          "name": "Magic",
          "offset": 0,
          "length": 2,
          "detail": "WX identifies the local classroom format. The tag covers these header bytes."
        },
        {
          "name": "Key slot",
          "offset": 2,
          "length": 1,
          "detail": "Selects a configured key. The tag covers this header byte."
        },
        {
          "name": "Product hint",
          "offset": 3,
          "length": 1,
          "detail": "A routing hint bound by the tag. It must match the signed product."
        },
        {
          "name": "Release hint",
          "offset": 4,
          "length": 4,
          "detail": "A big-endian hint bound by the tag. It must match the signed release."
        },
        {
          "name": "Sealed-body length",
          "offset": 8,
          "length": 2,
          "detail": "Big-endian ciphertext length. The tag covers these header bytes."
        },
        {
          "name": "Nonce",
          "offset": 10,
          "length": 12,
          "detail": "Public input to AES-GCM. The sender reserves it within this key's scope."
        },
        {
          "name": "Ciphertext",
          "offset": 22,
          "length": 83,
          "detail": "Encrypted manifest, image and signature."
        },
        {
          "name": "Tag",
          "offset": 105,
          "length": 16,
          "detail": "Verification binds the header and ciphertext to the key and nonce."
        }
      ],
      "key": "fleet-a",
      "nonce": "776561746865722d00000001",
      "device": {
        "product": 7,
        "installed": 42
      },
      "events": [
        {
          "stage": "authentication",
          "status": "pass",
          "detail": "AES-GCM accepted the tag against the nonce, header and ciphertext."
        },
        {
          "stage": "signature",
          "status": "pass",
          "detail": "Ed25519 verified the exact manifest and image bytes against the trusted public key."
        },
        {
          "stage": "agreement",
          "status": "pass",
          "detail": "Header product 7, release 42. Signed product 7, release 42. Declared image length 12, actual 12."
        },
        {
          "stage": "policy",
          "status": "fail",
          "detail": "Signed product 7, release 42. Device product 7, installed 42. Product must match and release must be newer."
        }
      ],
      "verdict": "hold",
      "releasedBytes": 0
    }
  ]
};
