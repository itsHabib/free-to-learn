const target = process.env.CASCADE_IMPL ?? 'reference';
if (!['reference', 'learner'].includes(target)) throw new Error('CASCADE_IMPL must be learner or reference');
export const subject = await import(target === 'learner' ? '../src/learner.mjs' : '../src/reference/index.mjs');
