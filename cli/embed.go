package ftl

import "embed"

var (
	Version   = "0.3.0"
	Commit    = "release-0.3.0"
	BuildDate = "2026-12-06"
)

// Assets embeds all 20 course pack manifests, sealed Part A grading envelopes,
// learner-facing Practical Lab starters, SHA-256-locked test suites, and BYO-Agent SKILL.md templates.
//
// Security & Anti-Leak Invariant:
// reference_solution.mjs and part_a_grading.json files are intentionally excluded from //go:embed globs
// so inspecting embedded assets or running `strings` on the compiled binary cannot leak reference solutions
// or plaintext Part A answer keys.
//
//go:embed packs/*/pack.json packs/*/part_a.sealed packs/*/cases/*/buggy.mjs packs/*/cases/*/verify.test.mjs skills
var Assets embed.FS
