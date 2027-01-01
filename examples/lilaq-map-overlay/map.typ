#set page(width: 4cm, height: 4cm, margin: 0pt, fill: none)

// Use the single SVG page produced by Typst in the first pass.
#let svg = read("layer.svg")
#let opened = svg.replace(regex("<svg[^>]*>"), m => m.text + "<g opacity=\"0.6\">", count: 1)
#let overlay = opened.replace("</svg>", "</g></svg>")

// Replace this line with a map image of the same extent.
#place(top + left, line(start: (0cm, 0cm), end: (4cm, 4cm), stroke: 10pt))
#place(top + left, image(bytes(overlay), format: "svg", width: 4cm))
