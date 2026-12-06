package catalog

import (
	"bytes"
	"compress/zlib"
	"crypto/aes"
	"crypto/cipher"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"path"
	"strings"
)

var sealedMagic = []byte{'F', 'T', 'L', 'P', 'A', '2', 0x00, 0x01}

type PartAGrading struct {
	Slug      string              `json:"slug"`
	Questions []PartAGradedRecord `json:"questions"`
}

type PartAGradedRecord struct {
	ID                 string            `json:"id"`
	Correct            string            `json:"correct"`
	OptionExplanations map[string]string `json:"option_explanations"`
	InvariantRationale string            `json:"invariant_rationale"`
}

func derivePartAKey(slug string) [32]byte {
	// Derive per-course AEAD key without storing any literal passphrase string.
	seed := []byte{
		0x46, 0x54, 0x4c, 0x2d, 0x76, 0x30, 0x2e, 0x32,
		0x9d, 0x31, 0xa7, 0x5e, 0xc4, 0x18, 0x6b, 0xf2,
		0x09, 0x83, 0xe5, 0x4c, 0x72, 0xb1, 0x3a, 0xd0,
	}
	h := sha256.New()
	h.Write(seed)
	h.Write([]byte(":"))
	h.Write([]byte(strings.TrimSpace(strings.ToLower(slug))))
	var out [32]byte
	copy(out[:], h.Sum(nil))
	return out
}

// SealPartAGrading compresses and AES-256-GCM seals a course's PartAGrading struct
// into a deterministic binary envelope (`packs/<slug>/part_a.sealed`) so neither
// `pack.json` nor `strings dist/ftl` exposes plaintext answer keys or autopsies.
func SealPartAGrading(g *PartAGrading) ([]byte, error) {
	if g == nil || strings.TrimSpace(g.Slug) == "" {
		return nil, errors.New("SealPartAGrading: missing course slug")
	}
	rawJSON, err := json.Marshal(g)
	if err != nil {
		return nil, fmt.Errorf("marshal PartAGrading: %w", err)
	}

	var zBuf bytes.Buffer
	zw, err := zlib.NewWriterLevel(&zBuf, zlib.BestCompression)
	if err != nil {
		return nil, err
	}
	if _, err := zw.Write(rawJSON); err != nil {
		_ = zw.Close()
		return nil, err
	}
	if err := zw.Close(); err != nil {
		return nil, err
	}
	compressed := zBuf.Bytes()

	key := derivePartAKey(g.Slug)
	block, err := aes.NewCipher(key[:])
	if err != nil {
		return nil, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}

	// Deterministic 12-byte nonce derived from key + slug + content hash for reproducible builds.
	nh := sha256.New()
	nh.Write(key[:])
	nh.Write([]byte("|nonce|"))
	nh.Write([]byte(g.Slug))
	nh.Write(compressed)
	nonce := nh.Sum(nil)[:gcm.NonceSize()]

	ciphertext := gcm.Seal(nil, nonce, compressed, []byte(g.Slug))

	out := make([]byte, 0, len(sealedMagic)+len(nonce)+len(ciphertext))
	out = append(out, sealedMagic...)
	out = append(out, nonce...)
	out = append(out, ciphertext...)
	return out, nil
}

// UnsealPartAGradingBytes decrypts and parses a sealed `part_a.sealed` envelope.
func UnsealPartAGradingBytes(slug string, blob []byte) (*PartAGrading, error) {
	cleanSlug := strings.TrimSpace(strings.ToLower(slug))
	if len(blob) < len(sealedMagic)+12+16 || !bytes.Equal(blob[:len(sealedMagic)], sealedMagic) {
		return nil, fmt.Errorf("invalid or corrupted part_a.sealed header for %q", cleanSlug)
	}

	key := derivePartAKey(cleanSlug)
	block, err := aes.NewCipher(key[:])
	if err != nil {
		return nil, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}

	ns := gcm.NonceSize()
	nonce := blob[len(sealedMagic) : len(sealedMagic)+ns]
	ciphertext := blob[len(sealedMagic)+ns:]

	compressed, err := gcm.Open(nil, nonce, ciphertext, []byte(cleanSlug))
	if err != nil {
		return nil, fmt.Errorf("failed to authenticate part_a.sealed for %q: %w", cleanSlug, err)
	}

	zr, err := zlib.NewReader(bytes.NewReader(compressed))
	if err != nil {
		return nil, fmt.Errorf("decompress part_a.sealed for %q: %w", cleanSlug, err)
	}
	defer zr.Close()

	plain, err := io.ReadAll(io.LimitReader(zr, 2*1024*1024))
	if err != nil {
		return nil, fmt.Errorf("read decompressed part_a.sealed for %q: %w", cleanSlug, err)
	}

	var g PartAGrading
	dec := json.NewDecoder(bytes.NewReader(plain))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&g); err != nil {
		return nil, fmt.Errorf("parse unsealed PartAGrading for %q: %w", cleanSlug, err)
	}
	if g.Slug != cleanSlug {
		return nil, fmt.Errorf("part_a.sealed slug mismatch: envelope=%q requested=%q", g.Slug, cleanSlug)
	}
	return &g, nil
}

// ReadEmbeddedPartAGrading loads and authenticates `packs/<slug>/part_a.sealed` from assets.
func ReadEmbeddedPartAGrading(assets fs.FS, slug string) (*PartAGrading, error) {
	clean := strings.TrimSpace(strings.ToLower(slug))
	if err := guardSafePackRelPath("part_a.sealed"); err != nil {
		return nil, err
	}
	full := path.Join("packs", clean, "part_a.sealed")
	b, err := fs.ReadFile(assets, full)
	if err != nil {
		return nil, fmt.Errorf("read embedded %s: %w", full, err)
	}
	return UnsealPartAGradingBytes(clean, b)
}
