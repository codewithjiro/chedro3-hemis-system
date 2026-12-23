import RecordActions from '@/components/common/RecordActions'
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/lib/api';
import DataTable from '@/components/common/DataTable';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorAlert from '@/components/common/ErrorAlert';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import {
  Building2, GraduationCap, Users, ChevronRight,
  ArrowLeft, Eye, Search,
} from 'lucide-react';
import type { Program, AcademicYear, Institution, PaginatedResponse } from '@/types';

const levelColors: Record<string, string> = {
  Doctoral: 'default',
  Masters: 'secondary',
  Baccalaureate: 'success',
  'Post-Baccalaureate': 'warning',
  'Pre-Baccalaureate': 'outline',
  VocTech: 'outline',
};

interface HEISummary {
  id: number;
  institution_name: string;
  province?: string;
  municipality_city?: string;
  ownership?: string;
  totalPrograms: number;
  totalEnrollment: number;
  totalGraduates: number;
  levels: string[];
}

function buildHEISummaries(programs: Program[]): HEISummary[] {
  const map = new Map<number, HEISummary>();

  for (const p of programs) {
    if (!p.institution) continue;
    const id = p.institution.id;
    if (!map.has(id)) {
      map.set(id, {
        id,
        institution_name: p.institution.institution_name,
        province: (p.institution as any).province,
        municipality_city: (p.institution as any).municipality_city,
        ownership: (p.institution as any).ownership,
        totalPrograms: 0,
        totalEnrollment: 0,
        totalGraduates: 0,
        levels: [],
      });
    }
    const s = map.get(id)!;
    s.totalPrograms++;
    s.totalEnrollment += p.enrollment?.total ?? 0;
    s.totalGraduates += p.graduate?.total ?? 0;
    if (p.program_level && !s.levels.includes(p.program_level)) {
      s.levels.push(p.program_level);
    }
  }

  return Array.from(map.values()).sort((a, b) => a.institution_name.localeCompare(b.institution_name));
}

export default function Programs() {
  const [academicYearId, setAcademicYearId] = useState('');
  const [programLevel, setProgramLevel] = useState('');
  const [selectedHEI, setSelectedHEI] = useState<HEISummary | null>(null);
  const [heiSearch, setHeiSearch] = useState('');

  const { data: yearsRes } = useQuery<{ data: AcademicYear[] }>({
    queryKey: ['academic-years'],
    queryFn: () => api.get('/academic-years').then((r) => r.data),
  });

  const { data, isLoading, error, refetch } = useQuery<PaginatedResponse<Program>>({
    queryKey: ['programs', academicYearId, programLevel],
    queryFn: () =>
      api.get('/programs', {
        params: {
          limit: 5000,
          ...(academicYearId && { academic_year_id: academicYearId }),
          ...(programLevel && { program_level: programLevel }),
        },
      }).then((r) => r.data),
  });

  const allPrograms = data?.data || [];
  const heiSummaries = buildHEISummaries(allPrograms);
  const filteredHEIs = heiSearch
    ? heiSummaries.filter((h) => h.institution_name.toLowerCase().includes(heiSearch.toLowerCase()))
    : heiSummaries;

  const selectedPrograms = selectedHEI
    ? allPrograms.filter((p) => p.institution?.id === selectedHEI.id)
    : [];

  const programColumns: ColumnDef<Program, any>[] = [
 {id:'manage',header:'Actions',cell:({row})=><RecordActions kind="programs" record={row.original}/>},
    { accessorKey: 'program_name', header: 'Program Name' },
    { accessorKey: 'program_code', header: 'Code', cell: ({ getValue }) => getValue() || '-' },
    {
      accessorKey: 'program_level',
      header: 'Level',
      cell: ({ getValue }) => (
        <Badge variant={(levelColors[getValue() as string] as any) || 'secondary'}>
          {getValue()}
        </Badge>
      ),
    },
    { accessorKey: 'major_name', header: 'Major', cell: ({ getValue }) => getValue() || '-' },
    {
      accessorFn: (row) => row.enrollment?.total ?? 0,
      id: 'enrollment',
      header: 'Enrollment',
      cell: ({ getValue }) => (getValue() as number).toLocaleString(),
    },
    {
      accessorFn: (row) => row.graduate?.total ?? 0,
      id: 'graduates',
      header: 'Graduates',
      cell: ({ getValue }) => (getValue() as number).toLocaleString(),
    },
    { accessorKey: 'program_status', header: 'Status', cell: ({ getValue }) => getValue() || '-' },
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
                <p className="text-gray-500 text-sm">{selectedHEI.totalPrograms} programs</p>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Programs</h1>
              <p className="text-gray-500 mt-1">Select an institution to view its programs</p>
            </div>
          )}
        </div>
        <div className="flex gap-3">
          <Select value={academicYearId} onChange={(e) => { setAcademicYearId(e.target.value); setSelectedHEI(null); }} className="w-48">
            <option value="">All Academic Years</option>
            {yearsRes?.data?.map((y) => (
              <option key={y.id} value={y.id}>{y.year_label}</option>
            ))}
          </Select>
          {!selectedHEI && (
            <Select value={programLevel} onChange={(e) => setProgramLevel(e.target.value)} className="w-48">
              <option value="">All Levels</option>
              <option value="Doctoral">Doctoral</option>
              <option value="Masters">Masters</option>
              <option value="Post-Baccalaureate">Post-Baccalaureate</option>
              <option value="Baccalaureate">Baccalaureate</option>
              <option value="Pre-Baccalaureate">Pre-Baccalaureate</option>
              <option value="VocTech">VocTech</option>
              <option value="Basic">Basic</option>
            </Select>
          )}
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading programs..." />
      ) : error ? (
        <ErrorAlert message="Failed to load programs" onRetry={refetch} />
      ) : selectedHEI ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-surface rounded-lg border border-gray-200 p-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Programs</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{selectedHEI.totalPrograms}</p>
            </div>
            <div className="bg-surface rounded-lg border border-gray-200 p-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Total Enrollment</p>
              <p className="text-2xl font-bold text-primary-600 dark:text-primary-300 mt-1">{selectedHEI.totalEnrollment.toLocaleString()}</p>
            </div>
            <div className="bg-surface rounded-lg border border-gray-200 p-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Total Graduates</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{selectedHEI.totalGraduates.toLocaleString()}</p>
            </div>
          </div>

          <DataTable
            columns={programColumns}
            data={selectedPrograms}
            searchPlaceholder="Search programs..."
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
                      <div className="w-10 h-10 bg-primary-50 dark:bg-primary-950 rounded-lg flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5 text-primary-600 dark:text-primary-300" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{hei.institution_name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {[hei.municipality_city, hei.province].filter(Boolean).join(', ') || 'No location'}
                          {hei.ownership && <> &middot; {hei.ownership}</>}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-right hidden sm:block">
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-gray-500">
                            <span className="font-semibold text-gray-900">{hei.totalPrograms}</span> programs
                          </span>
                          <span className="text-gray-500">
                            <span className="font-semibold text-primary-600 dark:text-primary-300">{hei.totalEnrollment.toLocaleString()}</span> enrolled
                          </span>
                          <span className="text-gray-500">
                            <span className="font-semibold text-green-600 dark:text-green-400">{hei.totalGraduates.toLocaleString()}</span> graduates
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
