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
  try {
    const solve = new Function('"use strict";\n' + data.code + '\n;return ' + data.functionName + ';')();
    if (typeof solve !== 'function') throw Error('Define function ' + data.functionName + '.');
    const rows = data.inputs.map(input => {
      try {
        const value = solve(...input);
        const encoded = JSON.stringify(value);
        if (typeof encoded !== 'string' || encoded.length > 32000) throw Error('Return a JSON value under 32,000 characters.');
        return {encoded, error:null};
      } catch(error) { return {encoded:null, error:String(error?.message ?? error).slice(0,300) || 'The function threw.'}; }
    });
    send({kind:'ivy-library-results', rows});
  } catch(error) { send({kind:'ivy-library-error', error:String(error?.message ?? error).slice(0,300) || 'The code could not run.'}); }
};
