// This static worker requires its restrictive response CSP; page meta CSP does not apply.
// Local practice, not a hostile-code sandbox or authenticated exam.
// Lock each original owner too: shadowing self alone leaves prototype loaders callable.
const denied = () => { throw Error('Network and nested workers are unavailable in this practice runner.'); };
function denyAPI(name) {
  let target = self;
  while (target) {
    if (Object.hasOwn(target, name)) Object.defineProperty(target, name, { value: denied, writable: false, configurable: false });
    target = Object.getPrototypeOf(target);
  }
  Object.defineProperty(self, name, { value: denied, writable: false, configurable: false });
}
for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts', 'Worker', 'SharedWorker']) denyAPI(name);
self.onmessage = ({data}) => {
  const send = self.postMessage.bind(self);
  const stringify = JSON.stringify.bind(JSON);
  function freeze(value) {
    if (!value || typeof value !== 'object') return value;
    Object.values(value).forEach(freeze);
    return Object.freeze(value);
  }
  try {
    const task = freeze(data.task);
    const solve = new Function('"use strict";\n' + data.code + '\n;return selectLibrary;')();
    if (typeof solve !== 'function') throw Error('Define function selectLibrary(task).');
    const result = solve(task);
    if (result && typeof result.then === 'function') throw Error('Return synchronously; promises are not supported.');
    const encoded = stringify(result);
    if (typeof encoded !== 'string' || encoded === 'null' || encoded.length > 64000) throw Error('Return a non-null JSON value under 64,000 characters.');
    send({kind:'ivy-selection-result',encoded});
  } catch(error) {
    send({kind:'ivy-selection-error',error:String(error?.message ?? error).slice(0,300) || 'The function threw.'});
  }
};
