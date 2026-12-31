# Test for related rows in a TanStack DB live query

A task can have many open links and several reviews. The list should show the task once, with two flags. A second view should show only blocked tasks that still need review.

In [check.ts](check.ts), each inner query filters its rows and projects **only the foreign key** before calling `.distinct()`. That gives each task at most one match on either side, even if it has two open links and two reviews. Keep the link ID out of that projection or the matches will still be distinct.

```ts
const blocking = q.from({ link: links })
  .where(({ link }) => eq(link.open, true))
  .select(({ link }) => ({ taskId: link.taskId }))
  .distinct()

return q.from({ task: tasks })
  .leftJoin({ block: blocking }, ({ task, block }) => eq(task.id, block.taskId))
  .select(({ task, block }) => ({
    id: task.id,
    blocked: not(isUndefined(block.taskId)),
  }))
```

Use a required join key. A missing match yields `undefined`, while zero is a valid ID. For a filter alone you can use `isUndefined(block.taskId)` directly in `.where()` for the negative case, or negate it for the positive case. The example keeps the projection live and filters those flags in a second live query so both views are available.

## Run

Use Node 24. The package pins the release candidate. To check the earlier stable version too, run the last two lines.

```sh
npm install
npm test
npm install --no-save @tanstack/db@0.15.2
npm test
```

The script type-checks the query and compares both live outputs against independent array lookups at 11 checkpoints. Removing one of two reviews keeps Design out of the waiting list. Removing its last review brings it back. Moving its last open link changes the waiting list to Build.

Verified with local collections on 1.0.0-rc.1.10 and 0.15.2. This handles equality on a non-null key. For a multi-tenant key, keep all parts in the projection and match them all. A remote source must include the relevant child rows before an absence check is meaningful. This pattern doesn't add general correlated subqueries or change how `inArray` validates arguments.

[Live queries and subqueries](https://tanstack.com/db/latest/docs/guides/live-queries#subqueries)

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
