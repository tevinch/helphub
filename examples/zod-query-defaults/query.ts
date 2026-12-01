import { z } from 'zod';

const DEFAULT_LIMIT = 30;

const searchParams = z.instanceof(URLSearchParams).superRefine((params, context) => {
  if (params.getAll('cursor').length !== 1) {
    context.addIssue({ code: 'custom', path: ['cursor'], message: 'Supply cursor exactly once.' });
  }
  const limits = params.getAll('limit');
  if (limits.length > 1 || (limits[0] !== undefined && !/^\d+$/.test(limits[0]))) {
    context.addIssue({ code: 'custom', path: ['limit'], message: 'Supply at most one decimal integer limit.' });
  }
});

const pagination = z.object({
  cursor: z.string(),
  limit: z.int().min(1).max(100).optional(),
});

export const queryCodec = z.codec(searchParams, pagination, {
  decode(params) {
    const limit = params.get('limit');
    return {
      cursor: params.get('cursor') ?? '',
      limit: limit === null ? undefined : Number(limit),
    };
  },
  encode({ cursor, limit }) {
    const params = new URLSearchParams({ cursor });
    if (limit !== undefined) params.set('limit', String(limit));
    return params;
  },
});

export const pageQuery = {
  decode(params: URLSearchParams) {
    const { cursor, limit } = queryCodec.decode(params);
    return { cursor, limit: limit ?? DEFAULT_LIMIT };
  },
  encode(value: z.output<typeof pagination>) {
    return queryCodec.encode(value);
  },
};
