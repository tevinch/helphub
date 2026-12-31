local api, uv = vim.api, vim.uv
vim.opt.runtimepath:prepend(assert(vim.env.OIL_DIR, "Set OIL_DIR to oil.nvim"))
local root = vim.fn.tempname() .. " sorting check"
vim.fn.mkdir(root, "p")
root = assert(uv.fs_realpath(root))

local function verify()
  local downloads, src = root .. "/My Downloads", root .. "/src"
  for _, dir in ipairs({ downloads, src }) do
    vim.fn.mkdir(dir)
    vim.fn.writefile({ "older" }, dir .. "/alpha")
    vim.wait(50)
    vim.fn.writefile({ "newer" }, dir .. "/zulu")
    vim.fn.writefile({ "hidden" }, dir .. "/.skip")
    -- Make the older file look newer by modification time.
    assert(uv.fs_utime(dir .. "/alpha", os.time(), os.time() + 10))
    local a = uv.fs_stat(dir .. "/alpha")
    local z = uv.fs_stat(dir .. "/zulu")
    assert(a.mtime.sec > z.mtime.sec)
    assert(z.birthtime.sec > a.birthtime.sec or
      (z.birthtime.sec == a.birthtime.sec and z.birthtime.nsec > a.birthtime.nsec),
      "This check needs a filesystem that distinguishes the two creation times")
  end

  local oil = require("oil")
  local sort = dofile("directory_sort.lua")(downloads .. "/")
  oil.setup({
    columns = {},
    view_options = { sort = sort, show_hidden = false },
    watch_for_changes = false,
  })
  local function open(dir)
    local ready = false
    oil.open(dir, {}, function() ready = true end)
    assert(vim.wait(3000, function() return ready end), "Oil did not open " .. dir)
    return api.nvim_get_current_win(), api.nvim_get_current_buf()
  end
  local function names(buf)
    local files = {}
    for n = 1, api.nvim_buf_line_count(buf) do
      local item = oil.get_entry_on_line(buf, n)
      if item then files[#files+1] = item.name end
    end
    return table.concat(files, ",")
  end
  local function expect(buf, order)
    assert(vim.wait(2000, function() return names(buf) == order end),
      names(buf) .. " expected " .. order)
  end

  local a, left = open(downloads)
  expect(left, "zulu,alpha")
  vim.cmd.vsplit()
  local b, right = open(src)
  expect(right, "alpha,zulu")
  for _ = 1, 2 do
    api.nvim_set_current_win(a)
    expect(left, "zulu,alpha")
    api.nvim_set_current_win(b)
    expect(right, "alpha,zulu")
  end

  api.nvim_buf_set_lines(right, -1, -1, false, { "pending" })
  assert(vim.bo[right].modified)
  api.nvim_set_current_win(a)
  vim.fn.writefile({ "latest" }, downloads .. "/omega")
  require("oil.actions").refresh.callback()
  expect(left, "omega,zulu,alpha")
  assert(vim.bo[right].modified and api.nvim_buf_get_lines(right, -2, -1, false)[1] == "pending")
  assert(not uv.fs_stat(src .. "/pending"))
  api.nvim_win_set_cursor(a, { 1, 0 })
  assert(oil.get_cursor_entry().name == "omega")
  oil.select()
  assert(vim.wait(3000, function()
    return api.nvim_buf_get_name(0) == downloads .. "/omega"
  end))
  assert(api.nvim_get_current_line() == "latest")
  assert(vim.bo[right].modified and not uv.fs_stat(src .. "/pending"))
  print("Two independent orders, new file on refresh, pending edit kept and latest file opened.")
end

local ok, err = xpcall(verify, debug.traceback)
vim.fn.delete(root, "rf")
if not ok then error(err) end
