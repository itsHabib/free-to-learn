import {footprint, hashCost} from '../physical.mjs'
export {scanCosts} from '../physical.mjs'

export function planHash(outer, inner, budget) {
  return footprint(outer) <= footprint(inner) ? hashCost(outer, inner, budget) : hashCost(inner, outer, budget)
}
