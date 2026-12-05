import {search} from '../search.mjs'

// The table mask appears to contain all the information needed for price comparison.
export const optimize = query => search(query, () => 'cheapest')
