#!/bin/sh
set -eu

HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
COURSE_DIR=$(CDPATH= cd -- "$HERE/.." && pwd)
PUBLIC_DIR="$COURSE_DIR/public"

cd "$HERE"
make clean >/dev/null 2>&1 || true
make all

echo "== packet_gate =="
GATE_OUT=$(./packet_gate)
printf '%s\n' "$GATE_OUT"
printf '%s\n' "$GATE_OUT" | grep -q 'fc ff    -4         65532        65532       0'
printf '%s\n' "$GATE_OUT" | grep -q '40 00    64         64           64          64'
printf '%s\n' "$GATE_OUT" | grep -q '41 00    65         65           0           0'

echo "== frame_layout =="
LAYOUT_OUT=$(./frame_layout)
printf '%s\n' "$LAYOUT_OUT"
printf '%s\n' "$LAYOUT_OUT" | grep -q 'packet_frame_t byte map (sizeof=12):'
printf '%s\n' "$LAYOUT_OUT" | grep -q 'planned=65532  payload_ok=8/8  past_payload=65524  role_tag=2/2  status=2/2  past_frame=65520'

echo "== boundary_audit =="
AUDIT_OUT=$(./boundary_audit)
printf '%s\n' "$AUDIT_OUT"
printf '%s\n' "$AUDIT_OUT" | grep -q 'happy-path corpus {4, 16, 32, 60}: edges=1/4 unsafe=0'
printf '%s\n' "$AUDIT_OUT" | grep -q 'boundary mutator: .* edges=4/4'
printf '%s\n' "$AUDIT_OUT" | grep -q 'exhaustive 16-bit sweep (65536 inputs): buggy_unsafe=32768 fixed_unsafe=0 fixed_max_plan=64'

echo "== trace_gate =="
TRACE_OUT=$(./trace_gate)
printf '%s\n' "$TRACE_OUT"
printf '%s\n' "$TRACE_OUT" | grep -q 'diag_arena_t sizeof=32'
printf '%s\n' "$TRACE_OUT" | grep -q 'len=-4     nzcv=N1Z0C1V0  buggy: planned=65532 fill=32/32 role=0xaaaa status=0xaaaa fp=0xaaaaaaaaaaaaaaaa lr=0xaaaaaaaaaaaaaaaa  | fixed: planned=0  fill=0 /32 role=0x1001'
printf '%s\n' "$TRACE_OUT" | grep -q 'len=64     nzcv=N0Z1C1V0  buggy: planned=64    fill=32/32'

echo "== lldb arm64 disassembly =="
LLDB_OUT=$(xcrun lldb --no-lldbinit --batch ./packet_gate \
  -o 'disassemble --name buggy_plan_copy' \
  -o 'disassemble --name fixed_plan_copy')
printf '%s\n' "$LLDB_OUT"

echo "== lldb trace_gate + frame_step + diag_arena_t =="
LLDB_TRACE_OUT=$(xcrun lldb --no-lldbinit --batch ./trace_gate \
  -o 'disassemble --bytes --name buggy_trace_gate' \
  -o 'disassemble --bytes --name fixed_trace_gate' \
  -o 'disassemble --bytes --name buggy_frame_step' \
  -o 'disassemble --bytes --name fixed_frame_step' \
  -o 'disassemble --bytes --name arena_memcpy_sink' \
  -o 'image lookup -t diag_arena_t')
printf '%s\n' "$LLDB_TRACE_OUT"
printf '%s\n' "$LLDB_TRACE_OUT" | grep -q 'byte-size = 32'
printf '%s\n' "$LLDB_TRACE_OUT" | grep -q 'sub    sp, sp, #0x40'
printf '%s\n' "$LLDB_TRACE_OUT" | grep -q 'ldp    x29, x30'
printf '%s\n' "$LLDB_TRACE_OUT" | grep -q 'memcpy'

mkdir -p "$PUBLIC_DIR"
python3 - "$HERE" "$PUBLIC_DIR/zero-day-native-lab.tar.gz" <<'PY'
import gzip, io, os, sys, tarfile
here, out_path = sys.argv[1], sys.argv[2]
members = ['Makefile', 'boundary_audit.c', 'frame_layout.c', 'packet_gate.c', 'trace_gate.c', 'verify.sh']
buf = io.BytesIO()
with tarfile.open(fileobj=buf, mode='w', format=tarfile.PAX_FORMAT) as tf:
    dinfo = tarfile.TarInfo('zero-day-native-lab')
    dinfo.type = tarfile.DIRTYPE
    dinfo.mode = 0o755
    dinfo.uid = dinfo.gid = dinfo.mtime = 0
    dinfo.uname = dinfo.gname = ''
    tf.addfile(dinfo)
    for name in members:
        data = open(os.path.join(here, name), 'rb').read()
        info = tarfile.TarInfo(f'zero-day-native-lab/{name}')
        info.size = len(data)
        info.mode = 0o755 if name.endswith('.sh') else 0o644
        info.uid = info.gid = info.mtime = 0
        info.uname = info.gname = ''
        tf.addfile(info, io.BytesIO(data))
with open(out_path, 'wb') as raw:
    with gzip.GzipFile(filename='', mode='wb', fileobj=raw, mtime=0) as gz:
        gz.write(buf.getvalue())
PY

echo "PASS: native-lab verified and packaged at $PUBLIC_DIR/zero-day-native-lab.tar.gz"
