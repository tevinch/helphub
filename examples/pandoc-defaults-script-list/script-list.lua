-- Print a defaults file containing just the ordered script URLs.
assert(#arg > 0, "usage: pandoc lua script-list.lua PROFILE.yaml [PROFILE.yaml ...]")

local variables = {}
for _, profile in ipairs(arg) do
  local options = pandoc.cli.parse_options({"--defaults=" .. profile})
  local value = options.variables.js
  if value ~= nil then
    if type(value) == "string" then
      value = pandoc.List{value}
    end
    assert(pandoc.utils.type(value) == "List",
           profile .. ": variables.js must be a string or a list of strings")
    variables.js = variables.js or pandoc.List{}
    for _, url in ipairs(value) do
      assert(type(url) == "string", profile .. ": expected a string in variables.js")
      variables.js:insert(url)
    end
  end
end

print(pandoc.json.encode({variables = variables}))
