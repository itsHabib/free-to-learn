#include <errno.h>
#include <stddef.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    uint8_t payload[8];
    uint16_t role_tag;
    uint16_t status;
    uint32_t pad;
    uint64_t saved_fp_slot;
    uint64_t saved_lr_slot;
} diag_arena_t;

_Static_assert(sizeof(diag_arena_t) == 32, "diag_arena_t must be 32 bytes");

typedef struct {
    uint64_t q0;
    uint64_t q1;
    uint64_t q2;
    uint64_t q3;
} arena_words_t;

_Static_assert(sizeof(arena_words_t) == sizeof(diag_arena_t), "arena_words_t must be 32 bytes");

static const uint64_t CALLER_SP = 0x16fdff080ULL;
static const uint64_t FRAME_SP  = 0x16fdff040ULL;
static const uint64_t CALLER_FP = 0x16fdff090ULL;
static const uint64_t FRAME_FP  = 0x16fdff070ULL;
static const uint64_t CALLER_LR = 0x1000008a4ULL;

static const uint8_t PATTERN_AA[32] = {
    0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa,
    0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa,
    0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa,
    0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa, 0xaa,
};

typedef struct {
    uint32_t w0;
    uint32_t w8;
    uint64_t x0;
    uint32_t nzcv_raw;
    uint32_t n;
    uint32_t z;
    uint32_t c;
    uint32_t v;
    int cond_true;
    size_t planned;
} hw_gate_result_t;

typedef struct {
    int step;
    const char *stage;
    uint64_t sp;
    uint64_t x29;
    uint64_t x30;
    uint32_t w0;
    uint32_t w8;
    uint64_t x0;
    uint32_t nzcv_raw;
    uint32_t n;
    uint32_t z;
    uint32_t c;
    uint32_t v;
    size_t planned;
    size_t clamped_fill;
    size_t past_arena;
    diag_arena_t arena;
} trace_step_t;

__attribute__((noinline))
size_t buggy_trace_gate(int16_t len) {
    if (len > 64) {
        return 0;
    }
    return (uint16_t)len;
}

__attribute__((noinline))
size_t fixed_trace_gate(int16_t len) {
    if ((uint16_t)len > 64u) {
        return 0;
    }
    return (uint16_t)len;
}

__attribute__((noinline))
size_t arena_memcpy_sink(diag_arena_t *dst, size_t planned) {
    size_t clamped = planned > sizeof(*dst) ? sizeof(*dst) : planned;
    if (clamped > 0) {
        memcpy(dst, PATTERN_AA, clamped);
    }
    return clamped;
}

__attribute__((noinline))
size_t buggy_frame_step(int16_t len, diag_arena_t *out) {
    arena_words_t slot = { 0ULL, 0x00011001ULL, 0x16fdff090ULL, 0x1000008a4ULL };
    size_t planned = (len > 64) ? 0u : (size_t)(uint16_t)len;
    size_t filled = arena_memcpy_sink((diag_arena_t *)&slot, planned);
    memcpy(out, &slot, sizeof(*out));
    return filled;
}

__attribute__((noinline))
size_t fixed_frame_step(int16_t len, diag_arena_t *out) {
    arena_words_t slot = { 0ULL, 0x00011001ULL, 0x16fdff090ULL, 0x1000008a4ULL };
    size_t planned = ((uint16_t)len > 64u) ? 0u : (size_t)(uint16_t)len;
    size_t filled = arena_memcpy_sink((diag_arena_t *)&slot, planned);
    memcpy(out, &slot, sizeof(*out));
    return filled;
}

static void init_arena(diag_arena_t *arena) {
    memset(arena, 0, sizeof(*arena));
    arena->role_tag = 0x1001u;
    arena->status = 0x0001u;
    arena->pad = 0x00000000u;
    arena->saved_fp_slot = CALLER_FP;
    arena->saved_lr_slot = CALLER_LR;
}

static hw_gate_result_t run_hw_gate(int16_t len, int is_fixed) {
    int32_t w0_in = (int32_t)len;
    uint64_t nzcv_wide = 0;
    uint64_t w8_wide = 0;
    uint64_t x0_out = 0;

    if (!is_fixed) {
        __asm__ volatile(
            "subs wzr, %w[w0], #0x40\n\t"
            "mrs %[nzcv], nzcv\n\t"
            "csel %w[w8], wzr, %w[w0], gt\n\t"
            "and %[x0], %[w8], #0xffff"
            : [nzcv] "=&r"(nzcv_wide), [w8] "=&r"(w8_wide), [x0] "=&r"(x0_out)
            : [w0] "r"(w0_in)
            : "cc");
    } else {
        __asm__ volatile(
            "subs wzr, %w[w0], #0x40\n\t"
            "mrs %[nzcv], nzcv\n\t"
            "csel %w[w8], wzr, %w[w0], hi\n\t"
            "and %[x0], %[w8], #0xffff"
            : [nzcv] "=&r"(nzcv_wide), [w8] "=&r"(w8_wide), [x0] "=&r"(x0_out)
            : [w0] "r"(w0_in)
            : "cc");
    }

    uint32_t nzcv_raw = (uint32_t)nzcv_wide;

    size_t c_res = is_fixed ? fixed_trace_gate(len) : buggy_trace_gate(len);
    if ((size_t)x0_out != c_res) {
        fprintf(stderr, "hardware/C mismatch: len=%d fixed=%d hw=%llu c=%zu\n",
                (int)len, is_fixed, (unsigned long long)x0_out, c_res);
        exit(1);
    }

    hw_gate_result_t res;
    res.w0 = (uint32_t)w0_in;
    res.w8 = (uint32_t)w8_wide;
    res.x0 = x0_out;
    res.nzcv_raw = nzcv_raw;
    res.n = (nzcv_raw >> 31) & 1u;
    res.z = (nzcv_raw >> 30) & 1u;
    res.c = (nzcv_raw >> 29) & 1u;
    res.v = (nzcv_raw >> 28) & 1u;
    res.cond_true = is_fixed ? (res.c == 1u && res.z == 0u) : (res.z == 0u && res.n == res.v);
    res.planned = (size_t)x0_out;
    return res;
}

static void capture_steps(int16_t len, int is_fixed, hw_gate_result_t *hw_out, trace_step_t steps[6]) {
    hw_gate_result_t hw = run_hw_gate(len, is_fixed);
    *hw_out = hw;

    diag_arena_t arena;
    init_arena(&arena);

    steps[0] = (trace_step_t){
        .step = 0, .stage = "prologue",
        .sp = FRAME_SP, .x29 = FRAME_FP, .x30 = CALLER_LR,
        .w0 = hw.w0, .w8 = 0u, .x0 = (uint64_t)hw.w0,
        .nzcv_raw = 0u, .n = 0u, .z = 0u, .c = 0u, .v = 0u,
        .planned = 0u, .clamped_fill = 0u, .past_arena = 0u,
        .arena = arena
    };

    steps[1] = (trace_step_t){
        .step = 1, .stage = "cmp",
        .sp = FRAME_SP, .x29 = FRAME_FP, .x30 = CALLER_LR,
        .w0 = hw.w0, .w8 = 0u, .x0 = (uint64_t)hw.w0,
        .nzcv_raw = hw.nzcv_raw, .n = hw.n, .z = hw.z, .c = hw.c, .v = hw.v,
        .planned = 0u, .clamped_fill = 0u, .past_arena = 0u,
        .arena = arena
    };

    steps[2] = (trace_step_t){
        .step = 2, .stage = "csel",
        .sp = FRAME_SP, .x29 = FRAME_FP, .x30 = CALLER_LR,
        .w0 = hw.w0, .w8 = hw.w8, .x0 = (uint64_t)hw.w0,
        .nzcv_raw = hw.nzcv_raw, .n = hw.n, .z = hw.z, .c = hw.c, .v = hw.v,
        .planned = 0u, .clamped_fill = 0u, .past_arena = 0u,
        .arena = arena
    };

    steps[3] = (trace_step_t){
        .step = 3, .stage = "and",
        .sp = FRAME_SP, .x29 = FRAME_FP, .x30 = CALLER_LR,
        .w0 = hw.w0, .w8 = hw.w8, .x0 = hw.x0,
        .nzcv_raw = hw.nzcv_raw, .n = hw.n, .z = hw.z, .c = hw.c, .v = hw.v,
        .planned = hw.planned, .clamped_fill = 0u, .past_arena = 0u,
        .arena = arena
    };

    size_t clamped = is_fixed ? fixed_frame_step(len, &arena) : buggy_frame_step(len, &arena);
    size_t expected_clamped = hw.planned > sizeof(diag_arena_t) ? sizeof(diag_arena_t) : hw.planned;
    if (clamped != expected_clamped) {
        fprintf(stderr, "frame memcpy clamp mismatch: len=%d fixed=%d got=%zu expected=%zu\n",
                (int)len, is_fixed, clamped, expected_clamped);
        exit(1);
    }
    size_t past_arena = hw.planned > sizeof(diag_arena_t) ? hw.planned - sizeof(diag_arena_t) : 0u;
    steps[4] = (trace_step_t){
        .step = 4, .stage = "memcpy",
        .sp = FRAME_SP, .x29 = FRAME_FP, .x30 = CALLER_LR,
        .w0 = hw.w0, .w8 = hw.w8, .x0 = hw.x0,
        .nzcv_raw = hw.nzcv_raw, .n = hw.n, .z = hw.z, .c = hw.c, .v = hw.v,
        .planned = hw.planned, .clamped_fill = clamped, .past_arena = past_arena,
        .arena = arena
    };

    steps[5] = (trace_step_t){
        .step = 5, .stage = "epilogue",
        .sp = CALLER_SP, .x29 = arena.saved_fp_slot, .x30 = arena.saved_lr_slot,
        .w0 = hw.w0, .w8 = hw.w8, .x0 = hw.x0,
        .nzcv_raw = hw.nzcv_raw, .n = hw.n, .z = hw.z, .c = hw.c, .v = hw.v,
        .planned = hw.planned, .clamped_fill = clamped, .past_arena = past_arena,
        .arena = arena
    };
}

static void print_arena_bytes_json(const diag_arena_t *arena) {
    const uint8_t *raw = (const uint8_t *)arena;
    putchar('[');
    for (size_t i = 0; i < sizeof(*arena); i++) {
        printf("%s%u", i == 0 ? "" : ",", (unsigned)raw[i]);
    }
    putchar(']');
}

static void print_variant_json(int16_t len, int is_fixed) {
    hw_gate_result_t hw;
    trace_step_t steps[6];
    capture_steps(len, is_fixed, &hw, steps);

    printf("{\n");
    printf("        \"cond\": \"%s\",\n", is_fixed ? "hi" : "gt");
    printf("        \"condTrue\": %s,\n", hw.cond_true ? "true" : "false");
    printf("        \"planned\": %zu,\n", hw.planned);
    printf("        \"steps\": [\n");
    for (int i = 0; i < 6; i++) {
        const trace_step_t *s = &steps[i];
        int role_hit = s->clamped_fill > offsetof(diag_arena_t, role_tag);
        int status_hit = s->clamped_fill > offsetof(diag_arena_t, status);
        int pad_hit = s->clamped_fill > offsetof(diag_arena_t, pad);
        int fp_hit = s->clamped_fill > offsetof(diag_arena_t, saved_fp_slot);
        int lr_hit = s->clamped_fill > offsetof(diag_arena_t, saved_lr_slot);
        printf("          {\n");
        printf("            \"step\": %d,\n", s->step);
        printf("            \"stage\": \"%s\",\n", s->stage);
        printf("            \"sp\": \"0x%llx\",\n", (unsigned long long)s->sp);
        printf("            \"x29\": \"0x%llx\",\n", (unsigned long long)s->x29);
        printf("            \"x30\": \"0x%llx\",\n", (unsigned long long)s->x30);
        printf("            \"x29Corrupted\": %s,\n", (s->step == 5 && fp_hit) ? "true" : "false");
        printf("            \"x30Corrupted\": %s,\n", (s->step == 5 && lr_hit) ? "true" : "false");
        printf("            \"w0\": \"0x%08x\",\n", s->w0);
        printf("            \"w8\": \"0x%08x\",\n", s->w8);
        printf("            \"x0\": \"0x%016llx\",\n", (unsigned long long)s->x0);
        printf("            \"nzcvRaw\": \"0x%08x\",\n", s->nzcv_raw);
        printf("            \"nzcv\": { \"N\": %u, \"Z\": %u, \"C\": %u, \"V\": %u },\n",
               s->n, s->z, s->c, s->v);
        printf("            \"planned\": %zu,\n", s->planned);
        printf("            \"clampedFill\": %zu,\n", s->clamped_fill);
        printf("            \"pastArena\": %zu,\n", s->past_arena);
        printf("            \"fields\": {\n");
        printf("              \"role_tag\": \"0x%04x\",\n", (unsigned)s->arena.role_tag);
        printf("              \"status\": \"0x%04x\",\n", (unsigned)s->arena.status);
        printf("              \"pad\": \"0x%08x\",\n", (unsigned)s->arena.pad);
        printf("              \"saved_fp_slot\": \"0x%016llx\",\n", (unsigned long long)s->arena.saved_fp_slot);
        printf("              \"saved_lr_slot\": \"0x%016llx\"\n", (unsigned long long)s->arena.saved_lr_slot);
        printf("            },\n");
        printf("            \"overwritten\": { \"payload\": %zu, \"role_tag\": %s, \"status\": %s, \"pad\": %s, \"saved_fp_slot\": %s, \"saved_lr_slot\": %s },\n",
               s->clamped_fill > 8u ? 8u : s->clamped_fill,
               role_hit ? "true" : "false",
               status_hit ? "true" : "false",
               pad_hit ? "true" : "false",
               fp_hit ? "true" : "false",
               lr_hit ? "true" : "false");
        printf("            \"bytes\": ");
        print_arena_bytes_json(&s->arena);
        printf("\n          }%s\n", i < 5 ? "," : "");
    }
    printf("        ]\n");
    printf("      }");
}

static void print_json(const int16_t *vals, size_t count) {
    printf("{\n");
    printf("  \"arenaSize\": %zu,\n", sizeof(diag_arena_t));
    printf("  \"fields\": [\n");
    printf("    { \"name\": \"payload[8]\", \"offset\": %zu, \"size\": %zu },\n",
           offsetof(diag_arena_t, payload), sizeof(((diag_arena_t *)0)->payload));
    printf("    { \"name\": \"role_tag\", \"offset\": %zu, \"size\": %zu },\n",
           offsetof(diag_arena_t, role_tag), sizeof(((diag_arena_t *)0)->role_tag));
    printf("    { \"name\": \"status\", \"offset\": %zu, \"size\": %zu },\n",
           offsetof(diag_arena_t, status), sizeof(((diag_arena_t *)0)->status));
    printf("    { \"name\": \"pad\", \"offset\": %zu, \"size\": %zu },\n",
           offsetof(diag_arena_t, pad), sizeof(((diag_arena_t *)0)->pad));
    printf("    { \"name\": \"saved_fp_slot\", \"offset\": %zu, \"size\": %zu },\n",
           offsetof(diag_arena_t, saved_fp_slot), sizeof(((diag_arena_t *)0)->saved_fp_slot));
    printf("    { \"name\": \"saved_lr_slot\", \"offset\": %zu, \"size\": %zu }\n",
           offsetof(diag_arena_t, saved_lr_slot), sizeof(((diag_arena_t *)0)->saved_lr_slot));
    printf("  ],\n");
    printf("  \"runs\": [\n");
    for (size_t i = 0; i < count; i++) {
        int16_t len = vals[i];
        uint16_t u16 = (uint16_t)len;
        printf("    {\n");
        printf("      \"signed\": %d,\n", (int)len);
        printf("      \"unsigned\": %u,\n", (unsigned)u16);
        printf("      \"wireLe\": \"%02x %02x\",\n", (unsigned)(u16 & 0xffu), (unsigned)((u16 >> 8) & 0xffu));
        printf("      \"buggy\": ");
        print_variant_json(len, 0);
        printf(",\n");
        printf("      \"fixed\": ");
        print_variant_json(len, 1);
        printf("\n    }%s\n", i + 1 < count ? "," : "");
    }
    printf("  ]\n");
    printf("}\n");
}

static void print_text_row(int16_t len) {
    hw_gate_result_t b_hw, f_hw;
    trace_step_t b_steps[6], f_steps[6];
    capture_steps(len, 0, &b_hw, b_steps);
    capture_steps(len, 1, &f_hw, f_steps);

    const trace_step_t *b5 = &b_steps[5];
    const trace_step_t *f5 = &f_steps[5];
    printf("len=%-6d nzcv=N%uZ%uC%uV%u  buggy: planned=%-5zu fill=%-2zu/32 role=0x%04x status=0x%04x fp=0x%016llx lr=0x%016llx  | fixed: planned=%-2zu fill=%-2zu/32 role=0x%04x\n",
           (int)len,
           b5->n, b5->z, b5->c, b5->v,
           b5->planned, b5->clamped_fill,
           (unsigned)b5->arena.role_tag, (unsigned)b5->arena.status,
           (unsigned long long)b5->arena.saved_fp_slot, (unsigned long long)b5->arena.saved_lr_slot,
           f5->planned, f5->clamped_fill,
           (unsigned)f5->arena.role_tag);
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
    int json_mode = 0;
    int16_t vals[32];
    size_t count = 0;

    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--json") == 0) {
            json_mode = 1;
            continue;
        }
        if (count >= sizeof(vals) / sizeof(vals[0])) {
            fprintf(stderr, "too many inputs\n");
            return 1;
        }
        if (parse_i16(argv[i], &vals[count]) != 0) {
            fprintf(stderr, "invalid 16-bit header value: %s\n", argv[i]);
            return 1;
        }
        count++;
    }

    if (count == 0) {
        const int16_t defaults_json[] = { -4, -1, 0, 8, 12, 64, 65 };
        const int16_t defaults_text[] = { -4, 0, 8, 64, 65 };
        const int16_t *src = json_mode ? defaults_json : defaults_text;
        size_t n = json_mode ? sizeof(defaults_json) / sizeof(defaults_json[0])
                             : sizeof(defaults_text) / sizeof(defaults_text[0]);
        memcpy(vals, src, n * sizeof(int16_t));
        count = n;
    }

    if (json_mode) {
        print_json(vals, count);
    } else {
        printf("diag_arena_t sizeof=%zu (payload[0..7], role_tag[8..9], status[10..11], pad[12..15], saved_fp[16..23], saved_lr[24..31])\n",
               sizeof(diag_arena_t));
        for (size_t i = 0; i < count; i++) {
            print_text_row(vals[i]);
        }
    }
    return 0;
}
