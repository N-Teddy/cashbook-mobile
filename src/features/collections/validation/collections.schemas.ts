import { z } from 'zod';
import { CollectionStatus } from '@/types/enums';

export const createCollectionSchema = z.object({
  name: z.string().min(1, 'Collection name is required').max(100),
  description: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  color: z.string().max(30).optional(),
  icon: z.string().max(100).optional(),
});

export const updateCollectionSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional().nullable(),
  status: z.nativeEnum(CollectionStatus).optional(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  color: z.string().max(30).optional().nullable(),
  icon: z.string().max(100).optional().nullable(),
});

export type CreateCollectionSchema = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionSchema = z.infer<typeof updateCollectionSchema>;
