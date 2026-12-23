import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import type { UploadLog } from '@/types';

export default function UploadHistory() {
  const { data, isLoading } = useQuery<{ data: UploadLog[] }>({
    queryKey: ['upload-history'],
    queryFn: () => api.get('/upload/history').then((r) => r.data),
  });

  if (isLoading) return <LoadingSpinner size="sm" />;

  const logs = data?.data || [];

  return (
    <div className="bg-surface rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Upload History</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="px-4 py-3 text-left font-medium">File</th>
              <th className="px-4 py-3 text-left font-medium">Form</th>
              <th className="px-4 py-3 text-left font-medium">Institution</th>
              <th className="px-4 py-3 text-left font-medium">Records</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No upload history yet
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900 truncate max-w-[200px]">
                    {log.file_name}
                  </td>
                  <td className="px-4 py-3">
                    <Badge>{log.form_type}</Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {log.institution?.institution_name || '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{log.records_processed}</td>
                  <td className="px-4 py-3">
                    <Badge variant={log.upload_status === 'success' ? 'success' : 'destructive'}>
                      {log.upload_status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(log.uploaded_at)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
