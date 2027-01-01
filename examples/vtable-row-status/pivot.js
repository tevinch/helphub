function isSummary(path) {
  return path.some(part => part.role === 'grand-total' || part.role === 'sub-total');
}

function displaySales(sum, col, row, table) {
  const {rowHeaderPaths, colHeaderPaths} = table.getCellHeaderPaths(col, row);
  if (!isSummary(rowHeaderPaths) || isSummary(colHeaderPaths)) return sum;
  return table.getCellOriginRecord(col, row)
    .reduce((n, r) => r.status === 'valid' ? n + r.sales : n, 0);
}

let records = [
  {region: 'East', city: 'A', year: '2026', quarter: 'Q1', sales: 100, status: 'valid'},
  {region: 'East', city: 'A', year: '2026', quarter: 'Q1', sales: 40, status: 'draft'},
  {region: 'East', city: 'B', year: '2026', quarter: 'Q2', sales: 50, status: 'draft'},
  {region: 'West', city: 'C', year: '2026', quarter: 'Q1', sales: 90, status: 'draft'}
];

function totals(dimension) {
  return {showGrandTotals: true, showSubTotals: true, subTotalsDimensions: [dimension],
          grandTotalLabel: 'Total', subTotalLabel: 'Subtotal'};
}

const pivot = new VTable.PivotTable(document.querySelector('#table'), {
  records,
  rows: ['region', 'city'], columns: ['year', 'quarter'], indicators: ['sales'],
  dataConfig: {
    totals: {row: totals('region'), column: totals('year')},
    aggregationRules: [{
      indicatorKey: 'sales', field: 'sales', aggregationType: 'SUM', formatFun: displaySales
    }]
  }
});

document.querySelector('#toggle').onclick = () => {
  records = records.map(r => r.region === 'West'
    ? {...r, status: r.status === 'draft' ? 'valid' : 'draft'} : r);
  pivot.setRecords(records);
};

function matrix() {
  return Array.from({length: pivot.rowCount}, (_, row) =>
    Array.from({length: pivot.colCount}, (_, col) => pivot.getCellValue(col, row)));
}

document.querySelector('#export').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(matrix())], {type: 'application/json'}));
  a.download = 'displayed-sales.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
