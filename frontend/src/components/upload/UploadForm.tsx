import { useSession } from '@/auth/session';
import { useState, useRef, useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Upload as UploadIcon, FileSpreadsheet, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { AcademicYear, Institution } from '@/types';

export default function UploadForm() {
  const admin = useSession().data?.role === 'Admin';
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formType, setFormType] = useState('A1');
  const [academicYearId, setAcademicYearId] = useState('');
  const [institutionId, setInstitutionId] = useState('');
  const [showAddYear, setShowAddYear] = useState(false);
  const [newYearLabel, setNewYearLabel] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    const ext = file.name.toLowerCase();
    if (!ext.endsWith('.xlsx') && !ext.endsWith('.xls')) {
      toast.error('Only Excel files (.xlsx, .xls) are allowed');
      return;
    }
    setSelectedFile(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const { data: yearsRes } = useQuery<{ data: AcademicYear[] }>({
    queryKey: ['academic-years'],
    queryFn: () => api.get('/academic-years').then((r) => r.data),
  });

  const { data: instRes } = useQuery<{ data: Institution[] }>({
    queryKey: ['institution-names'],
    queryFn: () => api.get('/institutions/names').then((r) => r.data),
    enabled: formType !== 'A1' && formType !== 'Consolidated',
  });

  const addYearMutation = useMutation({
    mutationFn: (year_label: string) => api.post('/academic-years', { year_label }).then((r) => r.data),
    onSuccess: (data) => {
      toast.success(`Academic Year "${data.data.year_label}" added`);
      setNewYearLabel('');
      setShowAddYear(false);
      setAcademicYearId(String(data.data.id));
      queryClient.invalidateQueries({ queryKey: ['academic-years'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to add academic year');
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const endpointMap: Record<string, string> = {
        A1: '/upload/form-a1',
        'B/C': '/upload/form-bc',
        E5: '/upload/form-e5',
        PRC: '/upload/form-prc',
        Consolidated: '/upload/consolidated',
      };
      const response = await api.post(endpointMap[formType], formData);
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || 'File uploaded successfully!');
      setSelectedFile(null);
      queryClient.invalidateQueries({ queryKey: ['institution-names'] });
      queryClient.invalidateQueries({ queryKey: ['upload-history'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['consolidated-all'] });
      queryClient.invalidateQueries({ queryKey: ['report-filter-options'] });
      queryClient.invalidateQueries({ queryKey: ['consolidated-report'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Upload failed');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !academicYearId) {
      toast.error('Please select a file and academic year');
      return;
    }
    if (formType !== 'A1' && formType !== 'Consolidated' && !institutionId) {
      toast.error('Please select an institution');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('academic_year_id', academicYearId);
    if (formType !== 'A1' && formType !== 'Consolidated') formData.append('institution_id', institutionId);

    if (formType === 'Consolidated' && !confirm('Replace all consolidated records for this academic year?'))
      return;
    uploadMutation.mutate(formData);
  };

  return (
    <div className="bg-surface rounded-lg shadow-sm border border-gray-200 p-6 max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Form Type</label>
          <Select value={formType} onChange={(e) => setFormType(e.target.value)}>
            <option value="A1">Form A1 - Institutional Profile</option>
            <option value="B/C">Form B/C - Programs & Enrollment</option>
            <option value="E5">Form E5 - Faculty</option>
            <option value="PRC">PRC Graduate List</option>
            {admin && <option value="Consolidated">Consolidated</option>}
          </Select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-medium text-gray-700">Academic Year</label>
            {admin && (
              <button
                type="button"
                onClick={() => setShowAddYear(!showAddYear)}
                className="text-xs text-primary-600 dark:text-primary-300 hover:text-primary-700 dark:hover:text-primary-300 font-medium flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Add New
              </button>
            )}
          </div>

          {showAddYear && (
            <div className="flex gap-2 mb-2">
              <Input
                placeholder="e.g. 2026-2027"
                value={newYearLabel}
                onChange={(e) => setNewYearLabel(e.target.value)}
                className="flex-1"
              />
              <Button
                type="button"
                size="sm"
                disabled={!newYearLabel || addYearMutation.isPending}
                onClick={() => newYearLabel && addYearMutation.mutate(newYearLabel)}
              >
                {addYearMutation.isPending ? '...' : 'Add'}
              </Button>
            </div>
          )}

          <Select
            value={academicYearId}
            onChange={(e) => {
              setAcademicYearId(e.target.value);
              setInstitutionId('');
            }}
            required
          >
            <option value="">Select Academic Year</option>
            {yearsRes?.data?.map((y) => (
              <option key={y.id} value={y.id}>
                {y.year_label} {y.is_active ? '(Active)' : ''}
              </option>
            ))}
          </Select>
        </div>

        {formType !== 'A1' && formType !== 'Consolidated' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Institution</label>
            <Select value={institutionId} onChange={(e) => setInstitutionId(e.target.value)} required>
              <option value="">Select Institution</option>
              {instRes?.data
                ?.filter((i) => String(i.academic_year_id) === academicYearId)
                .map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.institution_name}
                  </option>
                ))}
            </Select>
          </div>
        )}

        {formType === 'B/C' && (
          <div className="rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 p-3">
            <p className="text-sm text-blue-700 dark:text-blue-300">
              All tabs (Doctoral, Masters, Baccalaureate, Post-Baccalaureate, Pre-Baccalaureate, VocTech,
              Basic) will be parsed automatically from the Excel file.
            </p>
          </div>
        )}

        {formType === 'Consolidated' && (
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-3">
            <p className="text-sm text-amber-800 dark:text-amber-200 font-medium mb-1">Expected Excel format</p>
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Supported formats: (1) <strong>Export template</strong> from Consolidated Data. (2){' '}
              <strong>Older format</strong>: Institution, City, Province, Program, Degree Type, then
              enrollment (New M/F, 1st–5th Year, Sub-Total, Total, Graduates M/F, Total). (3){' '}
              <strong>2024-2025 format</strong>: Region, Province, City/Municipality, Institution Name,
              Program, Major, Program Offering, Faculty, then ENROLLMENT (1st Sem, 2nd Sem, Mid-Year, TOTAL
              ENROLLEES), TOTAL GRADUATES, and FACULTY counts (M/F/Total). Data ends at a row starting with
              &quot;TOTAL&quot;.
            </p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Excel File</label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
            className="hidden"
          />

          {selectedFile ? (
            <div className="flex items-center gap-3 p-4 border border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-950 rounded-lg">
              <FileSpreadsheet className="w-8 h-8 text-primary-600 dark:text-primary-300 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{selectedFile.name}</p>
                <p className="text-xs text-gray-500">{(selectedFile.size / 1024).toFixed(1)} KB</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="p-1 text-gray-400 hover:text-red-500 dark:hover:text-red-400 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={cn(
                'mt-1 flex flex-col items-center justify-center px-6 py-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors',
                isDragging
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-950'
                  : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50',
              )}
            >
              <FileSpreadsheet
                className={cn('h-12 w-12 mb-3', isDragging ? 'text-primary-500 dark:text-primary-400' : 'text-gray-400')}
              />
              <p className="text-sm font-medium text-gray-700">
                {isDragging ? 'Drop your file here' : 'Click to select or drag and drop'}
              </p>
              <p className="text-xs text-gray-500 mt-1">Excel files only (.xlsx, .xls)</p>
            </div>
          )}
        </div>

        <Button type="submit" disabled={uploadMutation.isPending} className="w-full">
          <UploadIcon className="w-4 h-4 mr-2" />
          {uploadMutation.isPending ? 'Uploading...' : 'Upload File'}
        </Button>
      </form>
    </div>
  );
}
