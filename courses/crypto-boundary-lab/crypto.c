#include <openssl/crypto.h>
#include <openssl/evp.h>
#include <stdbool.h>
#include <stddef.h>
#include <stdio.h>
#include <string.h>

enum { MAX_BYTES = 2048, KEY_BYTES = 32, NONCE_BYTES = 12, TAG_BYTES = 16 };

struct bytes {
    unsigned char data[MAX_BYTES + EVP_MAX_BLOCK_LENGTH];
    int length;
};

static int digit(char c) {
    if (c >= '0' && c <= '9') {
        return c - '0';
    }
    if (c >= 'a' && c <= 'f') {
        return c - 'a' + 10;
    }
    return -1;
}

static bool parse_hex(const char *text, struct bytes *out) {
    const size_t length = strlen(text);
    if (length % 2 != 0 || length > MAX_BYTES * 2) {
        return false;
    }
    for (size_t i = 0; i < length; i += 2) {
        const int high = digit(text[i]);
        const int low = digit(text[i + 1]);
        if (high < 0 || low < 0) {
            return false;
        }
        out->data[i / 2] = (unsigned char)((high << 4) | low);
    }
    out->length = (int)(length / 2);
    return true;
}

static void print_hex(const struct bytes *out) {
    for (int i = 0; i < out->length; i++) {
        printf("%02x", (unsigned int)out->data[i]);
    }
    putchar('\n');
}

static int encrypt(EVP_CIPHER_CTX *ctx, const struct bytes args[4], struct bytes *out) {
    int length, tail;
    if (EVP_EncryptInit_ex2(ctx, EVP_aes_256_gcm(), args[0].data, args[1].data, NULL) != 1 ||
        EVP_EncryptUpdate(ctx, NULL, &length, args[2].data, args[2].length) != 1 ||
        EVP_EncryptUpdate(ctx, out->data, &length, args[3].data, args[3].length) != 1 ||
        EVP_EncryptFinal_ex(ctx, out->data + length, &tail) != 1 ||
        EVP_CIPHER_CTX_ctrl(ctx, EVP_CTRL_AEAD_GET_TAG, TAG_BYTES, out->data + length + tail) != 1) {
        return 2;
    }
    out->length = length + tail + TAG_BYTES;
    return 0;
}

static int decrypt(EVP_CIPHER_CTX *ctx, struct bytes args[4], struct bytes *out) {
    int length, tail;
    const int ciphertext_bytes = args[3].length - TAG_BYTES;
    if (ciphertext_bytes < 0 ||
        EVP_DecryptInit_ex2(ctx, EVP_aes_256_gcm(), args[0].data, args[1].data, NULL) != 1 ||
        EVP_DecryptUpdate(ctx, NULL, &length, args[2].data, args[2].length) != 1 ||
        EVP_DecryptUpdate(ctx, out->data, &length, args[3].data, ciphertext_bytes) != 1 ||
        EVP_CIPHER_CTX_ctrl(ctx, EVP_CTRL_AEAD_SET_TAG, TAG_BYTES, args[3].data + ciphertext_bytes) != 1) {
        return 2;
    }
    if (EVP_DecryptFinal_ex(ctx, out->data + length, &tail) != 1) {
        return 1;
    }
    out->length = length + tail;
    return 0;
}

static int aead(bool sealing, struct bytes args[4], struct bytes *out) {
    if (args[0].length != KEY_BYTES || args[1].length != NONCE_BYTES ||
        (sealing && args[3].length > MAX_BYTES - TAG_BYTES)) {
        return 2;
    }
    EVP_CIPHER_CTX *ctx = EVP_CIPHER_CTX_new();
    if (ctx == NULL) {
        return 2;
    }
    const int status = sealing ? encrypt(ctx, args, out) : decrypt(ctx, args, out);
    EVP_CIPHER_CTX_free(ctx);
    return status;
}

static int sign_record(EVP_PKEY *key, const struct bytes *message, struct bytes *out) {
    EVP_MD_CTX *ctx = EVP_MD_CTX_new();
    size_t length = sizeof(out->data);
    const bool ok = ctx != NULL &&
        EVP_DigestSignInit(ctx, NULL, NULL, NULL, key) == 1 &&
        EVP_DigestSign(ctx, out->data, &length, message->data, (size_t)message->length) == 1;
    EVP_MD_CTX_free(ctx);
    out->length = ok ? (int)length : 0;
    return ok ? 0 : 2;
}

static int verify_record(EVP_PKEY *key, const struct bytes *message, const struct bytes *signature) {
    EVP_MD_CTX *ctx = EVP_MD_CTX_new();
    int status = 2;
    if (ctx != NULL && EVP_DigestVerifyInit(ctx, NULL, NULL, NULL, key) == 1) {
        const int verdict = EVP_DigestVerify(ctx, signature->data, (size_t)signature->length,
                                            message->data, (size_t)message->length);
        status = verdict == 1 ? 0 : 1;
    }
    EVP_MD_CTX_free(ctx);
    return status;
}

static int ed25519(const char *op, struct bytes args[4], struct bytes *out) {
    if (args[0].length != KEY_BYTES) {
        return 2;
    }
    const bool verifying = strcmp(op, "verify") == 0;
    EVP_PKEY *key = verifying
        ? EVP_PKEY_new_raw_public_key_ex(NULL, "ED25519", NULL, args[0].data, KEY_BYTES)
        : EVP_PKEY_new_raw_private_key_ex(NULL, "ED25519", NULL, args[0].data, KEY_BYTES);
    if (key == NULL) {
        return 2;
    }

    int status;
    if (verifying) {
        status = verify_record(key, &args[1], &args[2]);
    } else if (strcmp(op, "public") == 0) {
        size_t length = sizeof(out->data);
        status = EVP_PKEY_get_raw_public_key(key, out->data, &length) == 1 ? 0 : 2;
        out->length = status == 0 ? (int)length : 0;
    } else {
        status = sign_record(key, &args[1], out);
    }
    EVP_PKEY_free(key);
    return status;
}

int main(int argc, char **argv) {
    struct bytes args[4] = {0};
    struct bytes out = {0};
    if (argc < 3 || argc > 6) {
        return 2;
    }
    const char *op = argv[1];
    for (int i = 2; i < argc; i++) {
        if (!parse_hex(argv[i], &args[i - 2])) {
            OPENSSL_cleanse(args, sizeof(args));
            return 2;
        }
    }

    int status = 2;
    if (argc == 6 && (strcmp(op, "seal") == 0 || strcmp(op, "open") == 0)) {
        status = aead(strcmp(op, "seal") == 0, args, &out);
    } else if ((argc == 3 && strcmp(op, "public") == 0) ||
               (argc == 4 && strcmp(op, "sign") == 0) ||
               (argc == 5 && strcmp(op, "verify") == 0)) {
        status = ed25519(op, args, &out);
    }

    if (status == 0) {
        print_hex(&out);
    }
    OPENSSL_cleanse(&out, sizeof(out));
    OPENSSL_cleanse(args, sizeof(args));
    return status;
}
