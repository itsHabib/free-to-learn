package catalog

import (
	"os"
	"path/filepath"
	"strings"
)

// CatalogCourse describes a public course or a bundled Studio lab.
// Relative URLs identify files in the Studio bundle.
type CatalogCourse struct {
	Order        int      `json:"order"`
	Slug         string   `json:"slug"`
	RepoDir      string   `json:"repo_dir,omitempty"`
	Aliases      []string `json:"aliases,omitempty"`
	Title        string   `json:"title"`
	Format       string   `json:"format"`
	URL          string   `json:"url"`
	BrowserLab   string   `json:"browser_lab,omitempty"`
	EmbeddedPack bool     `json:"embedded_pack"`
}

// StudioCommand returns the launcher even in core so a learner can find the companion edition.
func (c CatalogCourse) StudioCommand() string {
	if c.BrowserLab == "" {
		return ""
	}
	return "ftl play " + c.BrowserLab
}

var courses = []CatalogCourse{
	{Order: 1, Slug: "tiny-gpu", RepoDir: "tiny-gpu", Title: "Build a Tiny GPU", Format: "GitHub project", EmbeddedPack: true},
	{Order: 2, Slug: "small-llm-runtime", RepoDir: "small-llm-runtime", Title: "Build a Small Language-Model Runtime", Format: "GitHub project", EmbeddedPack: true},
	{Order: 3, Slug: "one-file-world", RepoDir: "one-file-world", Title: "Build a World in One File", Format: "GitHub project", EmbeddedPack: true},
	{Order: 4, Slug: "rule-lab-masterclass", RepoDir: "rule-lab-masterclass", Aliases: []string{"decision-cascades", "decision-cascade", "cascades", "cascade", "rule-lab"}, Title: "Decision Cascades: Hard Rules, Sub-1ms Models & LLM Limits", Format: "Browser course", EmbeddedPack: true},
	{Order: 5, Slug: "post-quantum-cryptography", RepoDir: "post-quantum-cryptography", Title: "Post-Quantum Cryptography: Lattices, ML-KEM & Hybrid TLS Lab", Format: "Browser course", EmbeddedPack: true},
	{Order: 6, Slug: "frame-perfect", RepoDir: "frame-perfect", Title: "Frame Perfect", Format: "GitHub project", EmbeddedPack: true},
	{Order: 7, Slug: "tiny-browser", RepoDir: "tiny-browser-engine", Aliases: []string{"tiny-browser-engine"}, Title: "Tiny Browser Engine", Format: "GitHub project", EmbeddedPack: false},
	{Order: 8, Slug: "anti-cheat-engineering", RepoDir: "anti-cheat-engineering", Title: "Anti-Cheat Engineering", Format: "GitHub project", EmbeddedPack: true},
	{Order: 9, Slug: "from-software-to-silicon", RepoDir: "from-software-to-silicon", Title: "From Software to Silicon", Format: "Browser course", EmbeddedPack: false},
	{Order: 10, Slug: "jit-compiler", RepoDir: "jit-compiler", Title: "Build a JIT Compiler", Format: "GitHub project", EmbeddedPack: false},
	{Order: 11, Slug: "advanced-storage", RepoDir: "advanced-storage", Title: "Advanced Storage: Concurrent Snapshots", Format: "GitHub project", EmbeddedPack: false},
	{Order: 12, Slug: "sightline", RepoDir: "sightline", Title: "Sightline", Format: "GitHub project", EmbeddedPack: false},
	{Order: 13, Slug: "time-travel-debugger", RepoDir: "time-travel-debugger", Aliases: []string{"time-travel-debugger-part-two"}, Title: "Build a Time-Travel Debugger", Format: "GitHub project", EmbeddedPack: true},
	{Order: 14, Slug: "onion-routing", RepoDir: "onion-network-course", Aliases: []string{"onion-network-course"}, Title: "Onion Routing: Circuits and Local Relays", Format: "GitHub project", EmbeddedPack: false},
	{Order: 15, Slug: "quantum-link-lab", RepoDir: "quantum-link-lab", Title: "Quantum Link Lab", Format: "GitHub project", EmbeddedPack: false},
	{Order: 16, Slug: "raytracer-bvh-lab", RepoDir: "raytracer-bvh-lab", Title: "Raytracer & BVH Shader Lab", Format: "Browser course", EmbeddedPack: true},
	{Order: 17, Slug: "raft-consensus-lab", RepoDir: "raft-consensus-lab", Title: "Raft Consensus & Split-Brain Fault Injector", Format: "Browser course", EmbeddedPack: true},
	{Order: 18, Slug: "packet-analyser", RepoDir: "packet-analyser", Aliases: []string{"packet-analyzer"}, Title: "Read the Wire: Build a Packet Analyser", Format: "GitHub project", EmbeddedPack: false},
	{Order: 19, Slug: "btree-wal-lab", RepoDir: "btree-wal-lab", Title: "B+Tree Storage Engine & WAL Crash Lab", Format: "Browser course", EmbeddedPack: true},
	{Order: 20, Slug: "http2-quic-lab", RepoDir: "http2-quic-lab", Title: "HTTP/2 & QUIC Head-of-Line Blocking Lab", Format: "Browser course", EmbeddedPack: true},
	{Order: 21, Slug: "tcp-bbr-lab", RepoDir: "tcp-bbr-lab", Title: "TCP Congestion & BBR Bufferbloat Lab", Format: "Browser course", EmbeddedPack: true},
	{Order: 22, Slug: "lockfree-orderbook-lab", RepoDir: "lockfree-orderbook-lab", Title: "Zero-Allocation Lock-Free Ring Buffer & Order-Book Matcher", Format: "Browser course", EmbeddedPack: true},
	{Order: 23, Slug: "query-optimizer-lab", RepoDir: "query-optimizer-lab", Title: "SQL Query Optimizer & Join-Order Cost Lab", Format: "Browser course", EmbeddedPack: true},
	{Order: 24, Slug: "gc-tricolor-lab", RepoDir: "gc-tricolor-lab", Title: "Concurrent Garbage Collector & Tri-Color Write-Barrier Lab", Format: "Browser course", EmbeddedPack: true},
	{Order: 25, Slug: "wasm-verifier-lab", RepoDir: "wasm-verifier-lab", Title: "WebAssembly Stack-Machine Verifier Lab", Format: "Browser course", EmbeddedPack: true},
	{Order: 26, Slug: "erasure-coding-lab", RepoDir: "erasure-coding-lab", Title: "Reed-Solomon Erasure-Coding & RAID-6 Lab", Format: "Browser course", EmbeddedPack: true},
	{Order: 27, Slug: "zero-day-lab", RepoDir: "zero-day-lab", Title: "Zero-Day Lab", Format: "GitHub project", EmbeddedPack: true},
	{Order: 28, Slug: "specialist-cascade-lab", RepoDir: "specialist-cascade-lab", Aliases: []string{"workshop"}, BrowserLab: "workshop", Title: "Specialist Cascade Lab", Format: "GitHub project", EmbeddedPack: true},
	{Order: 29, Slug: "compiler-optimizer", RepoDir: "compiler-optimizer", Title: "Compiler Optimizer", Format: "GitHub project", EmbeddedPack: false},
	{Order: 30, Slug: "memory-to-gc", RepoDir: "memory-to-gc", Title: "Memory to GC", Format: "Browser course", EmbeddedPack: false},
	{Order: 31, Slug: "register-allocator-lab", RepoDir: "register-allocator-lab", Title: "Compiler Register Allocator & Spill Lab", Format: "Browser course", EmbeddedPack: false},
	{Order: 32, Slug: "native-re", RepoDir: "inside-the-shot", Aliases: []string{"inside-the-shot"}, Title: "Inside the Shot", Format: "GitHub project", EmbeddedPack: false},
	{Order: 33, Slug: "firmware-forensics", RepoDir: "firmware-forensics", Title: "Firmware Forensics", Format: "GitHub project", EmbeddedPack: false},
	{Order: 34, Slug: "crypto-boundary-lab", RepoDir: "crypto-boundary-lab", Title: "Crypto Boundary Lab", Format: "GitHub project", EmbeddedPack: false},
	{Order: 35, Slug: "sandbox-model", RepoDir: "boundary-lab", Aliases: []string{"boundary-lab"}, Title: "Low-Level Sandbox Security", Format: "GitHub project", EmbeddedPack: false},
	{Order: 36, Slug: "blockchain-laboratory", RepoDir: "blockchain-laboratory", Title: "Build a Blockchain Laboratory", Format: "GitHub project", EmbeddedPack: false},
	{Order: 37, Slug: "live-query-engine", RepoDir: "live-query-engine", Title: "Build a Live Query Engine", Format: "GitHub project", EmbeddedPack: false},
	{Order: 38, Slug: "recoverable-storage", RepoDir: "recoverable-storage", Title: "Build a Recoverable Single-Writer Store", Format: "GitHub project", EmbeddedPack: false},
	{Order: 39, Slug: "adaptive-decision-engine", RepoDir: "adaptive-decision-engine", Title: "Adaptive Decision Engine: Beacon Keep", Format: "GitHub project", EmbeddedPack: false},
	{Order: 40, Slug: "agent-league", RepoDir: "game-playing-agent-league", Aliases: []string{"game-playing-agent-league"}, Title: "Game-Playing Agent League", Format: "GitHub project", EmbeddedPack: false},
	{Order: 41, Slug: "agent-evals", RepoDir: "eval-lab", Aliases: []string{"eval-lab"}, Title: "Build an Eval for an AI Agent", Format: "Browser course", EmbeddedPack: false},
	{Order: 42, Slug: "problem-solving-with-ai", RepoDir: "problem-solving-with-ai", Title: "Problem-Solving with AI", Format: "Browser course", EmbeddedPack: false},
	{Order: 43, Slug: "library-learning", RepoDir: "library-learning", Title: "Library Learning", Format: "Browser course", EmbeddedPack: false},
	{Order: 44, Slug: "ocean-lab", RepoDir: "ocean-lab", Aliases: []string{"ocean"}, BrowserLab: "ocean", Title: "Ocean Lab", Format: "Studio lab", URL: "labs/ocean/index.html", EmbeddedPack: true},
	{Order: 45, Slug: "replay-booth", RepoDir: "replay-booth", BrowserLab: "replay-booth", Title: "Replay Booth", Format: "Studio lab", URL: "labs/replay-booth/index.html", EmbeddedPack: true},
	{Order: 46, Slug: "living-coast", RepoDir: "living-coast", BrowserLab: "living-coast", Title: "Living Coast", Format: "Studio lab", URL: "labs/living-coast/index.html", EmbeddedPack: true},
	{Order: 47, Slug: "agent-team", RepoDir: "agent-team", BrowserLab: "agent-team", Title: "Your first agent team", Format: "Studio course", URL: "Start.html", EmbeddedPack: true},
	{Order: 48, Slug: "interface-studio", RepoDir: "interface-studio", BrowserLab: "interface-studio", Title: "Design a wildlife tracker", Format: "Studio course", URL: "interface-studio/index.html", EmbeddedPack: true},
	{Order: 49, Slug: "algo-arena", RepoDir: "algo-arena", Aliases: []string{"arena", "crystal-arena"}, BrowserLab: "arena", Title: "Crystal Arena & Graph Rule Hacker", Format: "Studio lab", URL: "algo/arena/index.html", EmbeddedPack: true},
	{Order: 50, Slug: "algo-thinking", RepoDir: "algo-thinking", Aliases: []string{"algorithmic-thinking", "thinking"}, BrowserLab: "algo-thinking", Title: "Algorithmic Thinking Lab: Signatures, State Graphs & Counterexamples", Format: "Studio course", URL: "algo/thinking/index.html", EmbeddedPack: true},
}

// AllCatalogCourses preserves the public directory order, followed by local labs.
func AllCatalogCourses() []CatalogCourse {
	out := make([]CatalogCourse, len(courses))
	for i, c := range courses {
		if c.URL == "" {
			c.URL = "https://freetolearn.world/" + c.Slug + ".html"
		}
		c.Aliases = append([]string(nil), c.Aliases...)
		out[i] = c
	}
	return out
}

// LookupCatalogCourse resolves courses by slug, repository folder name, or alias.
func LookupCatalogCourse(query string) (*CatalogCourse, bool) {
	q := strings.TrimSpace(strings.ToLower(query))
	q = strings.TrimSuffix(q, ".html")
	q = strings.TrimPrefix(q, "courses/")
	q = strings.Trim(q, "/")
	if q == "" {
		return nil, false
	}
	for _, c := range AllCatalogCourses() {
		if c.Slug == q || strings.EqualFold(c.RepoDir, q) {
			cc := c
			return &cc, true
		}
		for _, al := range c.Aliases {
			if strings.EqualFold(al, q) {
				cc := c
				return &cc, true
			}
		}
	}
	return nil, false
}

// ResolveRepoRoot walks up from startDir (or cwd if empty) to locate a Free to Learn repository root
// containing `courses/` or `sites/free-to-learn/live/`.
func ResolveRepoRoot(startDir string) string {
	dir := strings.TrimSpace(startDir)
	if dir == "" {
		var err error
		dir, err = os.Getwd()
		if err != nil {
			return ""
		}
	}
	abs, err := filepath.Abs(dir)
	if err != nil {
		return ""
	}
	cur := abs
	for depth := 0; depth < 8; depth++ {
		if isDir(filepath.Join(cur, "courses", "tiny-gpu")) ||
			isDir(filepath.Join(cur, "courses", "post-quantum-cryptography")) ||
			isFile(filepath.Join(cur, "sites", "free-to-learn", "live", "index.html")) {
			return cur
		}
		parent := filepath.Dir(cur)
		if parent == cur {
			break
		}
		cur = parent
	}
	return ""
}

// ResolveLocalCoursePath returns the local directory or HTML overview path inside repoRoot if present.
func ResolveLocalCoursePath(repoRoot string, c CatalogCourse) string {
	if repoRoot == "" {
		return ""
	}
	candidates := []string{}
	if c.RepoDir != "" {
		candidates = append(candidates, filepath.Join(repoRoot, "courses", c.RepoDir))
	}
	candidates = append(candidates,
		filepath.Join(repoRoot, "courses", c.Slug),
		filepath.Join(repoRoot, "sites", "free-to-learn", "live", "courses", c.Slug),
		filepath.Join(repoRoot, "sites", "free-to-learn", "live", c.Slug+".html"),
	)
	for _, p := range candidates {
		if _, err := os.Stat(p); err == nil {
			if rel, rErr := filepath.Rel(repoRoot, p); rErr == nil {
				return filepath.ToSlash(rel)
			}
			return p
		}
	}
	return ""
}

func isDir(p string) bool {
	st, err := os.Stat(p)
	return err == nil && st.IsDir()
}

func isFile(p string) bool {
	st, err := os.Stat(p)
	return err == nil && !st.IsDir()
}
