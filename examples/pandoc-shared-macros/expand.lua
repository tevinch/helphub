-- Use one trusted file of simple TeX definitions across all input readers.
local path = os.getenv("MATH_MACROS_FILE") or "definitions.tex"
local file = assert(io.open(path, "r"))
local definitions = assert(file:read("*a"))
file:close()

local expanded = {}
function Math(el)
  local text = el.text
  if not text:find("\\", 1, true) then return nil end
  if not expanded[text] then
    local source = definitions .. "\n\n$$\n" .. text .. "\n$$"
    -- An empty read environment gives this inner reader no extra files.
    local blocks = pandoc.read(source, "latex+latex_macros", {}, {}).blocks
    assert(#blocks == 1 and blocks[1].t == "Para" and #blocks[1].content == 1
      and blocks[1].content[1].t == "Math",
      "Expected one formula. Check the definitions file and math delimiters.")
    expanded[text] = blocks[1].content[1].text
  end
  el.text = expanded[text] -- Keep the original inline/display distinction.
  return el
end
