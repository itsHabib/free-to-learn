import { Model as Controller } from '../reference/rung-03.mjs'

export class Model extends Controller {
  get gain() {
    // Cruise immediately after sending the extra probe packets.
    return this.state === 'ProbeBW' ? Math.max(1, super.gain) : super.gain
  }
}
