-- Load in the buffer where you normally run :make.
vim.api.nvim_buf_create_user_command(0, 'MakeLocations', function(args)
  local buf = vim.api.nvim_get_current_buf()
  local saved = vim.bo[buf].errorformat
  vim.bo[buf].errorformat = '%A%f:%l:%c:%m,%C%m'
  local ok, err = pcall(vim.cmd.make, { bang = args.bang })
  if vim.api.nvim_buf_is_valid(buf) then
    vim.bo[buf].errorformat = saved
  end
  if not ok then error(err) end
end, { bang = true })
