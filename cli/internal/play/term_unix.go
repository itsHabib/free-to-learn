//go:build darwin || linux

package play

import (
	"bytes"
	"fmt"
	"io"
	"os"
	"runtime"
	"strings"
	"syscall"
	"time"
	"unsafe"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

func isTerminal(w io.Writer) bool {
	if !ansi.IsTTY(w) {
		return false
	}
	f := w.(*os.File)
	conn, err := f.SyscallConn()
	if err != nil {
		return false
	}
	var errno syscall.Errno
	err = conn.Control(func(fd uintptr) {
		var size [4]uint16
		_, _, errno = syscall.Syscall(syscall.SYS_IOCTL, fd, syscall.TIOCGWINSZ, uintptr(unsafe.Pointer(&size)))
	})
	return err == nil && errno == 0
}

// poll(2) reports input and hangups on a raw tty or pipe without changing its
// flags. A short timeout lets cancellation join the reader before Run returns.
// Linux arm64 provides ppoll(2) in place of poll(2).
func pollInput(fd uintptr) (ready uintptr, supported bool, errno syscall.Errno) {
	p := struct {
		fd      int32
		events  int16
		revents int16
	}{fd: int32(fd), events: 1} // POLLIN
	const timeoutMS = 8
	switch {
	case runtime.GOOS == "darwin":
		const sysPoll = 230
		ready, _, errno = syscall.Syscall(sysPoll, uintptr(unsafe.Pointer(&p)), 1, timeoutMS)
		return ready, true, errno
	case runtime.GOOS == "linux" && runtime.GOARCH == "amd64":
		const sysPoll = 7
		ready, _, errno = syscall.Syscall(sysPoll, uintptr(unsafe.Pointer(&p)), 1, timeoutMS)
		return ready, true, errno
	case runtime.GOOS == "linux" && runtime.GOARCH == "arm64":
		const sysPPoll = 73
		timeout := syscall.NsecToTimespec(timeoutMS * time.Millisecond.Nanoseconds())
		ready, _, errno = syscall.Syscall6(sysPPoll, uintptr(unsafe.Pointer(&p)), 1, uintptr(unsafe.Pointer(&timeout)), 0, 0, 0)
		return ready, true, errno
	default:
		return 0, false, 0
	}
}

// Reopen the output tty so deadlines and O_NONBLOCK belong to this session.
// If reopening fails (e.g. EACCES after `su`), fall back to the inherited *os.File.
func openPlayOutput(f *os.File) (out *os.File, owned bool, err error) {
	original, err := f.Stat()
	if err != nil {
		return f, false, nil
	}
	path := f.Name()
	namedSlave := strings.HasPrefix(path, "/dev/ttys") || strings.HasPrefix(path, "/dev/pts/")
	info, err := os.Lstat(path)
	if !namedSlave || err != nil || !os.SameFile(info, original) {
		conn, cerr := f.SyscallConn()
		if cerr != nil {
			return f, false, nil
		}
		var pathErr syscall.Errno
		cerr = conn.Control(func(fd uintptr) {
			if runtime.GOOS == "darwin" {
				var buf [1024]byte
				_, _, pathErr = syscall.Syscall(syscall.SYS_FCNTL, fd, 50, uintptr(unsafe.Pointer(&buf[0])))
				name, _, _ := bytes.Cut(buf[:], []byte{0})
				path = string(name)
				return
			}
			path = fmt.Sprintf("/proc/self/fd/%d", fd)
		})
		if cerr != nil || pathErr != 0 {
			return f, false, nil
		}
	}
	reopened, oerr := os.OpenFile(path, os.O_WRONLY|syscall.O_NONBLOCK|syscall.O_NOCTTY, 0)
	if oerr != nil {
		return f, false, nil
	}
	info, serr := reopened.Stat()
	if serr != nil || !os.SameFile(info, original) {
		reopened.Close()
		return f, false, nil
	}
	if derr := reopened.SetWriteDeadline(time.Time{}); derr != nil {
		reopened.Close()
		return f, false, nil
	}
	return reopened, true, nil
}
