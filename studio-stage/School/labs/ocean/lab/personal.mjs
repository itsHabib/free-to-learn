import { practices, grade } from './practices.mjs';
import { calculate } from './expression.mjs';
export const historyPrefix = 'ftl.inspector.1.';
export const labels = ['Pin', 'Sync', 'Fit'];
export function lastPassing(list) {
  return practices.map((task) => {
    const code = list.findLast((e) => e.id === task.slug && e.kind === 'test' && e.ok)?.code;
    return code && grade(task, code).ok ? code : null;
  });
}

export function activeFormulas() {
  try {
    const items = Object.keys(localStorage)
      .filter((k) => k.startsWith(historyPrefix))
      .map((key) => JSON.parse(localStorage.getItem(key)))
      .sort((a, b) => a.at.localeCompare(b.at));
    return lastPassing(items);
  } catch {
    return [null, null, null];
  }
}
// Validate on the current sample too. An expression that fitted all the
// practice samples might still be wrong at this size or time.
export function measured(code, input, reference, onFailure) {
  if (!code) return reference;
  try {
    const result = calculate(code, input);
    if (Math.abs(result - reference) < 1e-6) return result;
  } catch {
    /* The reference keeps the replay usable. */
  }
  onFailure();
  return reference;
}
