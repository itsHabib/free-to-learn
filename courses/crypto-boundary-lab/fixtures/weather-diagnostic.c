#include <stdint.h>

// Count readings outside the station's supported temperature band.
// Readings and limits use tenths of a degree Celsius.
uint32_t count_outside_band(const int16_t *readings, uint32_t count) {
    uint32_t outside = 0;
    for (uint32_t i = 0; i < count; i++) {
        if (readings[i] < -400 || readings[i] > 850) {
            outside++;
        }
    }
    return outside;
}
