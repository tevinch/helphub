import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const { files } = JSON.parse(readFileSync('reports/mutation/mutation.json', 'utf8'))
const cart = files['src/cart/rules.ts'].mutants
const site = files['src/site/rules.ts'].mutants

function expect(rows, kind, first, last, status, count = 1) {
  const matches = rows.filter(m => m.mutatorName === kind &&
    m.location.start.line === first && m.location.end.line === last)
  assert.equal(matches.length, count, kind + ' on line ' + first)
  for (const mutant of matches) {
    assert.equal(mutant.status, status)
    if (status === 'Ignored') assert.equal(mutant.statusReason, 'Outside the selected lines')
  }
}

expect(site, 'LogicalOperator', 2, 3, 'Killed')
expect(site, 'ConditionalExpression', 2, 3, 'Killed', 2)
expect(site, 'BooleanLiteral', 4, 4, 'Ignored')
expect(cart, 'ArrayDeclaration', 1, 4, 'Ignored')
expect(cart, 'StringLiteral', 3, 3, 'Ignored')
expect(cart, 'ArrayDeclaration', 5, 9, 'Killed')
expect(cart, 'StringLiteral', 6, 6, 'Ignored')
expect(cart, 'StringLiteral', 7, 7, 'Killed')
expect(cart, 'StringLiteral', 8, 8, 'Ignored')
expect(cart, 'ObjectLiteral', 10, 13, 'Killed')
expect(cart, 'StringLiteral', 11, 11, 'Ignored')
expect(cart, 'StringLiteral', 12, 12, 'Killed')
expect(cart, 'MethodExpression', 14, 16, 'Killed')
console.log('Verified both files in the same mutation report.')
