// Package studio connects installed browser lessons to the local ftl terminal.
package studio

// The four standalone labs keep their origins. The combined school uses
// one origin so a learner can start at any chapter and find their notes.
var ports = map[string]int{
	"ocean": 42870, "workshop": 42871, "replay-booth": 42872, "living-coast": 42873,
	"school": 42874,
}
var schoolPages = map[string]string{
	"school":           "index.html",
	"library":          "library/index.html",
	"examples":         "examples/index.html",
	"agent-team":       "Start.html",
	"git":              "Start.html#git",
	"jobs":             "Start.html#jobs",
	"soundcheck":       "Start.html#dispatch",
	"spotlight":        "follow-spot/index.html",
	"midnight":         "midnight/index.html",
	"cinema":           "cinema/index.html",
	"parade":           "parade/index.html",
	"updraft":          "updraft/index.html",
	"interface-studio": "interface-studio/index.html",
	"ocean":            "labs/ocean/index.html",
	"workshop":         "labs/workshop/index.html",
	"post":             "labs/workshop/post/index.html",
	"dispatch":         "labs/workshop/dispatch/index.html",
	"replay-booth":     "labs/replay-booth/index.html",
	"reply":            "labs/replay-booth/reply/index.html",
	"living-coast":     "labs/living-coast/index.html",
	"algo":             "algo/index.html",
	"kids":             "algo/kids/index.html",
	"river":            "algo/river/index.html",
	"arena":            "algo/arena/index.html",
	"algo-thinking":    "algo/thinking/index.html",
}

func IsLab(name string) bool {
	_, ok := schoolPages[name]
	return ok
}

// PreviousLab identifies a lab that had its own local browser origin.
func PreviousLab(name string) bool {
	_, ok := ports[name]
	return ok && name != "school"
}
