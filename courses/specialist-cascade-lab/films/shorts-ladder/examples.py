"""Deterministic parcel-desk fixtures. Costs, scores and cases are illustrative."""
from collections import Counter


def buy(balance, minimum, surcharge):
    if balance < minimum:
        return "precheck", balance
    total = minimum + surcharge
    if balance < total:
        return "postcheck", balance
    return "bought", balance - total


def evidence():
    parcels = ["domestic"] * 4 + ["customs"]
    seconds_per_parcel = {"Fast sorter": 1, "Senior planner": 3}
    planner_reviews = [len(parcels), parcels.count("customs")]

    def score_return(_):
        return {"stamp": "domestic", "score": 0.99}
    returns = ["customs"] * 3
    wrong = sum(score_return(p)["stamp"] != p for p in returns)
    scans = [(parcel, stage, i % 2) for i, parcel in enumerate("ABCDEFGHIJKL")
             for stage in ("pickup", "delivery")]
    def memorise(train, test):
        memory = {parcel: route for parcel, _, route in train}
        return sum(memory.get(parcel, 0) == route for parcel, _, route in test), len(test)
    sibling_score = memorise(scans[::2], scans[1::2])
    grouped_score = memorise([r for r in scans if r[0] in "ABCDEF"],
                             [r for r in scans if r[0] in "GHIJKL"])

    # Learn from complete, earlier sessions. Features are (large, glass).
    # Training frequencies make size the best one-question tree. Lookup only
    # knows the printed zone; the trained sorter has a joint size/material table.
    training_parcels = [(0, 0)] * 6 + [(1, 0)] * 3 + [(0, 1)] + [(1, 1)]
    labels = [(large, glass, 'hand' if large or glass else 'chute') for large, glass in training_parcels]
    def majority(values):
        return Counter(values).most_common(1)[0][0]
    # The same zone for this local batch; the baseline learns its most common action.
    common = majority([route for _, _, route in labels])
    leaves = [{v: majority([row[2] for row in labels if row[feature] == v]) for v in (0, 1)}
              for feature in (0, 1)]
    best = max((0, 1), key=lambda f: sum(leaves[f][row[f]] == row[2] for row in labels))
    joint = {(a, b): majority([row[2] for row in labels if row[:2] == (a, b)]) for a, b in training_parcels}
    sealed = [(0, 0), (1, 0), (0, 0), (0, 1), (0, 0), (0, 0)]
    def replay(policy):
        finished = 0
        for large, glass in sealed:
            if policy(large, glass) == 'chute' and (large or glass):
                break
            finished += 1
        return finished
    return dict(
        parcels=parcels, seconds_per_parcel=seconds_per_parcel, planner_reviews=planner_reviews,
        planner_seconds=[reviews * seconds_per_parcel["Senior planner"] for reviews in planner_reviews],
        confidence=round(100 * score_return("customs")["score"]), wrong=wrong,
        short_wallet=buy(2, 3, 2), loaded=buy(4, 3, 2), before=4, price=3, surcharge=2,
        sibling_score=sibling_score, grouped_score=grouped_score,
        replay_size=len(sealed), replay_parcels=sealed,
        delivered=[replay(lambda a,b: common), replay(lambda a,b: leaves[best][(a,b)[best]]),
                   replay(lambda a,b: joint[a,b])],
    )


if __name__ == "__main__":
    import json
    print(json.dumps(evidence(), indent=2))
