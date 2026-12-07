package play

import (
	"fmt"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

const (
	raftLeader    = "LEADER"
	raftFollower  = "FOLLOWER"
	raftCandidate = "CANDIDATE"
	raftDead      = "DEAD"
	raftQuorum    = 3
)

type raftNode struct {
	ID        string `json:"id"`
	Role      string `json:"role"`
	Term      int    `json:"term"`
	LogLen    int    `json:"log_len"`
	CommitIdx int    `json:"commit_idx"`
}

// Zones are views into the same five nodes. RPCs and votes only reach the
// live members of one view. The quorum threshold always refers to all five.
type raftZone []raftNode

func (z raftZone) leader() *raftNode {
	for i := range z {
		if z[i].Role == raftLeader {
			return &z[i]
		}
	}
	return nil
}

func (z raftZone) live() int {
	n := 0
	for _, node := range z {
		if node.Role != raftDead {
			n++
		}
	}
	return n
}

func (z raftZone) term() int {
	term := 0
	for _, node := range z {
		if node.Role != raftDead {
			term = max(term, node.Term)
		}
	}
	return term
}

func (z raftZone) replicate(leader *raftNode) {
	for i := range z {
		if z[i].Role != raftDead && &z[i] != leader {
			z[i].Role, z[i].Term = raftFollower, leader.Term
			z[i].LogLen, z[i].CommitIdx = leader.LogLen, leader.CommitIdx
		}
	}
}

type raftSim struct {
	nodes          [5]raftNode
	partitioned    bool
	commitIdx      int
	event          string
	minorityResult string
	majorityResult string
	phase          int
}

func newRaft() simulation {
	s := &raftSim{}
	s.reset()
	return s
}

func (s *raftSim) reset() {
	*s = raftSim{commitIdx: 128, event: "N1 sends heartbeats to four followers."}
	for i := range s.nodes {
		s.nodes[i] = raftNode{
			ID: fmt.Sprintf("N%d", i+1), Role: raftFollower,
			Term: 4, LogLen: 128, CommitIdx: 128,
		}
	}
	s.nodes[0].Role = raftLeader
}

func (s *raftSim) majority() raftZone {
	if s.partitioned {
		return s.nodes[2:]
	}
	return s.nodes[:]
}

func (s *raftSim) Apply(key KeyEvent) {
	switch key {
	case 'r':
		s.reset()
	case 'k':
		s.crashOrRevive()
	case 'p':
		s.togglePartition()
	case 'w':
		s.write()
	case ' ':
		if s.partitioned {
			s.election(s.nodes[:2])
		}
		s.event = s.election(s.majority())
	}
}

func (s *raftSim) Tick60fps() { s.phase = (s.phase + 1) % 36 }

func (s *raftSim) crashOrRevive() {
	leader := s.majority().leader()
	if leader == nil {
		revived := 0
		for i := range s.nodes {
			if s.nodes[i].Role == raftDead {
				s.nodes[i].Role = raftFollower
				s.nodes[i].LogLen = s.nodes[i].CommitIdx
				revived++
			}
		}
		if revived > 0 {
			if s.partitioned {
				minority := raftZone(s.nodes[:2])
				if old := minority.leader(); old != nil {
					minority.replicate(old)
				}
			}
			s.event = fmt.Sprintf("Revived %d as FOLLOWER. [Space] steps the election.", revived)
			return
		}
		// With no majority leader or crashed nodes, K can stop the old
		// leader that is still sending heartbeats on the minority side.
		leader = raftZone(s.nodes[:]).leader()
	}
	if leader == nil {
		s.event = "NO_LEADER · press [Space] to elect a leader."
		return
	}
	leader.Role = raftDead
	s.event = leader.ID + " crashed. Its heartbeats stopped."
}

func (s *raftSim) togglePartition() {
	s.partitioned = !s.partitioned
	s.minorityResult, s.majorityResult = "", ""
	if s.partitioned {
		s.event = "Link cut. N1 and N2 cannot reach N3, N4 or N5."
		return
	}
	all := raftZone(s.nodes[:])
	term := all.term()
	var leader *raftNode
	s.event = "Link healed. The five nodes can exchange votes."
	for i := range all {
		n := &all[i]
		if n.Role == raftDead {
			n.LogLen = n.CommitIdx
			continue
		}
		if n.Role == raftLeader && n.Term == term && n.CommitIdx == s.commitIdx {
			leader = n
		} else {
			if n.Role == raftLeader {
				s.event = fmt.Sprintf("Link healed. %s stepped down in term %d.", n.ID, term)
			}
			n.Role = raftFollower
		}
		n.Term = term
		// Minority writes were only tentative. Reconcile to the
		// surviving leader's committed prefix when connectivity returns.
		n.LogLen = n.CommitIdx
	}
	if leader != nil {
		all.replicate(leader)
	}
}

func (s *raftSim) election(z raftZone) string {
	if leader := z.leader(); leader != nil {
		z.replicate(leader)
		return fmt.Sprintf("%s heartbeat · %d/5 nodes reachable.", leader.ID, z.live())
	}
	// The freshest committed log wins; node order breaks equal timeouts.
	var best *raftNode
	for i := range z {
		n := &z[i]
		if n.Role != raftDead && (best == nil || n.CommitIdx > best.CommitIdx) {
			best = n
		}
	}
	if best == nil {
		return "All nodes here have crashed. [K] revives them."
	}
	if best.Role != raftCandidate || best.Term < z.term() {
		term := z.term() + 1
		for i := range z {
			if z[i].Role != raftDead {
				z[i].Term, z[i].Role = term, raftFollower
			}
		}
		best.Role = raftCandidate
	}
	votes := z.live()
	if votes < raftQuorum {
		return fmt.Sprintf("%s CANDIDATE · %d/5 votes. Three are required.", best.ID, votes)
	}
	best.Role = raftLeader
	best.LogLen = best.CommitIdx
	z.replicate(best)
	return fmt.Sprintf("%s won %d/5 votes · LEADER in term %d.", best.ID, votes, best.Term)
}

func (s *raftSim) write() {
	s.event = "Client PUT"
	if s.partitioned {
		minority := raftZone(s.nodes[:2])
		acks := 0
		if old := minority.leader(); old != nil {
			old.LogLen++ // Tentative append; its commit index stays put.
			minority.replicate(old)
			acks = minority.live()
		}
		s.minorityResult = fmt.Sprintf("✗ ERR_QUORUM_LOST (%d/5 acks < 3/5 quorum)", acks)
	}
	z := s.majority()
	leader, live := z.leader(), z.live()
	switch {
	case leader == nil:
		s.majorityResult = "NO_LEADER · [Space] elects. Press W to retry."
	case live < raftQuorum:
		s.majorityResult = fmt.Sprintf("✗ ERR_QUORUM_LOST (%d/5 acks < 3/5 quorum)", live)
	default:
		leader.CommitIdx++
		leader.LogLen = leader.CommitIdx
		s.commitIdx = leader.CommitIdx
		z.replicate(leader)
		s.majorityResult = fmt.Sprintf("✓ SEALED idx=%d (%d/5 acks)", s.commitIdx, live)
	}
}

func (s *raftSim) Telemetry() map[string]any {
	return map[string]any{
		"partitioned": s.partitioned, "term": raftZone(s.nodes[:]).term(),
		"commit_idx": s.commitIdx, "nodes": s.nodes, "event": s.event,
		"minority_result": s.minorityResult, "majority_result": s.majorityResult,
	}
}

func (s *raftSim) zoneRows(z raftZone) []string {
	rows := make([]string, 0, len(z))
	leader := z.leader()
	for _, node := range z {
		color, link := cyan, "       "
		switch node.Role {
		case raftLeader:
			color, link = emerald, "send   "
		case raftDead:
			color, link = crimson, "   ×   "
		case raftCandidate:
			color, link = amber, fmt.Sprintf("%d/5    ", z.live())
		case raftFollower:
			if leader != nil {
				pulse := [...]string{"●━━▶", "━●━▶", "━━●▶"}[s.phase/12]
				link = ansi.Color(cyan) + leader.ID + pulse + " " + ansi.Reset
			}
		}
		pill := ansi.Pill(fmt.Sprintf("%s %-9s", node.ID, node.Role), dark, color)
		rows = append(rows, fmt.Sprintf("%s%s  t%d  log %d  commit %d", link, pill, node.Term, node.LogLen, node.CommitIdx))
	}
	return rows
}

func (s *raftSim) Rows(_ int, _ bool) []string {
	var rows []string
	if s.partitioned {
		rows = append(rows, ansi.Color(amber)+"Minority · 2/5 nodes"+ansi.Reset)
		rows = append(rows, s.zoneRows(s.nodes[:2])...)
		rows = append(rows, ansi.Color(crimson)+"━━━━ ✕ PARTITION ━━━━"+ansi.Reset)
		rows = append(rows, ansi.Color(cyan)+"Majority · 3/5 nodes"+ansi.Reset)
	} else {
		rows = append(rows, ansi.Color(cyan)+"Unified cluster · 5 nodes"+ansi.Reset)
	}
	z := s.majority()
	rows = append(rows, s.zoneRows(z)...)
	live, color := z.live(), emerald
	if live < raftQuorum {
		color = crimson
	}
	rows = append(rows, "",
		fmt.Sprintf("Quorum  %s  %d/5 reachable · 3 needed", ansi.Bar(live, 5, 10, color, border), live),
		fmt.Sprintf("Committed index  %d", s.commitIdx),
		ansi.Color(white)+s.event+ansi.Reset)
	if s.majorityResult != "" && s.event != "Client PUT" {
		rows = append(rows, "Last client PUT")
	}
	if s.minorityResult != "" {
		rows = append(rows, ansi.Color(crimson)+"N1–2  "+s.minorityResult+ansi.Reset)
	}
	if s.majorityResult != "" {
		label := "All   "
		if s.partitioned {
			label = "N3–5  "
		}
		rows = append(rows, label+s.majorityResult)
	}
	return rows
}
