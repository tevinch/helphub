export function permit(order: { open: boolean, closed: boolean }) {
  if (order.open &&
      order.closed) {
    return false
  }
  return true
}

export const other = ['alpha', 'beta']
