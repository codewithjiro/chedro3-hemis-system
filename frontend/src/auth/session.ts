import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { isAxiosError } from 'axios';
export type Account = { id: number; name: string; email: string; role: 'Admin' | 'Staff'; status: string };
export function useSession() {
  const cache = useQueryClient();
  return useQuery({
    queryKey: ['session'],
    queryFn: async () => {
      try {
        return (await api.get<Account>('/auth/me')).data;
      } catch (e) {
        if (isAxiosError(e) && e.response?.status === 401) {
          cache.removeQueries({ predicate: (q) => q.queryKey[0] !== 'session' });
          return null;
        }
        throw e;
      }
    },
    staleTime: 60000,
    refetchInterval: 60000,
    refetchOnWindowFocus: true,
    retry: false,
  });
}
export function message(e: unknown) {
  return (isAxiosError(e) && e.response?.data?.error) || 'Unable to complete the request. Please try again.';
}
