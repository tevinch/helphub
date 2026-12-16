-- Load once, after configuring Noice with popupmenu.enabled = false.
-- Keep your existing CmdlineChanged / wildtrigger() autocmd.
local api = vim.api
local ns = api.nvim_create_namespace("colon.menu")
local group = api.nvim_create_augroup("ColonMenu", { clear = true })
local depth = 0

api.nvim_create_autocmd("CmdlineEnter", {
  group = group,
  pattern = ":",
  callback = function()
    local config = require("noice.config")
    if depth == 0 then
      if not config.is_running() or not config.options.cmdline.enabled then return end
      local popup = config.options.popupmenu
      if popup.enabled or popup.backend ~= "nui" then return end
      for _, ui in ipairs(api.nvim_list_uis()) do
        if ui.ext_popupmenu or ui.ext_cmdline then return end
      end
      local menu = require("noice.ui.popupmenu")
      local events = {
        popupmenu_show = menu.on_show,
        popupmenu_select = menu.on_select,
        popupmenu_hide = menu.on_hide,
      }
      vim.ui_attach(ns, { ext_popupmenu = true }, function(event, ...)
        local handler = events[event]
        if handler then
          handler(event, ...)
          return true
        end
      end)
    end
    depth = depth + 1
  end,
})

api.nvim_create_autocmd("CmdlineLeave", {
  group = group,
  pattern = ":",
  callback = function()
    if depth == 0 then return end
    depth = depth - 1
    if depth == 0 then
      vim.ui_detach(ns)
      require("noice.ui.popupmenu").on_hide()
    end
  end,
})
