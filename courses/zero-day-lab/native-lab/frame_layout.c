#include <errno.h>
#include <stddef.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    uint8_t payload[8];
    uint16_t role_tag;
    uint16_t status;
} packet_frame_t;

typedef struct {
    size_t planned_bytes;
    size_t safe_payload_bytes;
    size_t past_payload_bytes;
    size_t role_tag_overlap;
    size_t status_overlap;
    size_t beyond_struct_bytes;
} frame_audit_t;

static size_t overlap_bytes(size_t planned, size_t start, size_t len) {
    if (planned <= start) {
        return 0;
    }
    size_t avail = planned - start;
    return avail < len ? avail : len;
}

__attribute__((noinline))
frame_audit_t audit_frame_bounds(size_t planned_bytes) {
    const size_t payload_end = offsetof(packet_frame_t, role_tag);
    const size_t role_off = offsetof(packet_frame_t, role_tag);
    const size_t status_off = offsetof(packet_frame_t, status);
    const size_t struct_size = sizeof(packet_frame_t);

    frame_audit_t a;
    a.planned_bytes = planned_bytes;
    a.safe_payload_bytes = planned_bytes <= payload_end ? planned_bytes : payload_end;
    a.past_payload_bytes = planned_bytes > payload_end ? planned_bytes - payload_end : 0;
    a.role_tag_overlap = overlap_bytes(planned_bytes, role_off, sizeof(((packet_frame_t *)0)->role_tag));
    a.status_overlap = overlap_bytes(planned_bytes, status_off, sizeof(((packet_frame_t *)0)->status));
    a.beyond_struct_bytes = planned_bytes > struct_size ? planned_bytes - struct_size : 0;
    return a;
}

static void print_audit(size_t planned) {
    frame_audit_t a = audit_frame_bounds(planned);
    printf("planned=%-6zu payload_ok=%zu/8  past_payload=%-6zu role_tag=%zu/2  status=%zu/2  past_frame=%zu\n",
           a.planned_bytes,
           a.safe_payload_bytes,
           a.past_payload_bytes,
           a.role_tag_overlap,
           a.status_overlap,
           a.beyond_struct_bytes);
}

int main(int argc, char **argv) {
    volatile packet_frame_t sample = { .payload = {0}, .role_tag = 0x1001u, .status = 1u };
    (void)sample;
    printf("packet_frame_t byte map (sizeof=%zu):\n", sizeof(packet_frame_t));
    printf("  offset %zu..%zu  payload[8]\n",
           offsetof(packet_frame_t, payload),
           offsetof(packet_frame_t, payload) + sizeof(((packet_frame_t *)0)->payload) - 1);
    printf("  offset %zu..%zu  role_tag (uint16_t)\n",
           offsetof(packet_frame_t, role_tag),
           offsetof(packet_frame_t, role_tag) + sizeof(((packet_frame_t *)0)->role_tag) - 1);
    printf("  offset %zu..%zu  status (uint16_t)\n",
           offsetof(packet_frame_t, status),
           offsetof(packet_frame_t, status) + sizeof(((packet_frame_t *)0)->status) - 1);

    if (argc <= 1) {
        const size_t defaults[] = { 4, 8, 12, 65532 };
        for (size_t i = 0; i < sizeof(defaults) / sizeof(defaults[0]); i++) {
            print_audit(defaults[i]);
        }
        return 0;
    }

    for (int i = 1; i < argc; i++) {
        char *end = NULL;
        errno = 0;
        unsigned long long v = strtoull(argv[i], &end, 0);
        if (errno != 0 || end == argv[i] || *end != '\0') {
            fprintf(stderr, "invalid planned byte count: %s\n", argv[i]);
            return 1;
        }
        print_audit((size_t)v);
    }
    return 0;
}
