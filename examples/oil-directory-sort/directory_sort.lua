-- For local Oil directories on systems that report a real birth time.
return function(folder)
  local cache = require("oil.cache")
  local fields = require("oil.constants")
  local uv = vim.uv
  local path = vim.fs.normalize(vim.fn.fnamemodify(folder, ":p")):gsub("/+$", "")
  local target = "oil://" .. path .. "/"

  require("oil.columns").register("recent_here", {
    create_sort_value_factory = function()
      -- Keep the keys stable for this sort only. Refresh gets a new table.
      local keys = {}
      return function(entry)
        local id = entry[fields.FIELD_ID]
        if cache.get_parent_url(id) ~= target then
          return 0
        end
        if keys[id] == nil then
          local meta = entry[fields.FIELD_META]
          local stat = meta and meta.stat
          if not stat then
            stat = uv.fs_lstat(path .. "/" .. entry[fields.FIELD_NAME])
          end
          local t = stat and stat.birthtime
          keys[id] = t and (t.sec + t.nsec / 1e9) or 0
        end
        return keys[id]
      end
    end,
  })

  return { { "type", "asc" }, { "recent_here", "desc" }, { "name", "asc" } }
end
