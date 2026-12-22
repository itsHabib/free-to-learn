"""Synthesize each cue once, using Ivy's existing Kokoro pipeline."""
import hashlib
import os
from pathlib import Path
import sys

from story import FILMS

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / "scripts/course-video"))
from pip_speech import load_model, write_line

VOICE = "af_heart"
SPEED = 0.67
DEFAULT_MODEL = "/Volumes/CLAUDE-WORK/ftl-island-lessons-20261122/tooling"


def cache_key(line):
    return hashlib.sha256(f"{VOICE}|{SPEED}|{line}".encode()).hexdigest()[:20]


def synth(folder):
    folder.mkdir(parents=True, exist_ok=True)
    model = None
    for film in FILMS:
        for scene in film.scenes:
            for line in scene.lines:
                dest = folder / (cache_key(line) + ".wav")
                if dest.exists():
                    continue
                if model is None:
                    model = load_model(Path(os.environ.get("KOKORO_TOOLING", DEFAULT_MODEL)))
                write_line(model, line, dest, voice=VOICE, speed=SPEED, trim_padding=True)
        print(f"Voice ready: {film.slug}", flush=True)


if __name__ == "__main__":
    synth(Path(sys.argv[1]))
