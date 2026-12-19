package ftl

import "embed"

var (
	Version   = "0.5.0-agents.1"
	Commit    = "source"
	BuildDate = "2026-12-18"
)

// Assets embeds all course pack manifests, sealed Part A grading envelopes,
// learner-facing Practical Lab starters, SHA-256-locked test suites, BYO-Agent SKILL.md templates and runnable examples.
//
// Security & Anti-Leak Invariant:
// reference_solution.mjs and part_a_grading.json files are intentionally excluded from //go:embed globs
// so inspecting embedded assets or running `strings` on the compiled binary cannot leak reference solutions
// or plaintext Part A answer keys.
//
//go:embed packs/*/pack.json packs/*/part_a.sealed packs/*/cases/*/buggy.mjs packs/*/cases/*/verify.test.mjs skills
//go:embed examples/index.json examples/*/index.html examples/*/workshop.html examples/*/*.svg examples/*/*.css examples/*/*.md examples/*/*.js examples/*/*.mjs
var Assets embed.FS
