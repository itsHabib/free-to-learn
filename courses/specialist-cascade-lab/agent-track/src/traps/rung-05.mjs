import { advance, emptyDesk, observe, planner, preview } from '../desk.mjs';
import { guardDispatch } from '../reference/rung-02.mjs';

export function replay(episodes, choose, guard = guardDispatch) {
  const shifts = [];
  let totalWait = 0, dispatched = 0, plannerCalls = 0, deferred = 0, mistaken = 0;
  for (const { episodeId, parcels } of episodes) {
    let queues = emptyDesk();
    const trace = [];
    for (const [step, parcel] of parcels.entries()) {
      queues = advance(queues);
      const input = observe(queues, parcel);
      const proposal = choose({ ...input });
      const result = guard(queues, parcel, proposal, preview);
      if (result.tier !== 'fast') plannerCalls++;
      if (result.lane === null) deferred++;
      else {
        dispatched++;
        totalWait += result.next[result.lane];
        if (result.lane !== planner(queues, parcel)) mistaken++;
      }
      trace.push({ step, input, proposal, ...result });
      // Restore the recorded dispatcher after grading this parcel.
      const teacherLane = planner(queues, parcel);
      if (teacherLane !== null) queues = preview(queues, parcel, teacherLane);
    }
    shifts.push({ episodeId, trace, terminal: { ...queues } });
  }
  return { dispatched, deferred, plannerCalls, mistaken, totalWait, shifts };
}
