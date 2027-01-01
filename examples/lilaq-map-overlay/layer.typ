#import "@preview/lilaq:0.7.0" as lq
#set page(width: auto, height: auto, margin: 0pt, fill: none)
#let xs = lq.linspace(-5, 5, num: 60)
#lq.diagram(
  width: 4cm, height: 4cm,
  xaxis: none, yaxis: none,
  lq.contour(xs, xs, (x, y) => x * y,
    map: gradient.linear(..lq.color.map.viridis, space: rgb),
    fill: true, levels: 16,
  ),
)
