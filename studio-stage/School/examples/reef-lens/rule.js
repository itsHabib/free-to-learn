// A point in the picture moves by the same scale and shift as the picture.
function project(view, point) {
  return {
    x: point.x * view.scale + view.x,
    y: point.y * view.scale + view.y
  }
}

// The anchor is where the picture should stay still in the viewing window.
function zoomAt(view, anchor, scale) {
  if (!(scale > 0 && view.scale > 0)) throw new RangeError('Use positive scales.')
  const pictureX = (anchor.x - view.x) / view.scale
  const pictureY = (anchor.y - view.y) / view.scale
  return {
    scale,
    x: anchor.x - pictureX * scale,
    y: anchor.y - pictureY * scale
  }
}

function compareZoom(start, centre, target, scale, holdTarget) {
  const view = zoomAt(start, holdTarget ? target : centre, scale)
  const point = project(view, {
    x: (target.x - start.x) / start.scale,
    y: (target.y - start.y) / start.scale
  })
  return { view, point, gap: Math.hypot(point.x - target.x, point.y - target.y) }
}
