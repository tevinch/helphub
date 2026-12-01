import * as v from 'valibot';

export const draftSchema = v.object({
  title: v.pipe(v.string(), v.minLength(3, 'Use at least 3 characters for the title.')),
  summary: v.pipe(v.string(), v.minLength(5, 'Use at least 5 characters for the summary.')),
});
