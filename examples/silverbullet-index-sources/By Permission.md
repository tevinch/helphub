# Index sources

```space-lua
-- Take one snapshot when the library loads, outside the query loop.
local bundled = {}
for _, f in ipairs(space.listFiles()) do
  if f.perm == "ro" and string.startsWith(f.name, "Library/") then
    bundled[f.name] = true
  end
end

-- These two editable repository definitions ship with version 3.0.1.
-- Delete either line if you want that definition in your results.
bundled["Library/Repository/Std.md"] = true
bundled["Library/Repository/SilverBulletMD.md"] = true

local omit = {
  -- ["Library/Index Sources"] = true,
  -- ["Journal/2026-11-19"] = true,
  -- ["Library/Config"] = true,
}

function myIndexSource(name, kind)
  if type(name) ~= "string" or name == "" then return false end
  if kind == "document" then return not bundled[name] end
  return not bundled[name .. ".md"] and not omit[name]
end
```
