package play

import (
	"slices"
	"testing"
	"unsafe"
)

func TestConsoleInputRecords(t *testing.T) {
	if size := unsafe.Sizeof(consoleRecord{}); size != 20 {
		t.Fatalf("unexpected INPUT_RECORD size %d", size)
	}
	for _, tc := range []struct {
		record consoleRecord
		want   []KeyEvent
	}{
		{consoleRecord{kind: 1, down: 1, repeat: 1, char: 'Q'}, []KeyEvent{'q'}},
		{consoleRecord{kind: 1, down: 1, repeat: 1, char: 3}, []KeyEvent{KeyCtrlC}},
		{consoleRecord{kind: 1, down: 1, repeat: 2, virtualKey: 0x25}, []KeyEvent{KeyLeft, KeyLeft}},
		{consoleRecord{kind: 1, down: 1, repeat: 1, virtualKey: 0x26}, []KeyEvent{KeyUp}},
		{consoleRecord{kind: 1, down: 1, repeat: 1, virtualKey: 0x27}, []KeyEvent{KeyRight}},
		{consoleRecord{kind: 1, down: 1, repeat: 1, virtualKey: 0x28}, []KeyEvent{KeyDown}},
		{consoleRecord{kind: 1, repeat: 1, char: 'q'}, nil},
		{consoleRecord{kind: 4, repeat: 1, down: 1, char: 'q'}, nil},
	} {
		if got := ParseKeyEvents(tc.record.keyBytes()); !slices.Equal(got, tc.want) {
			t.Errorf("record %+v produced %v, expected %v", tc.record, got, tc.want)
		}
	}
}
