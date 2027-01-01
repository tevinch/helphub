# HelpHub

Runnable examples and focused guides for practical development questions. Each explains its scope and what was checked; runnable examples include setup instructions.

| Example or guide | Use it to |
| --- | --- |
| [Preserve intentional line breaks through shfmt](examples/shfmt-split-word) | Split a long literal across printf arguments and verify the resulting bytes in a temporary home. |
| [Filter displayed row totals in a VTable pivot](examples/vtable-row-status) | Use header roles to distinguish single-record subtotals from detail cells. |
| [Show units in a Trackio report](examples/trackio-axis-units) | Share a labeled figure in the same run while preserving numeric metric keys. |
| [Sort Quartz backlinks by title](examples/quartz-backlink-order) | Reorder the rendered backlink list after a build while preserving each original link. |
| [Keep drafts in TanStack Form while filters live in an atom](examples/form-atom-draft) | Keep edits during submission and distinguish them from browser history updates. |
| [Reuse transparent WebP assets in React-pdf](examples/pdf-webp-assets) | Convert once per size, preserve transparency and flag animated input before rendering. |
| [Localize Ionic sheet and input buttons](examples/ionic-localized-controls) | Own the accessible names and keep sheet resizing, clearing and input focus working. |
| [Keep project directories across Neovim directory changes](examples/nvim-keep-project) | Change the fallback directory and preserve active tab and window overrides. |
| [Keep a map visible under filled Lilaq contours](examples/lilaq-map-overlay) | Apply one opacity to the completed plot so overlapping bands do not hide the map. |
| [Read a Tokio file into a custom allocator vector](examples/tokio-allocator-read) | Append bytes through EOF and reserve spare capacity in the caller’s vector. |
| [Weight page titles separately in Hugo search](examples/hugo-fragment-weights) | Rank pages and fragments before grouping, with one YAML title per page. |
| [Move open JupyterLab tabs by ID](examples/lab-live-tabs) | List pane positions and move the same editor relative to another tab. |
| [Alias joined tables in polyglot-sql](examples/polyglot-join-aliases) | Set aliases on the table nodes and retain the original join conditions. |
| [Show two shortcut choices in one Nuxt UI tooltip](examples/nuxt-shortcut-choices) | Group keycaps by chord and bind both shortcuts to the same editor command. |
| [Write a multiline Git history picker in Xonsh](examples/xonsh-git-browser) | Pass two argument lists to a single pipeline and open commits by their full IDs in fzf. |
| [Fit a Keras classifier on SciPy CSR features](examples/keras-csr-classifier) | Keep feature batches sparse through fitting, prediction and cross-validation. |
| [Match Markdown All in One links in Pandoc](examples/pandoc-markdown-toc) | Keep the editor’s TOC and check each link after a heading edit. |
| [Sort SurveyJS matrix rows by answer labels](examples/survey-matrix-label-sort) | Compare tag box and checkbox text before paging without changing answer IDs. |
| [Export one Valibot union as oneOf](examples/exclusive-union) | Reuse the generated branches and leave overlapping unions alone. |
| [Sort downloads by creation time in Oil](examples/oil-directory-sort) | Show recent files first in one directory and keep names in order in the other split. |
| [Move and resize a selection in React-Grid-Layout](examples/rgl-group-move) | Drag several dashboard tiles together and keep their individual coordinates. |
| [Read EditorConfig results before closing stdin](examples/editorconfig-pipe) | Keep one C process open and delimit even an empty set of properties. |
| [Check for related rows in TanStack DB](examples/tanstack-live-exists) | Keep one live row per task and filter on two independent matches. |
| [Respect reduced motion in Cytoscape.js](examples/cytoscape-reduced-motion) | Apply one preference to grid layouts, queued node moves and the viewport. |
| [Toggle picked and highlighted commands in fish history](examples/fzf-fish-previews) | Give either preview the full area and return the selected commands to the editable prompt. |
| [Switch Tabulator colors without rebuilding CSS](examples/tabulator-theme-tokens) | Use cascade layers for header, row, hover and selection colors while keeping the compiled defaults. |
| [Scope Hugo search to the current section](examples/hugo-section-search) | Use one partial across languages, filter grouped results by page metadata and paginate the matches. |
| [Reopen VisPy plots from one Python prompt](examples/vispy-repl-plots) | Give each figure a fresh Qt process while keeping data in your interpreter. |
| [Pick quarter hours beside Nuxt UI time fields](examples/nuxt-time-options) | Share typed times and popover choices with a bounded single field or a same-day range. |
| [Keep notes and facet links in OpenRefine](examples/openrefine-project-notes) | Keep long notes out of the project list and restore a filtered view after a restart. |
| [Follow Dufs logs without successful health checks](examples/dufs-health-log) | Filter the exact GET 200 stream on a Unix socket while keeping failed probes and access records visible. |
| [Hide Colors in the BlockNote drag handle menu](examples/blocknote-color-menu) | Keep saved colors and other default actions while a setting controls the picker. |
| [Count Clang locations in Neovim quickfix](examples/nvim-make-locations) | Keep carets and source excerpts with their diagnostics and restore the usual parser after each build. |
| [Ship only WOFF2 fonts with BlockNote math](examples/blocknote-woff2) | Trim KaTeX fallback URLs before Vite copies the fonts and compare both builds. |
| [Preview sqlite-utils inserts against a copy](examples/sqlite-insert-preview) | Check new columns, defaults and constraint failures before importing into an existing table. |
| [Serve a single package file with Nitro](examples/nitro-single-asset) | Expose one JavaScript file at the root in development and production while keeping the rest of the package private. |
| [Preview a YAML subtree with bat](examples/bat-yaml-key) | Keep the key, source order, comments and literal placeholders in a Compose service. |
| [Keep a D2 grid within the glob budget](examples/d2-grid-defaults) | Place the wildcard after explicit cell colors and check all 324 positions in the SVG. |
| [Select the right day on dense Observable Plot charts](examples/plot-daily-tip) | Anchor tips to measured dots and keep missing days selectable with a single pointer target per date. |
| [Share a Shiki theme with Mantine JsonViewer](examples/mantine-shiki-json) | Read colors from the active JSON grammar and keep the preview tree interactive. |
| [Apply Toasty migrations in a separate binary](examples/toasty-migration-command) | Run pending SQLite migrations once and check the applied and skipped counts on a second run. |
| [Clear a single column in a Bun update](examples/bun-null-column) | Write SQL NULL explicitly while retaining other assignments and leaving unrelated columns alone. |
| [Route translation errors in TanStack Form v2](examples/tanstack-form-translations) | Show a summary for one multilingual editor and keep errors on individual fields elsewhere. |
| [Enter partial dates with Mantine MaskInput](examples/mantine-date-masks) | Validate month and year fields and submit a complete ISO date. |
| [Set MarkdownX columns per form](examples/markdownx-columns) | Keep the editor width local to one Django form while preserving its preview. |
| [Close a pdfmake table on each page in one layout](examples/pdfmake-page-borders) | Draw only the missing bottom rules while keeping the repeated header and original page breaks. |
| [Keep multiline tracing messages and fields separate](examples/tracing-multiline-fields) | Indent diagnostics and give each structured field its own line. |
| [Supply weekday labels to Vuetify date pickers](examples/vuetify-picker-weekdays) | Align custom labels with the calendar when a browser lacks locale data. |
| [Copy article images with Eleventy installed in a subdirectory](examples/eleventy-site-root) | Keep the tools in a hidden folder and let images follow each page to its permalink. |
| [Describe future string variants in Schemars](examples/schemars-open-enum) | Keep the serialized enum names in a JSON Schema that accepts new strings. |
| [Keep data columns visible in TanStack Table](examples/tanstack-visible-columns) | Guard individual and bulk changes without locking one particular data column. |
| [Export a Jupyter report from a saved marimo session](examples/marimo-saved-report) | Keep Markdown and results without running the notebook cells again. |
| [Keep wallpaper colors out of Lazygit dotfiles](examples/lazygit-theme-files) | Load a generated palette beside a tracked configuration without rewriting it. |
| [Inspect nested logfmt and JSON in lnav](examples/lnav-nested-logfmt) | Read the focused log line as paths and values in the SQL view. |
| [Type Tiptap’s static React node mappings](examples/tiptap-static-node-mapping) | Catch renamed nodes and misspelled attributes while rendering rich text on the server. |
| [Retry selected Prefect deployments](examples/prefect-deployment-retries) | Give one schedule a retry policy while sharing the flow with other deployments. |
| [Choose the error label for an Anyhow CLI](examples/anyhow-localized-errors) | Localize the failure label while keeping the error chain and a failing exit status. |
| [Wrap a Vuetify alert action in narrow containers](examples/vuetify-alert-actions) | Move the optional button below the message when the alert runs out of room. |
| [Keep a flat item index in Swiper](examples/swiper-virtual-columns) | Jump to the same item as a virtual list switches between one and two rows. |
| [Show square brackets literally in Spectre.Console](examples/spectre-literal-text) | Keep a coloured label while displaying messages and table cells as plain text. |
| [Toggle full file context in Lazygit](examples/lazygit-full-context) | Widen a colored diff with F8 and restore the context size you picked. |
| [Keep Radix suggestions on the same side while typing](examples/radix-popover-side) | Let the list shrink without losing collision handling on scroll and resize. |
| [Require a filter in Pydantic and JSON Schema](examples/pydantic-filter-schema) | Export the same rules for omitted, null and empty filters to a client validator. |
| [Read the settled state after eventless transitions](examples/statemachine-eventless-path) | Trace the first entry and final active state of a synchronous python-statemachine event. |
| [Check a return value and unexpected exceptions with Catch2](examples/catch2-one-call) | Call a method once and see how a wrong value differs from a thrown exception. |
| [Keep GridStack cells 100 pixels wide](examples/gridstack-fixed-cells) | Fit whole columns into a responsive dashboard and keep drag and resize coordinates aligned. |
| [Choose a Blowfish color scheme per page](examples/blowfish-page-palette) | Set a palette in Hugo front matter while other pages keep their usual colors. |
| [Run Pandera frame logic between column parsers](examples/pandera-parser-order) | Clean the inputs before routing rows and format the output column afterward. |
| [Catch style typos and variant maps in styled-components](examples/styled-object-keys) | Check nested style objects and flag a whole variant dictionary at the interpolation site. |
| [Show author initials in Delta blame](examples/delta-blame-initials) | Keep the short commit ID and free up room for source code. |
| [Check concurrent label writes in ASReview](examples/asreview-project-writes) | Distinguish a shared task queue from writes to individual project databases. |
| [Rank a city and its region together in FlexSearch](examples/flexsearch-city-region) | Put Vancouver, WA first for a state-specific query and keep aliases searchable. |
| [Trace request headers across Axios retries](examples/axios-retry-order) | Check when interceptors run and why an old value can survive a retry. |
| [Check an interrupted LanceDB append](examples/lancedb-interrupted-append) | Verify committed rows and versions when one of two concurrent local writes fails. |
| [Show C# parameter and return attributes in DocFX](examples/docfx-attribute-notes) | Keep the original XML comments and display the extracted attribute types in the generated HTML. |
| [Keep edge lengths separate from adjacency in pyunicorn](examples/pyunicorn-link-lengths) | Inspect named edge attributes and compare shortest paths by hops and by distance. |
| [Fit an Excalidraw drawing on one PDF page](examples/excalidraw-print-sheet) | Print a wide or tall SVG or PNG export locally with a choice of page sizes. |
| [Create a smaller Jailer model for a presentation](examples/jailer-table-subset) | Select tables across schemas and retain custom joins without rescanning the database. |
| [Open the CKEditor 5 overflow menu above a bottom toolbar](examples/ckeditor-overflow-above) | Keep automatic grouping and change the direction of the extra commands. |
| [Review every .orig pair in one Delta view](examples/delta-orig-pairs) | Compare nested backup files with their siblings in a single PowerShell pipeline. |
| [Check when JSON Server saves your edits](examples/json-server-writes) | Test disk writes, restarts and stale editor saves with a disposable JSON file. |
| [Read a patch in BlockNote](examples/blocknote-patch) | Highlight added and deleted lines, normalize language aliases and preserve existing code blocks. |
| [Browse one folder at a time to open a marimo notebook](examples/marimo-pick-file) | Choose a trusted local file through a directory link and pass its path to marimo edit. |
| [Localize Bits UI calendar messages](examples/bits-calendar-messages) | Keep one live update per selection and preserve the built-in date formatting. |
| [Type a class-based decorator with and without parentheses](examples/typed-decorator) | Preserve function and method signatures in Pyright with a callable instance. |
| [Share math macros across Djot and CommonMark](examples/pandoc-shared-macros) | Expand formulas with a Pandoc Lua filter and keep native Word equations and MathML. |
| [Render separate MDX trees from one TypeScript program](examples/typedoc-shared-program) | Use TypeDoc once per workspace and keep package guides alongside each versioned API directory. |
| [Give Nuxt UI tree items their own context actions](examples/nuxt-tree-menu) | Use the clicked row for menu actions while keeping selection, rendering and arrow keys intact. |
| [Check which uv reads S2FFT build settings](examples/uv-build-variables) | Verify the interpreter and the so3 build variable in a temporary offline environment. |
| [Preview pipx manifest changes before pruning](examples/pipx-sync-preview) | Inspect planned installs, pinned tools and conditional removals in a read-only JSON report. |
| [Read a FreshRSS feed through a chosen date](examples/freshrss-through-date) | Add a shortcut beside each Received date in the oldest-first feed view. |
| [Inspect page changes in SilverBullet](examples/silverbullet-event-data) | Log the event table and see the current and previous page names, including the first load. |
| [Give each missing ID its own group in dplyr](examples/dplyr-missing-ids) | Keep known IDs together and count every unidentified observation separately. |
| [Show Noice completions only while typing a colon command](examples/noice-command-menu) | Keep automatic suggestions below a floating command line and the native popup in Insert mode. |
| [Run newer Dagster hosts with an older code location](examples/dagster-host-first) | Check that a webserver and daemon can queue and run jobs in a separate environment. |
| [Search a Hugo manual directly from disk](examples/hugo-offline-search) | Keep Hugo’s search client and load index chunks from a local folder or an HTTP server. |
| [Reject one invalid pair of keyword arguments](examples/mypy-exclude-pair) | Use two mypy overloads to flag the forbidden call and accept the other three cases. |
| [Read Zig diagnostics in compile-mode with colors](examples/compile-mode-zig-colors) | Stop progress redraws, jump to compiler errors and rerun with the original arguments. |
| [Miniforge and UniGetUI](examples/miniforge-unigetui) | Identify the base interpreter and check which packages conda already manages. |
| [Enlarge article text in Obsidian Web Clipper Reader](examples/clipper-reader-size) | Keep the text controls working at half zoom or hide the chapter list at normal zoom. |
| [Hydrate an independent Solid widget](examples/solid-widget-hydration) | Keep early taps and the original server-rendered buttons whichever client bundle arrives first. |
| [Explicit nulls in CoalescingMergeTree](examples/clickhouse-explicit-null) | Clear a city, leave it unchanged or set an empty string in a batch update. |
| [Wait for a pause before sending workspace symbol queries](examples/mini-live-symbols) | Keep MiniExtra’s formatting and jumps while reducing requests during typing. |
| [Keep native dialog cancellation with React Router](examples/router-native-dialog) | Let Cancel close the dialog while Save posts to a route action or fetcher. |
| [Keep a hashed Wasm file and its ES module in sync](examples/esbuild-wasm-url) | Let esbuild name the binary and the importing entry in the same build. |
| [Filter SilverBullet queries by source](examples/silverbullet-index-sources) | Keep local pages, tags and documents while excluding the paths bundled with version 3.0.1. |
| [Dim PDF pages in Firefox with PDF.js](examples/pdfjs-page-light) | Adjust page brightness or invert the paper in a separate local reader while keeping the toolbar unchanged. |
| [Share one status region for dnd kit sorting](examples/dnd-kit-shared-announcements) | Report keyboard, mouse and touch moves through the same accessible status message. |
| [Complete thmtools environments with VimTeX](examples/vimtex-thmtools) | Use the declared names from the saved preamble in begin and end completions. |
| [Insert PDF backgrounds in Xournal++](examples/xournal-pdf-order) | Pick an ordered page list once and keep existing annotations on their original pages. |
| [Browse pages only in SilverBullet](examples/silverbullet-pages-tree) | Keep attachments in place and out of the navigation tree and its search results. |
| [Resize email images in SunEditor](examples/suneditor-fluid-images) | Keep drag handles and save a percentage width for a responsive table. |
| [Test multiline changes with StrykerJS](examples/stryker-overlap) | Check mutations that overlap edits across several files in one run. |
| [Leaflet with vector PMTiles](examples/leaflet-vector-pmtiles) | Keep Leaflet controls and popups over a Protomaps vector basemap. |
| [Export a table of contents with Trilium Markdown](examples/trilium-markdown-contents) | Generate a nested heading list that stays in the exported note. |
| [Separate Puck’s right panels from field tabs](examples/puck-inspector-panels) | Switch between Inspector and Interactions while keeping the native sidebar and field selection. |
| [Filter git-cliff releases by path or commit subject](examples/git-cliff-path-or-message) | Include component changes and CI fixes without losing the release boundaries. |
| [Read long attachment names in TaskNotes](examples/tasknotes-attachment-names) | Distinguish files with the same prefix when creating or editing a task. |
| [Forward a dash-leading value with Pydantic Settings](examples/pydantic-dash-values) | Pass a flag to a child command as one argument. |
| [Keep named Zellij sessions and discard scratch layouts](examples/zellij-temporary-sessions) | Keep a named project available after quitting and skip saving scratch sessions. |
| [Restart a DayPicker range on an earlier date](examples/daypicker-restart-range) | Move the start back and let the next pick finish the range. |
| [Export distinct fields for two Zotero collections](examples/bibtex-collection-fields) | Write brief and detailed bibliographies from the same shared item by export destination. |
| [Save a RawTherapee batch for later exports](examples/rawtherapee-repeat-batch) | Repeat a saved selection with its individual processing profiles for TIFF prints or JPEG previews. |
| [Keep neighboring pages visible in the Zim index](examples/zim-new-page-position) | Leave room around the selected page after adding a child or saving a journal entry. |
| [Share a TREK itinerary PDF without its costs](examples/trek-share-itinerary) | Remove structured costs from one printable copy while retaining the saved itinerary. |
| [Print a visible URL from a Trilium note](examples/trilium-printable-url) | Keep the full web address readable when the note is printed or shared as a PDF. |
| [Insert a Trilium table row using the keyboard](examples/trilium-table-row-keys) | Reach the row menu from the middle of a table and type directly into the new cell. |
| [Hide the shortcut hint on TaskNotes list toolbars](examples/tasknotes-toolbar-shortcuts) | Keep creating tasks with the keyboard or the New button while hiding the boxed key. |
| [Resume a long OCR job from completed page ranges](examples/ocrmypdf-resume-batches) | Keep searchable pages and restart an interrupted batch from the last complete PDF. |
| [Exchange photo captions through darktable sidecars](examples/darktable-sidecar-caption) | Read and revise the headline and caption while preserving the separate photo title. |
| [Stream typed writexl reports with several heading rows](examples/writexl-streamed-report-headings) | Write grouped or unmerged headings above dates and numbers without building a list for every cell. |
| [Inspect a live table beside the marimo editor](examples/marimo-live-table-window) | Page through a wide dataframe in a second window while editing its transformation. |
| [Show a command hint before PowerShell executes it](examples/posh-command-hint) | Keep the Oh My Posh transient prompt while suggesting a command shortcut. |
| [Open a new tab in a running Zellij session](examples/zellij-existing-session-tab) | Launch a terminal app from a shell or a desktop entry into the intended session. |
| [Keep a different layout grid in each Tiled map](examples/tiled-map-guides) | Switch between metatile and screen guides with per-map spacing and offsets. |
| [Connect doors across Tiled room maps](examples/tiled-room-doors) | Resolve room transitions and preview both directions in world space. |
| [Run a first SPWN program](examples/spwn-first-program) | Compile a small level object from a text file and see its coordinates change. |
| [Give the TaskNotes agenda time range its own sidebar row](examples/tasknotes-agenda-sidebar) | Keep time, recurrence and details together while leaving room for attachments and custom fields. |
| [Mirror tiles with an LDtk IntGrid rule](examples/ldtk-rule-mirrors) | Match mirrored neighbors or give a center-only tile a fixed facing. |
| [Match the first FzfLua picker to the editor](examples/fzf-lua-first-open) | Load the command at startup and use the editor background for the list and preview. |
| [Read the game clock on a Tracy simulation zone](examples/tracy-game-clock) | Match profiling samples to the simulation day and time across pauses and midnight. |
| [Keep uploaded images at their insertion point in Tiptap](examples/tiptap-image-upload-position) | Paste or drop an image, keep editing, and retry or remove a failed upload. |
| [Navigate to a collaborator in Tiptap](examples/tiptap-client-caret) | Find the correct remote caret when tabs share a name and color. |
| [Merge LosslessCut clips by label](examples/losslesscut-label-groups) | Export disjoint cuts once and join each label in the chosen order. |
| [Use Ruff and Oxfmt in the Mayoi editor](examples/mayoi-formatters) | Format open buffers with the appropriate tool and project settings. |
| [Use plainb and Jupytext in separate environments](examples/jupytext-separate-environments) | Edit a text notebook in Lab and convert the same file with the Jupytext CLI and Python API. |
| [Render two palettes from the same D2 diagram](examples/d2-renderer-palette) | Apply site-selected palettes while preserving the article diagram and its layout. |
| [Keep TaskNotes status keys and create undated tasks](examples/tasknotes-backlog-defaults) | Set a display name and task defaults while keeping existing stored keys. |
| [Isolate a named mesh in a TextureCraft AO bake](examples/texturecraft-isolated-ao) | Prevent nearby meshes from casting occlusion onto a selected texture set. |
| [Remove an unwanted face from the LightCraft catalog](examples/lightcraft-unnamed-faces) | Clear false detections and keep the photo and its other face regions. |
| [Share a Ratatui screen with a browser frontend](examples/ratatui-shared-screen) | Reuse one layout and state update in a terminal and a Ratzilla page. |
| [Adjust JavaScript identifier colors in Monokai](examples/javascript-monokai) | Keep the Monokai palette while softening ordinary JavaScript names. |
| [Align rows and columns across D2 grids](examples/d2-sibling-grid-tracks) | Keep sibling grid cells and their connecting lines aligned as labels change. |
| [Link source-only helpers in roxygen2](examples/roxygen-source-only-links) | Keep internal helpers linked during a temporary help build without warnings during routine documentation. |
| [Fold and reopen every MarkText outline branch](examples/marktext-outline) | Collapse the full heading tree with one click and reopen it without editing the document. |
| [Keep the visible edges of a rotated Flet image clickable](examples/flet-rotated-image-edges) | Turn a rectangular image repeatedly by clicking its current left, top or right edge. |
| [Open a HeroUI modal on a long press](examples/heroui-long-press-modal) | Open a controlled dialog directly from its button with a pointer or keyboard. |
| [Exclude development notes from a pkgdown site](examples/pkgdown-site-inputs) | Keep selected Markdown files out of rendered pages, search and the sitemap. |
| [Check links inside Markdown notes and tabs](examples/lychee-admonition-links) | Find links in document content while skipping literal code examples. |
| [Keep incoming Hugo footnote links stable](examples/hugo-stable-footnote-links) | Link to the same passage after another footnote is inserted. |
| [Keep standalone Bokeh multiline charts compact](examples/packed-multiline) | Store fixed-width path coordinates compactly while preserving separate hover and selection rows. |
| [Switch the sort order in Pagefind’s Component UI](examples/pagefind-result-sort) | Keep the search term and filters when visitors choose relevance, date or title. |
| [Keep visual snapshots for tests skipped on another platform](examples/testthat-variant-snapshots) | Preserve platform-specific SVG baselines while retaining normal comparisons and cleanup. |
| [Keep a local copy of the Vue Flow API reference](examples/vue-flow-offline-reference) | Save the official API text and search component, composable and utility examples offline. |
| [Increase the gap between paragraphs in MarkText](examples/marktext-paragraph-gap) | Change paragraph spacing in the writing view while preserving the Markdown. |
| [Replace the oldest entry in a bounded NutsDB cache](examples/nutsdb-record-limit) | Admit new entries at the record limit and retain FIFO order across restarts. |
| [Update an existing listmonk translation in the browser](examples/listmonk-translation-editor) | Resume a Slovenian translation and download the edited language file. |
| [Color the filename inside a full lualine path](examples/lualine-filename-color) | Keep directories and file status markers in the section color. |
| [Mantine external SVG themes](examples/mantine-external-svg-theme) | Let external SVG illustrations follow the app color scheme |
| [Current-commit workflow status](examples/current-commit-workflows) | Wait for current-branch workflows and return their aggregate result |
| [Textual numeric alignment](examples/textual-numeric-alignment) | Right-align numeric cells while keeping text labels left-aligned |
| [Jump immediately when zi has one match](examples/zoxide-single-match) | Enter the sole matching directory and keep the picker for multiple matches. |
| [Edit Veusz plot labels in Inkscape](examples/veusz-editable-svg-text) | Export a page with editable text that can grow when the label or font changes. |
| [Inline PlantUML diagrams on one page](examples/plantuml-inline-svg-ids) | Keep IDs and references distinct when the same figure appears twice. |
| [Combine script URLs from Pandoc defaults](examples/pandoc-defaults-script-list) | Keep scripts in profile order and preserve ordinary variable overrides. |
| [View source with the project tab width in bat](examples/bat-editorconfig-tabs) | Resolve EditorConfig for one file and keep aligned columns in the terminal. |
| [Import a CSV as an editable draw.io table](examples/drawio-csv-table) | Bring a parts list into a drawing as native cells you can edit and extend. |
| [Group shortcuts for Just](examples/just-group-alias) | Use short group names while keeping the native recipe listing, descriptions, and aliases. |
| [Generate role-specific CV fixtures with Faker](examples/faker-role-skills) | Generate reproducible synthetic CVs for search tests with a role-to-skills catalog. |
| [Fill Word report bookmarks with python-docx](examples/python-docx-bookmarks) | Create, find, and refill plain-text placeholders while keeping their bookmarks. |
| [Add a dynamic custom-font watermark in Stirling PDF](examples/stirling-font-watermark) | Render a new label per document and apply it through the image watermark endpoint. |
| [Arrow-key navigation for nested Inquirer menus](examples/inquirer-nested-select) | Open folders with Right and return to the highlighted parent row with Left. |
| [Name faces in a build123d STEP solid](examples/build123d-step-face-labels) | Preserve selected face labels on the exported STEP entities. |
| [Keep WebVTT cues with HTML media in Docling](examples/docling-media-tracks) | Place local captions and descriptions alongside their corresponding media. |
| [Stream an MLflow trace search to JSON Lines](examples/mlflow-jsonl-traces) | Follow continuation tokens and write each trace as it arrives. |
| [Keep lettered lists literal when pasting into Tiptap](examples/tiptap-decimal-paste) | Restrict plain-text list conversion to decimal markers while preserving formatted paste. |
| [Add Insert Cell Below to the JupyterLab Edit menu](examples/jupyterlab-edit-insert-cell) | Place the existing command between the clipboard actions and Delete Cell. |
| [Resize React Flow groups when the root changes](examples/react-flow-group-layout) | Recompute group sizes and parent-relative positions on each root change. |
| [Lazygit click-to-resolve with VS Code](examples/lazygit-merge-editor) | Open the external merge editor from Lazygit and accept different sides of two conflict blocks. |
| [RJSF in Next.js App Router](examples/rjsf-app-router) | Render stable RJSF forms on the server and hydrate their widgets and validation in the browser. |
| [Read-only marimo transpose preview](examples/marimo-transposed-view) | Swap table axes in a notebook preview while keeping the source DataFrame and its dtypes. |
| [React root-only route transitions](examples/react-root-view-transition) | Slide between long routes using only viewport-sized root captures in React 19.3.1. |
| [Persistent Flet split panes](examples/flet-persistent-split) | Resize and update Flet panes while keeping the records list scrolled. |
| [UI5 footer toolbars](examples/ui5-toolbar-footer) | Style regular and floating UI5 footers with native toolbar navigation and overflow. |
| [Angular Material selection in one form-model write](examples/signal-forms-user-selection) | Set the selected ID and related fields together while keeping Signal Forms behavior. |
| [marimo output ZIP download](examples/marimo-results-zip) | Download a generated notebook output tree with the native Files panel. |
| [Gum tables with literal quotes](examples/gum-literal-tsv) | Keep quotes and complete rows when showing Jujutsu history or plain TSV. |
| [HandBrake batches in timestamped sibling folders](examples/handbrake-batch-folders) | Encode a folder into a dated or timed sibling with the same MP4 preset. |
| [Pass command-line settings to a Goose transaction](examples/goose-scenario-configuration) | Configure per-scenario requests from application flags without global state. |
| [Apply a URL query default only when decoding](examples/zod-query-defaults) | Read a numeric pagination default while retaining explicit URL field omission. |
| [Expand and collapse Mermaid flowchart groups](examples/mermaid-collapsible-flowchart) | Inspect large grouped flowcharts with keyboard and mouse controls. |
| [Change six sort priorities in a Vega chart](examples/vega-comparator-signals) | Reorder the chart and its data from one set of sort keys. |
| [Open a marimo table export in Excel](examples/marimo-excel) | Keep selected or filtered rows and open typed numeric and date cells in Excel. |
| [List private Just recipes and aliases](examples/just-private-recipes) | Discover hidden recipes with descriptions and qualified alias targets. |
| [Focus invalid SvelteKit remote form fields](examples/svelte-preflight) | Focus the first invalid field after asynchronous preflight. |
| [Discover shared models in remote ComfyUI](examples/comfy-shared-models) | Put files on the server and verify the registered model directories. |
| [Interactive labels in a Vega-Lite heatmap](examples/vega-lite-label-interaction) | Keep tooltips and cell selection available over text labels. |
| [Temporary Hugo site parameters](examples/hugo-temporary-params) | Set a debug flag or release version for one Hugo run while keeping the site environment. |
| [Keep the whole newsletter in Pandoc](examples/pandoc-html-full-text) | Convert HTML to text without dropping paragraphs outside the main element. |
| [Independent Lazygit diff layout](examples/lazygit-diff-layout) | Cycle diff renderers and toggle column layout with separate keys. |
| [Explicit CsvHelper export columns](examples/csvhelper-explicit-export) | Keep a fixed output schema when a source model gains properties. |
| [Nuxt UI search and form validation](examples/nuxt-ui-search-validation) | Keep a search input available while validating a selection in the same card. |
| [Folders-first SilverBullet sidebar](examples/silverbullet-folders-first) | Browse folders and pages in the same order with arrow keys |
| [Read your own Mastodon boosts in Go](examples/mastodon-own-boosts) | Find the original post when a boost was made in another client |
| [TerriaMap static share links](examples/terria-static-share) | Share and restore a map view on a static host |
| [Krea2 Prompt Weight in ComfyUI](examples/krea2-prompt-weight) | Find the node, add it to a workflow, and open a saved example without model files. |
| [Obsidian flashcards in Anki](examples/obsidian-anki-flashcards) | Create an Anki card from a Markdown note and update the same card after editing the answer. |
| [Custom HTML colors in Markwon](examples/markwon-html-colors) | Give inline HTML colors precedence over the default paragraph and heading colors. |
| [Distribute a native library for scriptc](examples/scriptc-ffi-package) | Package a typed FFI declaration and native archive for a separate npm consumer. |
| [Stage an existing fpm build](examples/fpm-offline-install) | Reuse a selected Fortran build during offline packaging. |
| [Save an OCI image as a root filesystem](examples/oci-rootfs-archive) | Export a PRoot-Distro backup or a plain rootfs tarball and verify a restore. |
| [MCode session export](examples/mcode-session-export) | Recover the first saved prompt after reopening a long terminal session. |
| [Custom date range validation](examples/ag-grid-date-range) | Keep range errors and correction working in a custom AG Grid date picker. |
| [Pinned Liberica Native Image Kit](examples/liberica-nik-pin) | Install a specific BellSoft build on a CI runner and compile a small Java program. |
| [BentoPDF access logs](examples/bentopdf-status-logs) | Keep HTTP errors in the container log while filtering successful requests and redirects. |
| [Recurrence start date](examples/rrule-start-date) | Give an rrule text schedule an explicit start date and preserve its end condition. |
| [PDM with local Python](examples/pdm-local-python) | Use an existing interpreter for a PDM project with an explicit version check. |
| [Model project backup](examples/model-project-backup) | Back up and restore a BESSER project before freeing local browser storage. |
| [Wayland integer scaling](examples/wayland-integer-scale) | Resize each pixel buffer as an existing Smithay window moves between displays. |
| [Calendar export product ID](examples/calendar-product-id) | Set the product ID of a calendar-link export while keeping its event data. |
| [Struct field selection](examples/struct-field-selection) | Classify msgspec fields by kind or compare complete descriptor values without hashing them. |
| [Byobu desktop selection](examples/byobu-desktop-selection) | Restore native terminal selection and copy text into another desktop program with the tmux backend. |
| [Tree with a parent maximum](examples/tree-parent-maximum) | Keep a nonvirtual Ant Design Tree within a parent maximum while preserving pointer and keyboard interaction. |
| [NixVirt package input](examples/nixvirt-pinned-input) | Select and verify a pinned nixpkgs input through a caller-owned legacy import. |
| [Recurring task overview](examples/recurring-task-overview) | Find recurring configurations across Super Productivity projects while keeping existing task settings. |
| [Line label spacing](examples/line-label-spacing) | Keep all value labels visible and clear of the supplied Vega line chart. |
| [Template site upgrade](examples/template-site-upgrade) | Review al-folio starter changes and upgrade selected gems while preserving site customizations. |
| [Ruby app console](examples/app-console-context) | Inspect and change existing Ruby app state in IRB, then resume the caller. |
| [Browser chart drag](examples/browser-chart-drag) | Test complete Recharts mouse drags and verify the selected range in a real browser. |
| [Calculator input](examples/calculator-input) | Retry invalid console input while keeping fractional arithmetic. |
| [Custom Lisp definitions](examples/custom-lisp-tags) | Navigate custom Common Lisp and Elisp declarations from Treemacs. |
| [FeatherScroll navigation](examples/feather-snap-scroll) | Scroll to sections and settle gradually after wheel input. |
| [Paragraph classes in Delta](examples/paragraph-class-delta) | Keep paragraph classes through editing and JSON export/restore. |
| [Required Quill content](examples/required-quill-content) | Reject empty code blocks and submit meaningful content without changing it. |
| [Article equations](examples/article-math) | Save, render and reopen native Quill formulas alongside article content. |
| [CSV to RDF checks](examples/csv-rdf-checks) | Diagnose failed expressions before producing the intended RDF graph. |
| [Accessible name rules](examples/accessible-name-rules) | Compare the naming rules applied to menu items built from divs, buttons and links. |
| [TypeScript story](examples/typescript-story) | Scaffold, build, play and revise a terminal story without writing Chord source. |
| [.NET test runtimes](examples/side-by-side-tests) | Build an older target with a newer SDK and run its tests in a separate root inside a Conda environment. |
| [TexSoup node identity](examples/tex-node-identity) | Recognize the same parsed expression reached through different navigation paths. |
| [Condition expressions](examples/condition-grammar) | Keep one expression grammar while distinguishing struct literals from condition bodies. |
| [Fixed model snapshot](examples/model-snapshot) | Retain exact Stanza resources and model bytes, then run the verified local pipeline offline. |
| [Cell row selection](examples/row-selection) | Toggle complete rows from data cells while keeping ranges, dragging and subsequent selection. |
| [Image size checks](examples/image-size-checks) | Limit new Quill images across file and HTML paste routes, then export and restore checked Delta content. |
| [File read policy](examples/file-read-policy) | List mock files while testing one async read failure through the existing file-system interface. |
| [Country input triggers](examples/country-input-triggers) | Refresh the intended city options from country inputs with the same binding in two htmx versions. |
| [Postal request reason](examples/postal-request-reason) | Refresh postal hints on country changes and validate on focusout while keeping strict CSP. |
| [Named cache backplanes](examples/named-cache-backplanes) | Keep default and named FusionCache instances coherent across replicas using separate native adapters. |
| [Lambda metric tests](examples/lambda-metric-tests) | Restore metric assertions and configure local tracing before pytest starts. |
| [MailFlow locale build](examples/mailflow-locale-build) | Register a supplied translation in the native language menu and build a personal frontend image. |
| [Date picker padding](examples/date-picker-padding) | Add editor insets to one FlatLaf SwingX date picker and reapply them after a theme update. |
| [Runtime CSV headers](examples/runtime-csv-headers) | Select export headers at runtime while retaining CsvHelper generated record serialization. |
| [Marker channel names](examples/marker-channel-names) | Check Backsub row indexing, repeated reference labels and explicit per-cycle background names on synthetic data. |
| [C++ functions in Sere](examples/cpp-functions) | Bind simple C++ functions and build a native Sere application with matching types. |
| [Shared client header](examples/shared-client-header) | Reuse an HTTP header default across Connect clients while preserving each call’s override and suppression. |
| [YAML in plain HTML](examples/yaml-classic-script) | Load the official browser file with a classic script tag and convert YAML without a bundler. |
| [Push options](examples/push-options) | Send ci.skip from a Lazygit custom command while retaining ordinary push behavior. |
| [Availability classes](examples/stock-by-class) | Map class tokens to availability while delivery text and quantities vary. |
| [Rust JVM logging](examples/jvm-logger) | Convert Rust strings and launch a standalone JVM program with an external SLF4J provider. |
| [Exact palette PNG](examples/exact-palette-png) | Export a bounded 4-bit texture with an exact palette, unchanged pixels and a file-size limit. |
| [GTK3 titlebar controls](examples/gtk3-titlebar-controls) | Enlarge WhiteSur window controls while keeping their artwork, actions and existing CSS. |
| [Precipitation intervals](examples/precipitation-intervals) | Label the preceding hour while retaining Meteostat timestamps, amounts and missing values. |
| [Flat tagged results](examples/tagged-results) | Round-trip flat JSON through a dataclass union field and restore the selected branch. |
| [Typed Dart functions](examples/typed-functions) | Give JSFunction concrete primitive and custom-object signatures, then call both across the JavaScript boundary. |
| [Frozen UTC reads](examples/frozen-utc) | Keep repeated clock reads exact when migrating freezegun tests to time-machine. |
| [Named-zone JSON](examples/zoned-json) | Preserve a ZonedDateTime region, instant and nanoseconds through Jackson 3 JSON round trips. |
| [Bun catalog updates](examples/catalog-workspaces) | Preview and apply catalog updates across Bun workspaces with the native ncu commands. |
| [Dodged text](examples/dodged-text) | Align supplied labels with grouped Seaborn points while retaining the existing plot layers. |
| [JBang coverage](examples/jbang-coverage) | Run JUnit tests and generate matching HTML and XML coverage reports without a Maven or Gradle build. |
| [CSV inventory and boxes](examples/csv-boxes) | Import inventory with new room paths, convert nested boxes and recognize repeated rows in Kept. |
| [CLI11 stdin configuration](examples/stdin-config) | Read configuration from stdin or a file while preserving CLI11 precedence and validation. |
| [MCP HTTP requests](examples/mcp-http-requests) | List and call Quarkus MCP tools with complete stateless and stateful curl requests. |
| [Prepared form submission](examples/prepared-submit) | Share synchronous prepared data between native TanStack Form validation and submission without doing the preparation twice. |
| [.NET installation roots](examples/dotnet-installation-roots) | Compare package records, command aliases and each host’s SDK list without changing installations. |
| [Typia schema validation](examples/schema-validation) | Generate a native typia schema, convert its root and components, and validate inputs with strict Ajv2020. |
| [Observable array moves](examples/observable-array-move) | Move an item in place while keeping object identities and one final observer notification per batch. |
| [Portable local deployment paths](examples/portable-local-paths) | Derive absolute Deployer paths from each checkout and verify local publication after relocation. |
| [Application font settings](examples/application-fonts) | Request Sans at 12 points with a CopperSpice stylesheet while retaining Fontconfig alias resolution. |
| [Linux libc entry](examples/linux-libc-entry) | Build a GNU/Linux no_std entry point while keeping host build scripts usable. |
| [Independent range times](examples/date-time-range) | Select a date range with separate start and end time inputs. |
| [Legend label fonts](examples/chart-legend-fonts) | Style each Chart.js line legend label and keep visibility controls. |
| [Fuzzy picker](examples/fuzzy-picker) | Filter terminal choices and return the selected original value. |
| [Protobuf assertion retries](examples/proto-assertion-retry) | Reuse a protobuf assertion in normal tests and EventuallyWithT. |
| [Continued comments](examples/continued-comments) | Transform continued comment tokens while preserving ordinary backslashes. |
| [List paragraph metadata](examples/list-paragraphs) | Identify bullet and ordered paragraphs from their numbering definitions without changing a DOCX. |
| [Conditional schema validation](examples/conditional-schema) | Reuse conditional Valibot schemas while retaining native errors, nested paths and existing fields. |
| [Public confirmation page](examples/public-optin-template) | Customize Listmonk’s confirmation page while keeping the existing email template and subscription settings. |
| [Unmatched command-line arguments](examples/unmatched-arguments) | Reject extra tokens before work in a Cxxopts named-option CLI while keeping native parse errors. |
| [Dialog form interactions](examples/modal-form) | Keep Conform blur validation, radio selection and closing focus while saving and reopening a Radix dialog. |
| [Pricing stages](examples/pricing-stages) | Map heuristic and exact Coluna callbacks to stages and interpret the default transition rules. |
| [Collection directory](examples/collection-directory) | Convert a Postman collection into a Bruno directory and verify it with the native CLI. |
| [SVG with Painter](examples/painter-svg) | Load an SVG texture and draw it directly with egui Painter, including pixel scaling and caching. |
| [Streaming JSON recipes](examples/streaming-json) | Stream HTTP and JSON Lines, filter records, inspect response branches and calculate statistics. |
| [Polling compilation](examples/polling-compile) | Recompile Typst after content changes on filesystems with unreliable events, retaining busy-build and error recovery. |
| [Reusable child messages](examples/child-messages) | Keep Miso child message types independent while adapting their mail into a parent union. |
| [MQTT create semantics](examples/mqtt-semantics) | Distinguish FROST Observation creation, MQTT acknowledgments and connected-client Keep Alive. |
| [Standalone DOT import](examples/dot-import) | Load external Graphviz DOT files into native ELK graphs in a plain Java application. |
| [Folder comparison](examples/folder-comparison) | Open the current folder’s Markdown notes in right-hand Obsidian panes with QuickAdd. |
| [Restore a cooked project](examples/source-copy) | Restore real Rust source and metadata after dependency cooking, then run the actual application. |
| [Raw Huffman-only file round trip](examples/raw-huffman) | Finish raw DEFLATE streams, restore every byte and preserve the input file. |
| [Contour dataset visibility](examples/contour-visibility) | Toggle individual ChartFX histogram datasets with external buttons while retaining their data. |
| [Sheet ownership](examples/sheet-ownership) | Choose a caller-owned native sheet or a route, with exact version and Android capability boundaries. |
| [Packaged user-unit enable link](examples/packaged-unit-enable) | Enable an imported Hjem service declaratively while tracking package updates. |
| [LibTorch weights to ONNX](examples/libtorch-to-onnx) | Preserve C++-trained weights in an equivalent Python graph and check the exported inference results. |
| [Cursorless text input](examples/cursorless-input) | Hide one TextBox cursor while retaining keyboard editing, focus and submission. |
| [Queue counts](examples/queue-counts) | Query explicit Mission Control states and count retained Solid Queue records. |
| [Full-text feed labels](examples/full-text-feeds) | Prioritize selected full-text feeds across folders while retaining other labels and scoring. |
| [Typst remote fonts](examples/typst-remote-font) | Load a custom browser font before compilation and render edits with matching modules. |
| [Per-project PHP versions](examples/php-per-project) | Run separate Windows FastCGI versions and route each nginx project to its own backend. |
| [Freeform coordinates](examples/freeform-coordinates) | Draw an editable polygon at exact fractional-inch positions with python-pptx. |
| [Trilium summary backgrounds](examples/trilium-summary-css) | Color grid summaries while preserving note titles, content and navigation. |
| [NumPy tuple returns](examples/numpy-tuple-returns) | Document four returned values and render them through Sphinx-AutoAPI. |
| [MySQL client PATH](examples/mysql-client-path) | Find the installed Homebrew client and make it available in zsh. |
| [Manual LSP completion](examples/manual-lsp-completion) | Request and accept Neovim completions with the current native API. |
| [Garden folder dates](examples/garden-date-navigation) | Sort selected navigation folders by creation date while retaining note objects and links. |
| [Greek completion candidates](examples/greek-completion-candidates) | Keep accented Greek items selectable while narrowing a cached native Neovim completion list. |
| [Compact CSV exports](examples/compact-csv-exports) | Choose compact per-export layouts while retaining sparse read indices. |
| [Solid input drafts](examples/solid-input-drafts) | Preserve a number input draft while toggling disabled state in Solid 2.0 RCs. |
| [Compact Helix diagnostics](examples/helix-compact-diagnostics) | Uncover code beneath a legacy diagnostic box while retaining active diagnostics. |
| [Math chart labels](examples/math-chart-labels) | Render a Chart.js heading and interactive series legend with LaTeX. |
| [Interactive orbit](examples/interactive-orbit) | Keep a PyVista scene interactive while a Qt timer advances an orbit. |
| [Task time estimates](examples/task-time-estimates) | Preview tasks with missing Mindwtr estimates and conditionally apply a reviewed duration. |

| [Literal CLI arguments](examples/literal-cli-arguments) | Keep version-like text intact while preserving numeric parsing for other Python Fire parameters. |

| [Rough SVG with React 19.0](examples/rough-svg-react19) | Render and update rough SVG shapes with a matching React and reconciler version pair. |

| [Fastfetch shared row](examples/fastfetch-shared-row) | Review the native Lua recommendation and the limits of a POSIX Command example. |

| [CLI package manager lookup](examples/cli-package-manager) | Provide the intended manager for shadcn initialization and verify an installed Laravel React component. |

| [Stateful Lua iterator](examples/stateful-lua-iterator) | Keep a chained generic-for loop while combining C API closures with Sol2-bound methods. |

The examples are free to use. Unless an example includes its own license, the MIT license applies. The public confirmation page example retains its AGPLv3 license.
