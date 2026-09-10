import type { BaseEntityFields, MessageResponse } from '@/types/common.types';
import type { PlaceType } from '@/types/enums';

export interface Place extends BaseEntityFields {
  profileId: string;
  name: string;
  type: PlaceType;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  iconUrl?: string | null;
}

export interface QueryPlacesParams {
  type?: PlaceType;
  search?: string;
}

export interface CreatePlacePayload {
  name: string;
  type: PlaceType;
  address?: string;
  latitude?: number;
  longitude?: number;
  iconUrl?: string;
}

export interface UpdatePlacePayload {
  name?: string;
  type?: PlaceType;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  iconUrl?: string | null;
}

export type DeletePlaceResult = MessageResponse;
