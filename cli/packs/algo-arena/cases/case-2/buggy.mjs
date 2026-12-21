// Starter: Runaway Pizza Counter (Conservation & Strict FIFO Queue).
// Events are { type: "ORDER", guest, slices } or { type: "BAKE", slices }.
// Leave input arrays unchanged.

export function canServeNow(stock, queueLength, orderSlices) {
  return stock - orderSlices >= -1;
}

export function runPizzaCounter(initialSlices, events) {
  let stock = initialSlices;
  const served = [];
  const queue = [];

  for (const ev of events) {
    if (ev.type === "ORDER") {
      if (stock >= ev.slices) {
        stock -= ev.slices;
        served.push(ev.guest);
      } else {
        queue.push({ guest: ev.guest, slices: ev.slices });
      }
    } else if (ev.type === "BAKE") {
      stock += ev.slices;
      if (queue.length > 0 && stock >= queue[0].slices) {
        const head = queue.shift();
        stock -= head.slices;
        served.push(head.guest);
      }
    }
  }

  return {
    stock,
    served,
    waiting: queue.map((item) => item.guest),
  };
}
