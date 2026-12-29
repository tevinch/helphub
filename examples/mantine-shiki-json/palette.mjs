// Probe semantic values, since a theme can color the quotes separately.
const sample = '{"label":"sky","count":17,"ready":true,"extra":null}'

export function jsonPalette(highlighter, theme) {
  const { tokens, fg, bg } = highlighter.codeToTokens(sample, { lang: 'json', theme })
  function colorAt(text) {
    const position = sample.indexOf(text)
    const token = tokens[0].find(({ offset, content }) =>
      offset <= position && position < offset + content.length)
    return token?.color ?? fg
  }

  return {
    color: fg,
    backgroundColor: bg,
    '--json-key': colorAt('label'),
    '--json-bracket': colorAt('{'),
    '--json-string': colorAt('sky'),
    '--json-number': colorAt('17'),
    '--json-boolean': colorAt('true'),
    '--json-null': colorAt('null'),
  }
}
