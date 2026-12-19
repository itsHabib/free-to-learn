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

// Only the English Agent Team course and its two activities ship in School.
// An explicit language always selects an online page, even for English.
func browserLessonURL(executable, lesson, lang string) string {
	fragment := ""
	switch lesson {
	case "git-lab":
		lesson, fragment = "git-github", "git"
	case "jobs":
		lesson, fragment = "agent-team", "jobs"
	}
	course, ok := catalog.LookupCatalogCourse(lesson)
	if !ok || course.PlayCommand == "" || (lang != "" && fragment != "") {
		return ""
	}
	if lang != "" && lang != "en" {
		if course.Slug == "git-github" {
			return "https://freetolearn.world/learn/git-github/" + lang + ".html"
		}
		return "https://freetolearn.world/learn/agent-team/" + lang + "/01.html"
	}
	if lang == "" && (course.Slug == "agent-team" || fragment == "git") {
		if local := portableLessonURL(executable, fragment); local != "" {
			return local
		}
	}
	if fragment != "" {
		return course.URL + "#" + fragment
	}
	return course.URL
}

// Only the portable layout has School beside ftl. Never open a lesson
// relative to an arbitrary project directory where an agent happens to run.
func portableLessonURL(executable, fragment string) string {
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
	return ""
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
