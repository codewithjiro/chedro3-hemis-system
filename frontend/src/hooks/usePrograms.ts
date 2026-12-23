import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { toast } from 'sonner';
import type { Program, PaginatedResponse } from '@/types';

export function usePrograms(params?: {
  academic_year_id?: string;
  institution_id?: string;
  program_level?: string;
}) {
  return useQuery<PaginatedResponse<Program>>({
    queryKey: ['programs', params],
    queryFn: () => api.get('/programs', { params: { limit: 500, ...params } }).then((r) => r.data),
  });
}

export function useProgram(id: number) {
  return useQuery<{ data: Program }>({
    queryKey: ['program', id],
    queryFn: () => api.get(`/programs/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useDeleteProgram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/programs/${id}`).then((r) => r.data),
    onSuccess: () => {
      toast.success('Program deleted');
      queryClient.invalidateQueries({ queryKey: ['programs'] });
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed to delete program'),
  });
}
