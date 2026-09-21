import { z } from 'zod';

export const createTagSchema = z.object({
  name: z.string().min(1, 'Tag name is required').max(50),
  slug: z.string().min(1).max(50).optional(),
  color: z.string().max(30).optional(),
});

export const updateTagSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  color: z.string().max(30).optional().nullable(),
});

export const shareTagSchema = z.object({
  targetProfileIds: z
    .array(z.string().uuid('Invalid target profile UUID'))
    .min(1, 'Select at least one profile'),
});

export type CreateTagSchema = z.infer<typeof createTagSchema>;
export type UpdateTagSchema = z.infer<typeof updateTagSchema>;
export type ShareTagSchema = z.infer<typeof shareTagSchema>;
