package cli

import (
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
)

// Only the portable layout has School beside ftl. Never open a lesson
// relative to an arbitrary project directory where an agent happens to run.
func agentLessonURL(executable, lesson string) string {
	fragment := ""
	if lesson == "git" || lesson == "jobs" {
		fragment = lesson
	}
	if filepath.IsAbs(executable) && !strings.HasPrefix(filepath.ToSlash(executable), "//") {
		dir := filepath.Join(filepath.Dir(executable), "School")
		if st, err := os.Lstat(dir); err == nil && st.IsDir() {
			path := filepath.Join(dir, "Start.html")
			if st, err := os.Lstat(path); err == nil && st.Mode().IsRegular() && st.Size() > 0 {
				path = filepath.ToSlash(path)
				if !strings.HasPrefix(path, "/") {
					path = "/" + path // Windows drive letter
				}
				return (&url.URL{Scheme: "file", Path: path, Fragment: fragment}).String()
			}
		}
	}
	course, _ := catalog.LookupCatalogCourse("agent-team")
	if fragment != "" {
		return course.URL + "#" + fragment
	}
	return course.URL
}

func openLesson(link string) error {
	switch runtime.GOOS {
	case "darwin":
		return exec.Command("open", link).Run()
	case "windows":
		return exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", link).Run()
	default:
		return exec.Command("xdg-open", link).Run()
	}
}
