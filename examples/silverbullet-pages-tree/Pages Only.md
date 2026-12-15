# Page navigation

```space-lua
local outline = "Library/Space Tree Outline"

local function trim(text)
  return string.match(text, "^%s*(.-)%s*$")
end

-- The outline stores names in its first nested list and attributes at the end
-- of each line. Read hide flags without touching its saved order or icons.
local function outlineHiddenPaths()
  local hidden = {}
  if not space.fileExists(outline .. ".md") then return hidden end

  local markdown = space.readPage(outline):gsub("\r\n?", "\n")
  local parents = {}
  local started, afterBlank = false, false
  for line in string.gmatch(markdown .. "\n", "([^\n]*)\n") do
    local indent, name = string.match(line, "^([ \t]*)[%*%+%-]%s+(.*)$")
    if name and (started or indent == "") then
      started, afterBlank = true, false
      local width = #indent:gsub("\t", "    ")
      while #parents > 0 and parents[#parents].width >= width do
        table.remove(parents)
      end

      local hide
      while true do
        local before, key, value = string.match(name, "^(.-)%s*%[([^%[%]:]*):([^%[%]]*)%]%s*$")
        if not before then break end
        if trim(key) == "hide" and hide == nil then hide = trim(value) == "true" end
        name = before
      end
      local parent = parents[#parents]
      name = trim(name)
      if name ~= "" then
        local fullPath = parent and parent.path .. "/" .. name or name
        if hide ~= nil then hidden[fullPath] = hide end
        table.insert(parents, { width = width, path = fullPath })
      end
    elseif started and trim(line) == "" then
      afterBlank = true
    elseif started and afterBlank and not name then
      break
    end
  end
  return hidden
end

local function libraryPath(name)
  return name == "Library" or string.sub(name, 1, 8) == "Library/"
end

local function treeSource(ctx)
  if not index.isAvailable() then return {} end
  local hidden = outlineHiddenPaths()
  local rows = {}

  local function allowed(name)
    if libraryPath(name) then return false end
    while name do
      if hidden[name] then return false end
      name = string.match(name, "^(.*)/[^/]+$")
    end
    return true
  end

  -- Let the tree infer folders from the paths of visible pages.
  for _, page in ipairs(query [[from p = index.pages()]]) do
    local deco = page.pageDecoration or {}
    if allowed(page.name) and deco.hide ~= true and not (deco.tree and deco.tree.hide == true) then
      table.insert(rows, { name = page.name, ref = page.ref or page.name })
    end
  end

  if ctx.phrase and ctx.phrase ~= "" then
    rows = search.rank(rows, ctx.phrase, { fields = { name = { weight = 1, segments = true } } })
  end
  return query [[from row = rows order by row.name]]
end

view.define {
  name = "pagesOnlyNavigation",
  title = "Pages Only",
  command = "Navigate: Pages Only",
  dock = "lhs",
  supportedDocks = { "lhs", "rhs" },
  followEditor = true,
  refreshOn = { "index", "folder:changed" },
  search = "source",
  presentation = { mode = "tree", foldersFirst = false, limit = 500 },
  source = treeSource,
  onSelect = function(row)
    if row.ref then editor.navigate(row.ref) end
    return false
  end,
}
```
