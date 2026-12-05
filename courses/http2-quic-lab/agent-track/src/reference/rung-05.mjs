// Review an already recorded server-side handover. Aliases stand for paths, IDs and
// opaque challenge values. All records describe one preauthenticated event or decision.
export function reviewHandover(connection, original, records) {
  const paths = new Map();
  const pathFor = name => {
    if (!paths.has(name)) paths.set(name, { received: 0, sent: 0, probe: null, newest: -1 });
    return paths.get(name);
  };
  let active = original;
  let newest = -1;
  const snapshots = [];

  for (const event of records) {
    const path = pathFor(event.path);
    let accepted = false;
    if (event.connection === connection) {
      switch (event.kind) {
        case 'arrive':
          path.received += event.bytes;
          path.newest = Math.max(path.newest, event.number);
          newest = Math.max(newest, event.number);
          accepted = true;
          break;
        case 'challenge':
        case 'spend':
          accepted = event.path === active || path.sent + event.bytes <= 3 * path.received;
          if (accepted) {
            path.sent += event.bytes;
            if (event.kind === 'challenge') path.probe = event.tag;
          }
          break;
        case 'response':
          accepted = path.probe !== null && path.probe === event.tag && path.newest === newest;
          if (accepted) {
            active = event.path;
            path.probe = null;
          }
          break;
        default: throw new RangeError('unknown trace record');
      }
    }
    snapshots.push({ active, accepted, received: path.received, sent: path.sent });
  }
  return snapshots;
}
