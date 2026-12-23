import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { toast } from 'sonner';
import type { Institution, PaginatedResponse } from '@/types';

export function useInstitutions(params?: { academic_year_id?: string; search?: string }) {
  return useQuery<PaginatedResponse<Institution>>({
    queryKey: ['institutions', params],
    queryFn: () => api.get('/institutions', { params: { limit: 500, ...params } }).then((r) => r.data),
  });
}

export function useInstitution(id: number) {
  return useQuery<{ data: Institution }>({
    queryKey: ['institution', id],
    queryFn: () => api.get(`/institutions/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useInstitutionNames() {
  return useQuery<{ data: Pick<Institution, 'id' | 'institution_name' | 'academic_year_id'>[] }>({
    queryKey: ['institution-names'],
    queryFn: () => api.get('/institutions/names').then((r) => r.data),
  });
}

export function useCreateInstitution() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Institution>) => api.post('/institutions', data).then((r) => r.data),
    onSuccess: () => {
      toast.success('Institution created');
      queryClient.invalidateQueries({ queryKey: ['institutions'] });
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed to create institution'),
  });
}

export function useDeleteInstitution() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/institutions/${id}`).then((r) => r.data),
    onSuccess: () => {
      toast.success('Institution deleted');
      queryClient.invalidateQueries({ queryKey: ['institutions'] });
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed to delete institution'),
  });
}
