import { Bottleneck as Link } from '../reference/rung-01.mjs'

export class Bottleneck extends Link {
  serviceStart(arrivalMs) {
    // The sender's arrival clock is mistaken for the outgoing wire clock.
    return arrivalMs
  }
}
