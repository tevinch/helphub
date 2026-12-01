import { form } from '$app/server';
import { draftSchema } from './draft-schema.js';

export const saveDraft = form(draftSchema, ({ title, summary }) => ({
  message: `Received “${title}” (${summary.length} summary characters).`,
}));
