#!/usr/bin/env bash
# Build local, portable Studio archives from an explicitly prepared labs directory.
set -euo pipefail

cd_script="$(cd "$(dirname "$0")" && pwd)"
exec python3 "$cd_script/studio.py" "$@"
