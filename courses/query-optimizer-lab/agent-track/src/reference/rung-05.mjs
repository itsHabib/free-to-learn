import {search} from '../search.mjs'

// A sorted and an unordered plan for the same tables serve different future joins.
export const optimize = query => search(query, plan => plan.order)
