import { Charset, Document } from 'flexsearch';

const normalize = value => String(value ?? '').toLowerCase()
  .replace(/[,\s]+/gu, ' ').trim();

function regions(city) {
  return [city.admin1Code, city.admin1Name, city.countryCode, city.countryName]
    .map(normalize).filter(Boolean);
}

function rank(city, query) {
  // Keep literal codes distinct even if the phonetic encoder folds letters.
  const name = normalize(city.name);
  if (query === name) return 0;

  const stems = regions(city)
    .filter(region => query.endsWith(' ' + region))
    .map(region => query.slice(0, -region.length - 1));

  if (stems.includes(name)) return 0;
  if (city.alternateNames?.some(alias => {
    const text = normalize(alias);
    return text === query || stems.includes(text);
  })) return 1;
  if (stems.some(stem => name.startsWith(stem))) return 2;
  if (name.startsWith(query)) return 3;
  return stems.length ? 4 : 5; // Prefer a literal region among phonetic matches.
}

export function citySearch(cities) {
  const index = new Document({
    document: {
      id: 'geonameId',
      store: true,
      index: [{
        field: 'location',
        tokenize: 'forward',
        encoder: Charset.LatinBalance,
        custom: city => [city.name, ...regions(city), ...(city.alternateNames ?? [])].join(' ')
      }]
    }
  });
  for (const city of cities) index.add(city);

  return (text, limit = 6) => {
    const query = normalize(text);
    if (!query || !cities.length || limit < 1) return [];
    const hits = index.search({
      query, pluck: 'location', enrich: true, suggest: false, limit: cities.length
    });
    return hits.map(({ doc }) => ({ doc, tier: rank(doc, query) }))
      .sort((a, b) => a.tier - b.tier
        || (b.doc.population ?? 0) - (a.doc.population ?? 0)
        || a.doc.geonameId - b.doc.geonameId)
      .slice(0, limit)
      .map(hit => hit.doc);
  };
}
