import { apiClient } from '@/api/client/api-client';
import type {
  CountryDefinition,
  CurrencyDefinition,
  RegionsResponse,
} from '@/features/reference/types/reference.types';

export const referenceApi = {
  async getCountries(all?: boolean): Promise<CountryDefinition[]> {
    const response = await apiClient.get<CountryDefinition[]>('/reference/countries', {
      params: all ? { all: 'true' } : undefined,
      _skipProfileHeader: true,
    });
    return response.data;
  },

  async getCurrencies(): Promise<CurrencyDefinition[]> {
    const response = await apiClient.get<CurrencyDefinition[]>('/reference/currencies', {
      _skipProfileHeader: true,
    });
    return response.data;
  },

  async getRegions(): Promise<RegionsResponse> {
    const response = await apiClient.get<RegionsResponse>('/reference/regions', {
      _skipProfileHeader: true,
    });
    return response.data;
  },
};
