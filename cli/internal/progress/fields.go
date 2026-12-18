package progress

import (
	"encoding/json"
	"slices"
	"strings"
)

// Keep unrecognized store and course fields when writing progress.json.
type extraFields map[string]json.RawMessage

func (extra *extraFields) read(data []byte, dest any, known ...string) error {
	if err := json.Unmarshal(data, dest); err != nil {
		return err
	}
	var fields extraFields
	if err := json.Unmarshal(data, &fields); err != nil {
		return err
	}
	for name := range fields {
		// encoding/json accepts case-insensitive field names on input.
		if slices.Contains(known, strings.ToLower(name)) {
			delete(fields, name)
		}
	}
	*extra = fields
	return nil
}

func (extra extraFields) write(value any) ([]byte, error) {
	data, err := json.Marshal(value)
	if err != nil || len(extra) == 0 {
		return data, err
	}
	var fields extraFields
	if err := json.Unmarshal(data, &fields); err != nil {
		return nil, err
	}
	for name, raw := range extra {
		if _, exists := fields[name]; !exists {
			fields[name] = raw
		}
	}
	return json.Marshal(fields)
}

type storeData Store
type courseData CourseProgress

func (s *Store) UnmarshalJSON(data []byte) error {
	return s.extra.read(data, (*storeData)(s), "schema_version", "updated_at", "courses")
}

func (s Store) MarshalJSON() ([]byte, error) {
	return s.extra.write(storeData(s))
}

func (c *CourseProgress) UnmarshalJSON(data []byte) error {
	return c.extra.read(data, (*courseData)(c), "slug", "practice", "learn", "part_a", "part_b", "part_c", "certified", "updated_at")
}

func (c CourseProgress) MarshalJSON() ([]byte, error) {
	// Inline practice is read only for migration. Older CLIs discard it.
	c.Practice = nil
	return c.extra.write(courseData(c))
}
