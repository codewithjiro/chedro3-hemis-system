import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { MultiSelect } from '@/components/ui/multi-select';
import { Download, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { AcademicYear } from '@/types';

export interface FilterOptions {
  provinces: string[];
  municipalities: string[];
  programLevels: string[];
  programNames: string[];
  institutions: { id: number; name: string }[];
}

export interface ReportFilters {
  academicYearId: string;
  programLevels: string[];
  programNames: string[];
  provinces: string[];
  municipalities: string[];
  institutionNames: string[];
}

interface FilterPanelProps {
  filters: ReportFilters;
  setFilters: (f: ReportFilters) => void;
  academicYears: AcademicYear[];
  options: FilterOptions | null;
  onExport: () => void;
  exporting: boolean;
  resultCount: number;
}

export default function FilterPanel({
  filters, setFilters, academicYears, options, onExport, exporting, resultCount,
}: FilterPanelProps) {
  const update = <K extends keyof ReportFilters>(key: K, value: ReportFilters[K]) =>
    setFilters({ ...filters, [key]: value });

  const resetFilters = () =>
    setFilters({ ...filters, programLevels: [], programNames: [], provinces: [], municipalities: [], institutionNames: [] });

  const hasFilters = filters.programLevels.length || filters.provinces.length || filters.municipalities.length || filters.programNames.length || filters.institutionNames.length;

  return (
    <div className="bg-surface rounded-xl border border-gray-200 mb-6 overflow-hidden shadow-sm">
      <div className="px-5 py-3 bg-gray-50/80 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-primary-600 dark:text-primary-300" />
          Filters
        </h3>
        {hasFilters ? (
          <button onClick={resetFilters} className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1">
            <RotateCcw className="w-3 h-3" /> Reset All
          </button>
        ) : null}
      </div>

      <div className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">Academic Year</label>
            <Select value={filters.academicYearId} onChange={(e) => update('academicYearId', e.target.value)}>
              <option value="">Select Year</option>
              {academicYears.map((y) => (
                <option key={y.id} value={y.id}>{y.year_label}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">Province</label>
            <MultiSelect
              options={options?.provinces || []}
              selected={filters.provinces}
              onChange={(v) => update('provinces', v)}
              placeholder="All Provinces"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">Municipality/City</label>
            <MultiSelect
              options={options?.municipalities || []}
              selected={filters.municipalities}
              onChange={(v) => update('municipalities', v)}
              placeholder="All Municipalities"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">Institution</label>
            <MultiSelect
              options={options?.institutions.map((i) => i.name) || []}
              selected={filters.institutionNames}
              onChange={(v) => update('institutionNames', v)}
              placeholder="All Institutions"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">Degree Type</label>
            <MultiSelect
              options={options?.programLevels || []}
              selected={filters.programLevels}
              onChange={(v) => update('programLevels', v)}
              placeholder="All Degree Types"
              searchable={false}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">Program Name</label>
            <MultiSelect
              options={options?.programNames || []}
              selected={filters.programNames}
              onChange={(v) => update('programNames', v)}
              placeholder="All Programs"
            />
          </div>
        </div>
      </div>

      <div className="px-5 py-3 bg-primary-50/50 dark:bg-primary-950/50 border-t border-gray-200 flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {filters.academicYearId ? (
            <><span className="font-bold text-primary-700 dark:text-primary-300">{resultCount.toLocaleString()}</span> records found</>
          ) : (
            'Select an academic year to load data'
          )}
        </p>
        <Button onClick={onExport} disabled={!filters.academicYearId || exporting || resultCount === 0} size="sm" className="bg-primary-600 hover:bg-primary-700">
          <Download className="w-4 h-4 mr-2" />
          {exporting ? 'Exporting...' : 'Export to Excel'}
        </Button>
      </div>
    </div>
  );
}
