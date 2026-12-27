const shown = (state, id) => !Object.hasOwn(state, id) || state[id] !== false

// Pass leaf columns only. Tag optional utility columns with meta.utility.
export function visibilityPolicy(leaves, minimum = 1) {
  if (!Number.isSafeInteger(minimum) || minimum < 0) {
    throw new RangeError('Expected a nonnegative integer')
  }
  const locked = leaves.filter(c => !c.getCanHide())
  const data = leaves.filter(c => c.getCanHide() && !c.columnDef.meta?.utility)
  const floor = Math.min(minimum, data.length)

  function apply(before, update) {
    const proposed = typeof update === 'function' ? update(before) : update
    const next = Object.assign(Object.create(null), proposed)
    // A bulk operation can mark even a previously hidden locked leaf visible.
    for (const { id } of locked) next[id] = shown(before, id)

    let need = floor - data.filter(c => shown(next, c.id)).length
    // A hide-all should retain a current choice before revealing another one.
    for (const wasVisible of [true, false]) {
      for (const { id } of data) {
        if (need <= 0) return next
        if (!shown(next, id) && shown(before, id) === wasVisible) {
          next[id] = true
          need--
        }
      }
    }
    return next
  }

  function picker(state) {
    const atFloor = data.filter(c => shown(state, c.id)).length <= floor
    const protectedIds = new Set(atFloor ? data.map(c => c.id) : [])
    return leaves.map(c => ({
      id: c.id,
      checked: shown(state, c.id),
      disabled: !c.getCanHide() || (shown(state, c.id) && protectedIds.has(c.id)),
    }))
  }

  return { apply, picker }
}
