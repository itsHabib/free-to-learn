#include <stdint.h>
#include <stdio.h>

static size_t buggy_plan(int16_t len) {
    if (len > 64) {
        return 0;
    }
    return (uint16_t)len;
}

static size_t fixed_plan(int16_t len) {
    if ((uint16_t)len > 64u) {
        return 0;
    }
    return (uint16_t)len;
}

static uint32_t classify_edge(int16_t len) {
    if (len == 0) {
        return 1u << 0; /* edge 0: zero-length header */
    }
    if (len >= 1 && len <= 63) {
        return 1u << 1; /* edge 1: normal positive body */
    }
    if (len == 64) {
        return 1u << 2; /* edge 2: exact upper limit */
    }
    if (len < 0) {
        return 1u << 3; /* edge 3: negative signed header */
    }
    return 0;
}

static int popcount4(uint32_t mask) {
    int count = 0;
    for (int i = 0; i < 4; i++) {
        if ((mask & (1u << i)) != 0) {
            count++;
        }
    }
    return count;
}

static uint32_t xorshift32(uint32_t *state) {
    uint32_t x = *state;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    *state = x;
    return x;
}

int main(void) {
    const int16_t happy_tests[] = { 4, 16, 32, 60 };
    uint32_t happy_edges = 0;
    size_t happy_unsafe = 0;

    for (size_t i = 0; i < sizeof(happy_tests) / sizeof(happy_tests[0]); i++) {
        int16_t len = happy_tests[i];
        happy_edges |= classify_edge(len);
        if (buggy_plan(len) > 64u) {
            happy_unsafe++;
        }
    }

    printf("happy-path corpus {4, 16, 32, 60}: edges=%d/4 unsafe=%zu\n",
           popcount4(happy_edges), happy_unsafe);

    const uint16_t special_masks[] = {
        0x0000u, 0x0040u, 0x0041u, 0x8000u, 0xffffu, 0xfffcu
    };
    uint32_t rng = 0x5a17c0deu;
    uint32_t mut_edges = happy_edges;
    size_t mut_unsafe = 0;
    size_t mut_iters = 0;
    int16_t first_neg_len = 0;
    size_t first_neg_plan = 0;
    int found_neg = 0;

    for (int step = 0; step < 64; step++) {
        int16_t seed = happy_tests[step % 4];
        uint16_t base = (uint16_t)seed;
        uint16_t candidate = 0;
        if ((size_t)step < sizeof(special_masks) / sizeof(special_masks[0])) {
            candidate = (uint16_t)(base ^ special_masks[step]);
            if (step == 0) candidate = 0x0000u;
            if (step == 1) candidate = 0x0040u;
            if (step == 5) candidate = 0xfffcu;
        } else {
            uint32_t r = xorshift32(&rng);
            uint16_t bit = (uint16_t)(1u << (r & 15u));
            candidate = (uint16_t)(base ^ bit);
            if ((r & 0x100u) != 0) {
                candidate ^= 0xffffu;
            }
        }
        int16_t mlen = (int16_t)candidate;
        mut_edges |= classify_edge(mlen);
        size_t plan = buggy_plan(mlen);
        if (plan > 64u) {
            mut_unsafe++;
            if (!found_neg) {
                found_neg = 1;
                first_neg_len = mlen;
                first_neg_plan = plan;
            }
        }
        mut_iters++;
        if (popcount4(mut_edges) == 4 && found_neg) {
            break;
        }
    }

    printf("boundary mutator: iterations=%zu edges=%d/4 unsafe_found=%zu example=(%d -> %zu)\n",
           mut_iters, popcount4(mut_edges), mut_unsafe, (int)first_neg_len, first_neg_plan);

    size_t buggy_all_unsafe = 0;
    size_t fixed_all_unsafe = 0;
    size_t fixed_max_plan = 0;
    for (uint32_t u = 0; u <= 65535u; u++) {
        int16_t len = (int16_t)(uint16_t)u;
        size_t b = buggy_plan(len);
        size_t f = fixed_plan(len);
        if (b > 64u) {
            buggy_all_unsafe++;
        }
        if (f > 64u) {
            fixed_all_unsafe++;
        }
        if (f > fixed_max_plan) {
            fixed_max_plan = f;
        }
    }

    printf("exhaustive 16-bit sweep (65536 inputs): buggy_unsafe=%zu fixed_unsafe=%zu fixed_max_plan=%zu\n",
           buggy_all_unsafe, fixed_all_unsafe, fixed_max_plan);

    return 0;
}
