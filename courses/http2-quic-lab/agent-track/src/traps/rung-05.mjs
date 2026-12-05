import { reviewHandover as review } from '../reference/rung-05.mjs';

// A mistaken report labels the connection's latest observed address as its active path.
// Only the report changes. There is no transport or packet sender in this exercise.
export function reviewHandover(connection, original, records) {
  let reportedPath = original;
  return review(connection, original, records).map((entry, index) => {
    const record = records[index];
    if (record.connection === connection && record.kind === 'arrive') reportedPath = record.path;
    // The report's reviewer also compares one proposed spend with the whole allowance,
    // forgetting earlier spending. The reference decision and its counters stay intact.
    const perRecordApproval = record.connection === connection && record.kind === 'spend'
      && record.bytes <= 3 * entry.received;
    return { ...entry, active: reportedPath, accepted: entry.accepted || perRecordApproval };
  });
}
