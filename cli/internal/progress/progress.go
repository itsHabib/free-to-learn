package progress

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"
)

const (
	Filename     = "progress.json"
	lockFilename = ".progress.lock"
)

type Store struct {
	SchemaVersion int                        `json:"schema_version"`
	UpdatedAt     string                     `json:"updated_at"`
	Courses       map[string]*CourseProgress `json:"courses"`
	extra         extraFields
}

type CourseProgress struct {
	Slug      string            `json:"slug"`
	Practice  []PracticeAttempt `json:"practice,omitempty"`
	Learn     LearnProgress     `json:"learn"`
	PartA     PartAProgress     `json:"part_a"`
	PartB     PartBProgress     `json:"part_b"`
	PartC     PartCProgress     `json:"part_c"`
	Certified bool              `json:"certified"`
	UpdatedAt string            `json:"updated_at"`
	extra     extraFields
}

type LearnProgress struct {
	CompletedModules []int  `json:"completed_modules"`
	LastModule       int    `json:"last_module,omitempty"`
	Completed        bool   `json:"completed"`
	UpdatedAt        string `json:"updated_at,omitempty"`
}

type PartAProgress struct {
	Attempts       int    `json:"attempts"`
	LastScore      int    `json:"last_score"`
	BestScore      int    `json:"best_score"`
	TotalQuestions int    `json:"total_questions"`
	Passed         bool   `json:"passed"`
	PassedAt       string `json:"passed_at,omitempty"`
	UpdatedAt      string `json:"updated_at,omitempty"`
}

type PartBProgress struct {
	VerifiedCases []string `json:"verified_cases"`
	Completed     bool     `json:"completed"`
	UpdatedAt     string   `json:"updated_at,omitempty"`
}

type PartCProgress struct {
	CompletedChallenges []string `json:"completed_challenges"`
	Completed           bool     `json:"completed"`
	CompletedAt         string   `json:"completed_at,omitempty"`
	UpdatedAt           string   `json:"updated_at,omitempty"`
}

// ResolveDir returns the directory holding progress.json.
// Precedence: explicitStateDir -> FTL_HOME env var -> ~/.ftl.
func ResolveDir(explicitStateDir string) (string, error) {
	if s := strings.TrimSpace(explicitStateDir); s != "" {
		return filepath.Abs(s)
	}
	if envHome := strings.TrimSpace(os.Getenv("FTL_HOME")); envHome != "" {
		return filepath.Abs(envHome)
	}
	home, err := os.UserHomeDir()
	if err != nil {
		return "", fmt.Errorf("resolve home directory for ~/.ftl: %w", err)
	}
	return filepath.Join(home, ".ftl"), nil
}

func ResolvePath(explicitStateDir string) (string, error) {
	dir, err := ResolveDir(explicitStateDir)
	if err != nil {
		return "", err
	}
	return filepath.Join(dir, Filename), nil
}

func newEmptyStore() *Store {
	return &Store{
		SchemaVersion: 1,
		Courses:       make(map[string]*CourseProgress),
	}
}

// Load always returns a non-nil *Store (even on error) so callers never nil-deref.
func Load(explicitStateDir string) (*Store, string, error) {
	p, err := ResolvePath(explicitStateDir)
	if err != nil {
		return newEmptyStore(), "", err
	}
	dir := filepath.Dir(p)
	store, migrate, err := readStore(dir)
	if err == nil && migrate {
		// Protect inline attempts before an older CLI can rewrite progress.json.
		// Re-read under the shared lock in case another writer got here first.
		store, _, err = withStore(dir, nil)
	}
	if err != nil {
		return newEmptyStore(), p, err
	}
	return store, p, nil
}

func unreadable(path string, err error) error {
	return fmt.Errorf("cannot load %s: %w. Keep the original and restore a backup in a new FTL_HOME directory", path, err)
}

func regularFile(path string) (bool, error) {
	st, err := os.Lstat(path)
	if errors.Is(err, os.ErrNotExist) {
		return false, nil
	}
	if err != nil {
		return false, unreadable(path, err)
	}
	if !st.Mode().IsRegular() {
		return false, unreadable(path, errors.New("refusing non-regular or symlinked progress file"))
	}
	return true, nil
}

func readJSON(path string, dest any) (bool, error) {
	exists, err := regularFile(path)
	if !exists || err != nil {
		return false, err
	}
	raw, err := os.ReadFile(path)
	if err != nil {
		return false, unreadable(path, err)
	}
	if err := json.Unmarshal(raw, dest); err != nil {
		return false, unreadable(path, err)
	}
	return true, nil
}

func readStore(dir string) (*Store, bool, error) {
	p := filepath.Join(dir, Filename)
	var store Store
	exists, err := readJSON(p, &store)
	if err != nil {
		return nil, false, err
	}
	if !exists {
		store = *newEmptyStore()
	}
	if store.SchemaVersion <= 0 {
		store.SchemaVersion = 1
	}
	if store.Courses == nil {
		return nil, false, unreadable(p, errors.New("expected a courses object"))
	}
	for slug, cp := range store.Courses {
		if cp == nil {
			store.Courses[slug] = &CourseProgress{Slug: slug}
			continue
		}
		cp.Slug = slug
		if cp.Learn.CompletedModules == nil {
			cp.Learn.CompletedModules = []int{}
		}
		if cp.PartB.VerifiedCases == nil {
			cp.PartB.VerifiedCases = []string{}
		}
		if cp.PartC.CompletedChallenges == nil {
			cp.PartC.CompletedChallenges = []string{}
		}
	}
	migrate, err := store.readPractice(dir)
	return &store, migrate, err
}

func ensureStateDir(explicitStateDir string) (string, error) {
	dir, err := ResolveDir(explicitStateDir)
	if err != nil {
		return "", err
	}
	if st, lErr := os.Lstat(dir); lErr == nil && st.Mode()&os.ModeSymlink != 0 {
		return "", fmt.Errorf("refusing symlinked FTL_HOME directory %s", dir)
	}
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return "", fmt.Errorf("create %s: %w", dir, err)
	}
	return dir, nil
}

// withDirLock serializes the full Load -> Modify -> Save cycle across concurrent processes
// sharing the same FTL_HOME directory via an exclusive O_CREATE|O_EXCL lockfile.
func withDirLock(dir string, fn func() error) error {
	lockPath := filepath.Join(dir, lockFilename)
	deadline := time.Now().Add(10 * time.Second)
	sleepDur := time.Millisecond

	for {
		f, err := os.OpenFile(lockPath, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
		if err == nil {
			_, _ = fmt.Fprintf(f, "%d %s\n", os.Getpid(), time.Now().UTC().Format(time.RFC3339Nano))
			_ = f.Close()
			defer os.Remove(lockPath)
			return fn()
		}
		if !errors.Is(err, os.ErrExist) {
			return fmt.Errorf("acquire progress lock %s: %w", lockPath, err)
		}
		// Break stale lock older than 30s left by a SIGKILLed process.
		if st, sErr := os.Lstat(lockPath); sErr == nil && time.Since(st.ModTime()) > 30*time.Second {
			_ = os.Remove(lockPath)
			continue
		}
		if time.Now().After(deadline) {
			return fmt.Errorf("timed out waiting for progress lock %s", lockPath)
		}
		time.Sleep(sleepDur)
		if sleepDur < 8*time.Millisecond {
			sleepDur *= 2
		}
	}
}

func saveUnlocked(dir string, store *Store) (string, error) {
	if store.SchemaVersion <= 0 {
		store.SchemaVersion = 1
	}
	if store.Courses == nil {
		store.Courses = make(map[string]*CourseProgress)
	}
	store.UpdatedAt = nowUTC()

	return writeJSON(dir, Filename, store)
}

func writeJSON(dir, filename string, value any) (string, error) {
	dest := filepath.Join(dir, filename)
	if _, err := regularFile(dest); err != nil {
		return "", err
	}
	raw, err := json.MarshalIndent(value, "", "  ")
	if err != nil {
		return "", fmt.Errorf("marshal progress: %w", err)
	}
	raw = append(raw, '\n')

	tmp, err := os.CreateTemp(dir, ".progress-*.tmp")
	if err != nil {
		return "", fmt.Errorf("stage atomic progress write in %s: %w", dir, err)
	}
	tmpPath := tmp.Name()
	_ = tmp.Chmod(0o600)
	_, wErr := tmp.Write(raw)
	cErr := tmp.Close()
	if wErr != nil || cErr != nil {
		_ = os.Remove(tmpPath)
		if wErr != nil {
			return "", wErr
		}
		return "", cErr
	}
	if err := os.Rename(tmpPath, dest); err != nil {
		_ = os.Remove(tmpPath)
		return "", fmt.Errorf("commit %s: %w", dest, err)
	}
	return dest, nil
}

// A full reset can replace damaged JSON, but must reject unsafe destinations
// before either file changes. Ordinary updates use the same single-file writer.
func saveBothUnlocked(dir string, store *Store) (string, error) {
	if _, err := regularFile(filepath.Join(dir, Filename)); err != nil {
		return "", err
	}
	if _, err := savePracticeUnlocked(dir, store); err != nil {
		return "", err
	}
	return saveUnlocked(dir, store)
}

func Save(explicitStateDir string, store *Store) (string, error) {
	dir, err := ensureStateDir(explicitStateDir)
	if err != nil {
		return "", err
	}
	var outPath string
	err = withDirLock(dir, func() error {
		var sErr error
		outPath, sErr = saveBothUnlocked(dir, store)
		return sErr
	})
	return outPath, err
}

// withStore serializes import and any subsequent change with legacy writers.
// A nil action only imports existing inline attempts.
func withStore(explicitStateDir string, action func(string, *Store) (string, error)) (*Store, string, error) {
	dir, err := ensureStateDir(explicitStateDir)
	if err != nil {
		return nil, "", err
	}
	var store *Store
	var outPath string
	err = withDirLock(dir, func() error {
		var migrate bool
		var err error
		store, migrate, err = readStore(dir)
		if err != nil {
			return err
		}
		if migrate {
			if _, err := savePracticeUnlocked(dir, store); err != nil {
				return err
			}
		}
		if action != nil {
			outPath, err = action(dir, store)
		}
		return err
	})
	return store, outPath, err
}

func updateLocked(explicitStateDir string, mutate func(store *Store) error) (*Store, string, error) {
	return withStore(explicitStateDir, func(dir string, store *Store) (string, error) {
		if err := mutate(store); err != nil {
			return "", err
		}
		return saveUnlocked(dir, store)
	})
}

func (s *Store) EnsureCourse(slug string) *CourseProgress {
	if s.Courses == nil {
		s.Courses = make(map[string]*CourseProgress)
	}
	cp, ok := s.Courses[slug]
	if !ok || cp == nil {
		cp = &CourseProgress{
			Slug:  slug,
			Learn: LearnProgress{CompletedModules: []int{}},
			PartB: PartBProgress{VerifiedCases: []string{}},
			PartC: PartCProgress{CompletedChallenges: []string{}},
		}
		s.Courses[slug] = cp
	}
	return cp
}

func recomputeCertified(cp *CourseProgress) {
	cp.Certified = cp.Learn.Completed && cp.PartA.Passed && cp.PartB.Completed && cp.PartC.Completed
}

func nowUTC() string {
	return time.Now().UTC().Format(time.RFC3339)
}

func RecordLearnViewed(stateDir, slug string, moduleNum, totalModules int) (*CourseProgress, string, error) {
	var out *CourseProgress
	_, p, err := updateLocked(stateDir, func(store *Store) error {
		cp := store.EnsureCourse(slug)
		now := nowUTC()
		cp.Learn.LastModule = moduleNum
		cp.Learn.Completed = len(cp.Learn.CompletedModules) >= totalModules && totalModules > 0
		cp.Learn.UpdatedAt = now
		cp.UpdatedAt = now
		recomputeCertified(cp)
		cpCopy := *cp
		out = &cpCopy
		return nil
	})
	return out, p, err
}

func RecordLearnCompleted(stateDir, slug string, moduleNum, totalModules int) (*CourseProgress, string, error) {
	var out *CourseProgress
	_, p, err := updateLocked(stateDir, func(store *Store) error {
		cp := store.EnsureCourse(slug)
		now := nowUTC()
		cp.Learn.LastModule = moduleNum
		cp.Learn.CompletedModules = appendUniqueInt(cp.Learn.CompletedModules, moduleNum)
		cp.Learn.Completed = totalModules > 0 && len(cp.Learn.CompletedModules) >= totalModules
		cp.Learn.UpdatedAt = now
		cp.UpdatedAt = now
		recomputeCertified(cp)
		cpCopy := *cp
		out = &cpCopy
		return nil
	})
	return out, p, err
}

func ResetLearn(stateDir, slug string) (*CourseProgress, string, error) {
	var out *CourseProgress
	_, p, err := updateLocked(stateDir, func(store *Store) error {
		cp := store.EnsureCourse(slug)
		now := nowUTC()
		cp.Learn = LearnProgress{
			CompletedModules: []int{},
			UpdatedAt:        now,
		}
		cp.UpdatedAt = now
		recomputeCertified(cp)
		cpCopy := *cp
		out = &cpCopy
		return nil
	})
	return out, p, err
}

func ResetCourseOrAll(stateDir, slug string) (string, error) {
	trimmed := strings.TrimSpace(strings.ToLower(slug))
	if trimmed == "" {
		return Save(stateDir, newEmptyStore())
	}
	// A single-course reset must first load the other courses successfully.
	_, outPath, err := withStore(stateDir, func(dir string, st *Store) (string, error) {
		delete(st.Courses, trimmed)
		return saveBothUnlocked(dir, st)
	})
	return outPath, err
}

func RecordPartASubmission(stateDir, slug string, score, total int, passed bool) (*CourseProgress, string, error) {
	var out *CourseProgress
	_, p, err := updateLocked(stateDir, func(store *Store) error {
		cp := store.EnsureCourse(slug)
		now := nowUTC()
		cp.PartA.Attempts++
		cp.PartA.LastScore = score
		if score > cp.PartA.BestScore {
			cp.PartA.BestScore = score
		}
		cp.PartA.TotalQuestions = total
		if passed {
			if !cp.PartA.Passed {
				cp.PartA.PassedAt = now
			}
			cp.PartA.Passed = true
		}
		cp.PartA.UpdatedAt = now
		cp.UpdatedAt = now
		recomputeCertified(cp)
		cpCopy := *cp
		out = &cpCopy
		return nil
	})
	return out, p, err
}

func RecordPartBCaseVerified(stateDir, slug, caseID string, totalCases int) (*CourseProgress, string, error) {
	var out *CourseProgress
	_, p, err := updateLocked(stateDir, func(store *Store) error {
		cp := store.EnsureCourse(slug)
		now := nowUTC()
		cp.PartB.VerifiedCases = appendUniqueString(cp.PartB.VerifiedCases, strings.ToLower(strings.TrimSpace(caseID)))
		cp.PartB.Completed = totalCases > 0 && len(cp.PartB.VerifiedCases) >= totalCases
		cp.PartB.UpdatedAt = now
		cp.UpdatedAt = now
		recomputeCertified(cp)
		cpCopy := *cp
		out = &cpCopy
		return nil
	})
	return out, p, err
}

func RecordPartCCompleted(stateDir, slug string, challengeIDs []string, totalChallenges int) (*CourseProgress, string, error) {
	var out *CourseProgress
	_, p, err := updateLocked(stateDir, func(store *Store) error {
		cp := store.EnsureCourse(slug)
		now := nowUTC()
		for _, id := range challengeIDs {
			cp.PartC.CompletedChallenges = appendUniqueString(cp.PartC.CompletedChallenges, strings.ToLower(strings.TrimSpace(id)))
		}
		cp.PartC.Completed = totalChallenges > 0 && len(cp.PartC.CompletedChallenges) >= totalChallenges
		if cp.PartC.Completed && cp.PartC.CompletedAt == "" {
			cp.PartC.CompletedAt = now
		}
		cp.PartC.UpdatedAt = now
		cp.UpdatedAt = now
		recomputeCertified(cp)
		cpCopy := *cp
		out = &cpCopy
		return nil
	})
	return out, p, err
}

func appendUniqueInt(list []int, v int) []int {
	for _, x := range list {
		if x == v {
			return list
		}
	}
	out := append([]int(nil), list...)
	out = append(out, v)
	sort.Ints(out)
	return out
}

func appendUniqueString(list []string, v string) []string {
	if v == "" {
		return list
	}
	for _, x := range list {
		if x == v {
			return list
		}
	}
	out := append([]string(nil), list...)
	out = append(out, v)
	sort.Strings(out)
	return out
}
