# Weather station diagnostic fixture

`weather-diagnostic.elf` is a freestanding Cortex-M3 diagnostic image used as the
payload in the final dispatch exercise. The linked function counts temperature
readings outside the station's supported range. It expects a pointer and a
count from a caller. The ELF contains no board startup code or vector table.
The lab reads this file as data without executing it or requiring target hardware.

## Inspect or rebuild

Use Clang with the ARM target and the LLVM ELF linker. The build script can find
`ld.lld` or Rust's `rust-lld` and accepts explicit paths in `CLANG` and `LLD`.
From this directory, run the following.

```sh
sh build-diagnostic.sh /tmp/weather-diagnostic.elf
llvm-objdump -f -p -d /tmp/weather-diagnostic.elf
cmp weather-diagnostic.elf /tmp/weather-diagnostic.elf
```

With Xcode, use `xcrun llvm-objdump` for the inspection command. Different
compiler or linker versions can emit different bytes. The workshop uses the
included build so each learner sees the same signed payload.

## Build receipt

Built with Apple Clang 21.0.0 (clang-2100.3.34.2) and Rust LLD 22.1.6 on
Apple Silicon. A separate rebuild with these tools matched the included file
byte for byte.

- Size is 956 bytes.
- SHA-256 is `893b4469c87744825fb1255391fc09e967d0e8815173763bf5a90b76abb05ead`.
- Apple LLVM 21.0.0 identified ELF32 little-endian ARM with entry
  `0x08000001` (Thumb) and an executable load segment of 36 bytes at
  `0x08000000`. It disassembled `count_outside_band`.
- A fresh signed and sealed frame returned all 956 bytes on an eligible device.
  The same frame returned no image when the installed release matched its
  signed release.
