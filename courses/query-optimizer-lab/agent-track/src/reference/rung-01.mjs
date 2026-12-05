import {rewrite} from '../operators.mjs'

// A left join can invent NULLs after its right input is exhausted. Keep its
// right-side WHERE predicate above the join unless a stronger proof exists.
export const pushdown = plan => rewrite(plan, input => input.kind === 'inner' ? 'inner' : null)
