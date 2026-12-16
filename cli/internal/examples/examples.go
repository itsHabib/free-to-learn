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
	ID    string `json:"id"`
	Title string `json:"title"`
	Tip   string `json:"tip"`
	score int
}

// Example identifies a guide, its starting file and a small local exercise.
type Example struct {
	Summary
	Tags   []string `json:"tags"`
	Course string   `json:"course"`
	Module int      `json:"module"`
	Entry  string   `json:"entry"`
	Check  string   `json:"check"`
	Files  []string `json:"files"`
	Skill  string   `json:"skill"`
}

// File is a single readable source file returned to a coding agent.
type File struct {
	ID      string `json:"id"`
	File    string `json:"file"`
	Content string `json:"content"`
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

// Search keeps the collection's original order for ties and an empty query.
// A word in an ID counts more than a mention in the advice.
func Search(assets fs.FS, query string) ([]Summary, error) {
	items, err := index(assets)
	if err != nil {
		return nil, err
	}
	query = strings.TrimSpace(query)
	terms := words(query)
	found := make([]Summary, 0, len(items))
	for _, item := range items {
		id := words(item.ID)
		topics := words(item.Title + " " + strings.Join(item.Tags, " "))
		tip := words(item.Tip)
		for _, term := range terms {
			switch term {
			case "a", "an", "the", "on", "for", "to", "in", "my", "with", "how", "do", "i":
				continue
			}
			switch {
			case slices.Contains(id, term):
				item.score += 8
			case slices.Contains(topics, term):
				item.score += 3
			case slices.Contains(tip, term):
				item.score++
			}
		}
		if item.score > 0 || query == "" {
			found = append(found, item.Summary)
		}
	}
	slices.SortStableFunc(found, func(a, b Summary) int { return b.score - a.score })
	return found, nil
}

// Get opens an example from the embedded catalog by its published ID.
func Get(assets fs.FS, id string) (Example, error) {
	items, err := index(assets)
	if err != nil {
		return Example{}, err
	}
	for _, item := range items {
		if item.ID == id && fs.ValidPath(id) && id != "." && !strings.ContainsAny(id, "/\\") {
			skill, err := item.Text(assets, "SKILL.md")
			item.Skill = skill.Content
			return item, err
		}
	}
	return Example{}, fmt.Errorf("unknown example %q (run ftl tips to list IDs)", id)
}

func (e Example) read(assets fs.FS, name string) ([]byte, error) {
	if !slices.Contains(e.Files, name) || !fs.ValidPath(name) || name == "." || strings.Contains(name, "\\") {
		return nil, fmt.Errorf("no file %q in %s (run ftl example %s to list files)", name, e.ID, e.ID)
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
	return File{ID: e.ID, File: name, Content: string(data)}, nil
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
		if err := root.WriteFile(path, data, 0644); err != nil {
			return err
		}
	}
	return nil
}
