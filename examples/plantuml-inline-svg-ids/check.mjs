import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const tool = fileURLToPath(new URL('./prefix-svg.mjs', import.meta.url));
const browser = process.env.CHROME;
const plantuml = process.env.PLANTUML || 'plantuml';
assert.ok(browser, 'Set CHROME to the path of a Chrome or Chromium executable.');
const tmp = mkdtempSync(join(tmpdir(), 'diagram-check-'));
function render(body) {
  return execFileSync(plantuml, ['-tsvg', '-pipe'], {
    input: '@startuml\n' + body + '\n@enduml\n', encoding: 'utf8',
  });
}
function scope(svg, prefix) {
  return execFileSync(process.execPath, [tool, prefix], { input: svg, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
}

try {
  const diagram = render('!pragma layout smetana\n!pragma svginteractive true\nclass Alpha\nclass Beta\nclass Gamma\nAlpha --> Beta');
  const sequence = render('Alice -> Bob: Hello');
  const interactiveSequence = render('!pragma svginteractive true\nAlice -> Bob: Hello');
  assert.match(diagram, /data-entity-1=/);
  assert.match(sequence, /id="part1-head"/);

  // Add a publisher-provided accessible name, gradient, and in-page link to a real export.
  const withCaption = diagram.replace(/(<svg\b[^>]*>)/, '$1<title id="caption">Route from Alpha to Beta</title>')
    .replace('<svg ', '<svg aria-labelledby="caption" ')
    .replace('</svg>', '<defs><linearGradient id="wash"><stop stop-color="red"/></linearGradient></defs>' +
      '<style>.swatch{fill:url(#wash)}</style><rect class="attr-swatch" width="3" height="3" style="fill:url(#wash)"/><rect class="swatch" width="3" height="3"/>' +
      '<a class="local" href="#caption"><text>Caption</text></a>' +
      '<a class="outside" href="#appendix"><text>Appendix</text></a></svg>');

  const page = join(tmp, 'check.html');
  function inspect(figures) {
    const js = function () {
      const roots = [...document.querySelectorAll('main > svg')];
      const ids = [...document.querySelectorAll('[id]')].map(n => n.id);
      const result = { duplicates: ids.length - new Set(ids).size };
      const [a, b, seq, seq2] = roots;
      const arrow = a.querySelector('g.link');
      const start = document.getElementById(arrow.getAttribute('data-entity-1'));
      const end = document.getElementById(arrow.getAttribute('data-entity-2'));
      const entity = a.querySelector('g.entity');
      entity.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      result.highlight = [a.classList.contains('click-active'), end?.classList.contains('click-highlighted'),
        arrow.classList.contains('click-highlighted'), b.classList.contains('click-active')];
      result.dimmed = [a, b].map(n => getComputedStyle(n.querySelector('[data-qualified-name="Gamma"]')).opacity);
      result.visible = roots.every(n => n.getBoundingClientRect().width > 0 && n.getBBox().height > 0);
      result.ends = [start, end].every(n => n && a.contains(n));
      const partKey = n => n.querySelector('g.message').getAttribute('data-entity-1');
      result.sequence = partKey(seq) !== partKey(seq2) && [seq, seq2].every(n =>
        ['data-entity-1', 'data-entity-2'].every(k => [...n.querySelectorAll('[data-entity-uid]')]
          .some(participant => participant.dataset.entityUid === n.querySelector('g.message').getAttribute(k))));
      result.captions = [a, b].every(n => {
        const caption = document.getElementById(n.getAttribute('aria-labelledby'));
        const link = n.querySelector('a.local').getAttribute('href');
        const ownFills = ['.swatch', '.attr-swatch'].every(selector => {
          const fill = getComputedStyle(n.querySelector(selector)).fill.match(/#([^")]+)["']?\)/);
          return fill && n.contains(document.getElementById(fill[1]));
        });
        return caption && n.contains(caption) && caption.textContent === 'Route from Alpha to Beta'
          && link === '#' + caption.id && n.querySelector('a.outside').getAttribute('href') === '#appendix'
          && ownFills;
      });
      document.querySelector('output').textContent = JSON.stringify(result);
    };
    writeFileSync(page, '<!doctype html><meta charset="utf-8"><main>' + figures.join('\n')
      + '</main><p id="appendix">Appendix</p><output></output><script>addEventListener("load",'
      + js.toString() + ')</script>');
    const html = execFileSync(browser, ['--headless=new', '--disable-gpu', '--disable-extensions', '--no-first-run',
      '--disable-background-networking', '--disable-component-update', '--no-default-browser-check',
      '--user-data-dir=' + join(tmp, 'profile'), '--dump-dom', pathToFileURL(page).href],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000 });
    return JSON.parse(html.match(/<output>([^<]+)<\/output>/)[1]);
  }
  const control = inspect([withCaption, withCaption, sequence, sequence]);
  assert.ok(control.duplicates > 0, 'The unchanged repeated SVG must reproduce duplicate IDs');
  assert.deepEqual(control.dimmed, ['0.3', '1']);
  assert.equal(control.captions, false);
  console.log('Unmodified control:', control);

  const result = inspect([scope(withCaption, 'route-left'), scope(withCaption, 'route-right'),
    scope(sequence, 'steps'), scope(sequence, 'steps-again')]);
  assert.deepEqual(result, { duplicates: 0, highlight: [true, true, true, false], ends: true, dimmed: ['0.3', '1'], visible: true,
    sequence: true, captions: true });
  assert.throws(() => scope(interactiveSequence, 'sequence'), /interactive sequence/i);
  assert.throws(() => scope('<svg><g id="x"/><g id="x"/></svg>', 'dupes'), /duplicate/i);
  assert.throws(() => scope('<svg><script>void 0</script></svg>', 'other'), /unrecognized embedded script/i);
  console.log('Namespaced figures:', result);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
