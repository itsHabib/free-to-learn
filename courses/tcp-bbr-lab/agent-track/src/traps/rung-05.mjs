import { Model } from '../reference/rung-03.mjs'
import { shareWith } from '../reference/rung-05.mjs'

class ForeverMin extends Model {
  get minRttWindowMs() { return Infinity }
}

export const share = options => shareWith(ForeverMin, options)
