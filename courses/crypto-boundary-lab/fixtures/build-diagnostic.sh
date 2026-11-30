#!/bin/sh
set -eu

if [ "$#" -ne 1 ]; then
    echo "usage: sh build-diagnostic.sh OUTPUT.elf" >&2
    exit 2
fi

fixture_dir=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
compiler=${CLANG:-clang}
linker=${LLD:-}
if [ -z "$linker" ]; then
    linker=$(command -v ld.lld || true)
fi
if [ -z "$linker" ] && command -v rustc >/dev/null 2>&1; then
    rust_sysroot=$(rustc --print sysroot)
    rust_host=$(rustc -vV | sed -n 's/^host: //p')
    linker="$rust_sysroot/lib/rustlib/$rust_host/bin/rust-lld"
fi
if [ -z "$linker" ]; then
    echo "An LLVM ELF linker is required. Set LLD to ld.lld or rust-lld." >&2
    exit 2
fi

scratch=$(mktemp -d "${TMPDIR:-/tmp}/weather-diagnostic.XXXXXX")
trap 'rm -r "$scratch"' EXIT
"$compiler" --target=arm-none-eabi -mcpu=cortex-m3 -mthumb -std=c17 -Os \
    -ffreestanding -fno-unwind-tables -fno-asynchronous-unwind-tables \
    -Wall -Wextra -Werror -c "$fixture_dir/weather-diagnostic.c" -o "$scratch/diagnostic.o"
"$linker" -flavor gnu -m armelf -n --build-id=none \
    --entry=count_outside_band --section-start=.text=0x08000000 \
    "$scratch/diagnostic.o" -o "$1"
size=$(wc -c < "$1")
if [ "$size" -ge 1500 ]; then
    echo "The fixture must be smaller than 1500 bytes (built $size)." >&2
    exit 1
fi
