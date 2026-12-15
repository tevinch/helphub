-- Page numbers are PDF positions, starting at 1. No PDF is opened here.
local pending

local function message(text)
    app.openDialog(text, {"OK"}, "", true)
end

function initUi()
    app.registerUi({menu="Insert PDF pages from a list…", callback="chooseOrder"})
end

function chooseOrder()
    pending = nil
    app.fileDialogOpen("readOrder", {"*.txt"})
end

function readOrder(path)
    if not path or path == "" then return end
    local file = io.open(path, "rb")
    if not file then return message("Could not read the page list.") end
    local text = file:read(4097)
    file:close()
    if not text or #text > 4096 then
        return message("Choose a nonempty text file of at most 4 KiB.")
    end

    local doc = app.getDocumentStructure()
    if not doc.pdfBackgroundFilename or doc.pdfBackgroundFilename == "" then
        return message("Open a notebook with a linked PDF first.")
    end
    local order = {}
    for token in text:gmatch("%S+") do
        local n = tonumber(token)
        if not token:match("^%d+$") or not n or n < 1 or n > 999999 then
            return message("Use positive PDF page numbers separated by spaces or newlines.")
        end
        if #order >= 100 then return message("Choose at most 100 pages at a time.") end
        local ok, label = pcall(app.getPageLabel, n)
        if not ok or label == nil then
            return message("Page " .. n .. " is unavailable. Check the background PDF.")
        end
        order[#order + 1] = n
    end
    if #order == 0 then return message("The file has no page numbers.") end

    pending = {order=order, after=doc.currentPage, count=#doc.pages,
               pdf=doc.pdfBackgroundFilename, notebook=doc.xoppFilename}
    local preview = {}
    for i, n in ipairs(order) do
        preview[i] = tostring(n) .. (i % 8 == 0 and "\n" or " ")
    end
    app.openDialog("Insert after notebook page " .. doc.currentPage .. "?\nPDF pages in order\n" ..
        table.concat(preview), {"Cancel", "Insert"}, "confirmOrder")
end

function confirmOrder(button)
    local plan = pending
    pending = nil
    if button ~= 2 or not plan then return end
    local doc = app.getDocumentStructure()
    if #doc.pages ~= plan.count or doc.currentPage ~= plan.after or
        doc.pdfBackgroundFilename ~= plan.pdf or doc.xoppFilename ~= plan.notebook then
        return message("The document changed. Choose the list again.")
    end

    for i, n in ipairs(plan.order) do
        local target = plan.after + i
        app.setCurrentPage(target - 1)
        app.activateAction("new-page-after")
        local now = app.getDocumentStructure()
        if #now.pages ~= plan.count + i or now.pages[target].isAnnotated then
            return message("Stopped at item " .. i .. ". Cancel any page picker and check prior inserts. " ..
                "Use a plain new-page template, then try again.")
        end
        app.setCurrentPage(target)
        if app.getDocumentStructure().currentPage ~= target or
            not pcall(app.changeBackgroundPdfPageNr, n, false) then
            return message("Stopped at item " .. i .. ". Check the newly inserted pages before saving.")
        end
        app.refreshPage()
    end
    app.scrollToPage(plan.after + 1)
end
