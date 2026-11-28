// Your gauge link decoder (lesson 10). peek loads it like the DNS
// and HTTP decoders: `datagram` runs on each UDP payload to a port in
// `udp`, and `stream` on each direction's rebuilt bytes for a port
// in `tcp`. A stream message's fields go on the frame that delivered
// its last byte.
//
// Field names start with `gauge.`; every value is an array, one
// entry per occurrence. Declare each field you add in FIELDS with
// its type: uint, int, bool, string, bytes or proto. Checksum status
// follows Wireshark: 0 bad, 1 good, 2 not checked.

export const FIELDS = {
  gauge: { type: 'proto', title: 'Gauge Link' },
};

export const decoder = {
  name: 'gauge',
  tcp: [7400],
  udp: [7401],

  // One datagram's bytes → { 'gauge.something': [value], ... }
  datagram(bytes) {
    throw new Error('gauge: not written yet');
  },

  // One direction's bytes → [{ start, end, fields }], a message each,
  // with start and end as offsets into `bytes`.
  stream(bytes) {
    throw new Error('gauge: not written yet');
  },
};
