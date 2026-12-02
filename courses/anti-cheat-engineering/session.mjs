export const KEY = 'ivy.anti-cheat-engineering.v1';
export const LESSON_VERSION = 'movement-1';

export function freshSession() {
  return { version: 1, revision: 0, drafts: {}, attempts: [], help: [] };
}

export function restore(raw) {
  if (raw === null) return freshSession();
  const record = JSON.parse(raw);
  if (record?.version !== 1 || !Number.isSafeInteger(record.revision) || record.revision < 0) throw new Error('Unsupported saved record.');
  if (!record.drafts || typeof record.drafts !== 'object' || Array.isArray(record.drafts)) throw new Error('Invalid saved drafts.');
  if (!Array.isArray(record.attempts) || !Array.isArray(record.help)) throw new Error('Invalid saved history.');
  if (record.attempts.some(a => !a || typeof a.id !== 'string' || a.lessonVersion !== LESSON_VERSION || typeof a.question !== 'string' || !a.response || typeof a.response !== 'object' || !a.result || typeof a.result !== 'object' || Array.isArray(a.result))) throw new Error('Invalid saved attempt.');
  if (record.attempts.some(a => a.id === 'build' && (!Array.isArray(a.result.cases) || typeof a.result.source !== 'string'))) throw new Error('Invalid saved build result.');
  if (record.attempts.length > 300) throw new Error('Saved history exceeds this lesson’s supported size.');
  return record;
}

// Fail closed on unreadable, full or concurrently changed storage. Existing bytes
// are never replaced as a recovery strategy. Export still works from memory.
export function createNotebook(storage) {
  let baseline;
  let state = freshSession();
  let blocked = '';
  try { baseline = storage.getItem(KEY); state = restore(baseline); }
  catch (error) { blocked = `Saved work could not be read: ${error.message} Export it before changing this browser’s storage.`; }
  function save(next) {
    if (blocked) throw new Error(blocked);
    if (storage.getItem(KEY) !== baseline) throw new Error('Another tab changed this notebook. Export this tab’s draft, then reload to read the saved history.');
    const candidate = { ...next, revision: state.revision + 1 };
    const text = JSON.stringify(candidate);
    try { storage.setItem(KEY, text); }
    catch { throw new Error('This browser could not save. Submission refused; keep this tab open and export your draft.'); }
    baseline = text;
    state = candidate;
    return state;
  }
  return {
    get state() { return state; },
    get error() { return blocked; },
    draft(id, response) { return save({ ...state, drafts: { ...state.drafts, [id]: response } }); },
    help(label) { return save({ ...state, help: [...state.help, { label, at: new Date().toISOString() }] }); },
    submit(id, question, response, result) {
      if (state.attempts.length >= 300) throw new Error('Notebook full. Export your work; submission refused.');
      const attempt = { id, lessonVersion: LESSON_VERSION, question, response: structuredClone(response), result: structuredClone(result),
        at: new Date().toISOString(), assistance: structuredClone(state.help) };
      return save({ ...state, attempts: [...state.attempts, attempt],
        help: [...state.help, { label: `Feedback revealed for ${id}`, at: attempt.at }] });
    },
    export(drafts = {}) { return { ...state, currentUnsavedDrafts: drafts, unreadableSavedText: blocked ? baseline ?? null : null }; }
  };
}
