const initialSort = [
  { field: 'region', label: 'Region', order: 'ascending' },
  { field: 'quarter', label: 'Quarter', order: 'descending' },
  { field: 'priority', label: 'Priority', order: 'descending' },
  { field: 'channel', label: 'Channel', order: 'ascending' },
  { field: 'segment', label: 'Segment', order: 'descending' },
  { field: 'batch', label: 'Batch', order: 'ascending' },
];

const rows = [
  { record: 'H', region: 2, quarter: 1, priority: 1, channel: 1, segment: 1, batch: 1, value: 38 },
  { record: 'G', region: 1, quarter: 1, priority: 1, channel: 1, segment: 1, batch: 2, value: 12 },
  { record: 'E', region: 1, quarter: 1, priority: 1, channel: 1, segment: 2, batch: 1, value: 25 },
  { record: 'C', region: 1, quarter: 1, priority: 2, channel: 1, segment: 1, batch: 1, value: 16 },
  { record: 'F', region: 1, quarter: 1, priority: 1, channel: 1, segment: 1, batch: 1, value: 31 },
  { record: 'A', region: 0, quarter: 1, priority: 1, channel: 1, segment: 1, batch: 1, value: 21 },
  { record: 'D', region: 1, quarter: 1, priority: 1, channel: 2, segment: 1, batch: 1, value: 42 },
  { record: 'B', region: 1, quarter: 2, priority: 1, channel: 1, segment: 1, batch: 1, value: 34 },
];

function comparatorSlots(count) {
  const slots = property => Array.from({ length: count }, (_, index) => ({
    signal: `sortKeys[${index}].${property}`,
  }));
  return { field: slots('field'), order: slots('order') };
}

const sort = comparatorSlots(initialSort.length);

const spec = {
  $schema: 'https://vega.github.io/schema/vega/v6.json',
  description: 'Bar values for eight records. Bars are arranged by the current sort priority.',
  width: 320,
  height: 236,
  padding: 8,
  signals: [{ name: 'sortKeys', value: initialSort }],
  data: [{
    name: 'rows',
    values: rows,
    transform: [
      { type: 'collect', sort },
      { type: 'window', sort, ops: ['row_number'], as: ['rank'] },
    ],
  }],
  scales: [
    { name: 'x', type: 'linear', domain: { data: 'rows', field: 'value' }, range: 'width', zero: true, nice: true },
    {
      name: 'y', type: 'band', range: 'height', padding: 0.18,
      domain: { data: 'rows', field: 'record', sort: { field: 'rank', op: 'min' } },
    },
  ],
  axes: [
    { orient: 'left', scale: 'y', title: 'Record' },
    { orient: 'bottom', scale: 'x', title: 'Value', tickCount: 4 },
  ],
  marks: [{
    name: 'bars',
    type: 'rect',
    from: { data: 'rows' },
    encode: {
      update: {
        x: { scale: 'x', value: 0 },
        x2: { scale: 'x', field: 'value' },
        y: { scale: 'y', field: 'record' },
        height: { scale: 'y', band: 1 },
        fill: { value: '#315fa4' },
        description: { signal: 'datum.record + " " + datum.value' },
      },
    },
  }],
};

const controls = document.querySelector('#controls');
const status = document.querySelector('#sort-order');
let sortKeys = initialSort;
let pending = Promise.resolve();

function reportOrder() {
  status.textContent = sortKeys.map(key => `${key.label} (${key.order})`).join(', ');
}

function reportError(error) {
  status.textContent = 'The chart could not be updated.';
  console.error(error);
}

async function init() {
  const view = new vega.View(vega.parse(spec), { renderer: 'svg' }).initialize('#chart');
  await view.runAsync();
  reportOrder();

  for (const key of initialSort) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = key.label;
    button.addEventListener('click', () => {
      pending = pending.then(async () => {
        if (sortKeys[0] === key) return;
        sortKeys = [key, ...sortKeys.filter(other => other !== key)];
        await view.signal('sortKeys', sortKeys).runAsync();
        reportOrder();
      }).catch(reportError);
    });
    controls.append(button);
  }
}

init().catch(reportError);
