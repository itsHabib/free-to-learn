import {hashCost} from '../physical.mjs'
export {scanCosts} from '../physical.mjs'

export const planHash = (outer, inner, budget) => hashCost(outer, inner, budget)
