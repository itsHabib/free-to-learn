package verify

import (
	"context"
	"fmt"
	"io/fs"
	"os/exec"
	"runtime"
	"strings"
	"time"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
)

const (
	nodeInstall   = "Install Node.js 22 or newer from https://nodejs.org/ and open a new terminal"
	goInstall     = "Install Go from https://go.dev/dl/"
	pythonInstall = "Install Python 3 from https://www.python.org/downloads/ and check that python3 is on PATH"
)

type RuntimeCheck struct {
	Name        string `json:"name"`
	RequiredFor string `json:"required_for"`
	Available   bool   `json:"available"`
	Path        string `json:"path,omitempty"`
	Version     string `json:"version,omitempty"`
	InstallHint string `json:"install_hint,omitempty"`
}

type DoctorReport struct {
	Healthy                bool           `json:"healthy"`
	OS                     string         `json:"os"`
	Arch                   string         `json:"arch"`
	GoVersion              string         `json:"go_runtime"`
	EmbeddedCourses        int            `json:"embedded_courses"`
	EmbeddedLearnModules   int            `json:"embedded_learn_modules"`
	EmbeddedPartAQuestions int            `json:"embedded_part_a_questions"`
	SealedPartAVerified    int            `json:"sealed_part_a_verified"`
	EmbeddedPracticalLabs  int            `json:"embedded_practical_labs"`
	HashesVerified         int            `json:"hashes_verified"`
	EmbeddedPartCPrompts   int            `json:"embedded_part_c_challenges"`
	SkillEmbedded          bool           `json:"skill_embedded"`
	Runtimes               []RuntimeCheck `json:"runtimes"`
	Issues                 []string       `json:"issues,omitempty"`
}

func Doctor(assets fs.FS) *DoctorReport {
	rep := &DoctorReport{
		Healthy:   true,
		OS:        runtime.GOOS,
		Arch:      runtime.GOARCH,
		GoVersion: runtime.Version(),
	}

	packs, err := catalog.LoadAll(assets)
	if err != nil {
		rep.Healthy = false
		rep.Issues = append(rep.Issues, fmt.Sprintf("embedded catalog error: %v", err))
	} else {
		rep.EmbeddedCourses = len(packs)
		for i := range packs {
			pk := &packs[i]
			rep.EmbeddedLearnModules += len(pk.LearnModules)
			rep.EmbeddedPartAQuestions += len(pk.PartA.Questions)
			rep.EmbeddedPartCPrompts += len(pk.PartC.Challenges)

			if g, sErr := catalog.ReadEmbeddedPartAGrading(assets, pk.Slug); sErr != nil {
				rep.Healthy = false
				rep.Issues = append(rep.Issues, fmt.Sprintf("part_a.sealed integrity check failed for %s: %v", pk.Slug, sErr))
			} else if len(g.Questions) != len(pk.PartA.Questions) {
				rep.Healthy = false
				rep.Issues = append(rep.Issues, fmt.Sprintf("part_a question count mismatch for %s: pack=%d sealed=%d", pk.Slug, len(pk.PartA.Questions), len(g.Questions)))
			} else {
				rep.SealedPartAVerified++
			}

			for j := range pk.Cases {
				rep.EmbeddedPracticalLabs++
				if _, _, err := catalog.ReadEmbeddedTest(assets, pk.Slug, &pk.Cases[j]); err != nil {
					rep.Healthy = false
					rep.Issues = append(rep.Issues, err.Error())
				} else {
					rep.HashesVerified++
				}
			}
		}
	}

	if b, err := fs.ReadFile(assets, "skills/ftl/SKILL.md"); err == nil && len(b) > 100 {
		rep.SkillEmbedded = true
	} else {
		rep.Healthy = false
		rep.Issues = append(rep.Issues, "embedded skills/ftl/SKILL.md missing")
	}

	nodeCheck := probeBinary("node", []string{"--version"}, "Run JavaScript lab checks with ftl verify", nodeInstall)
	if !nodeCheck.Available {
		rep.Healthy = false
		rep.Issues = append(rep.Issues, "Node.js is missing. "+nodeInstall+", then run `ftl doctor` again.")
	}
	goCheck := probeBinary("go", []string{"version"}, "Optional runner for Go workspaces", goInstall)
	pyCheck := probeBinary("python3", []string{"--version"}, "Optional runner for Python workspaces", pythonInstall)

	rep.Runtimes = []RuntimeCheck{nodeCheck, goCheck, pyCheck}
	return rep
}

func probeBinary(name string, versionArgs []string, purpose, hint string) RuntimeCheck {
	rc := RuntimeCheck{
		Name:        name,
		RequiredFor: purpose,
		InstallHint: hint,
	}
	p, err := exec.LookPath(name)
	if err != nil {
		return rc
	}
	rc.Available = true
	rc.Path = p
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	out, err := exec.CommandContext(ctx, p, versionArgs...).CombinedOutput()
	if err == nil {
		line := strings.TrimSpace(strings.Split(string(out), "\n")[0])
		rc.Version = line
	}
	return rc
}

func FormatDoctorHuman(rep *DoctorReport) string {
	var b strings.Builder
	b.WriteString("=== FTL DOCTOR · ENVIRONMENT & EMBEDDED CURRICULUM INTEGRITY ===\n")
	fmt.Fprintf(&b, "Platform:        %s/%s (%s)\n", rep.OS, rep.Arch, rep.GoVersion)
	fmt.Fprintf(&b, "Courses:         %d embedded (%d Learn modules)\n", rep.EmbeddedCourses, rep.EmbeddedLearnModules)
	fmt.Fprintf(&b, "Part A Exams:    %d scenario questions (%d/%d sealed envelopes authenticated)\n",
		rep.EmbeddedPartAQuestions, rep.SealedPartAVerified, rep.EmbeddedCourses)
	fmt.Fprintf(&b, "Part B Labs:     %d practical labs (%d/%d SHA-256 verified)\n",
		rep.EmbeddedPracticalLabs, rep.HashesVerified, rep.EmbeddedPracticalLabs)
	fmt.Fprintf(&b, "Part C Exams:    %d design, autopsy & transfer challenges\n", rep.EmbeddedPartCPrompts)
	fmt.Fprintf(&b, "Agent Skill:     %v (skills/ftl/SKILL.md)\n\n", rep.SkillEmbedded)
	b.WriteString("RUNTIMES:\n")
	for _, rt := range rep.Runtimes {
		if rt.Available {
			fmt.Fprintf(&b, "  [OK]   %-8s %-28s (%s)\n", rt.Name, rt.Version, rt.Path)
		} else {
			fmt.Fprintf(&b, "  [WARN] %-8s missing — %s\n", rt.Name, rt.InstallHint)
		}
	}
	if len(rep.Issues) > 0 {
		b.WriteString("\nISSUES:\n")
		for _, iss := range rep.Issues {
			fmt.Fprintf(&b, "  - %s\n", iss)
		}
	} else {
		b.WriteString("\nStatus: HEALTHY (ready for `ftl learn`, `ftl exam --part a|b|c`, `ftl jam`, and `ftl verify`)\n")
	}
	return b.String()
}
