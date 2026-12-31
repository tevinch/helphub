import { collides } from 'react-grid-layout'

const edges = (items, pos, size) => [...new Set(
  items.flatMap(item => [item[pos], item[pos] + item[size]])
)].sort((a, b) => a - b)

// Reserve a cell for every remaining gap to avoid collapsing narrow tiles.
// A shared edge gets a single integer coordinate, even on an uneven resize.
function transform(points, origin, span) {
  if (span < points.length - 1) throw new RangeError('Selection too small')
  const result = new Map()
  let floor = 0
  for (const [i, point] of points.entries()) {
    const ratio = (point - points[0]) / (points.at(-1) - points[0])
    const limit = span - (points.length - 1 - i)
    const value = Math.max(floor, Math.min(limit, Math.round(span * ratio)))
    result.set(point, origin + value)
    floor = value + 1
  }
  return x => result.get(x)
}

export function group(items, ids) {
  const members = items.filter(item => ids.includes(item.i))
  if (members.length < 2) return null
  if (members.some(item => item.static || item.isDraggable === false || item.isResizable === false)) {
    throw new Error('Select only movable, resizable items')
  }
  const xs = edges(members, 'x', 'w')
  const ys = edges(members, 'y', 'h')
  const box = {
    i: '__selection__', x: xs[0], y: ys[0],
    w: xs.at(-1) - xs[0], h: ys.at(-1) - ys[0],
    minW: xs.length - 1, minH: ys.length - 1,
  }
  const others = items.filter(item => !ids.includes(item.i))
  if (others.some(item => collides(item, box))) {
    throw new Error('Another tile is inside this selection. Include it or narrow the selection.')
  }

  return {
    box, members, layout: [...others, box],
    unpack(next) {
      const x = transform(xs, next.x, next.w)
      const y = transform(ys, next.y, next.h)
      return items.map(item => !ids.includes(item.i) ? item : {
        ...item, x: x(item.x), y: y(item.y),
        w: x(item.x + item.w) - x(item.x),
        h: y(item.y + item.h) - y(item.y),
      })
    },
  }
}
