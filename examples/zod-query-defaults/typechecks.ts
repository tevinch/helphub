import { pageQuery } from './query.ts';

const encoded: URLSearchParams = pageQuery.encode({ cursor: 'abc' });
const decodedLimit: number = pageQuery.decode(encoded).limit;
void decodedLimit;

// @ts-expect-error The encoder accepts numbers for a supplied limit.
pageQuery.encode({ cursor: 'abc', limit: '30' });
// @ts-expect-error A cursor is required for encoding.
pageQuery.encode({ limit: 30 });
