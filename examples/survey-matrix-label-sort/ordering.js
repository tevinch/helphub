export function attachOrdering(matrix, rows, toolbar, onRead) {
  const columns = new Map(matrix.columns.map(c => [c.name, c]))
  const collator = new Intl.Collator('en', { numeric: true })
  const label = (row, field) => {
    const value = row[field]
    if (value == null || (Array.isArray(value) && !value.length)) return ''
    const question = columns.get(field).templateQuestion
    return String(question.getDisplayValue(true, value, true))
  }

  matrix.dataSource = {
    capabilities: { paging: true, sorting: true },
    read(request) {
      const { skip, take, sort } = request
      onRead?.(request)
      const ordered = [...rows].sort((a, b) => {
        for (const { field, direction } of sort) {
          const left = label(a, field)
          const right = label(b, field)
          if ((left === '') !== (right === '')) return left ? -1 : 1
          const result = collator.compare(left, right)
          if (result) return direction === 'desc' ? -result : result
        }
        return 0
      })
      return { records: ordered.slice(skip, take ? skip + take : undefined), total: rows.length }
    },
  }

  if (!matrix.allowSort) return
  for (const column of columns.values()) {
    if (!['tagbox', 'checkbox'].includes(column.cellType) || !column.allowSort) continue
    for (const direction of ['asc', 'desc']) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = column.title + (direction === 'asc' ? ' A–Z' : ' Z–A')
      button.onclick = () => matrix.sort(column.name, direction)
      toolbar.append(button)
    }
  }
}
