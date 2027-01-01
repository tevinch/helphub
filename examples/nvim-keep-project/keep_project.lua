-- Pass a literal directory name. Resolve it before changing any scope.
local function change(scope, path)
  assert(scope == "cd" or scope == "tcd", "use cd or tcd")
  local fn = vim.fn
  local target = fn.fnamemodify(path, ":p")
  local tab = scope == "cd" and fn.haslocaldir(-1, 0) == 1 and fn.getcwd(-1, 0)
  local win = fn.haslocaldir(0) == 1 and fn.getcwd(0)

  local function set(cmd, dir)
    vim.api.nvim_cmd({ cmd = cmd, args = { dir }, magic = { file = false, bar = false } }, {})
  end

  set(scope, target)
  if tab then set("tcd", tab) end
  if win then set("lcd", win) end
end

return change
