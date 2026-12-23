import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import DataTable from '@/components/common/DataTable';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorAlert from '@/components/common/ErrorAlert';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/utils';
import { Building2, ChevronRight, ArrowLeft, Search, FileText } from 'lucide-react';
import type { PRCGraduate, AcademicYear, PaginatedResponse } from '@/types';

interface HEIGradSummary {
  id: number;
  institution_name: string;
  province?: string;
  municipality_city?: string;
  totalGrads: number;
  male: number;
  female: number;
  programs: string[];
}

function buildHEISummaries(grads: PRCGraduate[]): HEIGradSummary[] {
  const map = new Map<number, HEIGradSummary>();

  for (const g of grads) {
    if (!g.institution) continue;
    const id = g.institution.id;
    if (!map.has(id)) {
      map.set(id, {
        id,
        institution_name: g.institution.institution_name,
        province: (g.institution as any).province,
        municipality_city: (g.institution as any).municipality_city,
        totalGrads: 0,
        male: 0,
        female: 0,
        programs: [],
      });
    }
    const s = map.get(id)!;
    s.totalGrads++;
    if (g.sex === 'M' || g.sex === '1') s.male++;
    if (g.sex === 'F' || g.sex === '2') s.female++;
    if (g.program_name && !s.programs.includes(g.program_name)) {
      s.programs.push(g.program_name);
    }
  }

  return Array.from(map.values()).sort((a, b) => a.institution_name.localeCompare(b.institution_name));
}

export default function PRCGraduates() {
  const [academicYearId, setAcademicYearId] = useState('');
  const [selectedHEI, setSelectedHEI] = useState<HEIGradSummary | null>(null);
  const [heiSearch, setHeiSearch] = useState('');

  const { data: yearsRes } = useQuery<{ data: AcademicYear[] }>({
    queryKey: ['academic-years'],
    queryFn: () => api.get('/academic-years').then((r) => r.data),
  });

  const { data, isLoading, error, refetch } = useQuery<PaginatedResponse<PRCGraduate>>({
    queryKey: ['prc-graduates', academicYearId],
    queryFn: () =>
      api.get('/reports/prc-graduates', {
        params: { limit: 5000, ...(academicYearId && { academic_year_id: academicYearId }) },
      }).then((r) => r.data),
  });

  const allGrads = data?.data || [];
  const heiSummaries = buildHEISummaries(allGrads);
  const filteredHEIs = heiSearch
    ? heiSummaries.filter((h) => h.institution_name.toLowerCase().includes(heiSearch.toLowerCase()))
    : heiSummaries;

  const selectedGrads = selectedHEI
    ? allGrads.filter((g) => g.institution?.id === selectedHEI.id)
    : [];

  const gradColumns: ColumnDef<PRCGraduate, any>[] = [
    { accessorKey: 'student_id', header: 'Student ID', cell: ({ getValue }) => getValue() || '-' },
    { accessorKey: 'last_name', header: 'Last Name' },
    { accessorKey: 'first_name', header: 'First Name' },
    { accessorKey: 'middle_name', header: 'M.I.', cell: ({ getValue }) => getValue() || '-' },
    { accessorKey: 'sex', header: 'Sex', cell: ({ getValue }) => getValue() || '-' },
    { accessorKey: 'program_name', header: 'Program', cell: ({ getValue }) => getValue() || '-' },
    { accessorKey: 'program_major', header: 'Major', cell: ({ getValue }) => getValue() || '-' },
    {
      accessorKey: 'date_graduated',
      header: 'Date Graduated',
      cell: ({ getValue }) => getValue() ? formatDate(getValue() as string) : '-',
    },
    { accessorKey: 'program_authority', header: 'Authority', cell: ({ getValue }) => getValue() || '-' },
    { accessorKey: 'year_granted', header: 'Year', cell: ({ getValue }) => getValue() || '-' },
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
                <p className="text-gray-500 text-sm">{selectedHEI.totalGrads} graduates</p>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="text-3xl font-bold text-gray-900">PRC Graduates</h1>
              <p className="text-gray-500 mt-1">Select an institution to view its graduate list</p>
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
        <LoadingSpinner label="Loading PRC graduates..." />
      ) : error ? (
        <ErrorAlert message="Failed to load PRC graduates" onRetry={refetch} />
      ) : selectedHEI ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="bg-surface rounded-lg border border-gray-200 p-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Total Graduates</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{selectedHEI.totalGrads}</p>
            </div>
            <div className="bg-surface rounded-lg border border-gray-200 p-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Programs</p>
              <p className="text-2xl font-bold text-primary-600 dark:text-primary-300 mt-1">{selectedHEI.programs.length}</p>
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
            columns={gradColumns}
            data={selectedGrads}
            searchPlaceholder="Search by name..."
          />
        </motion.div>
      ) : (
        <div>
          <div className="relative mb-4 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search institutions..."
              value={heiSearch}
              onChange={(e) => setHeiSearch(e.target.value)}
              className="pl-9"
            />
          </div>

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
                      <div className="w-10 h-10 bg-green-50 dark:bg-green-950 rounded-lg flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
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
                            <span className="font-semibold text-gray-900">{hei.totalGrads}</span> graduates
                          </span>
                          <span className="text-gray-500">
                            <span className="font-semibold text-blue-600 dark:text-blue-300">{hei.male}</span> M
                          </span>
                          <span className="text-gray-500">
                            <span className="font-semibold text-pink-600 dark:text-pink-300">{hei.female}</span> F
                          </span>
                          <span className="text-gray-500">
                            <span className="font-semibold text-primary-600 dark:text-primary-300">{hei.programs.length}</span> programs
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
