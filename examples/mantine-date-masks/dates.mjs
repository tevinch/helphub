export const formats = ['MM/YYYY', 'MM/YY', 'DD/MM/YY', 'YYYY', 'DD/MM/YYYY']

export function readDate(format, digits) {
  if (!formats.includes(format)) throw new RangeError('Unsupported date format')
  if (!digits) return { value: null, error: '' }
  if (!/^\d+$/.test(digits) || digits.length !== format.replaceAll('/', '').length) {
    return { value: null, error: `Complete ${format}` }
  }

  let day = '01', month = '01', year
  let offset = 0
  for (const token of format.split('/')) {
    const part = digits.slice(offset, offset + token.length)
    offset += token.length
    if (token === 'DD') day = part
    if (token === 'MM') month = part
    if (token === 'YYYY') year = part
    if (token === 'YY') year = '20' + part
  }

  const iso = `${year}-${month}-${day}`
  const date = new Date(iso + 'T00:00:00Z')
  if (Number(year) < 1000 || !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== iso) {
    return { value: null, error: 'Enter a valid calendar date' }
  }
  return { value: iso, error: '' }
}
