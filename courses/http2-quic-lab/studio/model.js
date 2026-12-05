// Each snapshot uses steps of equal size within its own experiment.
import { interleave, tcpDeliver, quicDeliver, handshakeRtts, zeroRttGuard, migrate } from '../net-transport.js';

export const experiments = [
  {
    title: 'Turn-Taking Pieces', heading: 'Can the headline beat the photo?',
    opening: 'Your phone needs a four-piece photo and a one-piece headline.',
    story: "The website's computer (the server) starts with the photo. It sends labeled pieces called frames, taking turns (interleaving) between the two files.",
    question: 'After two sends, what can the browser show?',
    answers: ['The photo', 'The headline', 'Neither file'], correct: 1,
    reason: 'The second turn belongs to the headline. Its only piece completes it while the photo still needs three.',
    code: ['send = take_turns', 'send = finish_file'], rule: 'Send order', modes: ['Take turns', 'Finish each file'], unit: 'Pieces sent', max: 5, target: 2,
    labels: ['Photo', 'Headline'], sizes: [4, 1], caption: 'Each tile is one piece. Here the browser shows a file when all its pieces arrive.'
  },
  {
    title: 'One-Pipe Jam', heading: 'The headline arrived. Can you read it?',
    story: 'A packet carries a piece of a file. A photo packet goes missing. The headline and map arrive next. One shared pipe, called TCP, passes the pieces to your browser in send order.',
    question: 'Before the missing packet returns, which files can the browser use?',
    answers: ['Headline and map', 'All three files', 'None yet'], correct: 2,
    reason: 'TCP holds even the complete headline and map behind the missing photo bytes. The browser sees the waiting bytes only when the gap closes.',
    code: ['queue = connection', 'queue = file'], rule: 'Delivery order', modes: ['One queue for all files', 'One queue per file'], unit: 'Arrival events', max: 4, target: 3,
    labels: ['Photo', 'Headline', 'Map'], sizes: [1, 1, 1], caption: 'One tile stands for one file packet.'
  },
  {
    title: 'Separate Lanes', heading: 'One packet is late. Who has to wait?',
    story: 'A photo piece goes missing. The headline and map arrive. A simpler pipe called UDP delivers packets as they arrive. QUIC reads the label on each piece to put it in the right place in its own file.',
    question: 'Before the photo packet returns, which files can the browser use?',
    answers: ['Headline and map', 'Just the first file', 'None yet'], correct: 0,
    reason: 'QUIC can deliver the complete headline and map. Only the photo has a gap in its own byte sequence.',
    code: ['queue = file', 'queue = connection'], rule: 'Delivery order', modes: ['One queue per file', 'One queue for all files'], unit: 'Arrival events', max: 4, target: 3,
    labels: ['Photo', 'Headline', 'Map'], sizes: [1, 1, 1], caption: 'One tile stands for one file packet.'
  },
  {
    title: 'Faster Greeting & Ticket', heading: 'How soon can you ask for the page?',
    story: 'Your phone wants a homepage. A round trip is a message to the website’s computer (the server) and a reply back. TCP greets the server, then exchanges secret keys for privacy. QUIC combines both. Can it finish in one trip? Could a ticket from that visit let you skip the wait next time?',
    question: 'After one round trip, who can send a private page request?',
    answers: ['Both phones', 'Only the QUIC phone', 'Neither phone'], correct: 1,
    reason: 'On the first visit, QUIC finishes the greeting and key exchange in one round trip (1-RTT). On a return visit, it can send the saved ticket and the homepage request together, with zero round trips to wait (0-RTT). Someone could copy and resend that first message. Reading a homepage twice is harmless. Acting on “send $500” twice could charge you $1,000.',
    code: ['visit = fresh', 'visit = resumed', 'visit = payment'], rule: 'Visit and request', modes: ['First visit · read homepage', 'Saved ticket · read homepage', 'Saved ticket · send $500'], unit: 'Round trips', max: 2, target: 1,
    labels: ['TCP + secret keys', 'QUIC'], sizes: [2, 2], caption: 'The first tile tracks the connection. The second tracks the secret keys.'
  },
  {
    title: 'Network Switch', heading: 'Can the download follow you outside?',
    story: 'Half your map has downloaded. The computer sending it is the map server. Switching from Wi-Fi to cellular changes your phone’s address. TCP uses the old address. QUIC carries a badge (Connection ID) so the map server can recognize the download. The map server sends a check number to the new address.',
    question: 'Once your phone echoes the map server’s check number back over cellular, which download continues?',
    answers: ['Both downloads', 'Only the TCP download', 'Only the QUIC download'], correct: 2,
    reason: 'The badge tells the map server which download this is. The matching number tells it your phone can receive messages at the new cellular address. A phone giving a stranger’s address would miss the number. TCP needs a new connection.',
    code: ['route = cellular', 'route = wifi'], rule: 'Phone route', modes: ['Leave Wi-Fi for cellular', 'Stay on Wi-Fi'], unit: 'Journey step', max: 2, target: 2,
    labels: ['TCP download', 'QUIC · badge #7'], sizes: [4, 4], caption: 'Each tile is a quarter of the map on the original connection.'
  }
];

const tile = (state, count) => Array(count).fill(state);
function fileRow(received, size) {
  return { tiles: [...tile('ready', received), ...tile('queued', size - received)],
    status: received === size ? 'Complete' : received ? received + ' of ' + size : 'Queued' };
}

function sendOrder(mode, tick) {
  const files = [{ id: 1, bytes: [1, 2, 3, 4] }, { id: 3, bytes: [1] }];
  const sequence = mode === 0 ? interleave(files, 1).map(frame => frame.streamId) : [1, 1, 1, 1, 3];
  const sent = sequence.slice(0, tick);
  return files.map(f => fileRow(sent.filter(id => id === f.id).length, f.bytes.length));
}

function lossRows(independent, tick) {
  const packets = [1, 2, 3].map(id => ({ pn: id, streamId: id, bytes: [1] }));
  const arrivals = packets.slice(0, tick);
  const lost = tick === 4 ? new Set() : new Set([1]);
  const view = (independent ? quicDeliver : tcpDeliver)(arrivals, lost);
  return packets.map(({ pn, streamId }) => {
    if (!view[streamId]) return { tiles: ['queued'], status: 'On its way' };
    if (view[streamId].readable) return { tiles: ['ready'], status: 'Delivered' };
    if (lost.has(pn)) return { tiles: ['lost'], status: 'Missing' };
    return { tiles: ['held'], status: 'Arrived · held' };
  });
}

function setupRows(mode, tick) {
  return ['tcp+tls13', 'quic'].map(stack => {
    const resumed = mode !== 0;
    const trips = handshakeRtts({ stack, resumed });
    if (resumed) {
      const open = tick >= 1;
      const tiles = [open ? 'ready' : 'queued', 'saved'];
      if (tick < trips) return { tiles, status: 'Opening' };
      const early = zeroRttGuard({ zeroRtt: true, method: mode === 1 ? 'GET' : 'POST' });
      if (early.accepted) return { tiles, status: 'Early request ready' };
      if (tick === trips) return { tiles, status: 'Wait for fresh keys' };
      return { tiles: ['ready', 'ready'], status: 'Payment ready' };
    }
    if (tick >= trips) return { tiles: ['ready', 'ready'], status: 'Request ready' };
    const open = stack === 'tcp+tls13' && tick > 0;
    return { tiles: [open ? 'ready' : 'queued', 'queued'], status: open ? 'Securing' : 'Setting up' };
  });
}

function journeyRows(mode, tick) {
  const wifi = { ip: 'home', port: 1 };
  const next = mode === 1 ? wifi : { ip: 'cell', port: 2 };
  return ['h2', 'h3'].map(transport => {
    const path = migrate({ transport, from: wifi, to: next });
    if (!tick) return { ...fileRow(2, 4), status: 'On Wi-Fi' };
    if (!path.survives) return { tiles: ['ready', 'ready', 'lost', 'lost'], status: 'Disconnected' };
    if (path.pathValidation && tick === 1) return { ...fileRow(2, 4), status: 'Checking path' };
    return { ...fileRow(tick + 2, 4), status: tick === 1 ? 'Downloading' : 'Complete' };
  });
}

export function snapshot(part, mode, tick) {
  if (part === 1) return sendOrder(mode, tick);
  if (part === 2 || part === 3) return lossRows(part === 2 ? mode === 1 : mode === 0, tick);
  if (part === 4) return setupRows(mode, tick);
  return journeyRows(mode, tick);
}
