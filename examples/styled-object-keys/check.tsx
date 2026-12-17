import { renderToStaticMarkup } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { style } from './style.js';
import { Text, variants } from './text.js';

// Both lines type-check against the default styled-components declarations.
const uncheckedTitle = styled.h1`${{ fontSizess: 34 }}`;
const inferred = { bold: variants.bold, medium: variants.medium };
const uncheckedText = styled.p`${inferred}`;

// @ts-expect-error A direct interpolation must fail for the interface-typed map.
const wrongText = styled.p`${variants}`;

// Each directive makes tsc fail if the following line ever stops raising an error.
// @ts-expect-error Unknown property.
style({ fontSizess: 34 });
// @ts-expect-error A variant map is not a style.
style(inferred);
const saved = { color: 'black', fontSizess: 34 };
// @ts-expect-error The valid color key must not hide the typo on a variable.
style(saved);
// @ts-expect-error Check nested objects too.
style({ '@media print': { '&:hover': { fontSizess: 12 } } });
// @ts-expect-error Nested selectors need a declaration object.
style({ '&:hover': 'color: red' });
// @ts-expect-error Property values still use CSSProperties.
style({ display: 12 });
// @ts-expect-error Custom properties here accept only strings and numbers.
style({ '--accent': { color: 'red' } });
// @ts-expect-error The component expects one of the declared variant names.
const badChoice = <Text $weight="light">Example</Text>;

for (const [key, expected, other] of [
  ['bold', '700', '500'],
  ['medium', '500', '700']
] as const) {
  const sheet = new ServerStyleSheet();
  try {
    const html = renderToStaticMarkup(sheet.collectStyles(<Text $weight={key}>Example</Text>));
    const css = sheet.getStyleTags().replace(/\s+/g, '');
    if (!html.includes('>Example</p>') || html.includes('$weight')) throw Error(html);
    for (const part of [
      'font-size:16px', '-webkit-user-select:text', '--accent:tomato', ':hover{color:var(--accent)',
      '@media(min-width:48rem)', 'font-size:20px', 'font-weight:' + expected
    ]) {
      if (!css.includes(part)) throw Error('Missing ' + part + ' in ' + css);
    }
    for (const part of ['bold:', 'medium:', 'font-sizess', 'font-weight:' + other]) {
      if (css.includes(part)) throw Error('Found ' + part + ' in ' + css);
    }
    console.log(key, html, css);
  } finally {
    sheet.seal();
  }
}
