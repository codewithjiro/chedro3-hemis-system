import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { toast } from 'sonner';
import type { UploadLog } from '@/types';

export function useUploadHistory(params?: { academic_year_id?: string; form_type?: string }) {
  return useQuery<{ data: UploadLog[]; total: number }>({
    queryKey: ['upload-history', params],
    queryFn: () => api.get('/upload/history', { params }).then((r) => r.data),
  });
}

export function useUploadFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ endpoint, formData }: { endpoint: string; formData: FormData }) => {
      const response = await api.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || 'Upload successful');
      queryClient.invalidateQueries({ queryKey: ['upload-history'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Upload failed');
    },
  });
}
