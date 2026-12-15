-- Run after mini.pick and mini.extra setup.
return function(delay, opts)
  local pick = require('mini.pick')
  local extra = require('mini.extra')
  assert(not pick.is_picker_active(), 'Start from the source buffer')
  local id = vim.api.nvim_create_autocmd('User', {
    pattern = 'MiniPickStart',
    once = true,
    callback = function()
      local native = pick.get_picker_opts().source.match
      local function delayed(items, indices, query)
        if #query == 0 then return native(items, indices, query) end
        local tick = pick.get_querytick()
        local snapshot = vim.deepcopy(query)
        vim.defer_fn(function()
          if not pick.is_picker_active() or pick.get_querytick() ~= tick then return end
          if pick.get_picker_opts().source.match ~= delayed then return end
          native(items, indices, snapshot)
        end, delay or 300)
      end
      pick.set_picker_opts({ source = { match = delayed } })
    end,
  })
  local ok, result = pcall(extra.pickers.lsp, { scope = 'workspace_symbol_live' }, opts)
  pcall(vim.api.nvim_del_autocmd, id)
  if not ok then error(result) end
  return result
end
