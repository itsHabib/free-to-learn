"""Offline evidence for the fictional weather-station release gate."""

import argparse
from collections.abc import Callable
from contextlib import contextmanager
import ctypes
import hashlib
import json
import os
from pathlib import Path
import shlex
import shutil
import struct
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
HEADER = struct.Struct(">2sBBIH")
MANIFEST = struct.Struct(">BIH")
MAGIC = b"WX"
DEFAULT_IMAGE = struct.pack(">4sHhI", b"WXIM", 60, -1, 3)
NONCE_LENGTH = 12
TAG_LENGTH = 16
SIGNATURE_LENGTH = 64
KEYS = {slot: hashlib.sha256(f"classroom aes key {slot}".encode()).digest() for slot in (1, 2)}
SIGNING_SEED = bytes.fromhex("89708808fe11af492ce6fba45c0077750760a36283bc62151983398a52a953fa")
TRUSTED_PUBLIC_KEY = bytes.fromhex("c59a270219e80e7441c879268ab8530f97c4996c59636577a773d2862c93a756")
CASE_IDS = (
    "good", "repeat-same-key", "repeat-other-key", "tag",
    "signature", "header", "wrong-device", "stale",
)
TITLES = {
    "good": ("First delivery", "The operator receives a frame and the station's installed state."),
    "repeat-same-key": ("Queued delivery A", "A sender schedules another seal after issuing the displayed frame."),
    "repeat-other-key": ("Queued delivery B", "A sender schedules this frame after an earlier issuance."),
    "tag": ("Relay delivery", "The station receives a frame forwarded by a relay."),
    "signature": ("Mirror delivery", "The station receives a frame forwarded by a mirror."),
    "header": ("Catalog delivery", "The station receives a frame from the release catalog."),
    "wrong-device": ("Station B", "A second station receives the same frame as the first station."),
    "stale": ("Late delivery", "The same frame arrives after the receiving station's state changed."),
}
Policy = Callable[[int, int, int, int], int]


class LabError(Exception):
    """A prerequisite or tool failed."""


class Crypto:
    def __init__(self, binary: Path):
        self.binary = binary

    def run(self, operation: str, *values: bytes) -> bytes | None:
        cmd = [self.binary, operation, *(value.hex() for value in values)]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
        if result.returncode == 0:
            return bytes.fromhex(result.stdout.strip())
        if result.returncode == 1 and operation in {"open", "verify"} and not result.stdout:
            return None
        raise LabError(f"OpenSSL helper could not complete {operation} (status {result.returncode})")


def openssl_flags() -> tuple[list[str], list[str]]:
    prefix = os.environ.get("OPENSSL_PREFIX")
    if not prefix and shutil.which("brew"):
        result = subprocess.run(
            ["brew", "--prefix", "openssl@3"], capture_output=True, text=True, timeout=10
        )
        if result.returncode == 0:
            prefix = result.stdout.strip()
    if prefix:
        path = Path(prefix)
        if not (path / "include/openssl/evp.h").is_file():
            raise LabError("OpenSSL headers missing in OPENSSL_PREFIX or Homebrew's openssl@3 prefix")
        return [f"-I{path / 'include'}"], [f"-L{path / 'lib'}", f"-Wl,-rpath,{path / 'lib'}", "-lcrypto"]
    if shutil.which("pkg-config"):
        result = subprocess.run(
            ["pkg-config", "--cflags", "--libs", "openssl"],
            capture_output=True, text=True, timeout=10,
        )
        if result.returncode == 0:
            return [], shlex.split(result.stdout)
    return [], ["-lcrypto"]


def compile_c(source: Path, target: Path, before: list[str], after: list[str]) -> None:
    compiler = os.environ.get("CC", "cc")
    command = [compiler, "-std=c17", "-Wall", "-Wextra", "-Werror", *before, str(source), *after, "-o", str(target)]
    result = subprocess.run(command, capture_output=True, text=True, timeout=30,
                            env={**os.environ, "TMPDIR": str(target.parent)})
    if result.returncode:
        raise LabError(f"could not compile {source.name}\n{result.stderr.strip()}")


@contextmanager
def tools():
    with tempfile.TemporaryDirectory(prefix="crypto-boundary-") as scratch:
        folder = Path(scratch)
        helper = folder / "crypto"
        headers, libraries = openssl_flags()
        compile_c(ROOT / "crypto.c", helper, headers, libraries)
        yield Crypto(helper), folder


def load_policy(source: Path, scratch: Path) -> Policy:
    library = scratch / "policy.so"
    compile_c(source, library, ["-fPIC", "-shared"], [])
    policy = ctypes.CDLL(str(library)).allow_update
    policy.argtypes = [ctypes.c_uint8, ctypes.c_uint32, ctypes.c_uint8, ctypes.c_uint32]
    policy.restype = ctypes.c_int
    return policy


def version_policy(signed_product: int, release: int, product: int, installed: int) -> int:
    return int(signed_product == product and release > installed)


class NonceLedger:
    """Teaching recorder for one fixture generation run."""

    def __init__(self):
        self.issued: set[tuple[bytes, bytes]] = set()

    def reserve(self, slot: int, nonce: bytes) -> bool:
        # Scope by actual modeled key identity so aliases share a single scope.
        entry = (KEYS[slot], nonce)
        if entry in self.issued:
            return False
        self.issued.add(entry)
        return True


def fixture_nonce(counter: int) -> bytes:
    return b"weather-" + counter.to_bytes(4, "big")


def seal_fixture(
    crypto: Crypto, ledger: NonceLedger, slot: int, nonce: bytes, *,
    signed_product: int = 7, signed_release: int = 42,
    hint_product: int | None = None, bad_signature: bool = False,
    image: bytes = DEFAULT_IMAGE,
) -> bytes | None:
    if not ledger.reserve(slot, nonce):
        return None
    message = MANIFEST.pack(signed_product, signed_release, len(image)) + image
    signature = crypto.run("sign", SIGNING_SEED, message)
    if signature is None or len(signature) != SIGNATURE_LENGTH:
        raise LabError("OpenSSL helper returned no complete signature")
    if bad_signature:
        signature = signature[:-1] + bytes([signature[-1] ^ 1])
    plaintext = message + signature
    product_hint = signed_product if hint_product is None else hint_product
    header = HEADER.pack(MAGIC, slot, product_hint, signed_release, len(plaintext))
    sealed = crypto.run("seal", KEYS[slot], nonce, header, plaintext)
    if sealed is None or len(sealed) != len(plaintext) + TAG_LENGTH:
        raise LabError("OpenSSL helper returned no complete envelope")
    return header + nonce + sealed


def fixtures(crypto: Crypto) -> dict[str, bytes]:
    ledger = NonceLedger()
    nonce = fixture_nonce(1)
    good = seal_fixture(crypto, ledger, 1, nonce)
    if seal_fixture(crypto, ledger, 1, nonce) is not None:
        raise LabError("fixture generation accepted a duplicated key and nonce")
    other = seal_fixture(crypto, ledger, 2, nonce)
    signature = seal_fixture(crypto, ledger, 1, fixture_nonce(2), bad_signature=True)
    header = seal_fixture(crypto, ledger, 1, fixture_nonce(3), hint_product=8)
    if good is None or other is None or signature is None or header is None:
        raise LabError("fixture ledger rejected a distinct key and nonce")
    return {
        "good": good,
        "repeat-same-key": good,
        "repeat-other-key": other,
        "tag": good[:-1] + bytes([good[-1] ^ 1]),
        "signature": signature,
        "header": header,
        "wrong-device": good,
        "stale": good,
    }


def event(stage: str, ok: bool, detail: str) -> dict:
    return {"stage": stage, "status": "pass" if ok else "fail", "detail": detail}


def receive(crypto: Crypto, frame: bytes, product: int, installed: int, policy: Policy) -> tuple[list, bytes | None]:
    events = []
    body_offset = HEADER.size + NONCE_LENGTH
    if len(frame) < body_offset + TAG_LENGTH:
        return [event("framing", False, "The frame ends before its tag.")], None
    header = frame[:HEADER.size]
    magic, slot, hint_product, hint_release, sealed_length = HEADER.unpack(header)
    if magic != MAGIC or slot not in KEYS or len(frame) != body_offset + sealed_length + TAG_LENGTH:
        return [event("framing", False, "The frame identifier, key slot or length is invalid.")], None
    nonce = frame[HEADER.size:body_offset]
    plaintext = crypto.run("open", KEYS[slot], nonce, header, frame[body_offset:])
    if plaintext is None:
        return [event("authentication", False, "AES-GCM rejected the frame. The helper returned zero plaintext bytes.")], None
    events.append(event("authentication", True, "AES-GCM accepted the tag against the nonce, header and ciphertext."))
    if len(plaintext) < MANIFEST.size + SIGNATURE_LENGTH:
        events.append(event("signature", False, "The authenticated body cannot contain a complete signed record."))
        return events, None
    message, signature = plaintext[:-SIGNATURE_LENGTH], plaintext[-SIGNATURE_LENGTH:]
    if crypto.run("verify", TRUSTED_PUBLIC_KEY, message, signature) is None:
        events.append(event("signature", False, "Ed25519 rejected the exact manifest and image bytes."))
        return events, None
    events.append(event("signature", True, "Ed25519 verified the exact manifest and image bytes against the trusted public key."))
    signed_product, signed_release, length = MANIFEST.unpack_from(message)
    image = message[MANIFEST.size:]
    agrees = (hint_product, hint_release) == (signed_product, signed_release) and length == len(image)
    detail = (
        f"Header product {hint_product}, release {hint_release}. Signed product {signed_product}, "
        f"release {signed_release}. Declared image length {length}, actual {len(image)}."
    )
    events.append(event("agreement", agrees, detail))
    if not agrees:
        return events, None
    eligible = version_policy(signed_product, signed_release, product, installed) == 1
    allowed = eligible and policy(signed_product, signed_release, product, installed) == 1
    detail = f"Signed product {signed_product}, release {signed_release}. Device product {product}, installed {installed}."
    if allowed:
        detail += " Both device rules pass."
    elif eligible:
        detail += " Device rules pass. The supplied C policy refused release."
    else:
        detail += " Product must match and release must be newer."
    events.append(event("policy", allowed, detail))
    if not allowed:
        return events, None
    events.append(event("release", True, f"Released {len(image)} authenticated, signed image bytes."))
    return events, image


def field(name: str, offset: int, length: int, detail: str) -> dict:
    return {"name": name, "offset": offset, "length": length, "detail": detail}


def frame_fields(frame: bytes) -> list[dict]:
    offset = HEADER.size + NONCE_LENGTH
    return [
        field("Magic", 0, 2, "WX identifies the local classroom format. The tag covers these header bytes."),
        field("Key slot", 2, 1, "Selects a configured key. The tag covers this header byte."),
        field("Product hint", 3, 1, "A routing hint bound by the tag. It must match the signed product."),
        field("Release hint", 4, 4, "A big-endian hint bound by the tag. It must match the signed release."),
        field("Sealed-body length", 8, 2, "Big-endian ciphertext length. The tag covers these header bytes."),
        field("Nonce", HEADER.size, NONCE_LENGTH, "Public input to AES-GCM. The sender reserves it within this key's scope."),
        field("Ciphertext", offset, len(frame) - offset - TAG_LENGTH, "Encrypted manifest, image and signature."),
        field("Tag", len(frame) - TAG_LENGTH, TAG_LENGTH, "Verification binds the header and ciphertext to the key and nonce."),
    ]


def key_label(slot: int) -> str:
    return {1: "fleet-a", 2: "fleet-b"}[slot]


def assess_frame(
    crypto: Crypto, frames: dict, case_id: str, product=None, installed=None,
    policy: Policy = version_policy,
) -> dict:
    frame = frames[case_id]
    title, description = TITLES[case_id]
    product = product if product is not None else (8 if case_id == "wrong-device" else 7)
    installed = installed if installed is not None else (42 if case_id == "stale" else 41)
    if not 0 <= product <= 255 or not 0 <= installed <= 0xFFFFFFFF:
        raise LabError("device product must be 0–255 and the installed release must be 0–4294967295")
    slot = frame[2]
    nonce = frame[HEADER.size:HEADER.size + NONCE_LENGTH].hex()
    comparison = None
    events = []
    image = None
    if case_id in {"repeat-same-key", "repeat-other-key"}:
        first = frames["good"]
        comparison = {
            "label": "First issuance",
            "key": key_label(first[2]),
            "nonce": first[HEADER.size:HEADER.size + NONCE_LENGTH].hex(),
            "detail": "A sender had already reserved this pair and issued a sealed frame.",
        }
        distinct = case_id == "repeat-other-key"
        detail = (
            "This nonce is new in fleet-b's scope."
            if distinct else "The seal was refused before encryption. The displayed hex is the first issuance."
        )
        events.append(event("nonce", distinct, detail))
    if case_id != "repeat-same-key":
        observations, image = receive(crypto, frame, product, installed, policy)
        events.extend(observations)

    case = {
        "id": case_id, "title": title, "description": description, "hex": frame.hex(),
        "fields": frame_fields(frame), "key": key_label(slot), "nonce": nonce,
        "device": {"product": product, "installed": installed}, "events": events,
        "verdict": "release" if image is not None else "hold",
        "releasedBytes": len(image) if image is not None else 0,
    }
    if comparison is not None:
        case["comparison"] = comparison
    if image is not None:
        case["releasedHex"] = image.hex()
    return case


def assess(case_id: str, product=None, installed=None, policy: str | Path | None = None) -> dict:
    with tools() as (crypto, scratch):
        evaluator = load_policy(Path(policy).resolve(), scratch) if policy is not None else version_policy
        return assess_frame(crypto, fixtures(crypto), case_id, product, installed, evaluator)


def check_policy(crypto: Crypto, scratch: Path, source: Path) -> bool:
    policy = load_policy(source, scratch)
    passed = True
    cases = (
        ("first delivery", 7, 42, 7, 41, 1),
        ("other product", 7, 42, 8, 41, 0),
        ("same release", 7, 42, 7, 42, 0),
        ("older release", 7, 42, 7, 43, 0),
        ("forward jump", 7, 42, 7, 37, 1),
        ("transfer control", 161, 4097, 161, 2000, 1),
        ("transfer boundary", 161, 4097, 161, 4097, 0),
        ("unsigned counter", 200, 0xFFFFFFFF, 200, 0xFFFFFFFE, 1),
    )
    for label, signed_product, release, device_product, installed, want in cases:
        actual = policy(signed_product, release, device_product, installed)
        ok = actual == want
        passed = passed and ok
        print(f"{'PASS' if ok else 'FAIL'} {label} (expected {want}, got {actual})")

    frames = fixtures(crypto)
    for case_id, product, installed, want in (
        ("good", 7, 41, True),
        ("good", 8, 41, False),
        ("good", 7, 42, False),
        ("tag", 7, 41, False),
        ("signature", 7, 41, False),
        ("header", 7, 41, False),
    ):
        _, image = receive(crypto, frames[case_id], product, installed, policy)
        ok = (image is not None) == want
        passed = passed and ok
        print(f"{'PASS' if ok else 'FAIL'} integration {case_id} on product {product} at release {installed}")
    return passed


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("preflight", help="check that the compiler and OpenSSL helper work")
    sub.add_parser("demo", help="show results for all supplied cases")
    sub.add_parser("export-bench", help="produce offline browser evidence data")
    inspect = sub.add_parser("inspect", help="show byte fields and decisions for one case")
    inspect.add_argument("case", choices=CASE_IDS)
    inspect.add_argument("--product", type=int)
    inspect.add_argument("--installed", type=int)
    inspect.add_argument("--policy", type=Path, help="apply a compiled learner C policy")
    check = sub.add_parser("check", help="compile and check the learner's C policy")
    check.add_argument("--policy", type=Path, default=ROOT / "policy.c")
    args = parser.parse_args()

    try:
        with tools() as (crypto, scratch):
            if args.command == "check":
                return 0 if check_policy(crypto, scratch, args.policy.resolve()) else 1
            frames = fixtures(crypto)
            if args.command == "preflight":
                if crypto.run("public", SIGNING_SEED) != TRUSTED_PUBLIC_KEY:
                    raise LabError("Ed25519 fixture signer and receiver key disagree")
                _, image = receive(crypto, frames["good"], 7, 41, version_policy)
                if image is None:
                    raise LabError("known-good frame failed the round trip")
                print("PASS compiler, OpenSSL AES-256-GCM and Ed25519")
            elif args.command == "inspect":
                evaluator = load_policy(args.policy.resolve(), scratch) if args.policy else version_policy
                case = assess_frame(crypto, frames, args.case, args.product, args.installed, evaluator)
                print(json.dumps(case, indent=2))
            elif args.command == "export-bench":
                data = {"cases": [assess_frame(crypto, frames, case) for case in CASE_IDS]}
                print("window.BENCH_DATA = " + json.dumps(data, indent=2) + ";")
            else:
                for case in CASE_IDS:
                    observed = assess_frame(crypto, frames, case)
                    stages = ", ".join(f"{step['stage']}={step['status']}" for step in observed["events"])
                    print(f"{case}: {observed['verdict']} ({observed['releasedBytes']} bytes), {stages}")
    except (LabError, OSError, AttributeError, subprocess.TimeoutExpired) as error:
        print(f"lab: {error}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
