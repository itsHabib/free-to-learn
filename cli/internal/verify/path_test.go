package verify

import "testing"

func TestNodePreloadPaths(t *testing.T) {
	for _, tc := range []struct{ source, want string }{
		{"/tmp/My Lab #1/guard.mjs", "file:///tmp/My%20Lab%20%231/guard.mjs"},
		{"C:/Users/Jo Smith/100%/guard.mjs", "file:///C:/Users/Jo%20Smith/100%25/guard.mjs"},
		{"//office/team folder/guard.mjs", "file://office/team%20folder/guard.mjs"},
	} {
		_, args, _, err := resolveRunnerCommand("node", "test.mjs", tc.source, "report.tap")
		if err != nil || args[0] != "--import="+tc.want {
			t.Errorf("import path %q: %v, %v", tc.source, args, err)
		}
	}
}
