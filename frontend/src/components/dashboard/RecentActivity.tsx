import { FileSpreadsheet, CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import type { UploadLog } from '@/types';

interface RecentActivityProps {
  uploads: UploadLog[];
}

export default function RecentActivity({ uploads }: RecentActivityProps) {
  return (
    <div className="bg-surface rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Recent Uploads</h3>
      </div>
      <div className="divide-y divide-gray-100">
        {uploads.length === 0 ? (
          <div className="p-6 text-center text-gray-500 text-sm">No recent uploads</div>
        ) : (
          uploads.map((log) => (
            <div key={log.id} className="p-4 flex items-center gap-4">
              <div className="p-2 bg-primary-50 dark:bg-primary-950 rounded-lg">
                <FileSpreadsheet className="w-5 h-5 text-primary-600 dark:text-primary-300" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {log.file_name || 'Uploaded file'}
                </p>
                <p className="text-xs text-gray-500">
                  {log.institution?.institution_name || 'Unknown'} &middot; {formatDate(log.uploaded_at)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={log.upload_status === 'success' ? 'success' : 'destructive'}>
                  {log.form_type}
                </Badge>
                {log.upload_status === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-500 dark:text-red-400" />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
