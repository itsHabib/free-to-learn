//go:build studio

package studio

import (
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path/filepath"
	"strings"
)

// The package lists static learner files and the hashes of inline scripts.
// Extra files beside a lesson (e.g. a learner's own notes) stay private.
type schoolIndex map[string][]string

type edition struct {
	root  *os.Root
	files schoolIndex
	start string
	port  int
}

func readSchool(root *os.Root) (schoolIndex, error) {
	const limit = 2 << 20
	const name = "ftl-files.json"
	info, err := root.Lstat(name)
	if err != nil || !info.Mode().IsRegular() || info.Size() > limit {
		return nil, errors.New("missing or invalid School/ftl-files.json")
	}
	f, err := root.Open(name)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	data, err := io.ReadAll(io.LimitReader(f, limit+1))
	var index schoolIndex
	if err != nil || len(data) > limit || json.Unmarshal(data, &index) != nil {
		return nil, errors.New("cannot read School/ftl-files.json")
	}
	if _, ok := index["index.html"]; !ok {
		return nil, errors.New("missing school home page in file list")
	}
	for entry, hashes := range index {
		if !fs.ValidPath(entry) || strings.ContainsAny(entry, ":\\") || strings.Contains("/"+entry, "/.") || entry == name {
			return nil, errors.New("unexpected path in School/ftl-files.json")
		}
		for _, digest := range hashes {
			b, err := base64.StdEncoding.DecodeString(digest)
			if err != nil || len(b) != 32 || base64.StdEncoding.EncodeToString(b) != digest {
				return nil, errors.New("invalid script digest in School/ftl-files.json")
			}
		}
	}
	return index, nil
}

func openEdition(dir, lab string, experiment bool) (edition, error) {
	var e edition
	if !IsLab(lab) {
		return e, errors.New("unknown browser lesson")
	}
	if experiment && lab != "ocean" {
		return e, errors.New("only Ocean reads experiment.json")
	}
	bundle, err := os.OpenRoot(dir)
	if err != nil {
		return e, err
	}
	defer bundle.Close()
	root, err := bundle.OpenRoot("School")
	if errors.Is(err, fs.ErrNotExist) {
		if _, standalone := ports[lab]; !standalone || lab == "school" {
			return e, errors.New("keep the extracted School folder beside this copy of ftl")
		}
		e.root, err = openLab(dir, lab)
		e.port = ports[lab]
		return e, err
	}
	if err != nil {
		return e, fmt.Errorf("cannot open the School folder: %w", err)
	}
	files, err := readSchool(root)
	if err != nil {
		root.Close()
		return e, err
	}
	page := schoolPages[lab]
	name, _, _ := strings.Cut(page, "#")
	_, listed := files[name]
	if st, err := root.Lstat(filepath.FromSlash(name)); err != nil || !listed || !st.Mode().IsRegular() {
		root.Close()
		return e, fmt.Errorf("missing School/%s. Extract the complete Studio archive", name)
	}
	if experiment {
		// An explicit local edit stays on the isolated Ocean origin.
		onlyOcean, err := root.OpenRoot(filepath.Join("labs", "ocean"))
		root.Close()
		if err != nil {
			return e, err
		}
		set := make(schoolIndex)
		for file, csp := range files {
			if path, ok := strings.CutPrefix(file, "labs/ocean/"); ok {
				set[path] = csp
			}
		}
		return edition{onlyOcean, set, "", ports["ocean"]}, nil
	}
	if lab == "school" {
		page = ""
	}
	return edition{root, files, page, ports["school"]}, nil
}

// Only packaged examples can be placed in the field guide's preview.
// Practice frames retain their own sandbox. All other inline code is
// matched by digest, including the self-contained Agent Team book.
func schoolPolicy(name string, scripts []string) string {
	switch name {
	case "library/courses/problem-solving-with-ai/grader-worker.js",
		"library/courses/library-learning/library-code-worker.js",
		"library/courses/library-learning/library-selection-worker.js",
		"library/courses/raft-consensus-lab/rule-worker.js",
		"library/courses/raft-consensus-lab/experiment-worker.js":
		// Only the dedicated, offline grading workers evaluate learner code.
		return "default-src 'none'; script-src 'unsafe-eval'; worker-src 'none'; connect-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'"
	case "interface-studio/practice/runner.html",
		"labs/replay-booth/practice/runner.html", "labs/living-coast/practice/runner.html",
		"labs/ocean/practice/runner.html", "labs/workshop/practice/runner.html", "practice/runner.html":
		return runnerPolicy
	}
	csp := policy
	if strings.HasPrefix(name, "algo/") {
		csp = strings.Replace(csp, "media-src 'self' blob:;", "media-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:;", 1)
	}
	if name == "library/courses/problem-solving-with-ai/coverage.html" || name == "library/courses/problem-solving-with-ai/visuals/packing/index.html" || strings.HasPrefix(name, "examples/") && name != "examples/index.html" && strings.HasSuffix(name, ".html") {
		csp = strings.Replace(csp, "frame-ancestors 'none'", "frame-ancestors 'self'", 1)
	}
	if len(scripts) > 0 {
		var hashes strings.Builder
		for _, v := range scripts {
			fmt.Fprintf(&hashes, " 'sha256-%s'", v)
		}
		csp = strings.Replace(csp, "script-src 'self';", "script-src 'self'"+hashes.String()+";", 1)
	}
	return csp
}
