// Package examples finds and copies runnable examples from the embedded index.
package examples

import (
	"encoding/json"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"unicode"
	"unicode/utf8"
)

// Summary gives a search result and the ID to use with Get.
type Summary struct {
	ID       string `json:"id"`
	Title    string `json:"title"`
	Problem  string `json:"problem,omitempty"`
	Tip      string `json:"tip"`
	Category string `json:"category,omitempty"`
	Starting string `json:"starting,omitempty"`
	score    int
}

// Example identifies a guide, its starting file and a small local exercise.
type Example struct {
	Summary
	Tags       []string   `json:"tags"`
	Course     string     `json:"course,omitempty"`
	Module     int        `json:"module,omitempty"`
	Entry      string     `json:"entry,omitempty"`
	Check      string     `json:"check,omitempty"`
	CheckScope string     `json:"check_scope,omitempty"`
	Challenge  string     `json:"challenge,omitempty"`
	Verify     string     `json:"verify,omitempty"`
	Edit       [][]string `json:"edit,omitempty"` // Ordered [file, before, after] triples.
	Files      []string   `json:"files"`
	Skill      string     `json:"skill"`
	Workshop   *Workshop  `json:"workshop,omitempty"`
	revision   map[string][]byte
}

// A workshop is a separate one-function exercise beside the guided example.
type Workshop struct {
	Title    string `json:"title"`
	Entry    string `json:"entry"`
	Handoff  string `json:"handoff"`
	File     string `json:"file"`
	Function string `json:"function"`
	Mode     string `json:"mode"`
}

func (e Example) workshop() *Workshop {
	if !slices.Contains(e.Files, "workshop.html") || !slices.Contains(e.Files, "HANDOFF.md") {
		return nil
	}
	w := &Workshop{Entry: "workshop.html", Handoff: "HANDOFF.md", Mode: "Your file", File: "job.js"}
	switch e.ID {
	case "branch-posters":
		w.Title, w.File, w.Function = "The tour poster", "mix.js", "mixPoster"
	case "night-tram":
		w.Title, w.Function = "The firefly chase", "followLight"
	case "radio-dial":
		w.Title, w.Function = "The concert tabs", "tabStart"
	case "moonrise":
		w.Title, w.Function = "Encore", "cueOrder"
	default:
		return nil
	}
	if !slices.Contains(e.Files, w.File) {
		return nil
	}
	return w
}

// File is a single readable source file returned to a coding agent.
type File struct {
	ID      string `json:"id"`
	File    string `json:"file"`
	Content string `json:"content"`
	Edited  bool   `json:"edited,omitempty"`
}

func index(assets fs.FS) ([]Example, error) {
	data, err := fs.ReadFile(assets, "examples/index.json")
	if err != nil {
		return nil, err
	}
	var items []Example
	if err := json.Unmarshal(data, &items); err != nil {
		return nil, fmt.Errorf("reading example index: %w", err)
	}
	return items, nil
}

func words(s string) []string {
	return strings.FieldsFunc(strings.ToLower(s), func(r rune) bool {
		return !unicode.IsLetter(r) && !unicode.IsDigit(r)
	})
}

// The guide's one-line description names tasks in the reader's words.
// Older examples may have only index metadata or a plain Markdown guide.
func (e Example) description(assets fs.FS) string {
	guide, err := e.Text(assets, "SKILL.md")
	if err != nil {
		return ""
	}
	for line := range strings.Lines(guide.Content) {
		if description, ok := strings.CutPrefix(line, "description:"); ok {
			return description
		}
	}
	return ""
}

// Search keeps examples that cover the most distinct query words. If no
// example covers them all, only suggest the strongest partial matches.
func Search(assets fs.FS, query string) ([]Summary, error) {
	return search(assets, query, "")
}

func search(assets fs.FS, query, requiredFile string) ([]Summary, error) {
	items, err := index(assets)
	if err != nil {
		return nil, err
	}
	query = strings.TrimSpace(query)
	terms := make(map[string]bool)
	for _, term := range words(query) {
		switch term {
		case "me", "mine", "you", "your", "we", "he", "she", "they", "them", "their", "its", "it",
			"who", "how", "why", "where", "what", "can", "could", "should", "would", "does", "did", "will", "when",
			"with", "i", "m", "s", "t", "re", "a", "an", "to", "on", "my", "and", "in", "of", "is", "into", "from", "for",
			"the", "do", "this", "that", "any", "are", "was", "if", "as", "by", "be", "please", "want", "using", "use", "make", "help":
			continue
		}
		terms[term] = true
	}
	found := make([]Summary, 0, len(items))
	best := 0
	for _, item := range items {
		// Filter before pruning partial matches. A guide without the
		// requested file cannot win a search or produce a tie.
		if requiredFile != "" {
			file, err := item.Text(assets, requiredFile)
			if err != nil || strings.TrimSpace(file.Content) == "" {
				continue
			}
			if _, err := item.Text(assets, "SKILL.md"); err != nil {
				continue
			}
		}
		if query == "" {
			found = append(found, item.Summary)
			continue
		}
		id := words(item.ID)
		topics := words(item.Title + " " + item.Category + " " + item.Problem + " " + strings.Join(item.Tags, " "))
		notes := words(item.Tip + " " + item.description(assets))
		matched := 0
		for term := range terms {
			// A word in both the ID and the topic is stronger than an
			// incidental mention in either field.
			score := 0
			if slices.Contains(id, term) {
				score += 8
			}
			if slices.Contains(topics, term) {
				score += 3
			}
			if slices.Contains(notes, term) {
				score++
			}
			if score > 0 {
				matched++
				item.score += score
			}
		}
		if matched > best {
			best = matched
			found = found[:0]
		}
		if matched > 0 && matched == best {
			found = append(found, item.Summary)
		}
	}
	slices.SortStableFunc(found, func(a, b Summary) int { return b.score - a.score })
	if best < len(terms) && len(found) > 1 {
		top := found[0].score
		found = slices.DeleteFunc(found, func(hit Summary) bool { return hit.score < top })
	}
	return found, nil
}

// FindPattern is a one-call lookup for small chat contexts. A broad query
// should not silently teach the technique that happened to sort first.
func FindPattern(assets fs.FS, query string) (File, error) {
	if strings.TrimSpace(query) == "" {
		return File{}, fmt.Errorf("describe a problem, for example 'animation jump'")
	}
	hits, err := search(assets, query, "PATTERN.md")
	if err != nil {
		return File{}, err
	}
	if len(hits) == 0 {
		return File{}, fmt.Errorf("no matching example. Try a visible symptom like 'jerky camera'")
	}
	if len(hits) > 1 && hits[0].score == hits[1].score {
		var options []string
		for _, hit := range hits {
			if hit.score != hits[0].score || len(options) == 3 {
				break
			}
			options = append(options, hit.ID+" ("+hit.Title+")")
		}
		return File{}, fmt.Errorf("several patterns fit. Describe the symptom or choose an example ID. Matches include %s", strings.Join(options, ", "))
	}
	item, err := Get(assets, hits[0].ID)
	if err != nil {
		return File{}, err
	}
	return item.Text(assets, "PATTERN.md")
}

// Get opens an example from the embedded catalog by its published ID.
func Get(assets fs.FS, id string) (Example, error) {
	items, err := index(assets)
	if err != nil {
		return Example{}, err
	}
	for _, item := range items {
		if item.ID == id && validID(id) {
			skill, err := item.Text(assets, "SKILL.md")
			item.Skill = skill.Content
			item.Workshop = item.workshop()
			if item.Check != "" {
				item.CheckScope = "original"
			}
			return item, err
		}
	}
	return Example{}, fmt.Errorf("unknown example %q (run ftl tips to list IDs)", id)
}

func validID(id string) bool {
	return fs.ValidPath(id) && id != "." && !strings.ContainsAny(id, "/\\")
}

func (e Example) read(assets fs.FS, name string) ([]byte, error) {
	if !validID(e.ID) || !slices.Contains(e.Files, name) || !fs.ValidPath(name) || name == "." || strings.Contains(name, "\\") {
		return nil, fmt.Errorf("no file %q in %s (run ftl example %s to list files)", name, e.ID, e.ID)
	}
	if data, ok := e.revision[name]; ok {
		return data, nil
	}
	return fs.ReadFile(assets, "examples/"+e.ID+"/"+name)
}

// Text reads a listed text file verbatim without running the example.
func (e Example) Text(assets fs.FS, name string) (File, error) {
	data, err := e.read(assets, name)
	if err != nil {
		return File{}, err
	}
	if strings.EqualFold(filepath.Ext(name), ".png") || !utf8.Valid(data) {
		return File{}, fmt.Errorf("%q is binary (use ftl example %s --out <new-folder>)", name, e.ID)
	}
	return File{ID: e.ID, File: name, Content: string(data), Edited: e.revision != nil}, nil
}

// WithEdit prepares the entire guided edit in memory before any file is
// returned or copied. Later steps see the result of earlier replacements.
func (e Example) WithEdit(assets fs.FS) (Example, error) {
	if len(e.Edit) == 0 {
		return Example{}, fmt.Errorf("%s has no guided edit", e.ID)
	}
	e.revision = make(map[string][]byte)
	for i, step := range e.Edit {
		if len(step) != 3 || step[1] == "" || step[1] == step[2] {
			return Example{}, fmt.Errorf("%s has an invalid edit at step %d", e.ID, i+1)
		}
		name, from, to := step[0], step[1], step[2]
		source, err := e.Text(assets, name)
		if err != nil {
			return Example{}, err
		}
		before, after, ok := strings.Cut(source.Content, from)
		if !ok || len(before) != strings.LastIndex(source.Content, from) {
			return Example{}, fmt.Errorf("%s edit step %d needs exactly one match in %s", e.ID, i+1, name)
		}
		e.revision[name] = []byte(before + to + after)
	}
	return e, nil
}

// Copy creates a fresh directory and copies only the indexed files.
func (e Example) Copy(assets fs.FS, dir string) error {
	if err := os.Mkdir(dir, 0755); err != nil {
		if os.IsExist(err) {
			return fmt.Errorf("%q already exists. Choose a new folder", dir)
		}
		return err
	}
	root, err := os.OpenRoot(dir)
	if err != nil {
		return err
	}
	defer root.Close()
	for _, name := range e.Files {
		data, err := e.read(assets, name)
		if err != nil {
			return err
		}
		path, err := filepath.Localize(name)
		if err != nil {
			return err
		}
		if err := root.MkdirAll(filepath.Dir(path), 0755); err != nil {
			return err
		}
		file, err := root.OpenFile(path, os.O_CREATE|os.O_WRONLY|os.O_EXCL, 0644)
		if err != nil {
			return err
		}
		_, writeErr := file.Write(data)
		closeErr := file.Close()
		if writeErr != nil {
			return writeErr
		}
		if closeErr != nil {
			return closeErr
		}
	}
	return nil
}
