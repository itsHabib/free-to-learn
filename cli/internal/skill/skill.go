package skill

import (
	"bytes"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"strings"
)

type InstallOptions struct {
	Target string
	Home   string
	DryRun bool
	Force  bool
}

type InstallResult struct {
	Target  string `json:"target"`
	Path    string `json:"path,omitempty"`
	DryRun  bool   `json:"dry_run"`
	Content string `json:"content,omitempty"`
}

var ValidTargets = []string{"claude", "codex", "antigravity", "cursor", "stdout"}

func ReadTemplate(assets fs.FS) ([]byte, error) {
	b, err := fs.ReadFile(assets, "skills/ftl/SKILL.md")
	if err != nil {
		return nil, fmt.Errorf("read embedded SKILL.md: %w", err)
	}
	return b, nil
}

func ResolveTargetPath(home, target string) (string, error) {
	switch strings.ToLower(strings.TrimSpace(target)) {
	case "claude":
		return filepath.Join(home, ".claude", "skills", "ftl", "SKILL.md"), nil
	case "codex":
		return filepath.Join(home, ".codex", "skills", "ftl", "SKILL.md"), nil
	case "antigravity":
		return filepath.Join(home, ".gemini", "antigravity", "skills", "ftl", "SKILL.md"), nil
	case "cursor":
		return filepath.Join(home, ".cursor", "skills", "ftl", "SKILL.md"), nil
	case "stdout":
		return "", nil
	default:
		return "", fmt.Errorf("unknown --target %q (valid targets: %s)", target, strings.Join(ValidTargets, "|"))
	}
}

func Install(assets fs.FS, opts InstallOptions) ([]InstallResult, error) {
	content, err := ReadTemplate(assets)
	if err != nil {
		return nil, err
	}

	target := strings.ToLower(strings.TrimSpace(opts.Target))
	if target == "stdout" {
		return []InstallResult{{
			Target:  "stdout",
			DryRun:  opts.DryRun,
			Content: string(content),
		}}, nil
	}

	home := strings.TrimSpace(opts.Home)
	if home == "" {
		home, err = os.UserHomeDir()
		if err != nil {
			return nil, fmt.Errorf("resolve home directory: %w", err)
		}
	}

	var targets []string
	if target == "" || target == "all" {
		targets = detectAgentTargets(home, target == "all")
	} else {
		targets = []string{target}
	}

	results := make([]InstallResult, 0, len(targets))
	for _, t := range targets {
		dest, err := ResolveTargetPath(home, t)
		if err != nil {
			return nil, err
		}
		if !opts.DryRun {
			if existing, rErr := os.ReadFile(dest); rErr == nil && !bytes.Equal(existing, content) && !opts.Force {
				return nil, fmt.Errorf("%s already exists with local modifications (re-run with --force to overwrite)", dest)
			}
			if err := os.MkdirAll(filepath.Dir(dest), 0o755); err != nil {
				return nil, fmt.Errorf("mkdir %s: %w", filepath.Dir(dest), err)
			}
			if err := os.WriteFile(dest, content, 0o644); err != nil {
				return nil, fmt.Errorf("write %s: %w", dest, err)
			}
		}
		results = append(results, InstallResult{
			Target: t,
			Path:   dest,
			DryRun: opts.DryRun,
		})
	}
	return results, nil
}

func detectAgentTargets(home string, all bool) []string {
	if all {
		return []string{"claude", "codex", "antigravity", "cursor"}
	}
	candidates := []struct {
		name string
		root string
	}{
		{"claude", filepath.Join(home, ".claude")},
		{"codex", filepath.Join(home, ".codex")},
		{"antigravity", filepath.Join(home, ".gemini", "antigravity")},
		{"cursor", filepath.Join(home, ".cursor")},
	}
	var found []string
	for _, c := range candidates {
		if st, err := os.Stat(c.root); err == nil && st.IsDir() {
			found = append(found, c.name)
		}
	}
	if len(found) == 0 {
		return []string{"claude"}
	}
	return found
}
