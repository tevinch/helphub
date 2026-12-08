import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { ColorSchemeScript, mantineHtmlProps } from '@mantine/core';
import { App } from './App';
export function renderPage(forcedTheme?: 'light' | 'dark') {
  const script = renderToStaticMarkup(<ColorSchemeScript defaultColorScheme="auto" forceColorScheme={forcedTheme} />);
  const body = renderToString(<App forcedTheme={forcedTheme} />);
  const initialTheme = forcedTheme || mantineHtmlProps['data-mantine-color-scheme'];
  return `<!doctype html><html lang="en" data-mantine-color-scheme="${initialTheme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>External SVG themes</title>${script}<link rel="stylesheet" href="/client.css"></head><body><div id="root">${body}</div><script type="module" src="/client.js"></script></body></html>`;
}
