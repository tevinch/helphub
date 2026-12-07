import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { optimize } from 'svgo';
import * as css from 'css-tree';

const [prefix, ...extra] = process.argv.slice(2);
if (!prefix || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(prefix) || prefix.includes('--') || extra.length) {
  console.error('Usage: node prefix-svg.mjs FIGURE-NAME < input.svg > figure.svg');
  process.exit(2);
}
const namespace = prefix + '--';
const names = new Set();
const ids = new Set();
const hostLinks = [];
const ariaRefs = new Set(['aria-activedescendant', 'aria-controls', 'aria-describedby',
  'aria-details', 'aria-errormessage', 'aria-flowto', 'aria-labelledby', 'aria-owns']);
const classScript = '0aca9a3866039fd361d118c4c17b117253d11402da1297e61175b5ef97ce6899';

function elements(node) {
  return (node.children || []).flatMap(child =>
    child.type === 'element' ? [child, ...elements(child)] : []);
}

const prepare = {
  name: 'plantumlReferences',
  fn(root) {
    const nodes = elements(root);
    const svg = nodes[0];
    if (svg?.name !== 'svg') throw new Error('Expected a PlantUML SVG.');
    for (const node of nodes) {
      const a = node.attributes;
      if (a.id !== undefined) {
        if (!a.id || ids.has(a.id)) throw new Error('Empty or duplicate ID in the input: ' + a.id);
        if (a.id.startsWith(namespace)) throw new Error('Choose a prefix absent from the input IDs.');
        ids.add(a.id);
        names.add(a.id);
      }
      if (a['data-entity-uid']) names.add(a['data-entity-uid']);
      if (node.name === 'script') {
        if (svg.attributes['data-diagram-type'] === 'SEQUENCE') {
          throw new Error('Interactive sequence diagrams create IDs after loading; use a separate SVG document.');
        }
        const source = node.children.map(child => child.value).join('');
        if (createHash('sha256').update(source).digest('hex') !== classScript) {
          throw new Error('Unrecognized embedded script. Its ID handling requires a separate check.');
        }
      }
    }
    svg.attributes['data-plantuml-figure'] = prefix;
    for (const { attributes: a } of nodes) {
      for (const key of ['data-entity-1', 'data-entity-2', 'data-entity-uid']) {
        if (names.has(a[key])) a[key] = namespace + a[key];
      }
      for (const key of Object.keys(a)) {
        if (ariaRefs.has(key)) a[key] = a[key].replace(/\S+/g, id => ids.has(id) ? namespace + id : id);
      }
      for (const key of ['href', 'xlink:href']) {
        if (a[key]?.startsWith('#') && !ids.has(a[key].slice(1))) hostLinks.push([a, key, a[key]]);
      }
      // Generated style attributes can reference a gradient, mask or marker.
      if (a.style) a.style = a.style.replace(/url\((['"]?)#([^)'"]+)\1\)/g,
        (match, quote, id) => ids.has(id) ? 'url(#' + namespace + id + ')' : match);
    }
  }
};
const finish = {
  name: 'scopeStyles',
  fn(root) {
    for (const [attrs, key, value] of hostLinks) attrs[key] = value;
    for (const node of elements(root)) {
      if (node.name !== 'style') continue;
      for (const child of node.children) {
        if (child.type === 'text' || child.type === 'cdata') {
          const sheet = css.parse(child.value);
          css.walk(sheet, { visit: 'Selector', enter(selector) {
            const first = selector.children.head;
            if (first?.data.type === 'TypeSelector' && first.data.name === 'svg') {
              first.data = { type: 'PseudoClassSelector', name: 'scope', children: null };
            }
          } });
          child.value = '@scope ([data-plantuml-figure="' + prefix + '"]) {' + css.generate(sheet) + '}';
        }
      }
    }
  }
};

try {
  const svg = readFileSync(0, 'utf8');
  const result = optimize(svg, { plugins: ['removeDoctype', 'removeXMLProcInst', prepare,
    { name: 'prefixIds', params: { prefix, delim: '--', prefixClassNames: false } }, finish] });
  process.stdout.write(result.data + '\n');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
