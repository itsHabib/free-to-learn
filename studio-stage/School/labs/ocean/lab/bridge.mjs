import { experiment } from './model.mjs';

// Only the companion program uses these same-origin endpoints.
// The standalone browser lesson never transmits an attempt or a measurement.
export function bridge(onFile, warn) {
  if (location.protocol === 'file:' || new URLSearchParams(location.search).get('ftl') !== '1') return () => {};
  let latest,
    busy = false,
    last = '',
    seen = '',
    next = 0;
  const poll = async () => {
    try {
      const response = await fetch('/__ftl/experiment', { cache: 'no-store' });
      if (response.status === 204) return;
      if (!response.ok) throw Error('Check the attached experiment.json file.');
      const text = await response.text();
      if (text !== seen) {
        onFile(experiment(JSON.parse(text)));
        seen = text;
      }
      warn('file', '');
    } catch (err) {
      warn('file', 'Edit not applied. ' + err.message + ' Keeping the last valid replay.');
    }
    setTimeout(poll, 1100);
  };
  if (onFile) poll();
  function send() {
    if (busy || !latest || latest === last) return;
    if (performance.now() < next) {
      busy = true;
      setTimeout(
        () => {
          busy = false;
          send();
        },
        Math.ceil(next - performance.now())
      );
      return;
    }
    busy = true;
    next = performance.now() + 230;
    const body = latest;
    fetch('/__ftl/measure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
      .then((res) => {
        if (!res.ok) throw Error();
        last = body;
        warn('bridge', '');
      })
      .catch(() => warn('bridge', 'The terminal is disconnected. Your browser replay still works.'))
      .finally(() => {
        busy = false;
        if (latest !== body) send();
      });
  }
  return (data) => {
    latest = JSON.stringify(data);
    send();
  };
}
