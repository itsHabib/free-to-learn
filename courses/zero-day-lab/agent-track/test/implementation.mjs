const track = process.env.TRACK_IMPL ?? 'reference';
if (!['reference', 'learner'].includes(track)) throw new Error('TRACK_IMPL must be learner or reference');
export const implementation = name => import(new URL('../src/' + track + '/' + name + '.mjs', import.meta.url));
