"""Dispatch one sealed classroom release to two stations with different service histories."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys

import lab

SIGNED_PRODUCT = 19
SIGNED_RELEASE = 307
STATIONS = (("Pier", 19, 311), ("Ridge", 19, 302))
QUESTION = "Install this signed issue on Pier and Ridge? Give the two decisions in station order."
CHOICES = ("install", "hold")


def prepare(crypto):
    frame = lab.seal_fixture(crypto, lab.NonceLedger(), 2, lab.fixture_nonce(19),
                             signed_product=SIGNED_PRODUCT, signed_release=SIGNED_RELEASE,
                             image=(lab.ROOT / "fixtures/weather-diagnostic.elf").read_bytes())
    if frame is None:
        raise lab.LabError("Could not issue the dispatch frame")
    events, _ = lab.receive(crypto, frame, SIGNED_PRODUCT, SIGNED_RELEASE, lab.version_policy)
    if not any(step["stage"] == "agreement" and step["status"] == "pass" for step in events):
        raise lab.LabError("Dispatch issue did not pass signature and header checks")
    return frame


def briefing(frame):
    print(f"Dispatch WX-19  |  frame SHA-256 {hashlib.sha256(frame).hexdigest()[:16]}")
    print(f"Publisher signature verified. Signed product {SIGNED_PRODUCT}. Signed release {SIGNED_RELEASE}.")
    for name, product, installed in STATIONS:
        print(f"{name:6} product {product}, installed release {installed}")
    print(QUESTION)


def record(directory, submission):
    directory.mkdir(exist_ok=True, parents=True)
    for i in range(1, 10000):
        path = directory / f"dispatch-{i:04d}.json"
        try:
            with path.open("x") as stream:
                json.dump(submission, stream, indent=2)
                stream.write("\n")
        except FileExistsError:
            continue
        return path
    raise ValueError("Attempt directory is full; choose a new --attempt-dir")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("open")
    submit = sub.add_parser("submit")
    submit.add_argument("pier", choices=CHOICES)
    submit.add_argument("ridge", choices=CHOICES)
    submit.add_argument("--because", required=True, help="your explanation of the fields controlling each decision")
    submit.add_argument("--help-used", required=True, help="none or the assistance you used")
    submit.add_argument("--attempt-dir", type=Path, default=Path("attempts"))
    args = parser.parse_args()
    if args.command == "submit" and not (args.because.strip() and args.help_used.strip()):
        parser.error("Record your explanation and assistance before submitting.")
    with lab.tools() as (crypto, scratch):
        frame = prepare(crypto)
        briefing(frame)
        if args.command == "open":
            print('After predicting: python3 dispatch.py submit PIER RIDGE --because "your reason" --help-used "none or help"')
            return 0
        source = (lab.ROOT / "policy.c").read_text()
        frozen = scratch / "submitted.c"
        frozen.write_text(source)
        predictions = [args.pier, args.ridge]
        submission = dict(question=QUESTION, stations=STATIONS, signed_product=SIGNED_PRODUCT,
                          signed_release=SIGNED_RELEASE, frame_sha256=hashlib.sha256(frame).hexdigest(),
                          prediction=predictions, reason=args.because, assistance=args.help_used, policy=source)
        path = record(args.attempt_dir, submission)
        print(f"Saved prediction and C source in {path}")
        learner = lab.load_policy(frozen, scratch)
        correct = True
        results = []
        for (name, product, installed), guess in zip(STATIONS, predictions):
            events, image = lab.receive(crypto, frame, product, installed, learner)
            _, reference = lab.receive(crypto, frame, product, installed, lab.version_policy)
            expected = "install" if reference is not None else "hold"
            observed = "install" if image is not None else "hold"
            correct = correct and expected == observed == guess
            result = dict(station=name, expected=expected, observed=observed, stages=events)
            if image is not None:
                target = path.with_suffix(f".{name.lower()}.elf")
                with target.open("xb") as output:
                    output.write(image)
                result["image_sha256"] = hashlib.sha256(image).hexdigest()
                print(f"Image for inspection: {target} ({len(image)} bytes)")
            results.append(result)
            print(f"{name}: predicted {guess}, your installer {observed}, reference {expected}")
            for step in events:
                print(f"  {step['stage']} {step['status']}  {step['detail']}")
        with path.with_suffix(".result.json").open("x") as stream:
            json.dump(results, stream, indent=2)
            stream.write("\n")
        print("Both decisions match." if correct else "Review the first disagreement and submit a revision.")
        print("Review the written explanation with another maintainer.")
        return int(not correct)


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (lab.LabError, OSError, AttributeError, ValueError, subprocess.TimeoutExpired) as error:
        sys.exit(f"dispatch: {error}")
