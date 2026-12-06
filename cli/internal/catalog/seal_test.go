package catalog_test

import (
	"bytes"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
)

func TestSealAndUnsealPartAGradingDeterministicAndOpaque(t *testing.T) {
	orig := &catalog.PartAGrading{
		Slug: "post-quantum-cryptography",
		Questions: []catalog.PartAGradedRecord{
			{
				ID:      "Q01",
				Correct: "C",
				OptionExplanations: map[string]string{
					"A": "Fails under adaptive ciphertext queries.",
					"B": "Drops transcript binding.",
					"C": "Preserves implicit PRF rejection and transcript hash.",
					"D": "Allows classical downgrade.",
				},
				InvariantRationale: "Secret-seeded ciphertext-bound implicit rejection eliminates distinguishable decapsulation verdicts.",
			},
		},
	}

	b1, err := catalog.SealPartAGrading(orig)
	if err != nil {
		t.Fatalf("SealPartAGrading: %v", err)
	}
	b2, err := catalog.SealPartAGrading(orig)
	if err != nil {
		t.Fatalf("SealPartAGrading 2: %v", err)
	}
	if !bytes.Equal(b1, b2) {
		t.Fatalf("expected deterministic reproducible sealed bytes")
	}
	if strings.Contains(string(b1), "Preserves implicit PRF") || strings.Contains(string(b1), "invariant_rationale") {
		t.Fatalf("sealed bytes leaked plaintext strings!")
	}

	got, err := catalog.UnsealPartAGradingBytes("post-quantum-cryptography", b1)
	if err != nil {
		t.Fatalf("UnsealPartAGradingBytes: %v", err)
	}
	if len(got.Questions) != 1 || got.Questions[0].Correct != "C" {
		t.Fatalf("unexpected unsealed payload: %+v", got)
	}

	// Wrong slug must fail AEAD additional-data authentication
	if _, err := catalog.UnsealPartAGradingBytes("tiny-gpu", b1); err == nil {
		t.Fatalf("expected wrong course slug to fail GCM authentication")
	}

	// Single bit-flip in ciphertext must fail authentication
	corrupted := append([]byte(nil), b1...)
	corrupted[len(corrupted)-3] ^= 0x01
	if _, err := catalog.UnsealPartAGradingBytes("post-quantum-cryptography", corrupted); err == nil {
		t.Fatalf("expected bit-flipped sealed envelope to fail GCM authentication")
	}
}
