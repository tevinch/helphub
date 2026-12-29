export async function matchingPages(client, query, {section, type, filters, batch = 50}) {
  if (!Number.isSafeInteger(batch) || batch < 1) throw new RangeError("Invalid batch size");
  const matches = [];
  let offset = 0;
  while (true) {
    const {results, total} = await client.search(query, {
      filters, groupByPage: true, limit: batch, offset
    });
    for (const page of results) {
      const scope = page.meta?.scope;
      if (!scope) throw new Error("Missing search metadata");
      if (scope.kind === "page" && scope.section === section &&
          (type === undefined || scope.type === type)) matches.push(page);
    }
    offset += results.length;
    if (offset >= total) return matches;
    if (!results.length) throw new Error("Incomplete search results");
  }
}

for (const form of document.querySelectorAll("form[data-client]")) {
  const {createSearch} = await import(form.dataset.client);
  const client = createSearch();
  const status = form.querySelector('[role="status"]');
  const list = form.querySelector("ol");
  const more = form.querySelector('[type="button"]');
  let sequence = 0;
  form.onsubmit = async event => {
    event.preventDefault();
    const request = ++sequence;
    const query = form.querySelector("input").value.trim();
    list.replaceChildren();
    more.hidden = true;
    status.textContent = "";
    if (!query) return;
    try {
      const pages = await matchingPages(client, query, {section: form.dataset.section});
      if (request !== sequence) return;
      status.textContent = "Matches " + pages.length;
      let shown = 0;
      const showMore = () => {
        // One per click to make pagination visible with two pages.
        for (const page of pages.slice(shown, shown + 1)) {
          const link = document.createElement("a");
          link.href = page.url;
          link.textContent = page.meta.label;
          const row = document.createElement("li");
          row.append(link);
          list.append(row);
          shown++;
        }
        more.hidden = shown >= pages.length;
      };
      more.onclick = showMore;
      showMore();
    } catch {
      if (request === sequence) status.textContent = "Search unavailable";
    }
  };
}
