# 05 · Worked notebook

Compute **calibration** evidence inside each requested **domain** so one strong population never masks a weak one.

Twelve winning rows from a single **episode** look like `12` samples if you count rows. Grouping by `episodeId` shows `episodes = 1`, below the `10`-episode floor, so `select` must **abstain**.

![Repeated rows in one episode do not add independent evidence](figures/worked-calibration.svg)

```json
{
  "easy": { "lo": 0.8, "hi": 1.0000001, "n": 90, "yes": 90, "episodes": 90, "p": 1, "rowRate": 1, "interval": [0.8568435305510875, 1] },
  "hard": { "lo": 0.8, "hi": 1.0000001, "n": 10, "yes": 0, "episodes": 10, "p": 0, "rowRate": 0, "interval": [0, 0.4294694083467376] },
  "easyDecision": { "use": true, "reason": "supported", "probability": 1, "interval": [0.8568435305510875, 1], "episodes": 90, "domain": "easy" },
  "hardDecision": { "use": false, "reason": "uncertain", "probability": 0, "interval": [0, 0.4294694083467376], "episodes": 10, "domain": "hard" }
}
```

This output came from the author demonstration and is not your submission.

## Complete and change

Within one domain, put `[1, 1, 0, 0]` in episode `A` and `[0]` in episode `B`. Compute each episode rate and their equal-weight mean (`0.25`), then compare it to the raw row mean (`0.40`). Next, replace `B` with `12` rows from one episode, confirm a duplicate `(episodeId, revision)` throws an error, and test an unseen domain.
