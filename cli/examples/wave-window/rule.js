// A fraction of 0 means the left edge. A fraction of 1 means the right edge.
// Use increasing time ranges. The selected time is shared by both views.
function fractionAt(time, [start, end]) {
  return (time - start) / (end - start)
}

function timeAt(fraction, [start, end]) {
  return start + fraction * (end - start)
}

function markers(time, full, zoom, shareTime) {
  const fullX = fractionAt(time, full)
  const zoomX = shareTime ? fractionAt(time, zoom) : fullX
  return { fullX, zoomX, zoomTime: timeAt(zoomX, zoom) }
}
