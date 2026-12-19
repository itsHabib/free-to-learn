#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
CLI_DIR="$REPO_ROOT/cli"

VERSION="${FTL_VERSION:-0.5.0-agents.1}"
VERSION="${VERSION#v}"
COMMIT="${FTL_COMMIT:-release-${VERSION}}"
BUILD_DATE="${FTL_BUILD_DATE:-2026-12-18T00:00:00Z}"
REPO_SLUG="${FTL_GITHUB_REPO:-itsHabib/free-to-learn}"
DIST_DIR="${1:-$REPO_ROOT/dist/release/v${VERSION}}"

START_TS="$(python3 -c 'import time; print(f"{time.time():.3f}")')"

if [[ -e "$DIST_DIR" || -L "$DIST_DIR" ]]; then
  echo "Choose a new output directory. Already exists: $DIST_DIR" >&2
  exit 1
fi
mkdir -p "$(dirname "$DIST_DIR")"
mkdir "$DIST_DIR"
DIST_DIR="$(cd "$DIST_DIR" && pwd)"

MODULE="github.com/itsHabib/free-to-learn/cli"
LDFLAGS="-s -w -X ${MODULE}.Version=${VERSION} -X ${MODULE}.Commit=${COMMIT} -X ${MODULE}.BuildDate=${BUILD_DATE}"

TARGETS=(
  "darwin:arm64:tar.gz"
  "darwin:amd64:tar.gz"
  "linux:amd64:tar.gz"
  "linux:arm64:tar.gz"
  "windows:amd64:zip"
  "windows:arm64:zip"
)

build_one() {
  local goos="$1"
  local goarch="$2"
  local fmt="$3"
  local stage_dir="$DIST_DIR/.stage-${goos}-${goarch}"
  local bin_name="ftl"
  if [ "$goos" = "windows" ]; then
    bin_name="ftl.exe"
  fi

  mkdir -p "$stage_dir"
  (
    cd "$CLI_DIR"
    CGO_ENABLED=0 GOOS="$goos" GOARCH="$goarch" \
      go build -trimpath -ldflags "$LDFLAGS" -o "$stage_dir/$bin_name" ./cmd/ftl
  )

  cp "$CLI_DIR/README.md" "$stage_dir/README.md"
  cp "$CLI_DIR/LICENSE" "$stage_dir/LICENSE"
  cp "$CLI_DIR/skills/ftl/SKILL.md" "$stage_dir/SKILL.md"

  if [ "$fmt" = "zip" ]; then
    local archive="ftl_${VERSION}_${goos}_${goarch}.zip"
    python3 - "$stage_dir" "$DIST_DIR/$archive" "$bin_name" <<'PY'
import pathlib, stat, sys, zipfile
stage = pathlib.Path(sys.argv[1])
out_zip = pathlib.Path(sys.argv[2])
bin_name = sys.argv[3]
fixed_dt = (2026, 12, 18, 0, 0, 0)
with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for name, mode in [(bin_name, 0o755), ("README.md", 0o644), ("SKILL.md", 0o644), ("LICENSE", 0o644)]:
        zi = zipfile.ZipInfo(name, date_time=fixed_dt)
        zi.compress_type = zipfile.ZIP_DEFLATED
        zi.create_system = 3
        zi.external_attr = (stat.S_IFREG | mode) << 16
        zf.writestr(zi, (stage / name).read_bytes())
PY
  else
    local archive="ftl_${VERSION}_${goos}_${goarch}.tar.gz"
    python3 - "$stage_dir" "$DIST_DIR/$archive" "$bin_name" <<'PY'
import gzip, io, pathlib, sys, tarfile
stage = pathlib.Path(sys.argv[1])
out_tgz = pathlib.Path(sys.argv[2])
bin_name = sys.argv[3]
fixed_mtime = 1797552000
with out_tgz.open("wb") as raw_out:
    with gzip.GzipFile(filename="", mode="wb", fileobj=raw_out, compresslevel=9, mtime=fixed_mtime) as gz:
        with tarfile.open(mode="w", fileobj=gz, format=tarfile.PAX_FORMAT) as tf:
            for name, mode in [(bin_name, 0o755), ("README.md", 0o644), ("SKILL.md", 0o644), ("LICENSE", 0o644)]:
                data = (stage / name).read_bytes()
                ti = tarfile.TarInfo(name=name)
                ti.size = len(data)
                ti.mtime = fixed_mtime
                ti.mode = mode
                ti.uid = 0
                ti.gid = 0
                ti.uname = "root"
                ti.gname = "root"
                tf.addfile(ti, io.BytesIO(data))
PY
  fi
  rm -rf "$stage_dir"
}

pids=()
for spec in "${TARGETS[@]}"; do
  IFS=':' read -r goos goarch fmt <<< "$spec"
  build_one "$goos" "$goarch" "$fmt" &
  pids+=("$!")
done

for pid in "${pids[@]}"; do
  wait "$pid"
done

# The browser-only download contains the same named sources as "ftl example".
python3 - "$CLI_DIR/examples" "$DIST_DIR/ftl_${VERSION}_examples.zip" <<'PY'
import json, pathlib, stat, sys, zipfile
root, output = map(pathlib.Path, sys.argv[1:])
entries = ["index.html", "index.json", "README.md", "gallery.js", "gallery.css", "library.js"]
for item in json.loads((root / "index.json").read_text(encoding="utf-8")):
    name = item["id"]
    entries.extend([f"preview/{name}.jpg", f"edited/{name}-edit.html"])
    entries.extend(f"{name}/{file}" for file in item["files"])
if len(entries) != len({e.casefold() for e in entries}):
    raise ValueError("Duplicate browser file")
with zipfile.ZipFile(output, "x", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for relative in entries:
        path = root / relative
        if (pathlib.PureWindowsPath(relative).drive or "\\" in relative
                or any(p in ("", ".", "..") for p in relative.split("/"))
                or path.resolve() != root.resolve() / relative or not path.is_file()):
            raise ValueError(f"Invalid example file: {relative}")
        info = zipfile.ZipInfo(relative, date_time=(2026, 12, 18, 0, 0, 0))
        info.create_system = 3
        info.external_attr = (stat.S_IFREG | 0o644) << 16
        info.compress_type = zipfile.ZIP_DEFLATED
        archive.writestr(info, path.read_bytes())
PY

# Generate verified POSIX direct-download installer (checksum-verified)
cat > "$DIST_DIR/install.sh" <<EOF
#!/bin/sh
set -eu

VERSION="\${FTL_VERSION:-${VERSION}}"
REPO="\${FTL_REPO:-${REPO_SLUG}}"
INSTALL_DIR="\${FTL_INSTALL_DIR:-\$HOME/.local/bin}"

OS="\$(uname -s | tr '[:upper:]' '[:lower:]')"
ARCH="\$(uname -m)"

case "\$OS" in
  darwin|linux) ;;
  *) echo "Unsupported OS: \$OS (use 'go install github.com/itsHabib/free-to-learn/cli/cmd/ftl@latest')" >&2; exit 1 ;;
esac

case "\$ARCH" in
  x86_64|amd64) ARCH="amd64" ;;
  arm64|aarch64) ARCH="arm64" ;;
  *) echo "Unsupported CPU architecture: \$ARCH" >&2; exit 1 ;;
esac

ARCHIVE="ftl_\${VERSION}_\${OS}_\${ARCH}.tar.gz"
BASE_URL="https://github.com/\${REPO}/releases/download/v\${VERSION}"
TMP_DIR="\$(mktemp -d)"
trap 'rm -rf "\$TMP_DIR"' EXIT

curl -fsSL "\${BASE_URL}/\${ARCHIVE}" -o "\$TMP_DIR/\${ARCHIVE}"
curl -fsSL "\${BASE_URL}/checksums.txt" -o "\$TMP_DIR/checksums.txt"

EXPECTED_SHA="\$(awk -v f="\$ARCHIVE" '\$2 == f { print \$1; exit }' "\$TMP_DIR/checksums.txt")"
if [ -z "\$EXPECTED_SHA" ]; then
  echo "Failed to find SHA-256 for \$ARCHIVE in checksums.txt" >&2
  exit 1
fi

if command -v shasum >/dev/null 2>&1; then
  ACTUAL_SHA="\$(shasum -a 256 "\$TMP_DIR/\$ARCHIVE" | awk '{print \$1}')"
elif command -v sha256sum >/dev/null 2>&1; then
  ACTUAL_SHA="\$(sha256sum "\$TMP_DIR/\$ARCHIVE" | awk '{print \$1}')"
else
  echo "Neither shasum nor sha256sum found to verify download" >&2
  exit 1
fi

if [ "\$EXPECTED_SHA" != "\$ACTUAL_SHA" ]; then
  echo "SHA-256 mismatch for \$ARCHIVE! Expected \$EXPECTED_SHA, got \$ACTUAL_SHA" >&2
  exit 1
fi

tar -xzf "\$TMP_DIR/\$ARCHIVE" -C "\$TMP_DIR"
mkdir -p "\$INSTALL_DIR"
install -m 0755 "\$TMP_DIR/ftl" "\$INSTALL_DIR/ftl"

echo "Installed ftl v\${VERSION} to \${INSTALL_DIR}/ftl"
case ":\${PATH}:" in
  *":\${INSTALL_DIR}:"*) ;;
  *) echo "Add \${INSTALL_DIR} to your PATH: export PATH=\"\${INSTALL_DIR}:\\\$PATH\"" ;;
esac
EOF
chmod 0755 "$DIST_DIR/install.sh"

# Write checksums.txt in deterministic order for the CLI and browser examples
(
  cd "$DIST_DIR"
  shasum -a 256 \
    "ftl_${VERSION}_darwin_arm64.tar.gz" \
    "ftl_${VERSION}_darwin_amd64.tar.gz" \
    "ftl_${VERSION}_linux_amd64.tar.gz" \
    "ftl_${VERSION}_linux_arm64.tar.gz" \
    "ftl_${VERSION}_windows_amd64.zip" \
    "ftl_${VERSION}_windows_arm64.zip" \
    "ftl_${VERSION}_examples.zip" \
    install.sh \
    > checksums.txt
)

# Keep a preview formula out of the stable Homebrew tap.
FORMULA_PATH="$REPO_ROOT/packaging/homebrew/Formula/ftl.rb"
if [[ "$VERSION" == *-* ]]; then
  FORMULA_PATH="$DIST_DIR/ftl.rb"
fi
"$REPO_ROOT/packaging/homebrew/render-formula.sh" \
  --checksums "$DIST_DIR/checksums.txt" \
  --version "$VERSION" \
  --repo "$REPO_SLUG" \
  --output "${FTL_FORMULA_OUTPUT:-$FORMULA_PATH}"

ELAPSED="$(python3 -c "import time; print(f'{time.time() - ${START_TS}:.2f}')")"
echo "Built 6 CLI archives + examples.zip + checksums.txt + Homebrew formula in ${ELAPSED}s -> $DIST_DIR"
