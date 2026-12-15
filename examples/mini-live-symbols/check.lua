if #vim.api.nvim_list_uis() > 0 then error("Run this check in a fresh headless instance") end
local function check_all()
  local root = vim.fn.fnamemodify(debug.getinfo(1, 'S').source:sub(2), ':p:h')
  vim.opt.runtimepath:prepend(assert(vim.env.MINI))
  require('mini.pick').setup()
  require('mini.extra').setup()
  local live = dofile(root .. '/live.lua')
  local tmp = vim.fn.tempname()
  vim.fn.mkdir(tmp, 'p')
  vim.cmd.cd(vim.fn.fnameescape(tmp))
  local source = { 'class Demo {', '  getPrimary();', '  getPrimitive();', '}' }
  vim.fn.writefile(source, 'Demo.java')
  vim.fn.writefile({ 'class Caller {}' }, 'Caller.java')
  local log = tmp .. '/queries'
  vim.fn.writefile({}, log)
  vim.cmd.edit('Caller.java')
  local client = assert(vim.lsp.start({
    name = 'test-symbols',
    cmd = { 'python3', root .. '/symbols.py', tmp .. '/Demo.java', log },
    root_dir = tmp,
  }))
  assert(vim.wait(4000, function() return vim.lsp.get_client_by_id(client).initialized end))
  local pick = require('mini.pick')
  local function keys(s)
    vim.api.nvim_feedkeys(vim.api.nvim_replace_termcodes(s, true, false, true), 't', false)
  end
  local function queries() return vim.fn.readfile(log) end
  local function clear_log() vim.fn.writefile({}, log) end
  local function check(got, want)
    if not vim.deep_equal(got, want) then
      error(('Expected %s, got %s'):format(vim.inspect(want), vim.inspect(got)))
    end
  end
  local function run(use_delay)
    if vim.fn.expand('%:t') ~= 'Caller.java' then vim.cmd.edit('Caller.java') end
    clear_log()
    local rows, early, name, current
    vim.defer_fn(function() keys('getPrim') end, 50)
    vim.defer_fn(function() early = queries() end, 200)
    vim.defer_fn(function()
      local buf = pick.get_picker_state().buffers.main
      rows = vim.api.nvim_buf_get_lines(buf, 0, -1, false)
      name = pick.get_picker_opts().source.name
      keys('<C-n>')
    end, 650)
    vim.defer_fn(function()
      current = pick.get_picker_matches().current
      keys('<CR>')
    end, 750)
    local opts = { source = { name = 'Methods' } }
    if use_delay then
      live(300, opts)
      check(early, {})
      check(queries(), { 'getPrim' })
    else
      MiniExtra.pickers.lsp({ scope = 'workspace_symbol_live' }, opts)
      check(queries(), { 'g', 'ge', 'get', 'getP', 'getPr', 'getPri', 'getPrim' })
    end
    check(name, 'Methods')
    check(#rows, 2)
    assert(rows[1]:find('getPrimary') and rows[2]:find('getPrimitive'))
    assert(rows[2]:find('Demo.java') and rows[2]:find('Method'))
    check(current.lnum, 3)
    check(vim.fn.expand('%:t'), 'Demo.java')
    check(vim.api.nvim_win_get_cursor(0), { current.lnum, current.col - 1 })
    check(vim.api.nvim_buf_get_lines(0, 0, -1, false), source)
    check(vim.fn.readfile('Caller.java'), { 'class Caller {}' })
    print(vim.inspect(queries()), vim.inspect(rows), '→ Demo.java line 3')
    return rows
  end
  local expected = run(false)
  check(run(true), expected)
  check(run(true), expected)
  vim.cmd.edit('Caller.java')
  clear_log()
  local count
  vim.defer_fn(function() keys('get') end, 50)
  vim.defer_fn(function() keys('Prim') end, 470)
  vim.defer_fn(function() keys('<C-u>') end, 910)
  vim.defer_fn(function()
    count = #pick.get_picker_items()
    keys('later<Esc>')
  end, 1000)
  live(300)
  check(count, 0)
  check(queries(), { 'get', 'getPrim' })
  local other
  vim.defer_fn(function()
    other = pick.get_picker_matches().current
    keys('<Esc>')
  end, 500)
  pick.start({ source = { name = 'Independent', items = { 'still here' } } })
  check(queries(), { 'get', 'getPrim' })
  check(other, 'still here')
  print('Pauses, clear, pending close and independent picker passed')
  vim.lsp.get_client_by_id(client):stop(true)
end
local ok, err = xpcall(check_all, debug.traceback)
if not ok then
  print(err)
  vim.cmd('cquit 1')
end
vim.cmd('qa')
