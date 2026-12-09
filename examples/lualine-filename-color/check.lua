-- nvim --headless -u NONE -i NONE -l check.lua /absolute/path/to/lualine.nvim
assert(arg[1], 'Pass the lualine.nvim checkout path')
vim.opt.runtimepath:prepend(arg[1])
vim.o.termguicolors = true
vim.o.columns = 230
local root = vim.fn.tempname()
vim.fn.mkdir(root .. '/parent%dir', 'p')
local file = root .. '/parent%dir/note%[+].md'
vim.fn.writefile({ 'existing note' }, file)
local component = dofile(vim.fn.fnamemodify(arg[0], ':p:h') .. '/filename_color.lua')
local ll = require('lualine')
ll.setup({
  options = { theme = 'gruvbox', icons_enabled = false, component_separators = '', section_separators = '' },
  sections = { lualine_a = {}, lualine_b = {}, lualine_c = { component, function() return 'neighbor' end },
    lualine_x = {}, lualine_y = {}, lualine_z = {} },
})
local function check(label, name, marker, fg)
  ll.refresh({ force = true })
  local value = vim.api.nvim_eval_statusline(ll.statusline(true), { highlights = true, maxwidth = 230 })
  local path = vim.fn.expand('%:p:~')
  local start, finish = value.str:find(path, 1, true)
  assert(start and value.str:sub(finish + 1, finish + #marker) == marker, label .. ': ' .. value.str)
  local function color(pos)
    local group
    for _, hl in ipairs(value.highlights) do
      if hl.start >= pos then break end
      group = hl.group
    end
    return vim.api.nvim_get_hl(0, { name = assert(group), link = false }).fg
  end
  local parent = color(start)
  for i = start, finish - #name do assert(color(i) == parent, label .. ' directory') end
  for i = finish - #name + 1, finish do assert(color(i) == fg, label .. ' basename') end
  assert(parent ~= fg)
  for i = finish + 1, finish + #marker do assert(color(i) == parent, label .. ' marker') end
  assert(color(assert(value.str:find('neighbor', finish, true))) == parent)
  print(label .. ': ' .. name .. marker)
end
local function run()
  vim.cmd.edit(vim.fn.fnameescape(file))
  check('clean', 'note%[+].md', '', 0xE9EFFC)
  vim.api.nvim_buf_set_lines(0, 0, 1, false, { 'revised note' })
  check('edited', 'note%[+].md', ' [+]', 0xFBA76A)
  vim.cmd.write()
  check('saved', 'note%[+].md', '', 0xE9EFFC)
  assert(vim.fn.readfile(file)[1] == 'revised note')
  vim.bo.readonly = true
  check('read-only', 'note%[+].md', ' [-]', 0xE9EFFC)
  vim.cmd.edit(vim.fn.fnameescape(root .. '/parent%dir/new.md'))
  check('new', 'new.md', ' [New]', 0xE9EFFC)
  vim.api.nvim_buf_set_lines(0, 0, -1, false, { 'first line' })
  check('new and edited', 'new.md', ' [+][New]', 0xFBA76A)
end
local ok, err = pcall(run)
vim.fn.delete(root, 'rf')
assert(ok, err)
