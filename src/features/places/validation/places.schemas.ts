import { z } from 'zod';
import { PlaceType } from '@/types/enums';

export const createPlaceSchema = z.object({
  name: z.string().min(1, 'Place name is required').max(100),
  type: z.nativeEnum(PlaceType).optional().default(PlaceType.CUSTOM),
  description: z.string().max(500).optional(),
  color: z.string().max(30).optional(),
  image: z.string().max(500).optional(),
  address: z.string().max(255).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  iconUrl: z.string().url().optional(),
});

export const updatePlaceSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.nativeEnum(PlaceType).optional(),
  description: z.string().max(500).optional().nullable(),
  color: z.string().max(30).optional().nullable(),
  image: z.string().max(500).optional().nullable(),
  address: z.string().max(255).optional().nullable(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  iconUrl: z.string().url().optional().nullable(),
});

export type CreatePlaceSchema = z.infer<typeof createPlaceSchema>;
export type UpdatePlaceSchema = z.infer<typeof updatePlaceSchema>;
