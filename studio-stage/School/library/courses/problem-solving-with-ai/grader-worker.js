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
    const grade = new Function('"use strict";\n' + data.code + '\n; return grade;')();
    if (typeof grade !== 'function') throw new Error('Define function grade(run).');
    const results = data.runs.map((run) => {
      try {
        const currentGrade = data.freshPerCase ? new Function('"use strict";\n' + data.code + '\n; return grade;')() : grade;
        const actual = currentGrade(run);
        if (!['pass','fail','unknown'].includes(actual)) return {error:'Return exactly pass, fail, or unknown as a string.'};
        return {actual};
      } catch(error) { return {error:String(error?.message ?? error).slice(0,300) || 'The grader threw an empty error.'}; }
    });
    send({results});
  } catch(error) { send({error:String(error?.message ?? error).slice(0,300) || 'The grader threw an empty error.'}); }
};
