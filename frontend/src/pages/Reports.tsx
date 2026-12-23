import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorAlert from '@/components/common/ErrorAlert';
import FilterPanel, { type ReportFilters, type FilterOptions } from '@/components/reports/FilterPanel';
import PivotBuilder from '@/components/reports/PivotBuilder';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, GraduationCap, TrendingUp, TableProperties } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AcademicYear } from '@/types';

interface ConsolidatedRow {
  hei_type: string; uii: string; institution_name: string; street: string; municipality_city: string; province: string;
  faculty_count: number; degree_type: string; program_name: string; program_code: string; major_name: string; major_code: string;
  new_students_male: number; new_students_female: number; first_year_old_male: number; first_year_old_female: number;
  second_year_male: number; second_year_female: number; third_year_male: number; third_year_female: number;
  fourth_year_male: number; fourth_year_female: number; fifth_year_male: number; fifth_year_female: number;
  sixth_year_male: number; sixth_year_female: number; seventh_year_male: number; seventh_year_female: number;
  subtotal_male: number; subtotal_female: number; total_enrollment: number;
  graduates_male: number; graduates_female: number; total_graduates: number;
}

const sumField = (data: ConsolidatedRow[], field: keyof ConsolidatedRow) =>
  data.reduce((s, r) => s + (Number(r[field]) || 0), 0);

const TH = ({ children, className = '', ...props }: React.ThHTMLAttributes<HTMLTableCellElement> & { className?: string }) => (
  <th className={`px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap ${className}`} {...props}>{children}</th>
);
const TD = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <td className={`px-3 py-2 text-center text-xs tabular-nums text-gray-700 ${className}`}>{children}</td>
);

export default function Reports() {
  const [viewMode, setViewMode] = useState<'table' | 'pivot'>('pivot');
  const [pivotAY, setPivotAY] = useState('');
  const [filters, setFilters] = useState<ReportFilters>({
    academicYearId: '', programLevels: [], programNames: [], provinces: [], municipalities: [], institutionNames: [],
  });
  const [exporting, setExporting] = useState(false);

  const { data: yearsRes } = useQuery<{ data: AcademicYear[] }>({
    queryKey: ['academic-years'],
    queryFn: () => api.get('/academic-years').then((r) => r.data),
  });

  // Pivot mode: load all data for selected AY (keep previous data when switching AY so pivot config persists)
  const { data: pivotDataRes, isFetching: pivotLoading } = useQuery<{ data: ConsolidatedRow[] }>({
    queryKey: ['consolidated-all', pivotAY],
    queryFn: () => api.get('/reports/consolidated', { params: { academic_year_id: pivotAY } }).then((r) => r.data),
    enabled: viewMode === 'pivot' && !!pivotAY,
    placeholderData: (prev: { data: ConsolidatedRow[] } | undefined) => prev,
  });

  // Table mode: load filtered data
  const { data: optionsRes } = useQuery<{ data: FilterOptions }>({
    queryKey: ['report-filter-options', filters.academicYearId],
    queryFn: () => api.get('/reports/filter-options', { params: { academic_year_id: filters.academicYearId } }).then((r) => r.data),
    enabled: viewMode === 'table' && !!filters.academicYearId,
  });

  const buildParams = () => ({
    academic_year_id: filters.academicYearId,
    ...(filters.provinces.length && { provinces: filters.provinces.join(',') }),
    ...(filters.municipalities.length && { municipalities: filters.municipalities.join(',') }),
    ...(filters.programLevels.length && { program_levels: filters.programLevels.join(',') }),
    ...(filters.programNames.length && { program_names: filters.programNames.join(',') }),
    ...(filters.institutionNames.length && { institution_names: filters.institutionNames.join(',') }),
  });

  const { data: tableDataRes, isLoading: tableLoading, error: tableError, refetch } = useQuery<{ data: ConsolidatedRow[] }>({
    queryKey: ['consolidated-report', filters],
    queryFn: () => api.get('/reports/consolidated', { params: buildParams() }).then((r) => r.data),
    enabled: viewMode === 'table' && !!filters.academicYearId,
  });

  const tableRows = tableDataRes?.data || [];

  const handleExport = async () => {
    const ayId = viewMode === 'pivot' ? pivotAY : filters.academicYearId;
    if (!ayId) return;
    setExporting(true);
    try {
      const params = viewMode === 'pivot' ? { academic_year_id: ayId } : buildParams();
      const response = await api.get('/reports/export', { params, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const yearLabel = yearsRes?.data?.find((y) => String(y.id) === ayId)?.year_label || '';
      link.setAttribute('download', `HEMIS_Consolidated_AY${yearLabel}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch { /* handled */ } finally { setExporting(false); }
  };

  const enrollCols: { label: string; mKey: keyof ConsolidatedRow; fKey: keyof ConsolidatedRow }[] = [
    { label: 'New Students', mKey: 'new_students_male', fKey: 'new_students_female' },
    { label: '1st Year', mKey: 'first_year_old_male', fKey: 'first_year_old_female' },
    { label: '2nd Year', mKey: 'second_year_male', fKey: 'second_year_female' },
    { label: '3rd Year', mKey: 'third_year_male', fKey: 'third_year_female' },
    { label: '4th Year', mKey: 'fourth_year_male', fKey: 'fourth_year_female' },
    { label: '5th Year', mKey: 'fifth_year_male', fKey: 'fifth_year_female' },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Consolidated Data</h1>
          <p className="text-gray-500 mt-1">Search, filter, pivot, and export HEMIS data</p>
        </div>
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
          <button onClick={() => setViewMode('pivot')}
            className={cn('px-3 py-1.5 rounded-md text-sm font-medium transition-colors', viewMode === 'pivot' ? 'bg-surface text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700')}>
            <GraduationCap className="w-4 h-4 inline mr-1.5" />Pivot Table
          </button>
          <button onClick={() => setViewMode('table')}
            className={cn('px-3 py-1.5 rounded-md text-sm font-medium transition-colors', viewMode === 'table' ? 'bg-surface text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700')}>
            <TableProperties className="w-4 h-4 inline mr-1.5" />Full Table
          </button>
        </div>
      </div>

      {viewMode === 'pivot' ? (
        <div className="relative">
          {pivotLoading && pivotAY && (
            <div className="absolute inset-0 bg-surface/70 flex items-center justify-center z-10 rounded-lg">
              <LoadingSpinner label="Loading data..." />
            </div>
          )}
          <PivotBuilder
            data={pivotDataRes?.data || []}
            academicYearId={pivotAY}
            setAcademicYearId={setPivotAY}
            academicYears={yearsRes?.data || []}
            yearLabel={yearsRes?.data?.find((y) => String(y.id) === pivotAY)?.year_label || ''}
          />
        </div>
      ) : (
        <>
          <FilterPanel filters={filters} setFilters={setFilters} academicYears={yearsRes?.data || []}
            options={optionsRes?.data || null} onExport={handleExport} exporting={exporting} resultCount={tableRows.length} />

          {!filters.academicYearId ? (
            <div className="bg-surface rounded-lg border border-gray-200 p-16 text-center">
              <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">Select an Academic Year to load data</p>
            </div>
          ) : tableLoading ? <LoadingSpinner label="Loading..." /> : tableError ? <ErrorAlert message="Failed to load" onRetry={refetch} /> : (
            <div className="bg-surface rounded-xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto max-h-[70vh] overflow-y-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="sticky top-0 z-20">
                    <tr className="bg-linear-to-r from-primary-600 to-primary-700 text-white shadow-md">
                      <TH className="sticky left-0 z-20 bg-primary-600 text-left text-white" rowSpan={2}>Institution</TH>
                      <TH className="text-primary-100" rowSpan={2}>City</TH>
                      <TH className="text-primary-100" rowSpan={2}>Province</TH>
                      <TH className="text-primary-100" rowSpan={2}>Faculty</TH>
                      <TH className="text-primary-100" rowSpan={2}>Degree</TH>
                      <TH className="text-left text-primary-100" rowSpan={2}>Program</TH>
                      <TH className="text-left text-primary-100" rowSpan={2}>Major</TH>
                      {enrollCols.map((c) => <th key={c.label} colSpan={2} className="px-2 py-2.5 text-center text-[10px] font-semibold text-primary-100 uppercase border-l border-primary-500/40">{c.label}</th>)}
                      <th colSpan={2} className="px-2 py-2.5 text-center text-[10px] font-semibold text-amber-100 uppercase border-l border-primary-500/40">Sub-Total</th>
                      <TH className="border-l border-primary-500/40 text-amber-50 font-bold">Total</TH>
                      <th colSpan={2} className="px-2 py-2.5 text-center text-[10px] font-semibold text-emerald-100 uppercase border-l border-primary-500/40">Graduates</th>
                      <TH className="border-l border-primary-500/40 text-emerald-50 font-bold">Total</TH>
                    </tr>
                    <tr className="bg-primary-800/90 text-primary-200">
                      {enrollCols.map((c) => <React.Fragment key={c.label}><th className="px-2 py-1.5 text-center text-[10px] font-medium border-l border-primary-700/50">M</th><th className="px-2 py-1.5 text-center text-[10px] font-medium border-l border-primary-700/50">F</th></React.Fragment>)}
                      <th className="px-2 py-1.5 text-center text-[10px] font-medium border-l border-primary-700/50">M</th><th className="px-2 py-1.5 text-center text-[10px] font-medium border-l border-primary-700/50">F</th><th className="border-l border-primary-700/50" /><th className="px-2 py-1.5 text-center text-[10px] font-medium border-l border-primary-700/50">M</th><th className="px-2 py-1.5 text-center text-[10px] font-medium border-l border-primary-700/50">F</th><th className="border-l border-primary-700/50" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tableRows.length === 0 ? <tr><td colSpan={25} className="px-4 py-16 text-center text-gray-400 text-sm">No data</td></tr> : tableRows.map((r, i) => (
                      <tr key={i} className={cn('hover:bg-primary-50/50 dark:hover:bg-primary-950/50 transition-colors', i % 2 === 1 && 'bg-gray-50/50')}>
                        <td className="px-3 py-2 text-xs font-medium text-gray-900 whitespace-nowrap sticky left-0 z-10 bg-surface max-w-[180px] truncate border-r border-gray-100" title={r.institution_name}>{r.institution_name}</td>
                        <td className="px-3 py-2 text-xs text-gray-600 whitespace-nowrap">{r.municipality_city || '-'}</td>
                        <td className="px-3 py-2 text-xs text-gray-600 whitespace-nowrap">{r.province || '-'}</td>
                        <td className="px-3 py-2 text-center text-xs text-primary-700 dark:text-primary-300 font-semibold">{r.faculty_count ?? '-'}</td>
                        <td className="px-3 py-2 whitespace-nowrap"><Badge variant="secondary" className="text-[10px] bg-primary-100 dark:bg-primary-900/60 text-primary-800 dark:text-primary-200 border-primary-200 dark:border-primary-800">{r.degree_type}</Badge></td>
                        <td className="px-3 py-2 text-xs text-gray-900 whitespace-nowrap max-w-[220px] truncate" title={r.program_name}>{r.program_name}</td>
                        <td className="px-3 py-2 text-xs text-gray-600 whitespace-nowrap">{r.major_name || '-'}</td>
                        {enrollCols.map((c) => <React.Fragment key={c.label}><TD>{Number(r[c.mKey]) || 0}</TD><TD>{Number(r[c.fKey]) || 0}</TD></React.Fragment>)}
                        <TD className="border-l border-gray-200 font-semibold bg-blue-50/30 dark:bg-blue-950/30">{r.subtotal_male || 0}</TD><TD className="font-semibold bg-blue-50/30 dark:bg-blue-950/30">{r.subtotal_female || 0}</TD>
                        <TD className="border-l border-amber-200 dark:border-amber-800 font-bold text-amber-800 dark:text-amber-200 bg-amber-50/50 dark:bg-amber-950/50">{(r.total_enrollment || 0).toLocaleString()}</TD>
                        <TD className="border-l border-gray-200">{r.graduates_male || 0}</TD><TD>{r.graduates_female || 0}</TD>
                        <TD className="border-l border-emerald-200 dark:border-emerald-800 font-bold text-emerald-800 dark:text-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/50">{(r.total_graduates || 0).toLocaleString()}</TD>
                      </tr>
                    ))}
                  </tbody>
                  {tableRows.length > 0 && (
                    <tfoot>
                      <tr className="bg-linear-to-r from-primary-700 to-primary-800 text-white font-bold text-xs shadow-inner">
                        <td className="px-3 py-3 sticky left-0 z-10 bg-primary-700 text-left">TOTAL</td><td /><td /><td /><td /><td /><td />
                        {enrollCols.map((c) => <React.Fragment key={c.label}><TD className="font-bold text-white border-l border-primary-600/50">{sumField(tableRows, c.mKey).toLocaleString()}</TD><TD className="font-bold text-white border-l border-primary-600/50">{sumField(tableRows, c.fKey).toLocaleString()}</TD></React.Fragment>)}
                        <TD className="border-l border-primary-600/50 font-bold text-amber-200">{sumField(tableRows, 'subtotal_male').toLocaleString()}</TD><TD className="font-bold text-amber-200">{sumField(tableRows, 'subtotal_female').toLocaleString()}</TD>
                        <TD className="border-l border-primary-600/50 font-bold text-amber-100">{sumField(tableRows, 'total_enrollment').toLocaleString()}</TD>
                        <TD className="border-l border-primary-600/50 font-bold text-emerald-200">{sumField(tableRows, 'graduates_male').toLocaleString()}</TD><TD className="font-bold text-emerald-200">{sumField(tableRows, 'graduates_female').toLocaleString()}</TD>
                        <TD className="border-l border-primary-600/50 font-bold text-emerald-100">{sumField(tableRows, 'total_graduates').toLocaleString()}</TD>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
