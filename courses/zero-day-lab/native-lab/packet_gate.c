#include <errno.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int16_t len;
    uint16_t tag;
} frame_hdr_t;

__attribute__((noinline))
size_t buggy_plan_copy(int16_t len) {
    if (len > 64) {
        return 0;
    }
    return (uint16_t)len;
}

__attribute__((noinline))
size_t fixed_plan_copy(int16_t len) {
    if ((uint16_t)len > 64u) {
        return 0;
    }
    return (uint16_t)len;
}

static void print_row(int16_t len) {
    frame_hdr_t hdr = { .len = len, .tag = 0x1001u };
    uint16_t u16 = (uint16_t)hdr.len;
    uint8_t lo = (uint8_t)(u16 & 0xffu);
    uint8_t hi = (uint8_t)((u16 >> 8) & 0xffu);
    size_t buggy = buggy_plan_copy(hdr.len);
    size_t fixed = fixed_plan_copy(hdr.len);

    printf("%02x %02x    %-10d %-12u %-11zu %-10zu\n",
           lo, hi, (int)hdr.len, (unsigned)u16, buggy, fixed);
}

static int parse_i16(const char *arg, int16_t *out) {
    char *end = NULL;
    errno = 0;
    long v = strtol(arg, &end, 0);
    if (errno != 0 || end == arg || *end != '\0') {
        return -1;
    }
    if (v < -32768L || v > 65535L) {
        return -1;
    }
    *out = (int16_t)(uint16_t)v;
    return 0;
}

int main(int argc, char **argv) {
    printf("sizeof(frame_hdr_t) = %zu bytes\n", sizeof(frame_hdr_t));
    printf("wire_le  signed_i16 unsigned_u16 buggy_plan fixed_plan\n");

    if (argc <= 1) {
        const int16_t defaults[] = { -4, 0, 64, 65 };
        for (size_t i = 0; i < sizeof(defaults) / sizeof(defaults[0]); i++) {
            print_row(defaults[i]);
        }
        return 0;
    }

    for (int i = 1; i < argc; i++) {
        int16_t val = 0;
        if (parse_i16(argv[i], &val) != 0) {
            fprintf(stderr, "invalid 16-bit header value: %s\n", argv[i]);
            return 1;
        }
        print_row(val);
    }
    return 0;
}
