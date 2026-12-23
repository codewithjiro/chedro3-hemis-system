import UploadForm from '@/components/upload/UploadForm';
import UploadHistory from '@/components/upload/UploadHistory';

export default function Upload() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Upload Data</h1>
        <p className="text-gray-500 mt-1">Upload Excel files from HEIs to the system</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <UploadForm />
        <UploadHistory />
      </div>
    </div>
  );
}
