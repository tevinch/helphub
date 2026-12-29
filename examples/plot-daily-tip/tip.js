// Use with Plot and a numeric cpa column containing nulls.
function dailyTip(rows, title) {
  const positions = Plot.initializer(
    {x: "x", y: "cpa", title},
    (data, facets, {y: rates}, {y}, {marginTop}) => {
      return {
        channels: {
          // The visible tip follows each dot or the top edge of the frame.
          y: {value: Array.from(rates.value, v => Number.isFinite(v) ? y(v) : marginTop)},
          // Give every day the same vertical distance from the pointer.
          py: {value: new Float64Array(data.length).fill(marginTop)}
        }
      };
    }
  );
  return Plot.tip(rows, Plot.pointerX(positions));
}
