import assert from 'node:assert/strict';
import Ajv from 'ajv';
import * as v from 'valibot';
import { toJsonSchema } from '@valibot/to-json-schema';

// Share the action itself. No extra keyword goes into the exported schema.
const exclusive = v.metadata({});
function overrideAction({ valibotAction, jsonSchema }) {
  if (valibotAction !== exclusive) return;
  const { anyOf, ...rest } = jsonSchema;
  if (!Array.isArray(anyOf) || 'oneOf' in rest) {
    throw new Error('Use exclusive directly after a union with inline branches');
  }
  return { ...rest, oneOf: anyOf };
}

const choice = v.pipe(
  v.union([
    v.object({
      foo: v.string(), bar: v.optional(v.string()), canHaveFooOrBar: v.boolean(),
    }),
    v.object({
      foo: v.optional(v.never()), bar: v.string(), canHaveFooOrBar: v.boolean(),
    }),
    v.object({
      foo: v.optional(v.never()), bar: v.optional(v.never()), canHaveFooOrBar: v.literal(false),
    }),
  ]),
  exclusive,
  v.title('Field choice'),
);

const model = v.object({
  first: choice,
  next: v.array(choice),
  // Both alternatives accept "ok". Changing this union would reject it.
  label: v.union([v.string(), v.literal('ok')]),
});
const convert = () => toJsonSchema(model, { overrideAction });
const exported = convert();
assert.deepEqual(convert(), exported);
const { first, next, label } = exported.properties;
const baseline = toJsonSchema(model);
assert.equal(first.title, 'Field choice');
assert.equal(first.oneOf?.length, 3);
assert.deepEqual(first.oneOf, baseline.properties.first.anyOf);
assert.ok(!('anyOf' in first));
assert.deepEqual(next.items, first);
assert.deepEqual(label, baseline.properties.label);
assert.ok(label.anyOf && !label.oneOf);

const ajv = new Ajv();
const validate = ajv.compile(exported);
const branches = first.oneOf.map(schema => ajv.compile(schema));
let cases = 0;
let accepted = 0;
const values = [undefined, '', 'text', null, 42];
for (const foo of values) {
  for (const bar of values) {
    for (const flag of [undefined, true, false, null, 'yes']) {
      // Strip undefined to model omission in actual JSON.
      const item = JSON.parse(JSON.stringify({ foo, bar, canHaveFooOrBar: flag }));
      const input = { first: item, next: [item], label: 'ok' };
      const valid = v.safeParse(model, input).success;
      assert.equal(validate(input), valid, JSON.stringify(item));
      assert.equal(branches.filter(test => test(item)).length, valid ? 1 : 0);
      if (valid) accepted++;
      cases++;
    }
  }
}
assert.equal(accepted, 17);
console.log(JSON.stringify(exported, null, 2));
console.log(`Checked ${cases} inputs, ${accepted} accepted. Every accepted input matched exactly one branch.`);
