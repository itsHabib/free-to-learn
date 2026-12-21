package examples

import (
	"strings"
	"testing"
	"testing/fstest"

	"github.com/itsHabib/free-to-learn/cli"
)

func TestSearchByTask(t *testing.T) {
	for query, want := range map[string]string{
		"interrupted animation":                        "radio-dial",
		"3D hidden label":                              "orrery",
		"focus after deletion":                         "cocoa-focus",
		"dropdown lost focus":                          "cocoa-focus",
		"game missed jump":                             "lantern-hop",
		"light glossy material":                        "glaze-light",
		"key fill light":                               "toy-bot",
		"orbit camera pivot":                           "velvet-orbit",
		"frame rate damping":                           "night-tram",
		"short turn compass":                           "relay-lights",
		"animation jump":                               "radio-dial",
		"sort song":                                    "setlist",
		"tab indicators":                               "radio-dial",
		"click turns into drag":                        "sticker-shift",
		"zoom drifts away from cursor":                 "reef-lens",
		"chart missing values":                         "rain-ledger",
		"i keep missing coins when i run fast":         "star-skip",
		"my camera lags behind when i turn":            "night-tram",
		"how do i make my tabs feel smoother":          "radio-dial",
		"my guy won’t jump when i mash space":          "lantern-hop",
		"my arrow spins in circles":                    "relay-lights",
		"soft shadows":                                 "clay-shadow",
		"camera feels jerky when following the player": "night-tram",
		"jerky camera":                                 "night-tram",
		"same speed at 30fps and 60fps":                "night-tram",
		"switch tabs mid slide":                        "radio-dial",
		"one agent overwrote another":                  "branch-posters",
		"my app looks generic":                         "moonrise",
		"visual hierarchy":                             "moonrise",
		"better visuals":                               "moonrise",
		"tapping twice":                                "radio-dial",
		"agent handoff":                                "branch-posters",
		"page is cluttered":                            "moonrise",
		"too fast at 120hz":                            "night-tram",
		"my tooltip gets cut off":                      "switchback",
		"objects pop in and out":                       "clocktower",
		"my character is a black silhouette":           "toy-bot",
	} {
		hits, err := Search(ftl.Assets, query)
		if err != nil || len(hits) == 0 || hits[0].ID != want {
			t.Errorf("%q: want %s first, got %+v (%v)", query, want, hits, err)
		}
	}
}

func TestEditRequiresOneExactMatchPerStep(t *testing.T) {
	assets := fstest.MapFS{
		"examples/demo/code.js":  {Data: []byte("line\r\naaa")},
		"examples/demo/file.png": {Data: []byte("aaa")},
	}
	item := Example{Summary: Summary{ID: "demo"}, Files: []string{"code.js", "file.png"}}
	for _, edit := range [][][]string{
		nil, {{"code.js", "aaa"}}, {{"code.js", "", "x"}}, {{"code.js", "stale", "x"}},
		{{"code.js", "aa", "x"}}, {{"unlisted", "aaa", "x"}}, {{"file.png", "aaa", "x"}},
		{{"code.js", "aaa", "fixed"}, {"code.js", "aaa", "x"}},
	} {
		item.Edit = edit
		if _, err := item.WithEdit(assets); err == nil {
			t.Errorf("accepted invalid edit %q", edit)
		}
	}
	item.Edit = [][]string{{"code.js", "aaa", "fixed"}, {"code.js", "fixed", "done"}}
	edited, err := item.WithEdit(assets)
	if err != nil {
		t.Fatal(err)
	}
	for _, v := range []struct {
		e    Example
		want string
	}{{edited, "done"}, {item, "aaa"}} {
		text, err := v.e.Text(assets, "code.js")
		if err != nil || text.Content != "line\r\n"+v.want {
			t.Fatalf("got %q (%v)", text.Content, err)
		}
	}
}

func TestEmbeddedEntryPoints(t *testing.T) {
	all, err := Search(ftl.Assets, "")
	if err != nil || len(all) == 0 {
		t.Fatalf("list examples: %v", err)
	}
	for _, hit := range all {
		t.Run(hit.ID, func(t *testing.T) {
			item, err := Get(ftl.Assets, hit.ID)
			if err != nil {
				t.Fatal(err)
			}
			for _, name := range item.Files {
				if _, err := item.read(ftl.Assets, name); err != nil {
					t.Error(err)
				}
			}
			for _, name := range []string{item.Entry, item.Starting, strings.TrimPrefix(item.Check, "node ")} {
				if name != "" {
					if _, err := item.Text(ftl.Assets, name); err != nil {
						t.Error(err)
					}
				}
			}
			if len(item.Edit) > 0 {
				if _, err := item.WithEdit(ftl.Assets); err != nil {
					t.Error(err)
				}
			}
		})
	}
}
