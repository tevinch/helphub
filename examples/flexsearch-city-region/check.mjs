import assert from 'node:assert/strict';
import { Document, Charset } from 'flexsearch';
import { citySearch } from './cities.mjs';

// Small illustrative records. The population values just establish a tie-break.
const bc = {
  geonameId: 1, name: 'Vancouver', alternateNames: ['Gastown'],
  admin1Code: '02', admin1Name: 'British Columbia',
  countryCode: 'CA', countryName: 'Canada', population: 700000
};
const wa = {
  geonameId: 2, name: 'Vancouver', alternateNames: ['Fort Vancouver', 'The Couve'],
  admin1Code: 'WA', admin1Name: 'Washington',
  countryCode: 'US', countryName: 'United States', population: 200000
};

const separate = new Document({
  document: {
    id: 'geonameId', store: true,
    index: ['name', 'admin1Name', 'admin1Code', 'countryName', 'countryCode']
      .map(field => ({ field, tokenize: 'forward', encoder: Charset.LatinBalance }))
  }
});
separate.add(bc);
separate.add(wa);
const before = separate.search({
  query: 'Vancouver WA', merge: true, limit: 6, enrich: true, suggest: true
});
console.log('Separate fields:', before.map(({ doc, field }) => [doc.admin1Code, field]));
assert.equal(before[0].id, bc.geonameId);

const rows = [bc, wa, { ...bc, geonameId: 3, name: 'North Vancouver' }];
const original = structuredClone(rows);
const search = citySearch(rows);

for (const [query, expected] of [
  ['Vancouver WA', wa], [' VANCOUVER,  wa ', wa], ['Vanc WA', wa], ['Vancuver WA', wa],
  ['Vancouver Washington', wa], ['Fort Vancouver WA', wa], ['The Couve US', wa],
  ['Vancouver British Columbia', bc], ['Vancouver 02', bc],
  ['Vancouver', bc], ['Vancouver WA', wa]
]) {
  const result = search(query)[0];
  assert.deepEqual(result, expected, query);
  console.log(query, '→', result.name, result.admin1Code);
}
assert.deepEqual(search('  '), []);
assert.deepEqual(search('Orchard XYZ'), []);
assert.deepEqual(search('Vancouver', 0), []);
assert.deepEqual(citySearch([])('Vancouver'), []);
assert.deepEqual(rows, original);

// "Wa" is also a prefix in an alias. Don't let an early slice drop the exact code.
const others = Array.from({ length: 120 }, (_, i) => ({
  ...bc, geonameId: 1000 + i, alternateNames: ['Waterfront']
}));
const crowded = citySearch([...others, wa]);
assert.equal(crowded('Vancouver WA', 121).length, 121);
assert.equal(crowded('Vancouver WA').length, 6);
assert.deepEqual(crowded('Vancouver WA', 1), [wa]);
assert.equal(crowded('Vancouver', 1)[0].geonameId, 1000);
console.log('With 120 competing records:', crowded('Vancouver WA').map(row => row.admin1Code));
