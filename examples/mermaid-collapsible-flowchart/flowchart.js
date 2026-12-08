const sites = ['North', 'South', 'West'].map(label => {
  const id = label.toLowerCase();
  const nodes = Array.from({ length: 24 }, (_, index) => ({
    id: `${id}_${index + 1}`,
    label: `${label} ${String(index + 1).padStart(2, '0')}`,
  }));
  return { id, label, nodes };
});

const crossingEdges = [
  'hub feedNorth@--> north_1',
  'hub --> west_1',
  'north_7 crossSites@--> south_1',
  'west_9 westReturn@--> hub',
];

function flowchartSource(visibleDetails) {
  const source = [
    'flowchart TB',
    '  accTitle: Site overview',
    '  accDescr: A distribution hub connected to three sites.',
    '  hub["Distribution hub"]',
  ];

  for (const site of sites) {
    source.push(`  subgraph ${site.id}["${site.label} site"]`);
    for (const [index, node] of site.nodes.entries()) {
      source.push(`    ${node.id}["${node.label}"]`);
      if (index === 0) continue;
      const parent = site.nodes[Math.floor((index - 1) / 3)];
      const edgeId = site.id === 'north' && index === 1 ? 'northInternal@' : '';
      source.push(`    ${parent.id} ${edgeId}--> ${node.id}`);
    }
    source.push('  end');
  }

  source.push(...crossingEdges.map(edge => `  ${edge}`));
  for (const { id } of sites) {
    if (!visibleDetails.has(id)) source.push(`  ${id}@{ view: collapsed }`);
  }
  return source.join('\n');
}

const diagram = document.querySelector('#map');
const summary = document.querySelector('#summary');
const controls = document.querySelector('#controls');
const expanded = new Set();
let revision = 0;
let pending = Promise.resolve();

function refresh() {
  const revisionToRender = ++revision;
  const visibleDetails = new Set(expanded);

  pending = pending.then(async () => {
    if (revisionToRender !== revision) return;
    const { svg } = await mermaid.render(`site-diagram-${revisionToRender}`, flowchartSource(visibleDetails));
    if (revisionToRender !== revision) return;

    const image = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
    if (image.localName !== 'svg') throw new Error('Mermaid did not produce an SVG');
    const { width, height } = image.viewBox.baseVal;
    image.setAttribute('width', String(width));
    image.setAttribute('height', String(height));
    diagram.replaceChildren(document.importNode(image, true));

    for (const button of controls.querySelectorAll('button')) {
      button.setAttribute('aria-expanded', String(visibleDetails.has(button.dataset.site)));
    }
    const shown = sites.filter(site => visibleDetails.has(site.id)).map(site => site.label);
    summary.textContent = shown.length ? `Expanded sites: ${shown.join(', ')}.` : 'All sites are collapsed.';
  }).catch(error => {
    summary.textContent = 'The flowchart could not be updated.';
    console.error(error);
  });
}

mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', htmlLabels: false });

for (const site of sites) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = `${site.label} site`;
  button.dataset.site = site.id;
  button.setAttribute('aria-controls', 'map');
  button.setAttribute('aria-expanded', 'false');
  button.addEventListener('click', () => {
    if (!expanded.delete(site.id)) expanded.add(site.id);
    refresh();
  });
  controls.append(button);
}
refresh();
