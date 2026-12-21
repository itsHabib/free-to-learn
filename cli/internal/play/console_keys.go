package play

import "bytes"

// The Windows console produces records. Decode them independently of the OS
// call so the same keyboard mapping can be tested on all build platforms.
// INPUT_RECORD with the KEY_EVENT_RECORD union member. Other event types
// (focus, mouse, window resize) can signal the console but have no key bytes.
type consoleRecord struct {
	kind, _                        uint16
	down                           int32
	repeat, virtualKey, scan, char uint16
	flags                          uint32
}

func (r consoleRecord) keyBytes() []byte {
	if r.kind != 1 || r.down == 0 {
		return nil
	}
	var key []byte
	switch {
	case r.virtualKey >= 0x25 && r.virtualKey <= 0x28: // Left, Up, Right, Down
		key = []byte{0x1b, '[', "DACB"[r.virtualKey-0x25]}
	case r.char > 0 && r.char < 128:
		key = []byte{byte(r.char)}
	default:
		return nil
	}
	return bytes.Repeat(key, min(32, int(r.repeat)))
}
