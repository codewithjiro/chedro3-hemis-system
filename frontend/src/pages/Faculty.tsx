import RecordActions from '@/components/common/RecordActions'
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import DataTable from '@/components/common/DataTable';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorAlert from '@/components/common/ErrorAlert';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Building2, ChevronRight, ArrowLeft, Search, Users } from 'lucide-react';
import type { FacultyMember, AcademicYear, PaginatedResponse } from '@/types';

const employmentTypeLabels: Record<string, string> = {
  '1': 'Full-time', '2': 'Half-time', '3': 'Student Asst',
  '4': 'Teaching Fellow', '5': 'Part-time', '9': 'Unknown',
};
const genderLabels: Record<string, string> = { '1': 'Male', '2': 'Female' };

interface HEIFacultySummary {
  id: number;
  institution_name: string;
  province?: string;
  municipality_city?: string;
  totalFaculty: number;
  fullTime: number;
  partTime: number;
  male: number;
  female: number;
}

function buildHEISummaries(faculty: FacultyMember[]): HEIFacultySummary[] {
  const map = new Map<number, HEIFacultySummary>();

  for (const f of faculty) {
    if (!f.institution) continue;
    const id = f.institution.id;
    if (!map.has(id)) {
      map.set(id, {
        id,
        institution_name: f.institution.institution_name,
        province: (f.institution as any).province,
        municipality_city: (f.institution as any).municipality_city,
        totalFaculty: 0,
        fullTime: 0,
        partTime: 0,
        male: 0,
        female: 0,
      });
    }
    const s = map.get(id)!;
    s.totalFaculty++;
    if (f.employment_type === '1') s.fullTime++;
    if (f.employment_type === '5' || f.employment_type === '2') s.partTime++;
    if (f.gender === '1') s.male++;
    if (f.gender === '2') s.female++;
  }

  return Array.from(map.values()).sort((a, b) => a.institution_name.localeCompare(b.institution_name));
}

export default function Faculty() {
  const [academicYearId, setAcademicYearId] = useState('');
  const [selectedHEI, setSelectedHEI] = useState<HEIFacultySummary | null>(null);
  const [heiSearch, setHeiSearch] = useState('');

  const { data: yearsRes } = useQuery<{ data: AcademicYear[] }>({
    queryKey: ['academic-years'],
    queryFn: () => api.get('/academic-years').then((r) => r.data),
  });

  const { data, isLoading, error, refetch } = useQuery<PaginatedResponse<FacultyMember>>({
    queryKey: ['faculty', academicYearId],
    queryFn: () =>
      api.get('/faculty', {
        params: { limit: 5000, ...(academicYearId && { academic_year_id: academicYearId }) },
      }).then((r) => r.data),
  });

  const allFaculty = data?.data || [];
  const heiSummaries = buildHEISummaries(allFaculty);
  const filteredHEIs = heiSearch
    ? heiSummaries.filter((h) => h.institution_name.toLowerCase().includes(heiSearch.toLowerCase()))
    : heiSummaries;

  const selectedFaculty = selectedHEI
    ? allFaculty.filter((f) => f.institution?.id === selectedHEI.id)
    : [];

  const facultyColumns: ColumnDef<FacultyMember, any>[] = [
 {id:'manage',header:'Actions',cell:({row})=><RecordActions kind="faculty" record={row.original}/>},
    { accessorKey: 'full_name', header: 'Name' },
    {
      accessorKey: 'employment_type',
      header: 'Type',
      cell: ({ getValue }) => {
        const v = getValue() as string;
        return <Badge variant="secondary">{employmentTypeLabels[v] || v || '-'}</Badge>;
      },
    },
    {
      accessorKey: 'gender',
      header: 'Gender',
      cell: ({ getValue }) => genderLabels[getValue() as string] || '-',
    },
    { accessorKey: 'highest_degree', header: 'Highest Degree', cell: ({ getValue }) => getValue() || '-' },
    { accessorKey: 'bachelors_discipline', header: 'Bachelors', cell: ({ getValue }) => getValue() || '-' },
    { accessorKey: 'masters_discipline', header: 'Masters', cell: ({ getValue }) => getValue() || '-' },
    { accessorKey: 'doctorate_discipline', header: 'Doctorate', cell: ({ getValue }) => getValue() || '-' },
    { accessorKey: 'faculty_rank', header: 'Rank', cell: ({ getValue }) => getValue() || '-' },
    { accessorKey: 'tenure', header: 'Tenure', cell: ({ getValue }) => getValue() || '-' },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          {selectedHEI ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedHEI(null)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{selectedHEI.institution_name}</h1>
                <p className="text-gray-500 text-sm">{selectedHEI.totalFaculty} faculty members</p>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Faculty</h1>
              <p className="text-gray-500 mt-1">Select an institution to view its faculty</p>
            </div>
          )}
        </div>
        <Select value={academicYearId} onChange={(e) => { setAcademicYearId(e.target.value); setSelectedHEI(null); }} className="w-48">
          <option value="">All Academic Years</option>
          {yearsRes?.data?.map((y) => (
            <option key={y.id} value={y.id}>{y.year_label}</option>
          ))}
        </Select>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading faculty..." />
      ) : error ? (
        <ErrorAlert message="Failed to load faculty" onRetry={refetch} />
      ) : selectedHEI ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="bg-surface rounded-lg border border-gray-200 p-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Total Faculty</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{selectedHEI.totalFaculty}</p>
            </div>
            <div className="bg-surface rounded-lg border border-gray-200 p-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Full-time</p>
              <p className="text-2xl font-bold text-primary-600 dark:text-primary-300 mt-1">{selectedHEI.fullTime}</p>
            </div>
            <div className="bg-surface rounded-lg border border-gray-200 p-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Male</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-300 mt-1">{selectedHEI.male}</p>
            </div>
            <div className="bg-surface rounded-lg border border-gray-200 p-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Female</p>
              <p className="text-2xl font-bold text-pink-600 dark:text-pink-300 mt-1">{selectedHEI.female}</p>
            </div>
          </div>

          <DataTable
            columns={facultyColumns}
            data={selectedFaculty}
            searchPlaceholder="Search faculty by name..."
          />
        </motion.div>
      ) : (
        <div>
          {/* HEI search */}
          <div className="relative mb-4 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search institutions..."
              value={heiSearch}
              onChange={(e) => setHeiSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* HEI list */}
          <div className="space-y-2">
            {filteredHEIs.length === 0 ? (
              <div className="bg-surface rounded-lg border border-gray-200 p-8 text-center text-gray-500">
                No institutions found
              </div>
            ) : (
              filteredHEIs.map((hei) => (
                <motion.button
                  key={hei.id}
                  onClick={() => setSelectedHEI(hei)}
                  className="w-full bg-surface rounded-lg border border-gray-200 p-4 hover:border-primary-300 hover:shadow-sm transition-all text-left group"
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.15 }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 bg-purple-50 dark:bg-purple-950 rounded-lg flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5 text-purple-600 dark:text-purple-300" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{hei.institution_name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {[hei.municipality_city, hei.province].filter(Boolean).join(', ') || 'No location'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-right hidden sm:block">
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-gray-500">
                            <span className="font-semibold text-gray-900">{hei.totalFaculty}</span> faculty
                          </span>
                          <span className="text-gray-500">
                            <span className="font-semibold text-primary-600 dark:text-primary-300">{hei.fullTime}</span> full-time
                          </span>
                          <span className="text-gray-500">
                            <span className="font-semibold text-gray-600">{hei.partTime}</span> part-time
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary-500 dark:group-hover:text-primary-400 transition-colors" />
                    </div>
                  </div>
                </motion.button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
