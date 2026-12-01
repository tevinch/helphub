import assert from 'node:assert/strict';
import test from 'node:test';
import { z } from 'zod';
import { pageQuery } from './query.ts';

const cursor = 'some-value';
const params = (limit) => new URLSearchParams(limit === undefined ? { cursor } : { cursor, limit });

test('uses a default only while decoding', () => {
  assert.deepEqual(pageQuery.decode(params()), { cursor, limit: 30 });
  assert.deepEqual(pageQuery.decode(params('15')), { cursor, limit: 15 });
  assert.equal(pageQuery.encode({ cursor, limit: 30 }).toString(), 'cursor=some-value&limit=30');
  assert.equal(pageQuery.encode({ cursor, limit: 15 }).toString(), 'cursor=some-value&limit=15');
  assert.equal(pageQuery.encode({ cursor }).toString(), 'cursor=some-value');
});

test('keeps cursor text intact in a real URL round trip', () => {
  const value = { cursor: 'before+after café & next=?', limit: 100 };
  const url = new URL('https://example.com/items');
  url.search = pageQuery.encode(value).toString();
  assert.match(url.href, /before%2Bafter\+caf%C3%A9\+%26\+next%3D%3F&limit=100$/);
  assert.deepEqual(pageQuery.decode(new URL(url.href).searchParams), value);
  assert.deepEqual(pageQuery.decode(new URLSearchParams('cursor=&limit=1')), { cursor: '', limit: 1 });
});

test('rejects ambiguous or invalid pagination input', () => {
  for (const input of ['limit=30', 'cursor=a&cursor=b', 'cursor=a&limit=1&limit=2']) {
    assert.throws(() => pageQuery.decode(new URLSearchParams(input)), z.ZodError);
  }
  for (const limit of ['', ' ', '0', '101', '-1', '1.5', '1e1', '0x10']) {
    assert.throws(() => pageQuery.decode(params(limit)), z.ZodError, `limit ${JSON.stringify(limit)}`);
  }
  for (const limit of [0, 101, 1.5, NaN, '30']) {
    assert.throws(() => pageQuery.encode({ cursor, limit }), z.ZodError);
  }
  assert.throws(() => pageQuery.encode({ limit: 30 }), z.ZodError);
});

test('a Zod default is applied by decode and rejects omission on encode', () => {
  const example = z.object({ cursor: z.string(), limit: z.int().min(1).max(100).default(30) });
  assert.deepEqual(example.decode({ cursor }), { cursor, limit: 30 });
  assert.throws(() => example.encode({ cursor }), z.ZodError);
});
