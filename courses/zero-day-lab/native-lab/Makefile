CC := xcrun clang
CFLAGS := -std=c11 -O1 -g -Wall -Wextra -Werror

BINARIES := packet_gate frame_layout boundary_audit trace_gate

.PHONY: all clean

all: $(BINARIES)

packet_gate: packet_gate.c
	$(CC) $(CFLAGS) $< -o $@

frame_layout: frame_layout.c
	$(CC) $(CFLAGS) $< -o $@

boundary_audit: boundary_audit.c
	$(CC) $(CFLAGS) $< -o $@

trace_gate: trace_gate.c
	$(CC) $(CFLAGS) $< -o $@

clean:
	rm -f $(BINARIES)
