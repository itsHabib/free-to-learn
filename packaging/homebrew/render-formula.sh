#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

VERSION="${FTL_VERSION:-0.7.0}"
REPO_SLUG="${FTL_GITHUB_REPO:-itsHabib/free-to-learn}"
CHECKSUMS_FILE=""
OUTPUT_PATH="$SCRIPT_DIR/Formula/ftl.rb"

usage() {
  cat <<'EOF'
Usage: packaging/homebrew/render-formula.sh --checksums <path/to/checksums.txt> [--version 0.3.0] [--repo itsHabib/free-to-learn] [--output packaging/homebrew/Formula/ftl.rb]
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --checksums)
      CHECKSUMS_FILE="${2:-}"
      shift 2
      ;;
    --version)
      VERSION="${2:-}"
      shift 2
      ;;
    --repo)
      REPO_SLUG="${2:-}"
      shift 2
      ;;
    --output)
      OUTPUT_PATH="${2:-}"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "render-formula.sh: unknown argument: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

VERSION="${VERSION#v}"

if [ -z "$CHECKSUMS_FILE" ]; then
  DEFAULT_CANDIDATE="$REPO_ROOT/dist/release/v${VERSION}/checksums.txt"
  if [ -f "$DEFAULT_CANDIDATE" ]; then
    CHECKSUMS_FILE="$DEFAULT_CANDIDATE"
  else
    echo "render-formula.sh: --checksums <checksums.txt> is required" >&2
    exit 2
  fi
fi

if [ ! -f "$CHECKSUMS_FILE" ]; then
  echo "render-formula.sh: checksums file not found: $CHECKSUMS_FILE" >&2
  exit 1
fi

extract_sha() {
  local archive="$1"
  local sha
  sha="$(awk -v target="$archive" '$2 == target { print $1; exit }' "$CHECKSUMS_FILE")"
  if [[ ! "$sha" =~ ^[0-9a-f]{64}$ ]]; then
    echo "render-formula.sh: missing or invalid SHA-256 for $archive in $CHECKSUMS_FILE" >&2
    exit 1
  fi
  printf '%s' "$sha"
}

SHA_DARWIN_ARM64="$(extract_sha "ftl_${VERSION}_darwin_arm64.tar.gz")"
SHA_DARWIN_AMD64="$(extract_sha "ftl_${VERSION}_darwin_amd64.tar.gz")"
SHA_LINUX_ARM64="$(extract_sha "ftl_${VERSION}_linux_arm64.tar.gz")"
SHA_LINUX_AMD64="$(extract_sha "ftl_${VERSION}_linux_amd64.tar.gz")"

mkdir -p "$(dirname "$OUTPUT_PATH")"

cat > "$OUTPUT_PATH" <<EOF
# typed: false
# frozen_string_literal: true

class Ftl < Formula
  desc "Interactive systems studio, scenario exams, and tamper-locked labs"
  homepage "https://freetolearn.world"
  version "${VERSION}"
  license "MIT"

  depends_on "node"

  on_macos do
    if Hardware::CPU.arm?
      url "https://github.com/${REPO_SLUG}/releases/download/v${VERSION}/ftl_${VERSION}_darwin_arm64.tar.gz"
      sha256 "${SHA_DARWIN_ARM64}"
    else
      url "https://github.com/${REPO_SLUG}/releases/download/v${VERSION}/ftl_${VERSION}_darwin_amd64.tar.gz"
      sha256 "${SHA_DARWIN_AMD64}"
    end
  end

  on_linux do
    if Hardware::CPU.arm?
      url "https://github.com/${REPO_SLUG}/releases/download/v${VERSION}/ftl_${VERSION}_linux_arm64.tar.gz"
      sha256 "${SHA_LINUX_ARM64}"
    else
      url "https://github.com/${REPO_SLUG}/releases/download/v${VERSION}/ftl_${VERSION}_linux_amd64.tar.gz"
      sha256 "${SHA_LINUX_AMD64}"
    end
  end

  def install
    bin.install "ftl"
  end

  test do
    ENV["FTL_HOME"] = (testpath/".ftl").to_s
    assert_match "${VERSION}", shell_output("#{bin}/ftl version")

    output = shell_output("#{bin}/ftl list")
    assert_match "post-quantum-cryptography", output
    assert_match "rule-lab-masterclass", output
    assert_match "one-file-world", output
    assert_match "ocean-lab", output
    assert_match "replay-booth", output
    assert_match "living-coast", output

    catalog_out = shell_output("#{bin}/ftl catalog")
    assert_match "50 total Free to Learn courses", catalog_out

    author_dir = testpath/"ring-buffer-smoke"
    system bin/"ftl", "author", "init", "ring-buffer-smoke", "--dir", author_dir
    system bin/"ftl", "author", "check", author_dir

    dash_out = shell_output("#{bin}/ftl dash --snapshot --select tiny-gpu")
    assert_match "SYSTEMS ENGINEERING STUDIO", dash_out

    learn_out = shell_output("#{bin}/ftl learn post-quantum-cryptography --module 1")
    assert_match "PRODUCTIVE PREDICTION CHALLENGE", learn_out

    jam_dir = testpath/"lab-smoke"
    system bin/"ftl", "jam", "post-quantum-cryptography", "--case", "1", "--dir", jam_dir
    verify_out = shell_output("#{bin}/ftl verify --dir #{jam_dir}", 1)
    assert_match "Tamper Guard:   INTACT", verify_out
  end
end
EOF

echo "Rendered Homebrew formula -> $OUTPUT_PATH (v${VERSION})"
