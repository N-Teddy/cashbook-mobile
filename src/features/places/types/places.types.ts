import type { BaseEntityFields, MessageResponse } from '@/types/common.types';
import type { PlaceType } from '@/types/enums';

export interface Place extends BaseEntityFields {
  profileId: string;
  name: string;
  type: PlaceType;
  description?: string | null;
  image?: string | null;
  color?: string | null;
  syncStatus?: string;
  archivedAt?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  iconUrl?: string | null;
}

export interface PlaceSummary {
  placeId: string;
  totalIncome: number;
  totalExpense: number;
  netAmount: number;
  transactionCount: number;
}

export interface QueryPlacesParams {
  type?: PlaceType;
  search?: string;
  includeArchived?: boolean;
}

export interface CreatePlacePayload {
  name: string;
  type?: PlaceType;
  description?: string;
  color?: string;
  image?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  iconUrl?: string;
}

export interface UpdatePlacePayload {
  name?: string;
  type?: PlaceType;
  description?: string | null;
  color?: string | null;
  image?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  iconUrl?: string | null;
}

export type DeletePlaceResult = MessageResponse;
