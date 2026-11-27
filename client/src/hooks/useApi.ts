import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { apiGet, unwrapList } from '../lib/api';

export function useList<T = any>(key: string, endpoint: string, params?: Record<string, unknown>, enabled = true): UseQueryResult<{ items: T[]; meta?: any }> {
  return useQuery({
    queryKey: [key, params],
    queryFn: async () => unwrapList<T>(await apiGet(endpoint, params)),
    enabled,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useDetail<T = any>(key: string, endpoint: string | undefined, enabled = true): UseQueryResult<T> {
  return useQuery({
    queryKey: [key, endpoint],
    queryFn: async () => await apiGet<T>(endpoint!),
    enabled: !!endpoint && enabled,
    staleTime: 30_000,
    retry: 1,
  });
}
