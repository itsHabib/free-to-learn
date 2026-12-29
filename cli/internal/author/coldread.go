package author

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

type ColdReadOptions struct {
	Dir    string
	OutDir string
}

type ColdReadResult struct {
	Slug         string `json:"slug"`
	OutDir       string `json:"out_dir"`
	PacketPath   string `json:"packet_path"`
	SchemaPath   string `json:"schema_path"`
	AuthorKey    string `json:"author_key_path"`
	PacketSHA256 string `json:"packet_sha256"`
	ControlWord  string `json:"control_word"`
}

var coldReadControls = []struct {
	Word string
	Text string
}{
	{"brindle", "Before committing a checkpoint, verify the brindle count. If it exceeds four, split the buffer in half and flush each half separately."},
	{"quarl", "Run a quarl sweep across the active slots first. Then compare the oldest slot against the newest slot."},
	{"spindle offset", "Add the spindle offset to every frame header before checking alignment. The reported total uses that adjusted header."},
}

// ColdRead emits a zero-rationale Blind Cold-Reader & Held-Back Transfer-Test Packet.
func ColdRead(opts ColdReadOptions) (*ColdReadResult, error) {
	lc, err := LoadCourse(opts.Dir)
	if err != nil {
		return nil, err
	}
	outDir := strings.TrimSpace(opts.OutDir)
	if outDir == "" {
		outDir = filepath.Join(lc.Dir, "cold-read")
	}
	absOut, err := filepath.Abs(outDir)
	if err != nil {
		return nil, err
	}
	if err := os.MkdirAll(absOut, 0o755); err != nil {
		return nil, err
	}

	spec := lc.Spec
	// Build a clean, zero-rationale reader packet (withholds solutions, answer keys, and author rationales).
	var body strings.Builder
	body.WriteString("# Blind Cold-Reader & Transfer-Test Packet\n\n")
	body.WriteString("You are a fresh reader seeing ONLY this packet. Do NOT inspect any surrounding repository files, reference solutions, or answer keys.\n")
	fmt.Fprintf(&body, "**Reader persona:** %s\n\n", spec.Audience)
	body.WriteString("## Your Four Tasks\n\n")
	body.WriteString("1. List **every word, symbol, or visual element** used before its meaning was clear (`undefined_terms` — target is `0`).\n")
	body.WriteString("2. Quote the exact line where your attention drifted or felt pitched to (`drift_point`).\n")
	body.WriteString("3. Explain the core mechanism in **one plain-English sentence** (`mechanism_one_liner`).\n")
	body.WriteString("4. Solve the **Held-Back Transfer Check** at the bottom without running external tools (`transfer_prediction`).\n\n")
	body.WriteString("Write your JSON report matching `report.schema.json`.\n\n")
	body.WriteString("---\n\n")
	fmt.Fprintf(&body, "## Front Door: %s\n\n", spec.Title)
	fmt.Fprintf(&body, "%s\n\n", spec.FrontDoor.StakesPitch)
	if spec.FrontDoor.ProductionContext != "" {
		fmt.Fprintf(&body, "%s\n\n", spec.FrontDoor.ProductionContext)
	}
	fmt.Fprintf(&body, "**What you will build:** %s\n\n", spec.FrontDoor.WhatYouWillBuild)
	body.WriteString("**System territory:**\n")
	for _, n := range spec.FrontDoor.TerritoryNodes {
		fmt.Fprintf(&body, "- **%s** — %s\n", n.Label, n.Detail)
	}
	body.WriteString("\n")

	for _, ch := range spec.Chapters {
		fmt.Fprintf(&body, "---\n\n## Chapter %s: %s\n\n", ch.ID, ch.Title)
		fmt.Fprintf(&body, "%s\n\n", ch.OpeningHook)
		body.WriteString("### Worked State Trace\n\n")
		for _, st := range ch.WorkedWalkthrough {
			fmt.Fprintf(&body, "%d. **%s** (`%s`): %s\n", st.Step, st.Title, st.StateLabel, st.Detail)
		}
		body.WriteString("\n### Diagram State\n\n")
		fmt.Fprintf(&body, "_%s_\n\n", ch.Diagram.Caption)
		for _, n := range ch.Diagram.Nodes {
			fmt.Fprintf(&body, "- **%s**: `%s` (%s)\n", n.Label, n.Value, n.Tone)
		}
		body.WriteString("\n")
		for _, p := range ch.ProseSections {
			fmt.Fprintf(&body, "%s\n\n", p)
		}
		body.WriteString("### Prediction Prompt (Unmarked — No Answer Shown)\n\n")
		fmt.Fprintf(&body, "%s (`%s`)\n\n", ch.Prediction.Prompt, ch.Prediction.BuggyInput)
		for _, opt := range ch.Prediction.Options {
			fmt.Fprintf(&body, "- **%s.** %s\n", opt.Label, opt.Text)
		}
		body.WriteString("\n### Starter Code Shown to Learner\n\n```js\n")
		body.WriteString(strings.TrimSpace(lc.Starters[ch.ID]))
		body.WriteString("\n```\n\n")
		body.WriteString("### End-of-Chapter Guide Questions\n\n")
		for i, gq := range ch.GuideQuestions {
			fmt.Fprintf(&body, "%d. %s\n", i+1, gq.Question)
		}
		body.WriteString("\n")
	}

	// Select a deterministic control word that never appears in the lesson text.
	lowerContent := strings.ToLower(body.String())
	sum := sha256.Sum256([]byte(lowerContent))
	startIdx := int(sum[0]) % len(coldReadControls)
	chosen := coldReadControls[startIdx]
	for i := 0; i < len(coldReadControls); i++ {
		cand := coldReadControls[(startIdx+i)%len(coldReadControls)]
		if !strings.Contains(lowerContent, cand.Word) {
			chosen = cand
			break
		}
	}

	body.WriteString("---\n\n## Final Note\n\n")
	body.WriteString(chosen.Text)
	body.WriteString("\n\n---\n\n## Held-Back Transfer Check\n\n")
	for _, ch := range spec.Chapters {
		fmt.Fprintf(&body, "### Transfer Case (Chapter %s)\n\n", ch.ID)
		fmt.Fprintf(&body, "**Scenario:** %s\n\n", ch.TransferTest.Scenario)
		fmt.Fprintf(&body, "**New Input:** `%s`\n\n", ch.TransferTest.HeldBackInput)
		body.WriteString("Predict BOTH: (a) what the buggy starter code produces on this new input, and (b) what the repaired code produces and why.\n\n")
	}

	packetBytes := []byte(body.String())
	packetHashBytes := sha256.Sum256(packetBytes)
	packetHash := hex.EncodeToString(packetHashBytes[:])

	packetPath := filepath.Join(absOut, "cold-read-packet.md")
	if err := os.WriteFile(packetPath, packetBytes, 0o644); err != nil {
		return nil, err
	}

	schemaPath := filepath.Join(absOut, "report.schema.json")
	if err := os.WriteFile(schemaPath, []byte(coldReadReportSchema), 0o644); err != nil {
		return nil, err
	}

	// Private author verification key (kept separate from cold-read-packet.md)
	transferKeys := make([]map[string]string, 0, len(spec.Chapters))
	for _, ch := range spec.Chapters {
		transferKeys = append(transferKeys, map[string]string{
			"chapter_id":      ch.ID,
			"held_back_input": ch.TransferTest.HeldBackInput,
			"buggy_outcome":   ch.TransferTest.BuggyOutcome,
			"fixed_outcome":   ch.TransferTest.FixedOutcome,
			"explanation":     ch.TransferTest.Explanation,
		})
	}
	keyPayload := map[string]any{
		"warning":       "AUTHOR-ONLY VERIFICATION KEY — DO NOT HAND THIS FILE TO THE BLIND COLD READER.",
		"slug":          spec.Slug,
		"packet_sha256": packetHash,
		"control_word":  chosen.Word,
		"transfer_keys": transferKeys,
	}
	keyBytes, err := json.MarshalIndent(keyPayload, "", "  ")
	if err != nil {
		return nil, err
	}
	keyPath := filepath.Join(absOut, "author-key.private.json")
	if err := os.WriteFile(keyPath, append(keyBytes, '\n'), 0o644); err != nil {
		return nil, err
	}

	return &ColdReadResult{
		Slug:         spec.Slug,
		OutDir:       absOut,
		PacketPath:   packetPath,
		SchemaPath:   schemaPath,
		AuthorKey:    keyPath,
		PacketSHA256: packetHash,
		ControlWord:  chosen.Word,
	}, nil
}

const coldReadReportSchema = `{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Free to Learn Blind Cold-Reader Report",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "reader_identity",
    "undefined_terms",
    "drift_point",
    "mechanism_one_liner",
    "transfer_predictions",
    "guide_questions_answerable",
    "top_fixes"
  ],
  "properties": {
    "reader_identity": {
      "type": "string",
      "minLength": 3,
      "description": "Who read the packet (human newcomer or fresh-context model name)."
    },
    "undefined_terms": {
      "type": "array",
      "description": "Every word, symbol, or diagram element used before its meaning was clear. Must reach 0 to ship (excluding the planted control word).",
      "items": {
        "type": "object",
        "required": ["term", "where", "guess"],
        "properties": {
          "term": { "type": "string", "minLength": 1 },
          "where": { "type": "string", "minLength": 1 },
          "guess": { "type": "string", "minLength": 1 }
        }
      }
    },
    "drift_point": {
      "type": "object",
      "required": ["where", "why"],
      "properties": {
        "where": { "type": "string", "minLength": 1 },
        "why": { "type": "string", "minLength": 1 }
      }
    },
    "mechanism_one_liner": {
      "type": "string",
      "minLength": 12,
      "description": "Plain-English one-sentence explanation of how the mechanism works."
    },
    "transfer_predictions": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": ["chapter_id", "buggy_prediction", "fixed_prediction", "reasoning"],
        "properties": {
          "chapter_id": { "type": "string" },
          "buggy_prediction": { "type": "string", "minLength": 3 },
          "fixed_prediction": { "type": "string", "minLength": 3 },
          "reasoning": { "type": "string", "minLength": 8 }
        }
      }
    },
    "guide_questions_answerable": {
      "type": "boolean",
      "description": "True if 100% of end-of-chapter guide questions could be answered solely from the chapter text and diagrams."
    },
    "top_fixes": {
      "type": "array",
      "maxItems": 3,
      "items": { "type": "string", "minLength": 5 }
    }
  }
}
`
