import assert from 'node:assert/strict'
import {
  createCollection, createLiveQueryCollection, localOnlyCollectionOptions,
  BasicIndex, eq, isUndefined, not,
} from '@tanstack/db'

type Task = { id: number, title: string }
type Link = { id: number, taskId: number, open: boolean }
type Review = { id: number, taskId: number }

const tasks = createCollection(localOnlyCollectionOptions<Task>({ getKey: row => row.id }))
const links = createCollection(localOnlyCollectionOptions<Link>({ getKey: row => row.id }))
const reviews = createCollection(localOnlyCollectionOptions<Review>({ getKey: row => row.id }))

links.createIndex(row => row.taskId, { indexType: BasicIndex })
reviews.createIndex(row => row.taskId, { indexType: BasicIndex })

const flags = createLiveQueryCollection(q => {
  const blocking = q.from({ link: links })
    .where(({ link }) => eq(link.open, true))
    .select(({ link }) => ({ taskId: link.taskId }))
    .distinct()
  const reviewed = q.from({ review: reviews })
    .select(({ review }) => ({ taskId: review.taskId }))
    .distinct()

  return q.from({ task: tasks })
    .leftJoin({ block: blocking }, ({ task, block }) => eq(task.id, block.taskId))
    .leftJoin({ seen: reviewed }, ({ task, seen }) => eq(task.id, seen.taskId))
    .select(({ task, block, seen }) => ({
      id: task.id,
      title: task.title,
      blocked: not(isUndefined(block.taskId)),
      reviewed: not(isUndefined(seen.taskId)),
    }))
})

// A live filter using both EXISTS and NOT EXISTS.
const waiting = createLiveQueryCollection(q => q.from({ row: flags })
  .where(({ row }) => row.blocked)
  .where(({ row }) => not(row.reviewed))
  .select(({ row }) => ({ id: row.id, title: row.title })))

let changes = 0
const listener = waiting.subscribeChanges(() => { changes++ })
await Promise.all([flags.preload(), waiting.preload()])

function check(step: string) {
  const expected = tasks.toArray.map(({ id, title }) => ({
    id, title,
    blocked: links.toArray.some(l => l.taskId === id && l.open),
    reviewed: reviews.toArray.some(r => r.taskId === id),
  }))
  const byId = (a: Task, b: Task) => a.id - b.id
  const filtered = expected.filter(t => t.blocked && !t.reviewed)
    .map(({ id, title }) => ({ id, title }))
  assert.deepEqual(flags.toArray.map(({ id, title, blocked, reviewed }) =>
    ({ id, title, blocked, reviewed })).sort(byId), expected.sort(byId), step)
  assert.deepEqual(waiting.toArray.map(({ id, title }) =>
    ({ id, title })).sort(byId), filtered.sort(byId), step)
  console.log(step, filtered.map(t => t.title))
}

tasks.insert([{ id: 0, title: 'Design' }, { id: 1, title: 'Build' }])
check('No matches')
links.insert([{ id: 1, taskId: 0, open: true }, { id: 2, taskId: 0, open: true },
  { id: 3, taskId: 1, open: false }])
check('Two open links to task zero, one closed link to task one')
reviews.insert([{ id: 1, taskId: 0 }, { id: 2, taskId: 0 }])
check('Both conditions match twice')
reviews.delete(1)
check('One review remains')
reviews.delete(2)
check('Last review removed')
links.delete(1)
check('One blocker remains')
links.update(2, link => { link.taskId = 1 })
check('Move the last blocker')
tasks.update(1, task => { task.title = 'Build again' })
check('Rename the matching task')
links.update(2, link => { link.open = false })
check('Last open link closed')
links.update(3, link => { link.open = true })
check('Reopened')
tasks.delete(1)
check('Task removed, orphaned links')
assert.ok(changes >= 5, 'Expected live filter notifications')
listener.unsubscribe()
await waiting.cleanup()
await flags.cleanup()
await Promise.all([tasks.cleanup(), links.cleanup(), reviews.cleanup()])
