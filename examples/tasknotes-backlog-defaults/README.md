# Create an unscheduled backlog task with your existing TaskNotes status

TaskNotes for Obsidian and the web app share a collection’s task settings. If the web app shows the wrong choices after an Obsidian edit, check the collection before changing your task files. Open **Settings → Collection → Refresh now** and review **Settings → Task properties**. A [reported refresh issue](https://github.com/callumalpass/tasknotes-app/pull/885) affects changes made while the app is open. The web app also supports a collection saved only in the current browser for trying settings.

## Keep the stored key and choose the label

1. In **Settings → Task properties → Statuses**, read the small stored value below each name. If `todo` already exists, use that row. Otherwise choose **Add status**, initially enter `todo`, verify the displayed value is exactly `todo`, then select **Save changes**.
2. Change the saved row’s name to **To Do** and save again. The visible label changes and the key remains `todo`. Typing **To Do** as the initial name would create `to-do`. Follow the same steps for `backlog` if it is missing. Existing rows such as `done` and `cancelled` can stay in place.
3. Open **Settings → Workflow → New tasks**. Choose the desired **Default status** and **Default priority**, then **Save changes**. Existing tasks retain their stored properties.

## Verify an unscheduled task

From **Settings**, use the sidebar’s **New task**. Enter a title without a date expression, such as `Sort reference cards`, and add it. Open the task from **Search** and check **Status**, **Priority**, and **Scheduled**. In a browser-only collection, selecting **To Do** and **Low**, reloading, and creating this task yielded **To Do**, **Low**, **Scheduled → No date**, and **Due → No date**.

When you create a task from a saved view, the view can supply defaults that keep the new task in that view. A date in the title can also be recognized during capture. The neutral capture above gives you a way to distinguish those cases before changing any vault notes.

[App task creation](https://tasknotes.dev/app/tasks/) · [Using an Obsidian vault with the app](https://tasknotes.dev/obsidian/guides/tasknotes-app/) · [Browser-only collections](https://tasknotes.dev/app/collections/)

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
