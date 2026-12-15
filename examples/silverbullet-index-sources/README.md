# Filter SilverBullet queries by source

For notes outside the entire `Library/` folder, start with `index.contentPages()`. For tasks, headers or tag uses, filter on the containing page. These two expressions work in a note without installing anything.

```markdown
${query[[from p = index.contentPages() order by p.name select p.name]]}

${query[[from t = index.tags()
  where t.page and not string.startsWith(t.page, "Library/")
  order by t.name, t.page
  select {name = t.name, source = t.page}
]]}
```

This also drops your own library pages. To keep them, you can [use file permissions](#use-file-permissions) or [match the paths shipped with 3.0.1](#keep-your-own-library-pages).

## Keep your own Library pages

1. In SilverBullet 3.0.1, make a page named `Library/Index Sources`. Paste the raw Markdown from [Index Sources.md](Index%20Sources.md), including the Space Lua fence. If the page or the function name `myIndexSource` already exists in your space, choose another name and adjust the examples.
2. Let the page sync, then run **System: Reload**. Put any of the following expressions on an ordinary page.
3. To undo, remove the expressions, remove the library page you added and reload. Other queries keep their original behavior.

```markdown
${query[[from p = index.pages()
  where myIndexSource(p.name)
  order by p.name select p.name
]]}

${query[[from t = index.tags()
  where myIndexSource(t.page)
  order by t.name, t.page
  select {name = t.name, source = t.page}
]]}

${query[[from d = index.documents()
  where myIndexSource(d.name, "document")
  order by d.name select d.name
]]}
```

For `index.tasks()`, `index.headers()` and `index.relations("mention")`, use the row’s `page` too. For example, this shows the source pages of mentions, even when a note links to a built-in page.

```markdown
${query[[from r = index.relations("mention")
  where myIndexSource(r.page)
  order by r.page select r.page
]]}
```

Filter **before** grouping or selecting tag names. If your notes and a bundled page share a tag, you keep the occurrences from your notes. Include the source in the result when you want a row for each page.

## Use file permissions

In a writable space you can skip the list of bundled files. Use [By Permission.md](By%20Permission.md) **instead of** the first script on the same helper page, then run **System: Reload**. Both define the same function, so keep just one. The queries above stay the same.

- For a filter with **no list**, leave out the two lines starting with `bundled["Library/Repository/`. The script takes a snapshot of the read-only files under `Library/` via [space.listFiles()](https://github.com/silverbulletmd/silverbullet/blob/3.0.1/client/plugos/syscalls/space.ts#L276-L281) each time it loads. It looks up `.md` filenames for pages and full filenames for documents. Reload after an upgrade or permission change.
- For the same exclusions as the original example in 3.0.1, keep those two lines. The bundled repository definitions [allow edits](https://github.com/silverbulletmd/silverbullet/blob/3.0.1/server-common/src/space/embed.rs#L21-L56), so a read-only check skips neither. Remove either line if you use your own copy of that definition.

In the test space, the permission check alone excluded 81 pages and six plugs. It kept 12 pages, including a personal note under `Library/Std/` and both editable repository definitions. Including the two lines brought the page count down to 10. The same queries still picked up a newly added note. A read-only custom library file would be hidden too. Use the original path version if your space reports your own files as read-only.

## What the path filter knows

The two lookup tables are the exact paths of the [83 bundled pages](https://github.com/silverbulletmd/silverbullet/tree/3.0.1/libraries/Library) and [six plugs](https://github.com/silverbulletmd/silverbullet/tree/3.0.1/plugs) from version 3.0.1. This keeps even a custom page under `Library/Std/` if its name isn’t in the table. Review the lists on upgrade. Remove an entry if you keep your own override at that exact path.

A path can distinguish the bundle from other files. It cannot tell who wrote a page. Shared notes, installed libraries and editable [starter files](https://github.com/silverbulletmd/silverbullet/tree/3.0.1/starter-kits/personal-space) can appear too. To hide the helper itself and an unused sample journal page, uncomment just `Library/Index Sources` and `Journal/2026-11-19` in `omit`, then reload. Leave `Library/Config` commented out to keep your own settings in scope. Keep any sample page you have started using.

Use this filter where you have a source page or document. Missing names return false. For totals, filter the underlying rows before counting them. There’s no reliable way to recover the source from a total alone. This doesn’t change the Workbench Data tab, the index or the defaults for other users.

## Check the result

In a browser check on SilverBullet 3.0.1, the page count went from 93 to 10. The native content-only query returned 5. The other five were local library pages, including a custom page under `Library/Std/`. The document query kept two local files out of eight results. Two notes shared the same tag and one also used a tag from the standard library. All three local occurrences remained visible with their source pages.

[Object Index](https://docs.silverbullet.md/Reference/Concepts/Object%20Index) · [Index functions](https://docs.silverbullet.md/Reference/API/index)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
