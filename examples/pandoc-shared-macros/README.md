# Expand a shared TeX macro file in Djot and CommonMark math

Use the same definitions for a Word document, MathML in HTML and LaTeX output. The input reader only needs to recognize math. The [Lua filter](expand.lua) supplies the definitions before the writer sees the formulas.

## Try the two readers

Run these commands from this directory with Pandoc 3.14. They use [definitions.tex](definitions.tex), where `\sq{x}` expands to `x^{2}` and `\ratio{a}{b}` expands to `\frac{a^{2}}{b}`.

```sh
pandoc -f djot sample.dj --lua-filter=expand.lua -t native
pandoc -f djot sample.dj --lua-filter=expand.lua --fail-if-warnings -o sample.docx
pandoc -f commonmark_x sample.md --lua-filter=expand.lua --math-method=mathml -o sample.html
pandoc -f commonmark_x sample.md --lua-filter=expand.lua -t latex
```

The first command shows an inline square and a display fraction. Word gets editable equation elements. The last paragraph still shows the literal command as code.

To use your own trusted definitions, set `MATH_MACROS_FILE` in the environment running Pandoc. The default path is relative to the current working directory. For example, in a POSIX shell:

```sh
MATH_MACROS_FILE="./definitions.tex" pandoc -f commonmark_x sample.md --lua-filter=expand.lua -t native
```

## How the filter works

For each distinct formula containing a backslash, it asks [pandoc.read](https://pandoc.org/lua-filters.html#pandoc.read) to parse the definitions and a single delimited formula with [latex_macros](https://pandoc.org/MANUAL.html#extension-latex_macros) enabled. The empty fourth argument gives the inner reader an empty file set. Only the resulting TeX text is copied into the original math node. This keeps its inline or display type and avoids adding a definitions block to the document. Place this filter before any filters that turn math into images or raw markup.

Use simple, self-contained definitions supported by Pandoc. This does not run a TeX engine or load packages. Definitions inside one equation do not carry over to the next. The filter stops if the inner reader produces extra document content. An unknown command can still pass through as TeX, so check the actual target and its warnings. Long definition files add work for each new formula.

## Check the output

Run `python3 check.py` with Python 3.9 or newer and Pandoc 3.14 on your path. It compares the unfiltered and filtered syntax trees, inspects both MathML and the native equations inside each DOCX archive, and checks LaTeX delimiters. It also tries another file path, repeated formulas, plain math and a definitions file with stray prose. The DOCX check reads the XML without opening a desktop editor.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
