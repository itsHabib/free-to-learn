"""Package the CLI with a snapshot of curated, offline browser lessons."""

import datetime
import gzip
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tarfile
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[2]
CLI = ROOT / "cli"
MODULE = "github.com/itsHabib/free-to-learn/cli"
TARGETS = ("darwin_arm64", "darwin_amd64", "linux_amd64", "linux_arm64",
           "windows_amd64", "windows_arm64")
REQUIRED = {"ocean", "workshop"}
OPTIONAL = {"replay-booth", "living-coast"}


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as src:
        for chunk in iter(lambda: src.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def snapshot(labs, stage):
    names = set()
    seen = set()
    for src in sorted(labs.rglob("*")):
        rel = src.relative_to(labs)
        if src.name == ".DS_Store" or src.name.startswith("._"):
            continue
        if src.name.casefold() in {"reference_solution.mjs", "part_a_grading.json", "part_a.sealed"}:
            raise SystemExit(f"Author or terminal grading file in browser lab: {rel}")
        if (rel.parts[0] not in REQUIRED | OPTIONAL or src.is_symlink()
                or any(s.startswith(".") or s.endswith((" ", ".")) or
                       re.search(r'[<>:"\\|?*\x00-\x1f]', s) for s in rel.parts)
                or str(rel).casefold() in seen):
            raise SystemExit(f"Unexpected file in the prepared labs directory: {rel}")
        seen.add(str(rel).casefold())
        if src.is_dir():
            continue
        if not src.is_file():
            raise SystemExit(f"Expected a regular file: {rel}")
        dest = stage / "labs" / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dest)
        names.add(rel.parts[0])
    for name in names | REQUIRED:
        if not (stage / "labs" / name / "index.html").is_file():
            raise SystemExit(f"Missing {name}/index.html under {labs}")
    return sorted(names)


def school_snapshot(src, stage):
    # Ivy has already selected the learner files. Reject any drift between
    # the HTTP player's list, the browser edition and the program archives.
    manifest = src / "ftl-files.json"
    if manifest.is_symlink() or not manifest.is_file():
        raise SystemExit("Choose a complete School folder with ftl-files.json")
    files = json.loads(manifest.read_text(encoding="utf-8"))
    must = {"index.html", "Start.html", "start-here.txt", "tools.html", "follow-spot/index.html",
            "midnight/index.html", "midnight/midnight-mail.zip",
            "cinema/index.html", "cinema/night-owl-starter.zip", "cinema/night-owl-worked.zip",
            "cinema/night-owl-team.zip",
            "updraft/index.html", "updraft/Updraft.html", "updraft/direct-a-screen.zip",
            "updraft/updraft-worked.zip", "updraft/rehearsal-notice.zip", "updraft/orchestra/index.html",
            "parade/index.html", "parade/Night-Parade.html", "parade/print.jpg",
            "parade/parade-starter.zip", "parade/parade-worked.zip", "parade/toy-bot.zip",
            "interface-studio/index.html", "interface-studio/practice/index.html",
            "library/index.html", "examples/index.html", "examples/index.json", "labs/replay-booth/reply/index.html",
            "labs/workshop/post/index.html", "labs/workshop/dispatch/index.html",
            "algo/index.html", "algo/kids/index.html", "algo/river/index.html",
            "algo/arena/index.html", "algo/thinking/index.html"}
    must.update("labs/" + name + "/index.html" for name in REQUIRED | OPTIONAL)
    if not isinstance(files, dict) or not must <= files.keys():
        raise SystemExit("Missing school entry points")
    paths = set(files) | {"ftl-files.json"}
    seen = set()
    for file in sorted(src.rglob("*")):
        rel = file.relative_to(src).as_posix()
        if file.name == ".DS_Store" or file.name.startswith("._"):
            continue
        if (file.is_symlink() or rel.casefold() in seen or
                re.search(r'(^|/)\.|[<>:"\\|?*\x00-\x1f]|[. ](/|$)', rel) or
                any(re.fullmatch(r'(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\..*)?', part, re.I) for part in file.relative_to(src).parts) or
                re.search(r'(^|/)(reference_solution|part_a[_.]|course-qa/|lock\.m?js$|lock\.py$|.*contract.*\.m?js$)|\.test\.|\.sealed$', rel, re.I)):
            raise SystemExit(f"Unexpected item in School: {rel}")
        seen.add(rel.casefold())
        if file.is_dir():
            continue
        if not file.is_file() or rel not in paths:
            raise SystemExit(f"Unlisted school file: {rel}")
        target = stage / "School" / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(file, target)
        paths.remove(rel)
    if paths:
        raise SystemExit(f"Missing school files: {sorted(paths)[:3]}")
    # An agent following a study must receive the same source and instructions.
    examples = src / "examples"
    for name in ["index.json", *[
            f"{x['id']}/{n}" for x in json.loads((examples / "index.json").read_text(encoding="utf-8"))
            for n in x["files"]]]:
        if (name.startswith(("/", ".")) or ".." in name or "\\" in name or
                digest(examples / name) != digest(CLI / "examples" / name)):
            raise SystemExit(f"Browser and terminal example differ: {name}")
    shutil.copyfile(src / "start-here.txt", stage / "Start Here.txt")
    return sorted(REQUIRED | OPTIONAL)


def starter(stage, osname):
    if osname == "windows":
        path = stage / "Open School.cmd"
        path.write_bytes(b'@echo off\r\nsetlocal\r\n"%~dp0ftl.exe" play school\r\nif errorlevel 1 pause\r\n')
    else:
        path = stage / ("Open School.command" if osname == "darwin" else "Open School.sh")
        path.write_bytes(b'#!/bin/sh\nset -eu\ncd "$(dirname "$0")"\nexec ./ftl play school\n')
        path.chmod(0o755)
    return path


def archive(stage, out, exe):
    # Stable ordering and timestamps keep archive hashes independent of the host.
    files = sorted(
        f for f in stage.rglob("*")
        if f.is_file() and f.name != ".DS_Store" and not f.name.startswith("._")
    )
    if out.suffix == ".zip":
        with zipfile.ZipFile(out, "x") as dst:
            for f in files:
                info = zipfile.ZipInfo(f.relative_to(stage).as_posix())
                info.compress_type = zipfile.ZIP_DEFLATED
                info.create_system = 3
                info.external_attr = (stat.S_IFREG | (0o755 if f == exe or f.suffix in (".command", ".sh") else 0o644)) << 16
                with f.open("rb") as src, dst.open(info, "w") as entry:
                    shutil.copyfileobj(src, entry)
    else:
        with out.open("xb") as raw, gzip.GzipFile(filename="", mode="wb", fileobj=raw, mtime=0) as gz:
            with tarfile.open(mode="w", fileobj=gz) as dst:
                for f in files:
                    info = tarfile.TarInfo(f.relative_to(stage).as_posix())
                    info.mode = 0o755 if f == exe or f.suffix in (".command", ".sh") else 0o644
                    info.size = f.stat().st_size
                    with f.open("rb") as src:
                        dst.addfile(info, src)


def copy_docs(stage, school=False):
    for name in (("LICENSE",) if school else ("README.md", "STUDIO.md", "LICENSE")):
        shutil.copyfile(CLI / name, stage / name)
    for name in ("LICENSE.md", "LICENSES/MIT.txt", "LICENSES/CC-BY-4.0.txt",
                 "THIRD-PARTY-NOTICES.md", "LICENSE-SCOPE.json", "QUALIFICATION.md"):
        if school and name in ("LICENSE-SCOPE.json", "QUALIFICATION.md"):
            continue  # These list the public release, not this local build.
        path = stage / name
        path.parent.mkdir(exist_ok=True)
        if (ROOT / name).is_file():
            shutil.copyfile(ROOT / name, path)
        else:
            # A sparse checkout may omit the license subdirectory.
            path.write_bytes(subprocess.check_output(["git", "show", f"HEAD:{name}"],
                             cwd=ROOT, env=dict(os.environ, GIT_NO_LAZY_FETCH="1")))


def main():
    school = sys.argv[1:2] == ["--school"]
    args = sys.argv[2:] if school else sys.argv[1:]
    if len(args) != 2:
        raise SystemExit("Usage: build-studio.sh [--school] LESSONS_DIR NEW_OUT_DIR")
    labs, out = (Path(s).resolve() for s in args)
    if not labs.is_dir() or out == labs or labs in out.parents:
        raise SystemExit("Choose a prepared labs directory and a separate output directory.")
    if out.exists() and (not out.is_dir() or any(out.iterdir())):
        raise SystemExit(f"Output must be new or empty: {out}")
    targets = os.getenv("FTL_TARGETS", " ".join(TARGETS)).split()
    if not targets or len(targets) != len(set(targets)) or not set(targets) <= set(TARGETS):
        raise SystemExit(f"Choose unique FTL_TARGETS from {' '.join(TARGETS)}")
    default_version = "0.6.3"
    if school:
        # The version printed on the guide also names all four ZIPs.
        guide = labs / "tools.html"
        if guide.is_symlink() or not guide.is_file():
            raise SystemExit("Missing local school guide")
        label = re.search(r'<b id="edition">([0-9a-zA-Z.+_-]+)</b>', guide.read_text("utf-8"))
        if not label:
            raise SystemExit("Missing edition in School/tools.html")
        default_version = label.group(1)
    version = os.getenv("FTL_VERSION", default_version).lstrip("v")
    commit = os.getenv("FTL_COMMIT") or subprocess.check_output(
        ["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    date = os.getenv("FTL_BUILD_DATE") or datetime.datetime.now(
        datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    if not all(re.fullmatch(r"[\w][\w.+:-]*", value, re.ASCII) for value in (version, commit, date)):
        raise SystemExit("Invalid FTL_VERSION, FTL_COMMIT or FTL_BUILD_DATE")
    flags = f"-s -w -X {MODULE}.Version={version} -X {MODULE}.Commit={commit} -X {MODULE}.BuildDate={date}"

    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".studio-", dir=out.parent) as tmp:
        stage = Path(tmp) / "stage"
        artifacts = Path(tmp) / "archives"
        artifacts.mkdir()
        names = school_snapshot(labs, stage) if school else snapshot(labs, stage)
        if school and version != default_version:
            # An explicit test-build override changes only the staged label.
            guide = stage / "School" / "tools.html"
            guide.write_text(guide.read_text("utf-8").replace(label.group(0),
                             f'<b id="edition">{version}</b>', 1), encoding="utf-8")
        copy_docs(stage, school)
        if any(t.startswith("windows_") for t in targets):
            for script in ("Install-FTL.ps1", "Smoke-FTL.ps1"):
                shutil.copyfile(ROOT / "packaging" / "windows" / script, artifacts / script)
        for target in targets:
            goos, arch = target.split("_")
            windows = goos == "windows"
            exe = stage / ("ftl.exe" if windows else "ftl")
            print(f"Building Studio {version} for {goos}/{arch}", flush=True)
            subprocess.run(["go", "build", "-tags", "studio", "-trimpath", "-buildvcs=false",
                            "-ldflags", flags, "-o", str(exe), "./cmd/ftl"],
                           cwd=CLI, check=True,
                           env=dict(os.environ, GOOS=goos, GOARCH=arch, CGO_ENABLED="0"))
            manifest = dict(edition="studio", version=version, commit=commit, built=date,
                            os=goos, arch=arch, labs=names)
            if school:
                launcher = starter(stage, goos)
                manifest.update(school="School", school_files_sha256=digest(stage / "School/ftl-files.json"),
                                examples=len(json.loads((stage / "School/examples/index.json").read_text(encoding="utf-8"))))
            (stage / "studio.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
            suffix = ".zip" if windows or school else ".tar.gz"
            archive(stage, artifacts / f"ftl_studio_{version}_{target}{suffix}", exe)
            exe.unlink()
            if school:
                launcher.unlink()
        checksums = "".join(f"{digest(p)}  {p.name}\n" for p in sorted(artifacts.iterdir()) if not p.name.startswith("._") and p.name != ".DS_Store")
        (artifacts / "checksums.txt").write_text(checksums, encoding="ascii")
        for file in list(artifacts.iterdir()):
            if file.name.startswith("._") or file.name == ".DS_Store":
                continue
            file.rename(out / file.name)
    print(f"Local archives and checksums ready in {out}")


if __name__ == "__main__":
    main()
