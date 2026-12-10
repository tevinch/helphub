import { languages, process, settings } from "mayoi";

async function format(doc, pathSetting, args) {
  const result = await process.run(settings.get(pathSetting), args, {
    input: await doc.text()
  });
  if (result.code !== 0) {
    console.warn(result.stderr);
    return null;
  }
  return result.stdout;
}

languages.registerFormatter("paired-formatters.ruff", doc =>
  format(doc, "ruffPath", ["format", "--stdin-filename", doc.path, "-"])
);
languages.registerFormatter("paired-formatters.oxfmt", doc =>
  format(doc, "oxfmtPath", ["--stdin-filepath", doc.path])
);
