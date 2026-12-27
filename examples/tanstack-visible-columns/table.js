import { columnVisibilityFeature, constructTable, tableFeatures } from '@tanstack/table-core'
import { storeReactivityBindings } from '@tanstack/table-core/store-reactivity-bindings'
import { createAtom } from '@tanstack/store'
import { visibilityPolicy } from './minimum.js'

export function makeTable({ minimum = 1, saved = { city: false }, enableHiding = true } = {}) {
  const visibility = createAtom(saved)
  const table = constructTable({
    features: tableFeatures({ columnVisibilityFeature, coreReactivityFeature: storeReactivityBindings() }),
    columns: [
      { id: 'person', columns: [{ accessorKey: 'name' }, { accessorKey: 'city' }] },
      { accessorKey: 'role' },
      { accessorKey: 'actions', enableHiding: false },
    ],
    data: [
      { name: 'Sam', city: 'Leeds', role: 'Editor', actions: 'View' },
      { name: 'Kay', city: 'Lima', role: 'Writer', actions: 'View' },
    ],
    enableHiding,
    atoms: { columnVisibility: visibility },
    onColumnVisibilityChange(update) {
      visibility.set(before => policy.apply(before, update))
    },
  })
  const policy = visibilityPolicy(table.getAllLeafColumns(), minimum)
  table.setColumnVisibility(saved) // Normalize saved preferences before rendering.
  return { table, picker: () => policy.picker(visibility.get()) }
}
