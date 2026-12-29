package author

import (
	"encoding/json"
	"fmt"
	"html"
	"os"
	"path/filepath"
	"strings"
)

type BuildOptions struct {
	Dir     string
	OutDir  string
	Locales bool
}

type BuildResult struct {
	Slug       string   `json:"slug"`
	Template   string   `json:"template"`
	OutDir     string   `json:"out_dir"`
	IndexHTML  string   `json:"index_html"`
	Bytes      int      `json:"bytes"`
	Locales    []string `json:"locales,omitempty"`
	CheckClean bool     `json:"check_clean"`
}

// Build compiles a declarative course directory into a 100% standalone offline #FAF8F4 HTML course.
func Build(opts BuildOptions) (*BuildResult, error) {
	lc, err := LoadCourse(opts.Dir)
	if err != nil {
		return nil, err
	}
	outDir := strings.TrimSpace(opts.OutDir)
	if outDir == "" {
		outDir = filepath.Join(lc.Dir, "dist")
	}
	absOut, err := filepath.Abs(outDir)
	if err != nil {
		return nil, err
	}
	if err := os.MkdirAll(absOut, 0o755); err != nil {
		return nil, err
	}

	includeLocales := opts.Locales || len(lc.Spec.Locales) > 0
	if includeLocales && len(lc.Spec.Locales) == 0 {
		for _, lang := range NineLanguages {
			lc.Spec.Locales = append(lc.Spec.Locales, lang.Code)
		}
	}

	rendered, err := RenderStandaloneHTML(lc, false)
	if err != nil {
		return nil, err
	}
	indexPath := filepath.Join(absOut, "index.html")
	if err := os.WriteFile(indexPath, []byte(rendered), 0o644); err != nil {
		return nil, err
	}

	var builtLocales []string
	if includeLocales {
		locDir := filepath.Join(absOut, "locales")
		if err := os.MkdirAll(locDir, 0o755); err != nil {
			return nil, err
		}
		for _, lang := range NineLanguages {
			srcLoc := filepath.Join(lc.Dir, "locales", lang.Code+".json")
			var data []byte
			if b, rErr := os.ReadFile(srcLoc); rErr == nil {
				data = b
			} else {
				scaffold := map[string]any{
					"locale":     lang.Code,
					"name":       lang.Name,
					"native":     lang.Native,
					"direction":  lang.Direction,
					"title":      lc.Spec.Title,
					"subtitle":   lc.Spec.Subtitle,
					"ui_strings": defaultLocaleUIStrings(lang.Code),
				}
				data, _ = json.MarshalIndent(scaffold, "", "  ")
				data = append(data, '\n')
			}
			if err := os.WriteFile(filepath.Join(locDir, lang.Code+".json"), data, 0o644); err != nil {
				return nil, err
			}
			builtLocales = append(builtLocales, lang.Code)
		}
	}

	htmlFindings := CheckBuiltHTML(rendered, indexPath)

	return &BuildResult{
		Slug:       lc.Spec.Slug,
		Template:   lc.Spec.Template,
		OutDir:     absOut,
		IndexHTML:  indexPath,
		Bytes:      len(rendered),
		Locales:    builtLocales,
		CheckClean: len(htmlFindings) == 0,
	}, nil
}

type embeddedChapterPayload struct {
	ID           string           `json:"id"`
	Title        string           `json:"title"`
	FunctionName string           `json:"function_name"`
	Starter      string           `json:"starter"`
	Prediction   PredictionSpec   `json:"prediction"`
	Flip         FlipSpec         `json:"flip"`
	Diagram      DiagramSpec      `json:"diagram"`
	Cases        []TestCase       `json:"cases"`
}

func renderTerritorySVG(nodes []TerritoryNode, caption string) string {
	if len(nodes) == 0 {
		return ""
	}
	w := 760
	nodeW := 160
	gap := 24
	if len(nodes) > 4 {
		w = len(nodes)*(nodeW+gap) + 40
	}
	startX := (w - (len(nodes)*nodeW + (len(nodes)-1)*gap)) / 2
	if startX < 16 {
		startX = 16
	}
	var b strings.Builder
	fmt.Fprintf(&b, `<svg class="territory-svg" viewBox="0 0 %d 136" role="img" aria-label="%s">`, w, html.EscapeString(caption))
	fmt.Fprintf(&b, `<desc>%s</desc>`, html.EscapeString(caption))
	for i, n := range nodes {
		x := startX + i*(nodeW+gap)
		fill := "#FFFFFF"
		stroke := "#2B4C7E"
		switch n.Role {
		case "guard":
			fill = "#FFF6EC"
			stroke = "#B45309"
		case "output":
			fill = "#F0F9F4"
			stroke = "#1B7A4A"
		case "core":
			fill = "#F3F6FB"
			stroke = "#1D4ED8"
		}
		fmt.Fprintf(&b, `<g class="territory-node">`)
		fmt.Fprintf(&b, `<rect x="%d" y="20" width="%d" height="86" rx="10" fill="%s" stroke="%s" stroke-width="2"/>`, x, nodeW, fill, stroke)
		fmt.Fprintf(&b, `<text x="%d" y="48" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1F2328">%s</text>`, x+nodeW/2, html.EscapeString(truncateLabel(n.Label, 22)))
		fmt.Fprintf(&b, `<text x="%d" y="72" text-anchor="middle" font-size="11.5" fill="#4B5563">%s</text>`, x+nodeW/2, html.EscapeString(truncateLabel(n.Detail, 26)))
		fmt.Fprintf(&b, `</g>`)
		if i < len(nodes)-1 {
			x1 := x + nodeW
			x2 := x + nodeW + gap
			fmt.Fprintf(&b, `<line x1="%d" y1="63" x2="%d" y2="63" stroke="#64748B" stroke-width="2"/>`, x1+2, x2-6)
			fmt.Fprintf(&b, `<polygon points="%d,58 %d,63 %d,68" fill="#64748B"/>`, x2-8, x2-1, x2-8)
		}
	}
	b.WriteString(`</svg>`)
	return b.String()
}

func renderChapterDiagramSVG(chID string, d DiagramSpec) string {
	nodes := d.Nodes
	if len(nodes) == 0 {
		return ""
	}
	nodeW := 152
	gap := 20
	w := len(nodes)*nodeW + (len(nodes)-1)*gap + 32
	if w < 560 {
		w = 560
	}
	startX := (w - (len(nodes)*nodeW + (len(nodes)-1)*gap)) / 2
	if startX < 16 {
		startX = 16
	}
	var b strings.Builder
	fmt.Fprintf(&b, `<svg id="diagram-%s" class="state-svg" viewBox="0 0 %d 144" role="img" aria-label="%s">`, html.EscapeString(chID), w, html.EscapeString(d.Caption))
	fmt.Fprintf(&b, `<desc>%s</desc>`, html.EscapeString(d.Caption))
	for i, n := range nodes {
		x := startX + i*(nodeW+gap)
		fill, stroke, badge := "#FFFFFF", "#334155", "#475569"
		switch n.Tone {
		case "bug":
			fill, stroke, badge = "#FEF2F2", "#B91C1C", "#B91C1C"
		case "fixed":
			fill, stroke, badge = "#ECFDF5", "#15803D", "#15803D"
		case "active":
			fill, stroke, badge = "#EFF6FF", "#1D4ED8", "#1D4ED8"
		}
		fmt.Fprintf(&b, `<g class="state-node" data-node-id="%s">`, html.EscapeString(n.ID))
		fmt.Fprintf(&b, `<rect x="%d" y="24" width="%d" height="84" rx="10" fill="%s" stroke="%s" stroke-width="2"/>`, x, nodeW, fill, stroke)
		fmt.Fprintf(&b, `<text x="%d" y="52" text-anchor="middle" font-size="13" font-weight="700" fill="#1F2328">%s</text>`, x+nodeW/2, html.EscapeString(truncateLabel(n.Label, 20)))
		fmt.Fprintf(&b, `<text x="%d" y="80" text-anchor="middle" font-size="13.5" font-weight="600" fill="%s">%s</text>`, x+nodeW/2, badge, html.EscapeString(truncateLabel(n.Value, 22)))
		fmt.Fprintf(&b, `</g>`)
		if i < len(nodes)-1 {
			x1 := x + nodeW
			x2 := x + nodeW + gap
			fmt.Fprintf(&b, `<line x1="%d" y1="66" x2="%d" y2="66" stroke="#94A3B8" stroke-width="2"/>`, x1+2, x2-6)
			fmt.Fprintf(&b, `<polygon points="%d,61 %d,66 %d,71" fill="#94A3B8"/>`, x2-8, x2-1, x2-8)
		}
	}
	b.WriteString(`</svg>`)
	return b.String()
}

func truncateLabel(s string, max int) string {
	runes := []rune(strings.TrimSpace(s))
	if len(runes) <= max {
		return string(runes)
	}
	return string(runes[:max-1]) + "…"
}

// RenderStandaloneHTML compiles the course into a single self-contained offline #FAF8F4 HTML document.
func RenderStandaloneHTML(lc *LoadedCourse, liveReload bool) (string, error) {
	spec := lc.Spec
	isChalkboard := spec.Template == "chalkboard-seminar"

	payloadChapters := make([]embeddedChapterPayload, 0, len(spec.Chapters))
	for _, ch := range spec.Chapters {
		payloadChapters = append(payloadChapters, embeddedChapterPayload{
			ID:           ch.ID,
			Title:        ch.Title,
			FunctionName: ch.Lab.FunctionName,
			Starter:      lc.Starters[ch.ID],
			Prediction:   ch.Prediction,
			Flip:         ch.OneVariableFlip,
			Diagram:      ch.Diagram,
			Cases:        lc.Cases[ch.ID],
		})
	}
	localeMap := map[string]map[string]string{}
	for _, lang := range NineLanguages {
		m := defaultLocaleUIStrings(lang.Code)
		m["dir"] = lang.Direction
		m["native"] = lang.Native
		localeMap[lang.Code] = m
	}

	dataJSON, err := json.Marshal(map[string]any{
		"slug":       spec.Slug,
		"template":   spec.Template,
		"chapters":   payloadChapters,
		"locales":    localeMap,
		"liveReload": liveReload,
	})
	if err != nil {
		return "", err
	}
	// Safely escape </script> inside embedded JSON script tag
	safeJSON := strings.ReplaceAll(string(dataJSON), "</", "<\\/")

	var b strings.Builder
	b.WriteString("<!doctype html>\n<html lang=\"en\" dir=\"ltr\">\n<head>\n")
	b.WriteString("<meta charset=\"utf-8\">\n")
	b.WriteString("<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n")
	if liveReload {
		b.WriteString("<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; worker-src blob:; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none';\">\n")
	} else {
		b.WriteString("<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; worker-src blob:; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none';\">\n")
	}
	fmt.Fprintf(&b, "<title>%s — Free to Learn</title>\n", html.EscapeString(spec.Title))
	b.WriteString("<style>\n")
	b.WriteString(standaloneCourseCSS)
	b.WriteString("\n</style>\n</head>\n<body>\n")

	b.WriteString("<main class=\"book-page\">\n")
	b.WriteString("<header class=\"front-door\">\n")
	b.WriteString("<div class=\"front-meta\">\n")
	modeLabel := "Interactive Book Lab"
	if isChalkboard {
		modeLabel = "3-Tab Living Chalkboard"
	}
	fmt.Fprintf(&b, "<span class=\"course-eyebrow\">Free to Learn · %s · Offline Ready</span>\n", html.EscapeString(modeLabel))
	if len(spec.Locales) > 0 {
		b.WriteString("<label class=\"locale-picker\"><span>Language</span><select id=\"locale-select\" aria-label=\"Choose interface language\">")
		for _, lang := range NineLanguages {
			fmt.Fprintf(&b, "<option value=\"%s\">%s</option>", html.EscapeString(lang.Code), html.EscapeString(lang.Native))
		}
		b.WriteString("</select></label>\n")
	}
	b.WriteString("</div>\n")
	fmt.Fprintf(&b, "<h1>%s</h1>\n", html.EscapeString(spec.Title))
	if spec.Subtitle != "" {
		fmt.Fprintf(&b, "<p class=\"subtitle\">%s</p>\n", html.EscapeString(spec.Subtitle))
	}

	// Front Door Part 1: Real-World Stakes Pitch
	b.WriteString("<section class=\"front-block\">\n<h2>Why Build This</h2>\n")
	fmt.Fprintf(&b, "<p>%s</p>\n", html.EscapeString(spec.FrontDoor.StakesPitch))
	if spec.FrontDoor.ProductionContext != "" {
		fmt.Fprintf(&b, "<aside class=\"margin-aside\">%s</aside>\n", html.EscapeString(spec.FrontDoor.ProductionContext))
	}
	b.WriteString("</section>\n")

	// Front Door Part 2: What You'll Build
	b.WriteString("<section class=\"front-block\">\n<h2>What You Will Build</h2>\n")
	fmt.Fprintf(&b, "<p>%s</p>\n", html.EscapeString(spec.FrontDoor.WhatYouWillBuild))
	b.WriteString("</section>\n")

	// Front Door Part 3: Visual Territory Map + Single Unified <ol class="ns-toc-list">
	b.WriteString("<section class=\"front-block\">\n<h2>System Territory Map</h2>\n")
	b.WriteString("<figure class=\"diagram-figure\">\n")
	b.WriteString(renderTerritorySVG(spec.FrontDoor.TerritoryNodes, spec.FrontDoor.TerritoryCaption))
	fmt.Fprintf(&b, "<figcaption>%s</figcaption>\n", html.EscapeString(spec.FrontDoor.TerritoryCaption))
	b.WriteString("</figure>\n")
	b.WriteString("<nav aria-label=\"Table of Contents\" class=\"toc-wrap\">\n")
	b.WriteString("<h2 id=\"toc-heading\" data-i18n=\"toc\">Table of Contents</h2>\n")
	b.WriteString("<ol class=\"ns-toc-list\">\n")
	for _, ch := range spec.Chapters {
		fmt.Fprintf(&b, "<li><a href=\"#chapter-%s\"><strong>Chapter %s:</strong> %s <span class=\"toc-summary\">— %s</span></a></li>\n",
			html.EscapeString(ch.ID), html.EscapeString(ch.ID), html.EscapeString(ch.Title), html.EscapeString(ch.Summary))
	}
	b.WriteString("</ol>\n</nav>\n</section>\n</header>\n")

	// Chapters
	for _, ch := range spec.Chapters {
		cases := lc.Cases[ch.ID]
		fmt.Fprintf(&b, "<article class=\"chapter\" id=\"chapter-%s\" data-chapter-id=\"%s\">\n", html.EscapeString(ch.ID), html.EscapeString(ch.ID))
		b.WriteString("<header class=\"chapter-head\">\n")
		fmt.Fprintf(&b, "<span class=\"chapter-num\">Chapter %s</span>\n", html.EscapeString(ch.ID))
		fmt.Fprintf(&b, "<h2>%s</h2>\n", html.EscapeString(ch.Title))
		fmt.Fprintf(&b, "<span class=\"mastery-badge\" id=\"badge-%s\">0 / %d passed</span>\n", html.EscapeString(ch.ID), len(cases))
		b.WriteString("</header>\n")

		if isChalkboard {
			fmt.Fprintf(&b, "<div class=\"chalk-tabs\" role=\"tablist\" aria-label=\"Seminar tabs for chapter %s\">\n", html.EscapeString(ch.ID))
			fmt.Fprintf(&b, "<button type=\"button\" role=\"tab\" class=\"chalk-tab active\" data-tab-target=\"panel-board-%s\" aria-selected=\"true\">1. Board &amp; State</button>\n", html.EscapeString(ch.ID))
			fmt.Fprintf(&b, "<button type=\"button\" role=\"tab\" class=\"chalk-tab\" data-tab-target=\"panel-predict-%s\" aria-selected=\"false\">2. Predict &amp; Flip</button>\n", html.EscapeString(ch.ID))
			fmt.Fprintf(&b, "<button type=\"button\" role=\"tab\" class=\"chalk-tab\" data-tab-target=\"panel-lab-%s\" aria-selected=\"false\">3. Worker Lab &amp; Guide</button>\n", html.EscapeString(ch.ID))
			b.WriteString("</div>\n")
		}

		// Panel 1: Opening Hook + Worked Walkthrough + State Diagram
		fmt.Fprintf(&b, "<section class=\"chapter-panel active\" id=\"panel-board-%s\">\n", html.EscapeString(ch.ID))
		fmt.Fprintf(&b, "<p class=\"opening-hook\">%s</p>\n", html.EscapeString(ch.OpeningHook))
		if len(ch.WorkedWalkthrough) > 0 {
			b.WriteString("<h3>Worked State Trace</h3>\n<ol class=\"walkthrough-list\">\n")
			for _, st := range ch.WorkedWalkthrough {
				fmt.Fprintf(&b, "<li><strong>%s</strong> <code class=\"state-pill\">%s</code><p>%s</p></li>\n",
					html.EscapeString(st.Title), html.EscapeString(st.StateLabel), html.EscapeString(st.Detail))
			}
			b.WriteString("</ol>\n")
		}
		b.WriteString("<figure class=\"diagram-figure\">\n")
		b.WriteString(renderChapterDiagramSVG(ch.ID, ch.Diagram))
		fmt.Fprintf(&b, "<figcaption>%s</figcaption>\n", html.EscapeString(ch.Diagram.Caption))
		b.WriteString("</figure>\n")
		for _, p := range ch.ProseSections {
			fmt.Fprintf(&b, "<p>%s</p>\n", html.EscapeString(p))
		}
		b.WriteString("</section>\n")

		// Panel 2: Prediction-Before-Run Gate + One-Variable Live Flip
		panel2Cls := "chapter-panel active"
		if isChalkboard {
			panel2Cls = "chapter-panel"
		}
		fmt.Fprintf(&b, "<section class=\"%s\" id=\"panel-predict-%s\">\n", panel2Cls, html.EscapeString(ch.ID))
		b.WriteString("<div class=\"prediction-box\">\n<h3>Predict Before Running</h3>\n")
		fmt.Fprintf(&b, "<p>%s</p>\n", html.EscapeString(ch.Prediction.Prompt))
		fmt.Fprintf(&b, "<p class=\"code-call\">Target call: <code>%s</code></p>\n", html.EscapeString(ch.Prediction.BuggyInput))
		fmt.Fprintf(&b, "<div class=\"option-group\" data-predict-chapter=\"%s\">\n", html.EscapeString(ch.ID))
		for idx, opt := range ch.Prediction.Options {
			fmt.Fprintf(&b, "<button type=\"button\" class=\"predict-btn\" data-option-index=\"%d\"><strong>%s.</strong> %s</button>\n",
				idx, html.EscapeString(opt.Label), html.EscapeString(opt.Text))
		}
		b.WriteString("</div>\n")
		fmt.Fprintf(&b, "<div class=\"predict-feedback\" id=\"predict-feedback-%s\" role=\"status\" aria-live=\"polite\"></div>\n", html.EscapeString(ch.ID))
		b.WriteString("</div>\n")

		if len(ch.OneVariableFlip.Stops) > 0 {
			b.WriteString("<div class=\"flip-box\">\n")
			fmt.Fprintf(&b, "<h3>Live One-Variable Flip: %s</h3>\n", html.EscapeString(ch.OneVariableFlip.Label))
			fmt.Fprintf(&b, "<div class=\"stop-row\" data-flip-chapter=\"%s\">\n", html.EscapeString(ch.ID))
			for idx, st := range ch.OneVariableFlip.Stops {
				activeCls := ""
				if idx == 0 {
					activeCls = " active"
				}
				fmt.Fprintf(&b, "<button type=\"button\" class=\"stop-btn%s\" data-stop-index=\"%d\">%s</button>\n", activeCls, idx, html.EscapeString(st.Label))
			}
			b.WriteString("</div>\n")
			first := ch.OneVariableFlip.Stops[0]
			fmt.Fprintf(&b, "<div class=\"flip-readout\" id=\"flip-readout-%s\">\n", html.EscapeString(ch.ID))
			fmt.Fprintf(&b, "<p><strong>Input:</strong> <code>%s</code></p>\n", html.EscapeString(first.InputValue))
			fmt.Fprintf(&b, "<p><strong>Buggy starter:</strong> <span class=\"tone-bug\">%s</span> · <strong>Repaired guard:</strong> <span class=\"tone-fixed\">%s</span></p>\n",
				html.EscapeString(first.BuggyOut), html.EscapeString(first.FixedOut))
			fmt.Fprintf(&b, "<p class=\"flip-note\">%s</p>\n", html.EscapeString(first.Note))
			b.WriteString("</div>\n</div>\n")
		}
		b.WriteString("</section>\n")

		// Panel 3: Isolated Blob Worker Lab + Guide Questions + Run Card
		panel3Cls := "chapter-panel active"
		if isChalkboard {
			panel3Cls = "chapter-panel"
		}
		fmt.Fprintf(&b, "<section class=\"%s\" id=\"panel-lab-%s\">\n", panel3Cls, html.EscapeString(ch.ID))
		b.WriteString("<div class=\"lab-box\">\n<h3>Deterministic Worker Lab</h3>\n")
		fmt.Fprintf(&b, "<p>%s</p>\n", html.EscapeString(ch.Lab.Prompt))
		fmt.Fprintf(&b, "<p class=\"gate-hint\" id=\"gate-hint-%s\">Lock a prediction above to unlock the editor, or run the starter to observe the failing invariant.</p>\n", html.EscapeString(ch.ID))
		fmt.Fprintf(&b, "<label class=\"sr-only\" for=\"editor-%s\">JavaScript implementation for %s</label>\n", html.EscapeString(ch.ID), html.EscapeString(ch.Lab.FunctionName))
		fmt.Fprintf(&b, "<textarea id=\"editor-%s\" class=\"code-editor\" rows=\"9\" spellcheck=\"false\">%s</textarea>\n", html.EscapeString(ch.ID), html.EscapeString(lc.Starters[ch.ID]))
		b.WriteString("<div class=\"lab-actions\">\n")
		fmt.Fprintf(&b, "<button type=\"button\" class=\"primary-btn run-btn\" data-run-chapter=\"%s\" data-i18n=\"run\">Run Tests in Worker</button>\n", html.EscapeString(ch.ID))
		fmt.Fprintf(&b, "<button type=\"button\" class=\"secondary-btn reset-btn\" data-reset-chapter=\"%s\">Reset Starter</button>\n", html.EscapeString(ch.ID))
		b.WriteString("</div>\n")
		fmt.Fprintf(&b, "<ul class=\"case-results\" id=\"results-%s\" aria-live=\"polite\"></ul>\n", html.EscapeString(ch.ID))
		b.WriteString("</div>\n")

		if len(ch.GuideQuestions) > 0 {
			b.WriteString("<section class=\"guide-box\">\n<h3 data-i18n=\"guide\">Guide Questions &amp; Run Card</h3>\n<ol class=\"guide-list\">\n")
			for _, gq := range ch.GuideQuestions {
				fmt.Fprintf(&b, "<li><p><strong>%s</strong></p><details><summary>Compare with Run Card takeaway</summary><p>%s</p></details></li>\n",
					html.EscapeString(gq.Question), html.EscapeString(gq.SynthesisTakeaway))
			}
			b.WriteString("</ol>\n</section>\n")
		}
		b.WriteString("</section>\n</article>\n")
	}

	b.WriteString("<footer class=\"book-footer\"><p>Built with <code>ftl author</code> — 100% offline standalone interactive course, isolated Blob Web Worker execution, zero tracking.</p></footer>\n")
	b.WriteString("</main>\n")
	fmt.Fprintf(&b, "<script id=\"course-data\" type=\"application/json\">%s</script>\n", safeJSON)
	b.WriteString("<script>\n")
	b.WriteString(standaloneCourseJS)
	b.WriteString("\n</script>\n</body>\n</html>\n")
	return b.String(), nil
}

const standaloneCourseCSS = `:root {
  --paper: #FAF8F4;
  --surface: #FFFFFF;
  --ink: #1F2328;
  --muted: #525B66;
  --border: #DDD7CB;
  --accent: #1D4ED8;
  --ok: #15803D;
  --ok-bg: #ECFDF5;
  --bug: #B91C1C;
  --bug-bg: #FEF2F2;
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: var(--paper);
  color: var(--ink);
  font-family: Georgia, "Iowan Old Style", Cambria, serif;
  font-size: 17.5px;
  line-height: 1.72;
  overflow-x: hidden;
}
.book-page {
  max-width: 780px;
  margin: 0 auto;
  padding: 28px 20px 64px;
}
.front-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.course-eyebrow {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--muted);
  letter-spacing: 0.02em;
}
.locale-picker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.85rem;
}
.locale-picker select {
  min-height: 44px;
  padding: 6px 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  font-size: 0.9rem;
}
h1 {
  font-size: clamp(1.9rem, 4.5vw, 2.55rem);
  line-height: 1.18;
  margin: 0 0 12px;
}
h2 {
  font-size: 1.38rem;
  line-height: 1.3;
  margin: 28px 0 10px;
}
h3 {
  font-size: 1.12rem;
  line-height: 1.35;
  margin: 24px 0 10px;
}
p { margin: 0 0 1.1em; }
.subtitle { font-size: 1.12rem; color: var(--muted); margin-bottom: 20px; }
.margin-aside {
  border-left: 2px solid var(--accent);
  padding: 4px 0 4px 14px;
  color: var(--muted);
  margin: 12px 0 20px;
  font-size: 0.96rem;
}
.diagram-figure {
  margin: 24px 0;
  padding: 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
}
.diagram-figure svg {
  width: 100%;
  height: auto;
  display: block;
}
.diagram-figure figcaption {
  margin-top: 8px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.88rem;
  color: var(--muted);
}
.ns-toc-list {
  list-style: none;
  padding: 0;
  margin: 10px 0 0;
  border-top: 1px solid var(--border);
}
.ns-toc-list li {
  border-bottom: 1px solid var(--border);
}
.ns-toc-list a {
  display: block;
  min-height: 44px;
  padding: 12px 4px;
  color: var(--ink);
  text-decoration: none;
}
.ns-toc-list a:hover { color: var(--accent); }
.toc-summary { color: var(--muted); font-size: 0.95rem; }
.chapter {
  margin-top: 44px;
  padding-top: 28px;
  border-top: 2px solid var(--border);
}
.chapter-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 16px;
}
.chapter-num {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--accent);
  text-transform: uppercase;
  width: 100%;
}
.chapter-head h2 { margin: 0; flex: 1 1 260px; }
.mastery-badge {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.88rem;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--muted);
}
.mastery-badge.complete {
  background: var(--ok-bg);
  border-color: var(--ok);
  color: var(--ok);
}
.chalk-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 18px 0 12px;
}
.chalk-tab {
  min-height: 44px;
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
}
.chalk-tab.active {
  background: var(--ink);
  color: #FFFFFF;
  border-color: var(--ink);
}
.chapter-panel { display: none; }
.chapter-panel.active { display: block; }
.walkthrough-list { padding-left: 20px; }
.walkthrough-list li { margin-bottom: 12px; }
.state-pill, code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.88em;
  background: #EFECE4;
  padding: 2px 6px;
  border-radius: 4px;
}
.option-group, .stop-row, .lab-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 12px 0;
}
.predict-btn, .stop-btn, .primary-btn, .secondary-btn {
  min-height: 44px;
  min-width: 44px;
  padding: 10px 14px;
  border-radius: 8px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.94rem;
  cursor: pointer;
  text-align: left;
}
.predict-btn {
  width: 100%;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--ink);
}
.predict-btn.chosen-ok { border-color: var(--ok); background: var(--ok-bg); }
.predict-btn.chosen-miss { border-color: var(--bug); background: var(--bug-bg); }
.stop-btn {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--ink);
}
.stop-btn.active { border-color: var(--accent); background: #EFF6FF; font-weight: 600; }
.primary-btn {
  border: 1px solid var(--accent);
  background: var(--accent);
  color: #FFFFFF;
  font-weight: 600;
}
.secondary-btn {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--ink);
}
.predict-feedback {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.94rem;
  margin-top: 8px;
}
.flip-readout {
  padding: 12px 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
}
.tone-bug { color: var(--bug); font-weight: 600; }
.tone-fixed { color: var(--ok); font-weight: 600; }
.code-editor {
  width: 100%;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.92rem;
  line-height: 1.5;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
}
.case-results {
  list-style: none;
  padding: 0;
  margin: 14px 0 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.9rem;
}
.case-results li {
  padding: 8px 10px;
  margin-bottom: 6px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--surface);
}
.case-results li.pass { border-color: var(--ok); background: var(--ok-bg); }
.case-results li.fail { border-color: var(--bug); background: var(--bug-bg); }
.guide-list li { margin-bottom: 14px; }
.guide-list summary {
  cursor: pointer;
  min-height: 44px;
  display: flex;
  align-items: center;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.92rem;
  color: var(--accent);
}
.book-footer {
  margin-top: 48px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.85rem;
  color: var(--muted);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
`

const standaloneCourseJS = `(function () {
  const raw = document.getElementById('course-data');
  if (!raw) return;
  const course = JSON.parse(raw.textContent);
  const byId = new Map(course.chapters.map(c => [c.id, c]));

  // Tab switching for 3-Tab Living Chalkboard courses
  document.querySelectorAll('.chalk-tabs').forEach(tabBar => {
    const buttons = tabBar.querySelectorAll('.chalk-tab');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const chapterEl = tabBar.closest('.chapter');
        buttons.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        chapterEl.querySelectorAll('.chapter-panel').forEach(p => p.classList.remove('active'));
        const target = document.getElementById(btn.getAttribute('data-tab-target'));
        if (target) target.classList.add('active');
      });
    });
  });

  // Optional 9-language UI switcher
  const localeSelect = document.getElementById('locale-select');
  if (localeSelect && course.locales) {
    localeSelect.addEventListener('change', () => {
      const loc = course.locales[localeSelect.value] || course.locales.en;
      if (!loc) return;
      document.documentElement.lang = localeSelect.value;
      document.documentElement.dir = loc.dir || 'ltr';
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (loc[key]) el.textContent = loc[key];
      });
    });
  }

  // Prediction-Before-Run gate
  document.querySelectorAll('[data-predict-chapter]').forEach(group => {
    const chId = group.getAttribute('data-predict-chapter');
    const ch = byId.get(chId);
    if (!ch) return;
    const fb = document.getElementById('predict-feedback-' + chId);
    const hint = document.getElementById('gate-hint-' + chId);
    group.querySelectorAll('.predict-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-option-index'));
        group.querySelectorAll('.predict-btn').forEach(b => b.classList.remove('chosen-ok', 'chosen-miss'));
        const opt = ch.prediction.options[idx];
        const ok = idx === ch.prediction.correct_index;
        btn.classList.add(ok ? 'chosen-ok' : 'chosen-miss');
        if (fb && opt) {
          fb.textContent = (ok ? 'Prediction matched starter behavior: ' : 'Check starter trace: ') + opt.why;
        }
        if (hint) {
          hint.textContent = 'Prediction locked. Edit the implementation and run all ' + ch.cases.length + ' deterministic cases in the isolated Blob Worker.';
        }
      });
    });
  });

  // One-variable live flip
  document.querySelectorAll('[data-flip-chapter]').forEach(row => {
    const chId = row.getAttribute('data-flip-chapter');
    const ch = byId.get(chId);
    const readout = document.getElementById('flip-readout-' + chId);
    if (!ch || !readout) return;
    row.querySelectorAll('.stop-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-stop-index'));
        const stop = ch.flip.stops[idx];
        if (!stop) return;
        row.querySelectorAll('.stop-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        readout.replaceChildren();
        const p1 = document.createElement('p');
        const s1 = document.createElement('strong');
        s1.textContent = 'Input: ';
        const c1 = document.createElement('code');
        c1.textContent = stop.input_value;
        p1.append(s1, c1);
        const p2 = document.createElement('p');
        const sb = document.createElement('strong');
        sb.textContent = 'Buggy starter: ';
        const tb = document.createElement('span');
        tb.className = 'tone-bug';
        tb.textContent = stop.buggy_out;
        const sf = document.createElement('strong');
        sf.textContent = ' · Repaired guard: ';
        const tf = document.createElement('span');
        tf.className = 'tone-fixed';
        tf.textContent = stop.fixed_out;
        p2.append(sb, tb, sf, tf);
        const p3 = document.createElement('p');
        p3.className = 'flip-note';
        p3.textContent = stop.note;
        readout.append(p1, p2, p3);
      });
    });
  });

  // Isolated Blob Web Worker runner (zero eval / zero new Function)
  function runInBlobWorker(userCode, fnName, cases) {
    return new Promise(resolve => {
      const workerSource = [
        '"use strict";',
        userCode,
        'self.onmessage = function (ev) {',
        '  var cases = ev.data.cases;',
        '  var out = [];',
        '  if (typeof ' + fnName + ' !== "function") {',
        '    self.postMessage({ error: "Function ' + fnName + ' is not defined." });',
        '    return;',
        '  }',
        '  for (var i = 0; i < cases.length; i++) {',
        '    var tc = cases[i];',
        '    try {',
        '      var actual = ' + fnName + '.apply(null, tc.args);',
        '      var ok = JSON.stringify(actual) === JSON.stringify(tc.expected);',
        '      out.push({ id: tc.id, name: tc.name, ok: ok, actual: actual, expected: tc.expected, why: tc.why_invariant });',
        '    } catch (err) {',
        '      out.push({ id: tc.id, name: tc.name, ok: false, error: String(err && err.message || err), expected: tc.expected, why: tc.why_invariant });',
        '    }',
        '  }',
        '  self.postMessage({ results: out });',
        '};'
      ].join('\n');
      const blob = new Blob([workerSource], { type: 'text/javascript' });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);
      let settled = false;
      const finish = payload => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve(payload);
      };
      const timer = setTimeout(() => finish({ error: 'Execution timed out after 250 ms (possible infinite loop).' }), 250);
      worker.onmessage = ev => finish(ev.data);
      worker.onerror = ev => finish({ error: ev.message || 'Syntax or runtime error in worker.' });
      worker.postMessage({ cases: cases });
    });
  }

  document.querySelectorAll('.run-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const chId = btn.getAttribute('data-run-chapter');
      const ch = byId.get(chId);
      const editor = document.getElementById('editor-' + chId);
      const list = document.getElementById('results-' + chId);
      const badge = document.getElementById('badge-' + chId);
      if (!ch || !editor || !list) return;
      const res = await runInBlobWorker(editor.value, ch.function_name, ch.cases);
      list.replaceChildren();
      if (res.error) {
        const li = document.createElement('li');
        li.className = 'fail';
        li.textContent = 'Worker error: ' + res.error;
        list.appendChild(li);
        return;
      }
      let passed = 0;
      res.results.forEach(r => {
        if (r.ok) passed++;
        const li = document.createElement('li');
        li.className = r.ok ? 'pass' : 'fail';
        const status = r.ok ? 'PASS' : 'FAIL';
        const detail = r.error ? ('threw ' + r.error) : ('got ' + JSON.stringify(r.actual) + ', want ' + JSON.stringify(r.expected));
        li.textContent = '[' + status + '] ' + r.name + ' (' + detail + ') — ' + r.why;
        list.appendChild(li);
      });
      if (badge) {
        const loc = localeSelect && course.locales && course.locales[localeSelect.value];
        const word = (loc && loc.passed) || 'passed';
        badge.textContent = passed + ' / ' + ch.cases.length + ' ' + word;
        badge.classList.toggle('complete', passed === ch.cases.length);
      }
    });
  });

  document.querySelectorAll('.reset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const chId = btn.getAttribute('data-reset-chapter');
      const ch = byId.get(chId);
      const editor = document.getElementById('editor-' + chId);
      if (ch && editor) editor.value = ch.starter;
    });
  });

  if (course.liveReload && typeof EventSource !== 'undefined') {
    const es = new EventSource('/__ftl_reload');
    es.onmessage = () => window.location.reload();
  }
})();`
