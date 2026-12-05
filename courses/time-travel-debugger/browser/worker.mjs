import { runSource } from './kernel.mjs';

self.onmessage = async ({ data }) => {
  try {
    self.postMessage({ ok: true, value: await runSource(data) });
  } catch (error) {
    self.postMessage({ ok: false, error: error.message });
  }
};
