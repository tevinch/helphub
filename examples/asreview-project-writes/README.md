# Where ASReview project writes contend

A university with 100 accounts could have two people working in each of several projects, or dozens working in one. These workloads put different pressure on the project files. [SQLite allows one write transaction per database at a time](https://www.sqlite.org/lang_transaction.html#read_transactions_versus_write_transactions). Short overlapping calls can wait their turn.

## What moving the LAB database changes

In ASReview 3.2 there are three places to look.

| Storage | Scope | How the path is chosen |
| --- | --- | --- |
| LAB database | Accounts and project access metadata | The [web application](https://github.com/asreview/asreview/blob/v3.2/asreview/webapp/app.py#L131-L161) uses the configured SQLAlchemy URI or a local file such as `asreview.production.sqlite`. |
| `queue.sqlite` | Task manager queue across projects using the same ASReview directory | The [task manager](https://github.com/asreview/asreview/blob/v3.2/asreview/webapp/_task_manager/task_manager.py#L108-L114) constructs its own SQLite URL. |
| `results.db` | Records, labels and ranking for one project | [Project](https://github.com/asreview/asreview/blob/v3.2/asreview/project/api.py#L111-L138) opens a file in its own directory. [The store](https://github.com/asreview/asreview/blob/v3.2/asreview/database/store.py#L224-L233) uses a SQLite-specific engine, and [label writes](https://github.com/asreview/asreview/blob/v3.2/asreview/database/database.py#L490-L533) use SQLite directly. |

Setting `ASREVIEW_LAB_SQLALCHEMY_DATABASE_URI` to a PostgreSQL URL affects the first row only. Centralizing the other two would require application changes. For a restore drill, include the LAB database and the corresponding project directory tree in a consistent snapshot. Check both access mappings and saved decisions on the restored copy. See the [backup guidance](https://github.com/asreview/asreview/blob/v3.2/docs/source/server/migration.rst).

## Reproduce the difference

In a fresh Python 3.12 environment, download [check.py](check.py) and run

```sh
python -m pip install "asreview==3.2"
python check.py
```

The script works in a temporary directory with two synthetic projects. It takes no input paths and starts no server. An intentional lock causes a pause of several seconds.

1. Reserve the writer slot in A. Save a decision in B and verify it from a new connection.
2. Attempt to save in A while its writer is still reserved. Expect `SQLITE_BUSY` and verify the original decision remains. Release the lock and save the missing decision.
3. Start twelve calls together, each using a fresh project handle and a different record in A. Reopen both projects and compare every record ID, decision and user ID.

On local macOS storage with Python 3.12.4, SQLite 3.46.0 and ASReview 3.2, all twelve calls in step 3 completed. The final counts were 14 in A and 2 in B. The calls share a start barrier. SQLite still serializes their writes.

## What to test before rollout

Repeat a realistic screening session on a staging copy with the intended storage and worker configuration. Compare the same number of active reviewers spread across projects and concentrated in one project. Include ranking refreshes and concurrent queued tasks. Track label save latency, lock errors and queue wait separately, and reopen projects to check the saved decisions.

The script isolates project file locking. It does not exercise the web application, shared queue, network storage or model training. Its results cannot establish a user limit.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
