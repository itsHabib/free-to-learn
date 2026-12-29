package author

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

type InitOptions struct {
	Slug     string
	Template string // "book-lab" or "chalkboard-seminar"
	Dir      string
	Locales  bool
	Force    bool
}

type InitResult struct {
	Slug     string   `json:"slug"`
	Template string   `json:"template"`
	Dir      string   `json:"dir"`
	Files    []string `json:"files"`
}

func titleFromSlug(slug string) string {
	parts := strings.Split(slug, "-")
	for i, p := range parts {
		if len(p) == 0 {
			continue
		}
		parts[i] = strings.ToUpper(p[:1]) + p[1:]
	}
	return strings.Join(parts, " ")
}

// Init scaffolds a clean, immediately verifiable declarative Free to Learn course directory.
func Init(opts InitOptions) (*InitResult, error) {
	if err := ValidateSlug(opts.Slug); err != nil {
		return nil, err
	}
	tmpl := strings.ToLower(strings.TrimSpace(opts.Template))
	if tmpl == "" {
		tmpl = "book-lab"
	}
	if tmpl != "book-lab" && tmpl != "chalkboard-seminar" {
		return nil, fmt.Errorf("unknown --template %q (valid templates: book-lab, chalkboard-seminar)", opts.Template)
	}

	targetDir := strings.TrimSpace(opts.Dir)
	if targetDir == "" {
		targetDir = opts.Slug
	}
	absDir, err := filepath.Abs(targetDir)
	if err != nil {
		return nil, err
	}
	if st, err := os.Stat(absDir); err == nil {
		if !st.IsDir() {
			return nil, fmt.Errorf("%s exists and is not a directory", absDir)
		}
		entries, _ := os.ReadDir(absDir)
		if len(entries) > 0 && !opts.Force {
			return nil, fmt.Errorf("directory %s is not empty (re-run with --force to overwrite)", absDir)
		}
	}

	var spec CourseSpec
	var starterJS, solutionJS, lessonMD string
	var cases []TestCase

	if tmpl == "chalkboard-seminar" {
		spec, starterJS, solutionJS, lessonMD, cases = chalkboardSeminarTemplate(opts.Slug)
	} else {
		spec, starterJS, solutionJS, lessonMD, cases = bookLabTemplate(opts.Slug)
	}

	if opts.Locales {
		for _, lang := range NineLanguages {
			spec.Locales = append(spec.Locales, lang.Code)
		}
	}

	written := make([]string, 0, 16)
	writeOne := func(rel string, data []byte) error {
		full := filepath.Join(absDir, filepath.FromSlash(rel))
		if err := os.MkdirAll(filepath.Dir(full), 0o755); err != nil {
			return err
		}
		if err := os.WriteFile(full, data, 0o644); err != nil {
			return err
		}
		written = append(written, rel)
		return nil
	}

	specBytes, err := json.MarshalIndent(spec, "", "  ")
	if err != nil {
		return nil, err
	}
	if err := writeOne("course.json", append(specBytes, '\n')); err != nil {
		return nil, err
	}
	if err := writeOne("chapters/01/lesson.md", []byte(lessonMD)); err != nil {
		return nil, err
	}
	if err := writeOne("chapters/01/starter.js", []byte(starterJS)); err != nil {
		return nil, err
	}
	if err := writeOne("chapters/01/solution.js", []byte(solutionJS)); err != nil {
		return nil, err
	}
	casesBytes, err := json.MarshalIndent(cases, "", "  ")
	if err != nil {
		return nil, err
	}
	if err := writeOne("chapters/01/cases.json", append(casesBytes, '\n')); err != nil {
		return nil, err
	}

	readme := fmt.Sprintf(`# %s

Scaffolded with `+"`ftl author init %s --template %s`"+`.

## Authoring Loop

`+"```sh"+`
# 1. Run the Direct-Teaching Anti-Slop Compiler Gate
ftl author check .

# 2. Build a 100%% standalone offline #FAF8F4 interactive browser course
ftl author build . --out dist

# 3. Emit a zero-rationale Blind Cold-Reader & Transfer-Test packet
ftl author cold-read . --out cold-read

# 4. Preview live in your browser with automatic reload on save
ftl author serve . --port 8765
`+"```"+`
`, spec.Title, opts.Slug, tmpl)
	if err := writeOne("README.md", []byte(readme)); err != nil {
		return nil, err
	}

	if opts.Locales {
		for _, lang := range NineLanguages {
			scaffold := map[string]any{
				"locale":     lang.Code,
				"name":       lang.Name,
				"native":     lang.Native,
				"direction":  lang.Direction,
				"status":     map[bool]string{true: "source", false: "ready_for_translation"}[lang.Code == "en"],
				"title":      spec.Title,
				"subtitle":   spec.Subtitle,
				"ui_strings": defaultLocaleUIStrings(lang.Code),
			}
			b, err := json.MarshalIndent(scaffold, "", "  ")
			if err != nil {
				return nil, err
			}
			if err := writeOne(fmt.Sprintf("locales/%s.json", lang.Code), append(b, '\n')); err != nil {
				return nil, err
			}
		}
	}

	return &InitResult{
		Slug:     opts.Slug,
		Template: tmpl,
		Dir:      absDir,
		Files:    written,
	}, nil
}

func defaultLocaleUIStrings(code string) map[string]string {
	switch code {
	case "es":
		return map[string]string{"toc": "Contenido", "predict": "Guardar predicción", "run": "Ejecutar pruebas", "passed": "aprobadas", "guide": "Preguntas guía"}
	case "fr":
		return map[string]string{"toc": "Sommaire", "predict": "Valider la prédiction", "run": "Lancer les tests", "passed": "réussis", "guide": "Questions guides"}
	case "pt-BR":
		return map[string]string{"toc": "Sumário", "predict": "Salvar previsão", "run": "Executar testes", "passed": "aprovados", "guide": "Perguntas-guia"}
	case "ja":
		return map[string]string{"toc": "目次", "predict": "予測を確定", "run": "テスト実行", "passed": "合格", "guide": "確認の問い"}
	case "zh-Hans":
		return map[string]string{"toc": "目录", "predict": "锁定预测", "run": "运行测试", "passed": "通过", "guide": "引导问题"}
	case "hi":
		return map[string]string{"toc": "विषय सूची", "predict": "अनुमान दर्ज करें", "run": "परीक्षण चलाएँ", "passed": "सफल", "guide": "मुख्य प्रश्न"}
	case "id":
		return map[string]string{"toc": "Daftar Isi", "predict": "Kunci prediksi", "run": "Jalankan uji", "passed": "lulus", "guide": "Pertanyaan panduan"}
	case "ar":
		return map[string]string{"toc": "المحتويات", "predict": "تثبيت التوقع", "run": "تشغيل الاختبارات", "passed": "ناجحة", "guide": "أسئلة المراجعة"}
	default:
		return map[string]string{"toc": "Table of Contents", "predict": "Lock Prediction", "run": "Run Tests in Worker", "passed": "passed", "guide": "Guide Questions"}
	}
}

func bookLabTemplate(slug string) (CourseSpec, string, string, string, []TestCase) {
	title := titleFromSlug(slug)
	spec := CourseSpec{
		SchemaVersion: 1,
		Slug:          slug,
		Title:         title,
		Subtitle:      "Build a deterministic fixed-capacity ring buffer that survives wraparound without overwriting unread frames.",
		Template:      "book-lab",
		Audience:      "A programmer comfortable reading short JavaScript functions who has never written a fixed-capacity ring buffer.",
		FrontDoor: FrontDoorSpec{
			StakesPitch:       "Audio mixers, rollback game engines, and network packet queues cannot pause to allocate fresh memory every millisecond. A fixed-size array avoids allocation stalls, yet the moment a naive index reaches the end of the array, writes either crash out of bounds or silently erase unread history.",
			ProductionContext: "This bounded circular slot pattern powers GGPO rollback netcode, Linux io_uring queues, audio DSP streams, and high-frequency telemetry buffers.",
			WhatYouWillBuild:  "You will build and verify a fixed-capacity ring buffer indexer with safe wraparound addressing, full-slot backpressure, and deterministic replay across all six edge cases.",
			TerritoryCaption:  "Every chapter locks down one stage of the bounded buffer pipeline.",
			TerritoryNodes: []TerritoryNode{
				{ID: "incoming", Label: "1. Incoming Frame", Detail: "Monotonic sequence number enters the queue", Role: "input"},
				{ID: "wrap", Label: "2. Wraparound Index", Detail: "Map sequence numbers into fixed slots without overflow", Role: "core"},
				{ID: "backpressure", Label: "3. Full-Slot Guard", Detail: "Refuse overwrites when unread count reaches capacity", Role: "guard"},
				{ID: "verified", Label: "4. Replay Reader", Detail: "Consumer drains frames in strict FIFO order", Role: "output"},
			},
		},
		Chapters: []ChapterSpec{
			{
				ID:             "01",
				Slug:           "wraparound-and-backpressure",
				Title:          "Wraparound Indexing Without Silent Overwrites",
				Summary:        "Map unbounded frame numbers onto four fixed slots while refusing writes that would clobber unread data.",
				LessonMarkdown: "chapters/01/lesson.md",
				OpeningHook:    "A 4-slot telemetry ring currently holds frames 0, 1, 2, and 3, with read pointer at 0 and write pointer at 4. Frame 4 arrives before the consumer drains slot 0. The starter code computes the slot without checking occupancy, overwriting frame 0 and advancing the write pointer to 5. Predict what slot frame 4 touches and what frame 0 becomes before running the code.",
				WorkedWalkthrough: []WalkthroughStep{
					{Step: 1, Title: "Track unread occupancy", StateLabel: "unread = writeSeq - readSeq = 4", Detail: "Keep monotonically increasing read and write sequence counters instead of resetting them to zero, so occupancy is always their exact difference."},
					{Step: 2, Title: "Guard capacity before writing", StateLabel: "4 >= capacity (4) -> reject", Detail: "When unread equals capacity, every slot holds live data. Rejecting the write preserves backpressure and prevents silent data loss."},
					{Step: 3, Title: "Wrap safely with modulo", StateLabel: "slot = ((seq % cap) + cap) % cap", Detail: "Once space opens after a read advances readSeq to 1, frame 4 maps cleanly to slot 0 while frames 1, 2, and 3 remain untouched."},
				},
				ProseSections: []string{
					"A ring buffer separates logical sequence order from physical array storage. Logical sequence numbers grow forever, while physical slots repeat modulo capacity. That separation removes the classic empty-versus-full ambiguity because unread count is always write sequence minus read sequence.",
					"When occupancy equals capacity, the buffer must apply backpressure by returning an explicit rejection rather than writing into the oldest unread slot. After the consumer reads one item, occupancy drops below capacity and the next write lands cleanly in the freed slot.",
				},
				Diagram: DiagramSpec{
					Kind:    "ring_buffer",
					Caption: "4-slot ring buffer at full occupancy: unread count equals capacity, so frame 4 must wait until readSeq advances.",
					Nodes: []DiagramNode{
						{ID: "slot-0", Label: "Slot 0", Value: "F0 (read)", Tone: "bug"},
						{ID: "slot-1", Label: "Slot 1", Value: "F1", Tone: "active"},
						{ID: "slot-2", Label: "Slot 2", Value: "F2", Tone: "active"},
						{ID: "slot-3", Label: "Slot 3", Value: "F3", Tone: "active"},
					},
					Edges: []DiagramEdge{
						{From: "slot-0", To: "slot-1", Label: "next"},
						{From: "slot-1", To: "slot-2", Label: "next"},
						{From: "slot-2", To: "slot-3", Label: "next"},
						{From: "slot-3", To: "slot-0", Label: "wrap"},
					},
				},
				Prediction: PredictionSpec{
					Prompt:     "With capacity 4, readSeq 0, and writeSeq 4, what does the buggy starter function return when frame 4 arrives?",
					BuggyInput: "nextWriteSlot(4, 0, 4)",
					Options: []PredictionOption{
						{Label: "A", Text: "Returns -1 to signal backpressure because all 4 slots are unread.", Why: "That is what the fixed guard should return, not what the buggy starter currently does."},
						{Label: "B", Text: "Returns slot 0, silently overwriting unread frame 0.", Why: "Exact match. Without checking unread >= capacity, writeSeq % capacity wraps straight onto slot 0 and destroys unread data."},
						{Label: "C", Text: "Returns slot 4, causing an out-of-bounds array append.", Why: "Modulo wraps 4 to 0, so it stays inside bounds—which makes the silent overwrite even harder to notice."},
					},
					CorrectIndex: 1,
				},
				OneVariableFlip: FlipSpec{
					VariableName: "readSeq",
					Label:        "Advance consumer readSeq from 0 to 2",
					BuggyValue:   "No occupancy guard: returns writeSeq % capacity even when full",
					FixedValue:   "Occupancy guard: if (writeSeq - readSeq >= capacity) return -1",
					BeforeState:  "readSeq=0, writeSeq=4 -> unread=4 -> starter overwrites slot 0",
					AfterState:   "readSeq=0, writeSeq=4 -> unread=4 -> guard returns -1; readSeq=1 -> slot 0 opens cleanly",
					Insight:      "Separating monotonic sequence numbers from physical slot wraparound makes the full-slot guard a single exact comparison.",
					Stops: []FlipStop{
						{Label: "Full (readSeq=0, writeSeq=4)", InputValue: "cap=4, read=0, write=4", BuggyOut: "0 (clobbers F0)", FixedOut: "-1 (backpressure)", Note: "Every slot is unread, so the guard refuses the write."},
						{Label: "Drained 1 (readSeq=1, writeSeq=4)", InputValue: "cap=4, read=1, write=4", BuggyOut: "0", FixedOut: "0 (safe reuse)", Note: "Slot 0 was read, so frame 4 wraps into slot 0 safely."},
						{Label: "Second Lap (readSeq=5, writeSeq=9)", InputValue: "cap=4, read=5, write=9", BuggyOut: "1 (clobbers F5)", FixedOut: "-1 (backpressure)", Note: "Wraparound fullness still triggers cleanly on later laps."},
					},
				},
				Lab: LabSpec{
					Prompt:       "Repair nextWriteSlot(capacity, readSeq, writeSeq) so it enforces full-slot backpressure (returning -1 when unread >= capacity or invalid capacity/order) and maps valid writes onto 0..capacity-1.",
					FunctionName: "nextWriteSlot",
					StarterFile:  "chapters/01/starter.js",
					SolutionFile: "chapters/01/solution.js",
					CasesFile:    "chapters/01/cases.json",
				},
				GuideQuestions: []GuideQuestion{
					{
						Question:          "Why does keeping monotonic sequence counters eliminate the empty-versus-full ambiguity in a ring buffer?",
						RequiredTerms:     []string{"monotonic", "occupancy", "capacity"},
						SynthesisTakeaway: "Run Card #1: Track monotonic read and write sequence numbers; occupancy equals write minus read, never modulo slots.",
					},
					{
						Question:          "What failure occurs if a writer wraps modulo capacity without enforcing backpressure?",
						RequiredTerms:     []string{"wraparound", "backpressure", "unread"},
						SynthesisTakeaway: "Run Card #2: Reject writes whenever unread occupancy reaches capacity so silent overwrites cannot corrupt live history.",
					},
				},
				TransferTest: TransferTestSpec{
					Scenario:      "A network router uses an 8-slot packet ring. The consumer has read 12 packets and the producer has written 20 packets when packet 20 arrives.",
					HeldBackInput: "nextWriteSlot(8, 12, 20)",
					BuggyOutcome:  "Returns slot 4 and silently overwrites unread packet 12.",
					FixedOutcome:  "Returns -1 because unread occupancy is 8, matching full capacity.",
					Explanation:   "Even after multiple wraparound laps, monotonic counters keep unread count exact (20 - 12 = 8), so the backpressure guard catches fullness immediately.",
				},
				AudioScript: []string{
					"Fixed-size queues avoid allocation stalls, yet wrapping around without checking space silently erases unread history.",
					"Keeping ever-growing read and write counters tells us exact fullness before any slot is reused.",
				},
			},
		},
	}

	starterJS := `function nextWriteSlot(capacity, readSeq, writeSeq) {
  if (capacity <= 0) return -1;
  // Bug: wraps immediately without checking whether all slots hold unread frames.
  return writeSeq % capacity;
}
`

	solutionJS := `function nextWriteSlot(capacity, readSeq, writeSeq) {
  if (capacity <= 0 || writeSeq < readSeq) return -1;
  const unread = writeSeq - readSeq;
  if (unread >= capacity) return -1;
  return ((writeSeq % capacity) + capacity) % capacity;
}
`

	lessonMD := `# Chapter 01 — Wraparound Indexing Without Silent Overwrites

A 4-slot telemetry ring currently holds frames 0, 1, 2, and 3, with read pointer at 0 and write pointer at 4.
Frame 4 arrives before the consumer drains slot 0.

## Key Invariants

1. Track **monotonic** read and write sequence counters so **occupancy** is exact.
2. Enforce **backpressure** whenever unread occupancy reaches **capacity**.
3. Compute physical **wraparound** slot addresses only after space is confirmed.
`

	cases := []TestCase{
		{ID: "c1", Name: "Empty ring starts at slot 0", Args: []any{4, 0, 0}, Expected: 0, WhyInvariant: "First write into an empty buffer lands at slot 0."},
		{ID: "c2", Name: "Partial fill advances sequentially", Args: []any{4, 0, 3}, Expected: 3, WhyInvariant: "Three unread frames still leave slot 3 available."},
		{ID: "c3", Name: "Full ring refuses overwrite (backpressure)", Args: []any{4, 0, 4}, Expected: -1, WhyInvariant: "When unread equals capacity, writes must return -1 instead of clobbering slot 0."},
		{ID: "c4", Name: "Consumer drain opens wrapped slot 0", Args: []any{4, 1, 4}, Expected: 0, WhyInvariant: "Once frame 0 is read, frame 4 safely wraps to slot 0."},
		{ID: "c5", Name: "Second wraparound lap detects fullness", Args: []any{4, 5, 9}, Expected: -1, WhyInvariant: "Monotonic counters preserve full detection on every lap."},
		{ID: "c6", Name: "Invalid inverted counters fail closed", Args: []any{4, 6, 4}, Expected: -1, WhyInvariant: "Write sequence behind read sequence signals corrupted state and must fail closed."},
	}

	return spec, starterJS, solutionJS, lessonMD, cases
}

func chalkboardSeminarTemplate(slug string) (CourseSpec, string, string, string, []TestCase) {
	title := titleFromSlug(slug)
	spec := CourseSpec{
		SchemaVersion: 1,
		Slug:          slug,
		Title:         title,
		Subtitle:      "3-Tab Living-Chalkboard seminar: feel when a 2D linear transformation preserves area versus collapsing space onto a line.",
		Template:      "chalkboard-seminar",
		Audience:      "An engineer or student who wants geometric intuition for matrices and singular collapses without reciting formulas.",
		FrontDoor: FrontDoorSpec{
			StakesPitch:       "Graphics engines, robotics kinematics, and physics solvers invert transformation matrices thousands of times per second. When two basis columns point along the same line, the matrix squashes an entire 2D plane onto a 1D line and every downstream inverse explodes into NaN.",
			ProductionContext: "Singular-matrix collapse guards protect camera projection pipelines, robot arm inverse kinematics, and finite-element solvers in production.",
			WhatYouWillBuild:  "You will inspect a live 2D basis-vector chalkboard, predict singular collapse before running code, and build a verified invertibility guard that catches collinear columns.",
			TerritoryCaption:  "Three living-chalkboard tabs move from visual geometry to verified worker invariants.",
			TerritoryNodes: []TerritoryNode{
				{ID: "board", Label: "1. Basis Chalkboard", Detail: "Watch two column vectors span a parallelogram of area", Role: "input"},
				{ID: "collapse", Label: "2. Singular Collapse", Detail: "Detect when columns align and area shrinks to zero", Role: "core"},
				{ID: "guard", Label: "3. Tolerance Guard", Detail: "Refuse near-singular inverses before floating-point blowup", Role: "guard"},
				{ID: "solve", Label: "4. Safe Transform", Detail: "Invert only well-conditioned transformations", Role: "output"},
			},
		},
		Chapters: []ChapterSpec{
			{
				ID:             "01",
				Slug:           "when-dimensions-collapse",
				Title:          "When Two Basis Vectors Collapse a Plane Into a Line",
				Summary:        "Measure signed parallelogram area to guard matrix inversion against singular and near-singular collapse.",
				LessonMarkdown: "chapters/01/lesson.md",
				OpeningHook:    "A 2D camera transform maps the horizontal unit vector to (2, 1) and the vertical unit vector to (4, 2). Both transformed columns lie on the exact same line, collapsing the entire plane into a flat strip with zero area. The starter guard only checks whether the diagonal entries are non-zero, so it claims the matrix is invertible. Predict its verdict before running.",
				WorkedWalkthrough: []WalkthroughStep{
					{Step: 1, Title: "Read columns as landed basis arrows", StateLabel: "v1=(2,1), v2=(4,2)", Detail: "Every 2x2 matrix records where the two unit axes land. Together those two arrows form a parallelogram."},
					{Step: 2, Title: "Measure signed area (determinant)", StateLabel: "area = a*d - b*c = 0", Detail: "The signed area of that parallelogram is the determinant. When the two arrows are collinear, the area drops to zero and information is permanently lost."},
					{Step: 3, Title: "Guard near-zero area with tolerance", StateLabel: "|area| <= 1e-9 -> singular", Detail: "Checking non-zero diagonals misses collinear columns. Guarding absolute area against a small epsilon catches both exact and floating-point collapse."},
				},
				ProseSections: []string{
					"A linear transformation is invertible only when you can recover every original point from its landed position. If the two basis arrows collapse onto one shared line, infinitely many inputs collide on the same output point and no inverse exists.",
					"Checking individual matrix entries cannot detect collinearity because all four entries can be large and non-zero while the parallelogram area is zero. Measuring signed determinant area and enforcing a small epsilon tolerance protects solvers against singular blowup.",
				},
				Diagram: DiagramSpec{
					Kind:    "chalkboard_plane",
					Caption: "Living Chalkboard: basis vectors (2, 1) and (4, 2) lie on one line, crushing parallelogram area to zero.",
					Nodes: []DiagramNode{
						{ID: "basis-i", Label: "Column 1", Value: "(2, 1)", Tone: "active"},
						{ID: "basis-j", Label: "Column 2", Value: "(4, 2)", Tone: "bug"},
						{ID: "area", Label: "Signed Area", Value: "0.00 (Collapsed)", Tone: "bug"},
						{ID: "verdict", Label: "Invertible?", Value: "No (Singular)", Tone: "fixed"},
					},
					Edges: []DiagramEdge{
						{From: "basis-i", To: "area", Label: "spans"},
						{From: "basis-j", To: "area", Label: "collinear"},
						{From: "area", To: "verdict", Label: "guard"},
					},
				},
				Prediction: PredictionSpec{
					Prompt:     "For columns (2, 1) and (4, 2), what does the buggy starter function return?",
					BuggyInput: "canInvert2x2(2, 4, 1, 2)",
					Options: []PredictionOption{
						{Label: "A", Text: "Returns false because the parallelogram area is zero.", Why: "That is the right mathematical answer, yet the starter only checks the diagonal entries."},
						{Label: "B", Text: "Returns true because both diagonal entries (2 and 2) are non-zero.", Why: "Exact match. Diagonal entries alone cannot see that the second column is twice the first."},
						{Label: "C", Text: "Throws an error because the columns are parallel.", Why: "JavaScript does not validate matrix geometry unless your guard computes signed area."},
					},
					CorrectIndex: 1,
				},
				OneVariableFlip: FlipSpec{
					VariableName: "d",
					Label:        "Lift second column y-entry from 2 to 3",
					BuggyValue:   "Diagonal check: return a !== 0 && d !== 0",
					FixedValue:   "Area guard: return Math.abs(a * d - b * c) > 1e-9",
					BeforeState:  "Columns (2,1) & (4,2) -> area 0 -> starter falsely returns true",
					AfterState:   "Columns (2,1) & (4,2) -> area 0 -> returns false; lifting d to 3 opens area to 2 -> returns true",
					Insight:      "Invertibility is a geometric area property of both columns together, never a test on isolated diagonal entries.",
					Stops: []FlipStop{
						{Label: "Collinear (d=2)", InputValue: "(2,1) & (4,2)", BuggyOut: "true (wrong)", FixedOut: "false (singular)", Note: "Area is 0: the entire plane collapses onto one line."},
						{Label: "Open Area (d=3)", InputValue: "(2,1) & (4,3)", BuggyOut: "true", FixedOut: "true (area=2)", Note: "The second arrow lifts off the line, restoring 2D area."},
						{Label: "Pure Swap (a=0, d=0)", InputValue: "(0,1) & (1,0)", BuggyOut: "false (wrong)", FixedOut: "true (area=-1)", Note: "Swapping axes has zero diagonals yet preserves full area."},
					},
				},
				Lab: LabSpec{
					Prompt:       "Repair canInvert2x2(a, b, c, d) so it returns true if and only if the signed parallelogram area has magnitude strictly greater than 1e-9.",
					FunctionName: "canInvert2x2",
					StarterFile:  "chapters/01/starter.js",
					SolutionFile: "chapters/01/solution.js",
					CasesFile:    "chapters/01/cases.json",
				},
				GuideQuestions: []GuideQuestion{
					{
						Question:          "Why does checking non-zero diagonal entries fail on both collinear columns and pure axis swaps?",
						RequiredTerms:     []string{"collinear", "determinant", "area"},
						SynthesisTakeaway: "Board Rule #1: Judge invertibility by the signed parallelogram area of both columns, never by isolated diagonals.",
					},
					{
						Question:          "Why must numerical solvers use an epsilon tolerance rather than testing exact zero?",
						RequiredTerms:     []string{"tolerance", "singular", "invertible"},
						SynthesisTakeaway: "Board Rule #2: Reject near-singular matrices whose absolute area falls inside floating-point tolerance.",
					},
				},
				TransferTest: TransferTestSpec{
					Scenario:      "A 2D rotation-reflection matrix swaps the x and y axes: column 1 is (0, 1) and column 2 is (1, 0).",
					HeldBackInput: "canInvert2x2(0, 1, 1, 0)",
					BuggyOutcome:  "Returns false because both diagonal entries are zero.",
					FixedOutcome:  "Returns true because the signed parallelogram area has magnitude 1.",
					Explanation:   "Swapping axes flips orientation without collapsing area, proving that diagonal entries are neither necessary nor sufficient for invertibility.",
				},
				AudioScript: []string{
					"A matrix transforms space by moving the two unit arrows to new landing spots.",
					"When those arrows collapse onto a single shared line, the area vanishes and no inverse can recover the original plane.",
				},
			},
		},
	}

	starterJS := `function canInvert2x2(a, b, c, d) {
  // Bug: checks diagonal entries instead of signed parallelogram area.
  return a !== 0 && d !== 0;
}
`

	solutionJS := `function canInvert2x2(a, b, c, d) {
  const area = a * d - b * c;
  return Math.abs(area) > 1e-9;
}
`

	lessonMD := `# Seminar 01 — When Two Basis Vectors Collapse a Plane Into a Line

A 2D camera transform maps the horizontal unit vector to (2, 1) and the vertical unit vector to (4, 2).
Both columns lie on the same line, crushing the parallelogram area to zero.

## Chalkboard Invariants

1. Two **collinear** basis columns produce zero **determinant** **area**.
2. A matrix is **invertible** only when its area clears a safe **tolerance** above **singular** collapse.
`

	cases := []TestCase{
		{ID: "c1", Name: "Identity preserves unit area", Args: []any{1, 0, 0, 1}, Expected: true, WhyInvariant: "Identity keeps area 1 and is trivially invertible."},
		{ID: "c2", Name: "Collinear columns collapse plane", Args: []any{2, 4, 1, 2}, Expected: false, WhyInvariant: "Columns (2,1) and (4,2) span zero area and cannot be inverted."},
		{ID: "c3", Name: "Pure axis swap is invertible despite zero diagonals", Args: []any{0, 1, 1, 0}, Expected: true, WhyInvariant: "Signed area is -1, so swapping axes preserves full area."},
		{ID: "c4", Name: "Lifting one vector restores area", Args: []any{2, 4, 1, 3}, Expected: true, WhyInvariant: "Area opens to 2, making the transformation safely invertible."},
		{ID: "c5", Name: "Near-singular floating-point collapse rejected", Args: []any{1, 1, 1, 1.0000000001}, Expected: false, WhyInvariant: "Area 1e-10 falls inside the 1e-9 numerical tolerance guard."},
		{ID: "c6", Name: "Zero row collapses dimension", Args: []any{3, 5, 0, 0}, Expected: false, WhyInvariant: "Zero second row crushes the plane onto the horizontal axis."},
	}

	return spec, starterJS, solutionJS, lessonMD, cases
}
