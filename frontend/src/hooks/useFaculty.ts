import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { toast } from 'sonner';
import type { FacultyMember, PaginatedResponse } from '@/types';

export function useFaculty(params?: {
  academic_year_id?: string;
  institution_id?: string;
}) {
  return useQuery<PaginatedResponse<FacultyMember>>({
    queryKey: ['faculty', params],
    queryFn: () => api.get('/faculty', { params: { limit: 500, ...params } }).then((r) => r.data),
  });
}

export function useFacultyMember(id: number) {
  return useQuery<{ data: FacultyMember }>({
    queryKey: ['faculty-member', id],
    queryFn: () => api.get(`/faculty/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useDeleteFaculty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/faculty/${id}`).then((r) => r.data),
    onSuccess: () => {
      toast.success('Faculty deleted');
      queryClient.invalidateQueries({ queryKey: ['faculty'] });
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed to delete faculty'),
  });
}
