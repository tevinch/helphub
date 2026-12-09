-- A filename component for sections.lualine_c.
return {
  'filename',
  path = 3,
  shorting_target = 0,
  file_status = true,
  newfile_status = true,
  fmt = function(text, component)
    local basename = vim.fn.expand('%:t')
    if basename == '' then return text end
    -- lualine has already escaped literal percent signs for the statusline.
    local escaped = basename:gsub('%%', '%%%%')
    local separator = package.config:sub(1, 1)
    local start = text:match('^.*' .. separator .. '()') or 1
    local finish = start + #escaped - 1
    if text:sub(start, finish) ~= escaped then return text end
    if not component.basename_hl then
      component.basename_hl = component:create_hl(function()
        return { fg = vim.bo.modified and '#FBA76A' or '#E9EFFC' }
      end, 'basename')
    end
    return text:sub(1, start - 1)
      .. component:format_hl(component.basename_hl) .. escaped
      .. component:get_default_hl() .. text:sub(finish + 1)
  end,
}
