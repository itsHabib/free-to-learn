"""Run the sender journal and the signed-receipt exercises without third-party packages."""
import argparse
import hmac
from pathlib import Path
import sqlite3
import tempfile

from boundaries import accept_receipt, reserve

RECEIPT_KEY = b"weather-station-receipt-classroom-only"


REQUESTS = (
    ("first request", "north", 12),
    ("restart, same pair", "north", 12),
    ("separate key", "south", 12),
    ("next value", "north", 13),
)


def journal(path):
    db = sqlite3.connect(path)
    db.execute("CREATE TABLE IF NOT EXISTS issued (key_id TEXT, nonce BLOB, PRIMARY KEY(key_id, nonce))")
    return db


def nonce_cases():
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "issuance.db"
        for (title, key, counter), expected in zip(REQUESTS, (True, False, True, True)):
            nonce = counter.to_bytes(12, "big")
            db = journal(path)
            try:
                actual = reserve(db, key, nonce)
            finally:
                db.close()
            yield title, actual is expected, f"allowed={actual} expected={expected}"


def receipt_cases():
    body = b"station=7;release=42"
    tag = hmac.digest(RECEIPT_KEY, body, "sha256")
    for title, offered, presented, allowed in [
        ("intact receipt", body, tag, True),
        ("changed body", body + b"0", tag, False),
        ("changed tag", body, tag[:-1] + bytes([tag[-1] ^ 1]), False),
        ("short tag", body, tag[:-1], False),
    ]:
        consumed = []
        expected_tag = hmac.digest(RECEIPT_KEY, offered, "sha256")
        actual = accept_receipt(offered, presented, expected_tag, consumed.append)
        ok = actual is allowed and consumed == ([offered] if allowed else [])
        yield title, ok, f"accepted={actual} parser calls={len(consumed)} expected={int(allowed)}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("exercise", choices=("queue", "nonce", "receipt"))
    args = parser.parse_args()
    if args.exercise == "queue":
        print("Sender schedule. The sender closes and reopens its journal between rows.")
        for label, key, counter in REQUESTS:
            print(f"{label:22}  key={key}  nonce={counter:024x}")
        print("Predict which requests may seal, then run: python3 workshop.py nonce")
        return 0
    cases = list(nonce_cases() if args.exercise == "nonce" else receipt_cases())
    for title, passed, detail in cases:
        print(f"{'PASS' if passed else 'REPAIR'}  {title}: {detail}")
    return int(any(not passed for _, passed, _ in cases))


if __name__ == "__main__":
    raise SystemExit(main())
