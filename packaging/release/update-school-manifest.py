#!/usr/bin/env python3
"""Deterministically regenerate and validate School/ftl-files.json for FTL Studio."""

import base64
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[2]
CLI = ROOT / "cli"
DEFAULT_SCHOOL = ROOT / "studio-stage" / "School"

REQUIRED_LABS = {"ocean", "workshop"}
OPTIONAL_LABS = {"replay-booth", "living-coast"}

MUST_ENTRIES = {
    "index.html",
    "Start.html",
    "start-here.txt",
    "tools.html",
    "follow-spot/index.html",
    "midnight/index.html",
    "midnight/midnight-mail.zip",
    "cinema/index.html",
    "cinema/night-owl-starter.zip",
    "cinema/night-owl-worked.zip",
    "cinema/night-owl-team.zip",
    "updraft/index.html",
    "updraft/Updraft.html",
    "updraft/direct-a-screen.zip",
    "updraft/updraft-worked.zip",
    "updraft/rehearsal-notice.zip",
    "updraft/orchestra/index.html",
    "parade/index.html",
    "parade/Night-Parade.html",
    "parade/print.jpg",
    "parade/parade-starter.zip",
    "parade/parade-worked.zip",
    "parade/toy-bot.zip",
    "interface-studio/index.html",
    "interface-studio/practice/index.html",
    "library/index.html",
    "examples/index.html",
    "examples/index.json",
    "labs/replay-booth/reply/index.html",
    "labs/workshop/post/index.html",
    "labs/workshop/dispatch/index.html",
    *(f"labs/{name}/index.html" for name in REQUIRED_LABS | OPTIONAL_LABS),
    "algo/index.html",
    "algo/kids/index.html",
    "algo/river/index.html",
    "algo/arena/index.html",
    "algo/thinking/index.html",
}

ILLEGAL_PATH_RE = re.compile(r'(^|/)\.|[<>:"\\|?*\x00-\x1f]|[. ](/|$)')
FORBIDDEN_FILE_RE = re.compile(
    r"(^|/)(reference_solution|part_a[_.]|course-qa/|lock\.m?js$|lock\.py$|.*contract.*\.m?js$)|\.test\.|\.sealed$",
    re.IGNORECASE,
)
WINDOWS_RESERVED_RE = re.compile(r"^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\..*)?$", re.IGNORECASE)
APPLEDOUBLE_MAGIC = b"\x00\x05\x16\x07"


class InlineScriptHasher(HTMLParser):
    """Extract inline <script> bodies (without src=) exactly as browsers hash them for CSP."""

    def __init__(self):
        super().__init__(convert_charrefs=False)
        self._in_inline_script = False
        self._chunks = []
        self.digests = []

    def handle_starttag(self, tag, attrs):
        if tag.lower() == "script":
            attr_names = {k.lower() for k, _ in attrs}
            if "src" not in attr_names:
                self._in_inline_script = True
                self._chunks = []

    def handle_data(self, data):
        if self._in_inline_script:
            self._chunks.append(data)

    def handle_entityref(self, name):
        if self._in_inline_script:
            self._chunks.append(f"&{name};")

    def handle_charref(self, name):
        if self._in_inline_script:
            self._chunks.append(f"&#{name};")

    def handle_endtag(self, tag):
        if tag.lower() == "script" and self._in_inline_script:
            body = "".join(self._chunks).encode("utf-8")
            digest = base64.b64encode(hashlib.sha256(body).digest()).decode("ascii")
            raw = base64.b64decode(digest)
            if len(raw) != 32 or base64.b64encode(raw).decode("ascii") != digest:
                raise ValueError(f"Invalid SHA-256 base64 digest generated: {digest}")
            if digest not in self.digests:
                self.digests.append(digest)
            self._in_inline_script = False
            self._chunks = []


def file_sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as src:
        for chunk in iter(lambda: src.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def purge_macos_volume_metadata(school_dir: Path) -> int:
    """Clean Finder .DS_Store and exFAT AppleDouble ._* metadata files without hiding real dotfiles."""
    removed = 0
    for item in sorted(school_dir.rglob("*")):
        if item.is_symlink() or not item.is_file():
            continue
        if item.name == ".DS_Store":
            item.unlink()
            removed += 1
        elif item.name.startswith("._"):
            with item.open("rb") as fh:
                magic = fh.read(4)
            if magic == APPLEDOUBLE_MAGIC:
                item.unlink()
                removed += 1
    return removed


def build_manifest(school_dir: Path) -> dict[str, list[str]]:
    if school_dir.is_symlink() or not school_dir.is_dir():
        raise SystemExit(f"Expected a real School directory: {school_dir}")

    purge_macos_volume_metadata(school_dir)

    seen_casefold: set[str] = set()
    files: dict[str, list[str]] = {}

    for entry in sorted(school_dir.rglob("*")):
        rel = entry.relative_to(school_dir).as_posix()
        if rel == "ftl-files.json":
            if entry.is_symlink() or not entry.is_file():
                raise SystemExit("School/ftl-files.json must be a regular file")
            continue
        if (
            entry.is_symlink()
            or rel.casefold() in seen_casefold
            or ILLEGAL_PATH_RE.search(rel)
            or any(WINDOWS_RESERVED_RE.fullmatch(part) for part in entry.relative_to(school_dir).parts)
            or FORBIDDEN_FILE_RE.search(rel)
        ):
            raise SystemExit(f"Unexpected item in School: {rel}")
        seen_casefold.add(rel.casefold())
        if entry.is_dir():
            continue
        if not entry.is_file():
            raise SystemExit(f"Expected a regular file in School: {rel}")

        digests: list[str] = []
        if entry.suffix.lower() == ".html":
            parser = InlineScriptHasher()
            parser.feed(entry.read_text(encoding="utf-8"))
            digests = parser.digests
        files[rel] = digests

    missing = sorted(MUST_ENTRIES - files.keys())
    if missing:
        raise SystemExit(f"Missing required School entry points: {missing}")

    examples_dir = school_dir / "examples"
    cli_examples = CLI / "examples"
    if cli_examples.is_dir():
        example_items = json.loads((examples_dir / "index.json").read_text(encoding="utf-8"))
        check_names = [
            "index.json",
            *(f"{item['id']}/{fname}" for item in example_items for fname in item["files"]),
        ]
        for name in check_names:
            if (
                name.startswith(("/", "."))
                or ".." in name
                or "\\" in name
                or file_sha256(examples_dir / name) != file_sha256(cli_examples / name)
            ):
                raise SystemExit(f"Browser and terminal example differ: {name}")

    manifest_path = school_dir / "ftl-files.json"
    encoded = (json.dumps(files, indent=2, sort_keys=True) + "\n").encode("utf-8")
    if len(encoded) > (2 << 20):
        raise SystemExit(f"School/ftl-files.json exceeds 2 MiB studio limit ({len(encoded)} bytes)")
    manifest_path.write_bytes(encoded)
    purge_macos_volume_metadata(school_dir)
    return files


def main(argv: list[str]) -> int:
    if len(argv) > 2:
        raise SystemExit("Usage: update-school-manifest.py [SCHOOL_DIR]")
    target = Path(argv[1]).resolve() if len(argv) == 2 else DEFAULT_SCHOOL.resolve()
    files = build_manifest(target)
    inline_count = sum(1 for v in files.values() if v)
    print(
        f"Updated {target / 'ftl-files.json'}: {len(files)} files indexed "
        f"({inline_count} HTML files with inline script SHA-256 digests)."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
