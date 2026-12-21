package ansi

import (
	"os"
	"syscall"
	"unsafe"
)

var (
	kernel      = syscall.NewLazyDLL("kernel32.dll")
	consoleInfo = kernel.NewProc("GetConsoleScreenBufferInfo")
	setMode     = kernel.NewProc("SetConsoleMode")
)

func TermSize(f *os.File) (cols, rows int) {
	// CONSOLE_SCREEN_BUFFER_INFO contains the visible window as an inclusive rectangle.
	var info struct {
		size, cursor             [2]int16
		attributes               uint16
		left, top, right, bottom int16
		maxSize                  [2]int16
	}
	if f != nil {
		ok, _, _ := consoleInfo.Call(f.Fd(), uintptr(unsafe.Pointer(&info)))
		if ok != 0 {
			return int(info.right-info.left) + 1, int(info.bottom-info.top) + 1
		}
	}
	return 116, 34
}

func mode(fd uintptr, on, off uint32) (func(), error) {
	var orig uint32
	if err := syscall.GetConsoleMode(syscall.Handle(fd), &orig); err != nil {
		return nil, err
	}
	if ok, _, err := setMode.Call(fd, uintptr((orig|on)&^off)); ok == 0 {
		return nil, err
	}
	return func() { setMode.Call(fd, uintptr(orig)) }, nil
}

func MakeRaw(fd int) (func(), error) {
	// ENABLE_EXTENDED_FLAGS lets us disable quick edit. Pass Ctrl+C and
	// individual keys to the foreground session without line buffering or echo.
	const extended, processed, line, echo, quickEdit = 0x80, 1, 2, 4, 0x40
	return mode(uintptr(fd), extended, processed|line|echo|quickEdit)
}

// EnableVT enables ANSI cursor movement and color for this session.
func EnableVT(f *os.File) (func(), error) {
	const processed, virtualTerminal = 1, 4
	return mode(f.Fd(), processed|virtualTerminal, 0)
}
