import {rewrite} from '../operators.mjs'

// The proposed rule assumes every WHERE test on the right rejects an unmatched row.
export const pushdown = plan => rewrite(plan, () => 'inner')
