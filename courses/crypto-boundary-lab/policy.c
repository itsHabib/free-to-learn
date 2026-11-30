#include <stdint.h>

int allow_update(uint8_t signed_product, uint32_t signed_release,
                 uint8_t device_product, uint32_t installed_release) {
    // Replace the fail-closed starter. Return 1 only for the device's own
    // product and a release strictly newer than the installed release.
    (void)signed_product;
    (void)signed_release;
    (void)device_product;
    (void)installed_release;
    return 0;
}
