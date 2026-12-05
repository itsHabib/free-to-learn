// Draft assumes a jump in offset means earlier bytes were already handed to the app.
export class Receiver {
  constructor(mode) {
    this.mode = mode;
    this.cursors = new Map();
  }
  arrive(stream, offset, bytes) {
    const key = this.mode === 'tcp' ? 'connection' : stream;
    const cursor = this.cursors.get(key) ?? 0;
    const fresh = bytes.slice(Math.max(0, cursor - offset));
    this.cursors.set(key, Math.max(cursor, offset + bytes.length));
    return Array.from(fresh, byte => ({ stream, byte }));
  }
}
