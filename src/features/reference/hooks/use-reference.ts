import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { referenceApi } from '@/features/reference/api/reference.api';

const STATIC_STALE_TIME = 1000 * 60 * 60 * 24; // 24 hours

export function useCountries(all?: boolean) {
  return useQuery({
    queryKey: queryKeys.reference.countries(all),
    queryFn: () => referenceApi.getCountries(all),
    staleTime: STATIC_STALE_TIME,
  });
}

export function useCurrencies() {
  return useQuery({
    queryKey: queryKeys.reference.currencies(),
    queryFn: () => referenceApi.getCurrencies(),
    staleTime: STATIC_STALE_TIME,
  });
}

export function useRegions() {
  return useQuery({
    queryKey: queryKeys.reference.regions(),
    queryFn: () => referenceApi.getRegions(),
    staleTime: STATIC_STALE_TIME,
  });
}
