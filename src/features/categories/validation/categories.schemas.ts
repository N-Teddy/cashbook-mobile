import { z } from 'zod';
import { CategoryType } from '@/types/enums';

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100),
  slug: z.string().min(1).max(100).optional(),
  type: z.nativeEnum(CategoryType),
  icon: z.string().max(100).optional(),
  color: z.string().max(30).optional(),
  parentSlug: z.string().max(100).optional(),
});

export const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.nativeEnum(CategoryType).optional(),
  icon: z.string().max(100).optional().nullable(),
  color: z.string().max(30).optional().nullable(),
  parentSlug: z.string().max(100).optional().nullable(),
});

export const shareEntitySchema = z.object({
  targetProfileIds: z
    .array(z.string().uuid('Invalid target profile UUID'))
    .min(1, 'Select at least one profile'),
});

export type CreateCategorySchema = z.infer<typeof createCategorySchema>;
export type UpdateCategorySchema = z.infer<typeof updateCategorySchema>;
export type ShareEntitySchema = z.infer<typeof shareEntitySchema>;
