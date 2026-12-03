// Each rule is a small, runnable piece of the protocol or the fault lab.
// Cases use JSON values so they can be sent to an isolated browser worker.
export const rules = [
  {
    name: 'canConfirmWrite', signature: 'slot, commitIndex, lastApplied, requestedId, appliedId',
    prompt: 'The client gave its request a unique ID. Its write of 9 and C’s write of 6 can occupy the same slot at different times. commitIndex is the last safe slot. lastApplied is the last slot this machine has used. Return true when both numbers reach the requested slot and the ID applied there matches the waiting client’s ID.',
    starter: '// Compare the slot with both marks and check the request IDs.\nreturn false;',
    cases: [
      { args: [2, 1, 1, "save9", null], expected: false, why: 'A local slot beyond the commit mark is still pending.' },
      { args: [2, 2, 1, "save9", null], expected: false, why: 'The machine still has to apply the write before replying.' },
      { args: [2, 2, 2, "save9", "save6"], expected: false, why: 'The slot now holds the other request.' },
      { args: [2, 2, 2, "save6", "save6"], expected: true, why: 'The applied request matches this client.' },
      { args: [2, 5, 4, "save6", "save6"], expected: true, why: 'A later mark still covers an earlier slot.' }
    ]
  },
  {
    name: 'electionDeadline', signature: 'now, draw',
    prompt: 'Give each machine its own chance to go first. Return the next tick at which it can ask for votes. Wait 8 whole ticks plus 0 through 8 extra ticks. Split draw, a value from 0 up to but excluding 1, into nine equal bands. The first band adds zero.',
    starter: '// Math.floor rounds a number down to a whole tick.\nreturn now + 8;',
    cases: [
      { args: [10, 0], expected: 18, why: 'The shortest wait adds eight ticks.' },
      { args: [0, 0.49], expected: 12, why: 'The fifth band adds four extra ticks.' },
      { args: [20, 0.5], expected: 32, why: 'The deadline includes the starting tick.' },
      { args: [3, 0.999], expected: 19, why: 'The ninth band adds eight extra ticks.' }
    ]
  },
  {
    name: 'hasMajority', signature: 'voters, replies',
    prompt: 'Return true if more than half the listed voters replied. A repeated reply from one machine counts once. A reply from a machine outside the voting list contributes nothing.',
    starter: '// Try voters.filter(id => replies.includes(id)).\nreturn false;',
    cases: [
      { args: [['A', 'B', 'C', 'D', 'E'], ['A', 'B', 'B', 'Z']], expected: false, why: 'Only two distinct voters replied.' },
      { args: [['A', 'B', 'C', 'D'], ['A', 'B']], expected: false, why: 'Exactly half cannot win.' },
      { args: [['A', 'B', 'C', 'D'], ['A', 'B', 'D']], expected: true, why: 'Three of four is a majority.' },
      { args: [['X'], ['X']], expected: true, why: 'One of one is a majority.' }
    ]
  },
  {
    name: 'matchesPrevious', signature: 'terms, prevLogIndex, prevLogTerm',
    prompt: 'The receiver keeps the term of each slot in terms. Slot zero is a permanent starting mark with term zero. Before accepting a batch, return true if the sender names a slot that exists with the same term.',
    starter: '// terms[i] reads the term at slot i.\nreturn true;',
    cases: [
      { args: [[0, 1, 3], 2, 3], expected: true, why: 'Slot 2 exists with term 3.' },
      { args: [[0, 1, 3], 2, 2], expected: false, why: 'The slot exists but its term differs.' },
      { args: [[0, 1], 2, 2], expected: false, why: 'A short log lacks the required slot.' },
      { args: [[0], 0, 0], expected: true, why: 'The empty log can accept its first batch.' }
    ]
  },
  {
    name: 'advanceCommit', signature: 'entries, knownCommit, leaderTerm',
    prompt: 'Each entry gives its slot index, term and a Boolean named majority that says whether enough machines have confirmed it. Return the highest slot the leader can now mark committed. Keep the existing mark if no later current-term entry qualifies.',
    starter: '// Read each entry’s term, majority and index.\nreturn knownCommit;',
    cases: [
      { args: [[{ index: 2, term: 1, majority: true }], 1, 3], expected: 1, why: 'Counting copies of an earlier-term entry alone cannot advance the mark.' },
      { args: [[{ index: 2, term: 1, majority: true }, { index: 3, term: 3, majority: true }], 1, 3], expected: 3, why: 'A current-term majority commits its whole prefix.' },
      { args: [[{ index: 3, term: 3, majority: false }], 2, 3], expected: 2, why: 'A minority cannot advance the mark.' },
      { args: [[{ index: 1, term: 1, majority: true }], 4, 3], expected: 4, why: 'The mark can never move backward.' }
    ]
  },
  {
    name: 'routePacket', signature: 'now, due, linkUp, receiverAlive, discard',
    prompt: 'Build the decision for one message. Return "drop" if its link is cut, its receiver is stopped or the loss switch says discard. Otherwise return "wait" before the due tick and "deliver" once the due tick arrives.',
    starter: '// Test reachability and loss before checking the clock.\nreturn "wait";',
    cases: [
      { args: [2, 5, false, true, false], expected: 'drop', why: 'Cutting the link discards even a delayed packet.' },
      { args: [5, 5, true, false, false], expected: 'drop', why: 'A stopped receiver cannot process the packet.' },
      { args: [8, 4, true, true, true], expected: 'drop', why: 'The loss switch drops even a due packet.' },
      { args: [2, 5, true, true, false], expected: 'wait', why: 'The packet is in flight for three more ticks.' },
      { args: [5, 5, true, true, false], expected: 'deliver', why: 'A healthy link delivers at its due tick.' }
    ]
  },
  {
    name: 'snapshotAction', signature: 'applied, boundary, boundaryTerm, localTerm',
    prompt: 'A snapshot describes state through slot boundary. localTerm is the term already at that slot, or null if it is missing. Return "ignore" when the snapshot covers only applied work. For a newer snapshot return "keep suffix" on a matching boundary term or "discard suffix" otherwise.',
    starter: '// Decide whether to install before checking the boundary.\nreturn "ignore";',
    cases: [
      { args: [8, 6, 3, 3], expected: 'ignore', why: 'Going backward would discard newer applied state.' },
      { args: [5, 5, 2, 2], expected: 'ignore', why: 'A repeated snapshot would add nothing.' },
      { args: [1, 5, 2, 2], expected: 'keep suffix', why: 'A matching boundary makes the later log usable.' },
      { args: [1, 5, 2, 4], expected: 'discard suffix', why: 'A different boundary term makes the suffix incompatible.' },
      { args: [1, 5, 2, null], expected: 'discard suffix', why: 'An absent boundary cannot anchor a local suffix.' }
    ]
  },
  {
    name: 'jointMajority', signature: 'oldVoters, newVoters, replies',
    prompt: 'Return true only if the replies contain a majority of each voting list. A machine on both lists contributes to each. Count its reply once per list, even after a retry. The voting lists themselves contain distinct names.',
    starter: '// Define a majority check, then apply it to each list.\nreturn false;',
    cases: [
      { args: [['A', 'B', 'C'], ['C', 'D', 'E'], ['A', 'B', 'D']], expected: false, why: 'Only D answered from the new list.' },
      { args: [['A', 'B', 'C'], ['C', 'D', 'E'], ['B', 'D', 'E']], expected: false, why: 'Only B answered from the old list.' },
      { args: [['A', 'B', 'C'], ['C', 'D', 'E'], ['A', 'C', 'D']], expected: true, why: 'A and C form one majority, C and D form the other.' },
      { args: [['A', 'B', 'C'], ['C', 'D', 'E'], ['A', 'C', 'C']], expected: false, why: 'A duplicate from C cannot stand in for another new voter.' }
    ]
  },
  {
    name: 'repairVerified', signature: 'events, finalValues',
    prompt: 'A recovery drill requires the new write to commit across the working side before the cut heals. events lists "commit Y=1", "heal" and other observations in time order. finalValues gives one {X,Y} record per machine. Return true only for the required order and five final copies of X=4, Y=1.',
    starter: '// Find the first matching events. indexOf returns -1 if absent.\nreturn false;',
    cases: [
      { args: [['restart', 'commit Y=1', 'heal'], Array.from({ length: 5 }, () => ({ X: 4, Y: 1 }))], expected: true, why: 'Service resumed during the cut, then every copy converged.' },
      { args: [['heal', 'commit Y=1'], Array.from({ length: 5 }, () => ({ X: 4, Y: 1 }))], expected: false, why: 'Healing first misses the required availability test.' },
      { args: [['commit Y=1', 'heal'], [{ X: 4, Y: 1 }]], expected: false, why: 'One good machine cannot establish five-way convergence.' },
      { args: [['restart', 'heal'], Array.from({ length: 5 }, () => ({ X: 4, Y: 1 }))], expected: false, why: 'The trace must contain a commit before healing.' },
      { args: [['commit Y=1', 'heal'], [...Array.from({ length: 4 }, () => ({ X: 4, Y: 1 })), { X: 7, Y: 1 }]], expected: false, why: 'The fifth machine still has the unconfirmed booking.' }
    ]
  }
];

// The learner's body receives case inputs only. Compare returned values in the
// page, outside the worker. A runaway loop cannot block navigation or playback.
export async function checkRule(rule, body) {
  const workerSource = `
    self.onmessage = ({data, ports}) => {
      const reply = ports[0].postMessage.bind(ports[0]);
      try {
        const fn = new Function(data.signature, '"use strict";\\n' + data.body);
        for (const args of data.inputs) {
          const value = fn(...args);
          let result = null;
          if (typeof value === 'boolean' || typeof value === 'number') result = value;
          if (typeof value === 'string') result = value.slice(0, 120);
          reply({value: result});
        }
      } catch (error) {
        reply({error: String(error && error.message || error).slice(0, 160)});
      }
    };
  `;
  let worker;
  let url;
  let channel;
  let timeout;
  try {
    url = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }));
    worker = new Worker(url);
    channel = new MessageChannel();
    return await new Promise(resolve => {
      let index = 0;
      timeout = setTimeout(() => resolve({ passed: false, report: 'Execution timed out. Check that each loop stops.' }), 1500);
      worker.onerror = event => {
        event.preventDefault();
        resolve({ passed: false, report: 'The rule could not run. ' + (event.message || 'Check the browser’s worker permissions.') });
      };
      channel.port1.onmessage = ({ data }) => {
        const c = rule.cases[index];
        if (data.error) {
          resolve({ passed: false, report: 'Case ' + (index + 1) + ' could not run. ' + data.error });
          return;
        }
        if (!Object.is(c.expected, data.value)) {
          resolve({ passed: false, report: 'Case ' + (index + 1) + ' with ' + JSON.stringify(c.args) +
            ' expected ' + JSON.stringify(c.expected) + ' and got ' + JSON.stringify(data.value) + '. ' + c.why });
          return;
        }
        if (++index === rule.cases.length) {
          resolve({ passed: true, report: 'Passed all ' + index + ' cases for ' + rule.name + '.' });
        }
      };
      worker.postMessage({ signature: rule.signature, body, inputs: rule.cases.map(c => c.args) }, [channel.port2]);
    });
  } catch (error) {
    return { passed: false, report: 'The browser could not start the rule runner. ' + error.message };
  } finally {
    clearTimeout(timeout);
    channel?.port1.close();
    worker?.terminate();
    if (url) URL.revokeObjectURL(url);
  }
}
