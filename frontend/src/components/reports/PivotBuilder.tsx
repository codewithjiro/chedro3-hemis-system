import React, { useState, useMemo, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';

import { X, Search, Filter, Check, GripVertical, SlidersHorizontal, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import type { AcademicYear } from '@/types';

interface PivotField { key: string; label: string; type: 'dimension' | 'measure'; }

const ALL_FIELDS: PivotField[] = [
  { key: 'institution_name', label: 'Institution', type: 'dimension' },
  { key: 'hei_type', label: 'HEI Type', type: 'dimension' },
  { key: 'municipality_city', label: 'City/Municipality', type: 'dimension' },
  { key: 'province', label: 'Province', type: 'dimension' },
  { key: 'degree_type', label: 'Degree Type', type: 'dimension' },
  { key: 'program_name', label: 'Program Name', type: 'dimension' },
  { key: 'major_name', label: 'Major', type: 'dimension' },
  { key: 'faculty_count', label: 'Faculty', type: 'measure' },
  { key: 'new_students_male', label: 'New Students (M)', type: 'measure' },
  { key: 'new_students_female', label: 'New Students (F)', type: 'measure' },
  { key: 'subtotal_male', label: 'Sub-Total (M)', type: 'measure' },
  { key: 'subtotal_female', label: 'Sub-Total (F)', type: 'measure' },
  { key: 'total_enrollment', label: 'Total Enrollment', type: 'measure' },
  { key: 'graduates_male', label: 'Graduates (M)', type: 'measure' },
  { key: 'graduates_female', label: 'Graduates (F)', type: 'measure' },
  { key: 'total_graduates', label: 'Total Graduates', type: 'measure' },
];

type Agg = 'Sum' | 'Count' | 'Average';
type Zone = 'rows' | 'columns' | 'values';

interface PivotConfig {
  rows: string[];
  columns: string[];
  values: { key: string; agg: Agg }[];
  filterValues: Record<string, string[]>;
}

function getLabel(key: string) { return ALL_FIELDS.find((f) => f.key === key)?.label || key; }

/** Coerce to number for summing (handles API returning strings e.g. "123") */
function toNum(val: unknown): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  const n = parseFloat(String(val).replace(/,/g, ''));
  return Number.isNaN(n) ? 0 : n;
}

function aggregate(rows: Record<string, any>[], key: string, agg: Agg): number {
  if (agg === 'Count') return rows.length;
  const vals = rows.map((r) => toNum(r[key]));
  if (agg === 'Average') return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  return vals.reduce((a, b) => a + b, 0);
}

// ---- HeaderFilter: filter dropdown on table column headers ----
function HeaderFilter({ fieldKey, allValues, selected, onUpdate }: {
  fieldKey: string; allValues: string[]; selected: string[]; onUpdate: (v: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node) &&
          btnRef.current && !btnRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setPos({ top: rect.bottom + 4, left: rect.left });
    }
    setOpen(!open);
    setSearch('');
  };

  const filtered = search ? allValues.filter((v) => v.toLowerCase().includes(search.toLowerCase())) : allValues;
  const hasFilter = selected.length > 0;

  return (
    <>
      <button ref={btnRef} onClick={handleOpen} aria-label={`Filter ${getLabel(fieldKey)}`}
        className={cn('ml-1 p-0.5 rounded transition-colors inline-flex', hasFilter ? 'text-primary-600 dark:text-primary-300 bg-primary-100 dark:bg-primary-900/60' : 'text-gray-400 hover:text-gray-600')}>
        <Filter className="w-3 h-3" />
      </button>
      {open && createPortal(
        <div ref={dropRef} onClick={(e) => e.stopPropagation()}
          style={{ position: 'fixed', top: pos.top, left: pos.left, zIndex: 99999, width: 280 }}>
          <div className="bg-surface border border-gray-200 rounded-lg shadow-2xl">
            <div className="p-2 border-b border-gray-100">
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Filter ${getLabel(fieldKey)}...`}
                className="w-full px-2 py-1.5 text-xs border border-gray-200 rounded focus:outline-none focus:border-primary-400" autoFocus />
            </div>
            <div className="max-h-60 overflow-y-auto p-1">
              <button onClick={() => { onUpdate([]); setOpen(false); }}
                className={cn('flex items-center gap-2 w-full px-2 py-1.5 text-xs rounded hover:bg-gray-50', !hasFilter && 'bg-primary-50 dark:bg-primary-950')}>
                <div className={cn('w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0', !hasFilter ? 'bg-primary-600 border-primary-600' : 'border-gray-300')}>
                  {!hasFilter && <Check className="w-2.5 h-2.5 text-white" />}
                </div>
                <span className="font-medium">(Show All)</span>
              </button>
              {filtered.map((val) => {
                const checked = selected.includes(val);
                return (
                  <button key={val} onClick={() => onUpdate(checked ? selected.filter((s) => s !== val) : [...selected, val])}
                    className={cn('flex items-center gap-2 w-full px-2 py-1.5 text-xs rounded hover:bg-gray-50', checked && 'bg-primary-50 dark:bg-primary-950')}>
                    <div className={cn('w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0', checked ? 'bg-primary-600 border-primary-600' : 'border-gray-300')}>
                      {checked && <Check className="w-2.5 h-2.5 text-white" />}
                    </div>
                    <span className="truncate">{val || '(blank)'}</span>
                  </button>
                );
              })}
            </div>
            {hasFilter && (
              <div className="p-2 border-t border-gray-100 flex justify-between">
                <span className="text-[10px] text-gray-400">{selected.length} selected</span>
                <button onClick={() => { onUpdate([]); setOpen(false); }} className="text-xs text-primary-600 dark:text-primary-300 hover:underline">Clear</button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

// ---- Draggable FieldChip with reorder support ----
const ZONE_COLORS: Record<Zone, string> = {
  rows: 'bg-primary-50 dark:bg-primary-950 border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300',
  columns: 'bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300',
  values: 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300',
};

function DraggableChip({ fieldKey, zone, index, onRemove, onReorder }: {
  fieldKey: string; zone: Zone; index: number; onRemove: () => void;
  onReorder: (dragKey: string, dragZone: Zone, targetIndex: number) => void;
}) {
  const [dropSide, setDropSide] = useState<'left' | 'right' | null>(null);

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', JSON.stringify({ key: fieldKey, from: zone, index }));
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const mid = rect.left + rect.width / 2;
        setDropSide(e.clientX < mid ? 'left' : 'right');
      }}
      onDragLeave={() => setDropSide(null)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDropSide(null);
        try {
          const { key, from } = JSON.parse(e.dataTransfer.getData('text/plain'));
          const targetIdx = dropSide === 'left' ? index : index + 1;
          onReorder(key, from, targetIdx);
        } catch {}
      }}
      className={cn(
        'inline-flex items-center gap-0.5 border rounded px-1.5 py-0.5 text-[11px] font-medium cursor-grab active:cursor-grabbing select-none relative',
        ZONE_COLORS[zone],
        dropSide === 'left' && 'ring-2 ring-l ring-primary-500 ring-offset-1',
        dropSide === 'right' && 'ring-2 ring-r ring-primary-500 ring-offset-1',
      )}
    >
      {dropSide === 'left' && <div className="absolute -left-1 top-0 bottom-0 w-0.5 bg-primary-500 rounded-full" />}
      <GripVertical className="w-3 h-3 opacity-40" />
      <span className="truncate max-w-[100px]">{getLabel(fieldKey)}</span>
      <button onClick={(e) => { e.stopPropagation(); onRemove(); }} className="hover:text-red-500 dark:hover:text-red-400"><X className="w-3 h-3" /></button>
      {dropSide === 'right' && <div className="absolute -right-1 top-0 bottom-0 w-0.5 bg-primary-500 rounded-full" />}
    </div>
  );
}

// ---- Drop Zone with cross-zone and same-zone reorder ----
function DropZone({ title, icon, zone, children, onDropFromOther, onReorder }: {
  title: string; icon: string; zone: Zone; children: React.ReactNode;
  onDropFromOther: (key: string, from: Zone, to: Zone) => void;
  onReorder: (dragKey: string, dragZone: Zone, targetIndex: number) => void;
}) {
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault(); setOver(false);
        try {
          const { key, from } = JSON.parse(e.dataTransfer.getData('text/plain'));
          if (from !== zone) onDropFromOther(key, from, zone);
        } catch {}
      }}
      className={cn(
        'border-2 border-dashed rounded-lg p-2 min-h-[56px] transition-colors',
        over ? 'border-primary-400 bg-primary-50/50 dark:bg-primary-950/50' : 'border-gray-300'
      )}
    >
      <p className="text-[10px] font-semibold text-gray-400 uppercase mb-1">{icon} {title}</p>
      <div className="flex flex-wrap gap-1">{children}</div>
    </div>
  );
}

// ---- Main PivotBuilder ----
interface PivotBuilderProps {
  data: Record<string, any>[];
  academicYearId: string;
  setAcademicYearId: (v: string) => void;
  academicYears: AcademicYear[];
  yearLabel: string;
}

export default function PivotBuilder({ data, academicYearId, setAcademicYearId, academicYears, yearLabel }: PivotBuilderProps) {
  const [exporting, setExporting] = useState(false);
  const [fieldSearch, setFieldSearch] = useState('');
  const [showFields, setShowFields] = useState(true);
  const [config, setConfig] = useState<PivotConfig>({
    rows: ['program_name'],
    columns: [],
    values: [{ key: 'total_enrollment', agg: 'Sum' }, { key: 'total_graduates', agg: 'Sum' }],
    filterValues: {},
  });

  const usedKeys = new Set([...config.rows, ...config.columns, ...config.values.map((v) => v.key)]);

  const distinctValues = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const f of ALL_FIELDS.filter((ff) => ff.type === 'dimension')) {
      const set = new Set<string>();
      data.forEach((r) => { const v = String(r[f.key] ?? '').trim(); if (v && v !== '-') set.add(v); });
      map[f.key] = Array.from(set).sort();
    }
    return map;
  }, [data]);

  const filteredData = useMemo(() => {
    let d = data;
    for (const [key, vals] of Object.entries(config.filterValues)) {
      if (vals.length > 0) d = d.filter((r) => vals.includes(String(r[key] ?? '').trim()));
    }
    return d;
  }, [data, config.filterValues]);

  const pivotResult = useMemo(() => {
    if (config.rows.length === 0 || config.values.length === 0) return null;
    const rowGroups = new Map<string, Record<string, any>[]>();
    const colSet = new Set<string>();
    for (const row of filteredData) {
      const rk = config.rows.map((r) => String(row[r] ?? '-')).join(' | ');
      if (!rowGroups.has(rk)) rowGroups.set(rk, []);
      rowGroups.get(rk)!.push(row);
      if (config.columns.length > 0) colSet.add(config.columns.map((c) => String(row[c] ?? '-')).join(' | '));
    }
    return { rowGroups, sortedCols: Array.from(colSet).sort(), sortedRows: Array.from(rowGroups.keys()).sort() };
  }, [filteredData, config.rows, config.columns, config.values]);

  const removeField = useCallback((key: string, zone: Zone) => {
    setConfig((c) => {
      const nfv = { ...c.filterValues }; delete nfv[key];
      if (zone === 'values') return { ...c, values: c.values.filter((v) => v.key !== key), filterValues: nfv };
      return { ...c, [zone]: (c[zone] as string[]).filter((k) => k !== key), filterValues: nfv };
    });
  }, []);

  const moveField = useCallback((key: string, from: Zone, to: Zone) => {
    setConfig((c) => {
      const n = { ...c };
      if (from === 'values') n.values = n.values.filter((v) => v.key !== key);
      else (n as any)[from] = ((n as any)[from] as string[]).filter((k: string) => k !== key);
      if (to === 'values') n.values = [...n.values, { key, agg: 'Sum' as Agg }];
      else (n as any)[to] = [...((n as any)[to] as string[]), key];
      return n;
    });
  }, []);

  const reorderField = useCallback((dragKey: string, dragZone: Zone, targetIndex: number) => {
    setConfig((c) => {
      const n = { ...c };
      // Remove from source
      const savedAgg = dragZone === 'values' ? c.values.find((v) => v.key === dragKey)?.agg || 'Sum' as Agg : 'Sum' as Agg;
      if (dragZone === 'values') n.values = n.values.filter((v) => v.key !== dragKey);
      else (n as any)[dragZone] = ((n as any)[dragZone] as string[]).filter((k: string) => k !== dragKey);

      // If dropping into a different zone, just move (same as moveField)
      // targetIndex is the position within the TARGET zone's current items
      // For same-zone reorder, we already removed it, so insert at targetIndex
      // For cross-zone, insert at end
      if (dragZone === 'values') {
        // Re-insert value at target position (same zone reorder)
        const vals = [...n.values];
        const clampedIdx = Math.min(targetIndex, vals.length);
        vals.splice(clampedIdx, 0, { key: dragKey, agg: savedAgg });
        n.values = vals;
      } else {
        const list = [...((n as any)[dragZone] as string[])];
        const clampedIdx = Math.min(targetIndex, list.length);
        list.splice(clampedIdx, 0, dragKey);
        (n as any)[dragZone] = list;
      }
      return n;
    });
  }, []);

  const toggleField = useCallback((f: PivotField) => {
    setConfig((c) => {
      const used = new Set([...c.rows, ...c.columns, ...c.values.map((v) => v.key)]);
      if (used.has(f.key)) {
        const nfv = { ...c.filterValues }; delete nfv[f.key];
        return { rows: c.rows.filter((k) => k !== f.key), columns: c.columns.filter((k) => k !== f.key), values: c.values.filter((v) => v.key !== f.key), filterValues: nfv };
      }
      if (f.type === 'measure') return { ...c, values: [...c.values, { key: f.key, agg: 'Sum' as Agg }] };
      return { ...c, rows: [...c.rows, f.key] };
    });
  }, []);

  const updateFilterValues = useCallback((key: string, vals: string[]) => {
    setConfig((c) => ({ ...c, filterValues: { ...c.filterValues, [key]: vals } }));
  }, []);

  const handleExportPivot = useCallback(async () => {
    if (!pivotResult || !academicYearId) return;
    setExporting(true);
    try {
      const aoa: (string | number)[][] = [];
      // Header row: row labels + value/column headers
      const rowLabels = config.rows.map((r) => getLabel(r));
      const valueHeaders = config.columns.length > 0
        ? config.values.flatMap((v) => pivotResult.sortedCols.map((col) => `${col} (${getLabel(v.key)})`))
        : config.values.map((v) => `${v.agg} of ${getLabel(v.key)}`);
      aoa.push([...rowLabels, ...valueHeaders, ...(config.columns.length > 0 ? ['Grand Total'] : [])]);

      // Data rows
      for (const rk of pivotResult.sortedRows) {
        const rd = pivotResult.rowGroups.get(rk)!;
        const parts = rk.split(' | ');
        const vals = config.columns.length > 0
          ? pivotResult.sortedCols.flatMap((col) => {
              const cr = rd.filter((r) => config.columns.map((c) => String(r[c] ?? '-')).join(' | ') === col);
              return config.values.map((v) => (cr.length ? aggregate(cr, v.key, v.agg) : 0));
            })
          : config.values.map((v) => aggregate(rd, v.key, v.agg));
        const rowTotal = config.columns.length > 0 ? aggregate(rd, config.values[0].key, config.values[0].agg) : null;
        aoa.push([...parts, ...vals, ...(rowTotal !== null ? [rowTotal] : [])]);
      }

      // Grand total row
      const totalVals = config.columns.length > 0
        ? pivotResult.sortedCols.flatMap((col) => {
            const cr = filteredData.filter((r) => config.columns.map((c) => String(r[c] ?? '-')).join(' | ') === col);
            return config.values.map((v) => aggregate(cr, v.key, v.agg));
          })
        : config.values.map((v) => aggregate(filteredData, v.key, v.agg));
      const grandTotal = config.columns.length > 0 ? aggregate(filteredData, config.values[0].key, config.values[0].agg) : null;
      aoa.push(['Grand Total', ...Array(config.rows.length - 1).fill(''), ...totalVals, ...(grandTotal !== null ? [grandTotal] : [])]);

      const XLSX = await import('xlsx');
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Pivot Data');
      XLSX.writeFile(wb, `HEMIS_Pivot_AY${yearLabel || academicYearId}.xlsx`);
    } finally {
      setExporting(false);
    }
  }, [pivotResult, config, filteredData, academicYearId, yearLabel]);

  const filteredFields = ALL_FIELDS.filter((f) => !fieldSearch || f.label.toLowerCase().includes(fieldSearch.toLowerCase()));

  return (
    <div>
      {/* Config panel */}
      <div className="bg-surface rounded-lg border border-gray-200 mb-6">
        <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-primary-600 dark:text-primary-300" /> Pivot Table Builder
          </h3>
          <button onClick={() => setShowFields(!showFields)} className="text-xs text-gray-500 hover:text-gray-700">
            {showFields ? 'Hide Fields' : 'Show Fields'}
          </button>
        </div>

        <div className="p-4">
          <div className="flex gap-4 items-start flex-wrap">
            <div className="w-44 shrink-0">
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Academic Year</label>
              <Select value={academicYearId} onChange={(e) => setAcademicYearId(e.target.value)}>
                <option value="">Select Year</option>
                {academicYears.map((y) => <option key={y.id} value={y.id}>{y.year_label}</option>)}
              </Select>
            </div>
            <div className="flex-1 min-w-0">
              <div className="grid grid-cols-3 gap-3">
                <DropZone title="Rows" icon="≡" zone="rows" onDropFromOther={moveField} onReorder={reorderField}>
                  {config.rows.map((k, i) => <DraggableChip key={k} fieldKey={k} zone="rows" index={i} onRemove={() => removeField(k, 'rows')} onReorder={reorderField} />)}
                </DropZone>
                <DropZone title="Columns" icon="|||" zone="columns" onDropFromOther={moveField} onReorder={reorderField}>
                  {config.columns.map((k, i) => <DraggableChip key={k} fieldKey={k} zone="columns" index={i} onRemove={() => removeField(k, 'columns')} onReorder={reorderField} />)}
                </DropZone>
                <DropZone title="Values" icon="Σ" zone="values" onDropFromOther={moveField} onReorder={reorderField}>
                  {config.values.map((v, i) => (
                    <div key={v.key} draggable
                      onDragStart={(e) => { e.dataTransfer.setData('text/plain', JSON.stringify({ key: v.key, from: 'values', index: i })); e.dataTransfer.effectAllowed = 'move'; }}
                      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                      onDrop={(e) => {
                        e.preventDefault(); e.stopPropagation();
                        try {
                          const { key, from } = JSON.parse(e.dataTransfer.getData('text/plain'));
                          if (from === 'values') reorderField(key, 'values', i);
                          else moveField(key, from, 'values');
                        } catch {}
                      }}
                      className="inline-flex items-center gap-0.5 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 rounded px-1.5 py-0.5 text-[11px] font-medium cursor-grab active:cursor-grabbing select-none">
                      <GripVertical className="w-3 h-3 opacity-40" />
                      <select value={v.agg} onChange={(e) => { const nv = [...config.values]; nv[i] = { ...nv[i], agg: e.target.value as Agg }; setConfig((c) => ({ ...c, values: nv })); }}
                        className="bg-transparent text-[10px] border-none p-0 focus:ring-0 cursor-pointer font-semibold"
                        onClick={(e) => e.stopPropagation()}>
                        <option value="Sum">Sum</option><option value="Count">Count</option><option value="Average">Avg</option>
                      </select>
                      <span className="opacity-50 text-[9px]">of</span>
                      <span className="truncate max-w-[70px]">{getLabel(v.key)}</span>
                      <button onClick={() => removeField(v.key, 'values')} className="hover:text-red-500 dark:hover:text-red-400"><X className="w-3 h-3" /></button>
                    </div>
                  ))}
                </DropZone>
              </div>
            </div>
          </div>

          {showFields && (
            <div className="mt-3 border-t border-gray-100 pt-3">
              <div className="relative mb-2 max-w-xs">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input type="text" value={fieldSearch} onChange={(e) => setFieldSearch(e.target.value)} placeholder="Search fields..."
                  className="w-full pl-7 pr-3 py-1 text-xs border border-gray-200 rounded focus:outline-none focus:border-primary-400" />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-0.5 max-h-[120px] overflow-y-auto">
                {filteredFields.map((f) => (
                  <label key={f.key} className="flex items-center gap-1.5 py-0.5 cursor-pointer hover:bg-gray-50 rounded px-1 min-w-[140px]">
                    <input type="checkbox" checked={usedKeys.has(f.key)} onChange={() => toggleField(f)} className="w-3 h-3 rounded border-gray-300 text-primary-600 dark:text-primary-300" />
                    <span className={cn('text-xs', usedKeys.has(f.key) ? 'font-semibold text-gray-900' : 'text-gray-500')}>{f.label}</span>
                    {f.type === 'measure' && <span className="text-[8px] text-gray-300 ml-auto">Σ</span>}
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            <span className="font-semibold text-gray-900">{filteredData.length.toLocaleString()}</span> records
            {Object.values(config.filterValues).some((v) => v.length > 0) && ' (filtered)'}
          </p>
          <Button onClick={handleExportPivot} disabled={!academicYearId || exporting || filteredData.length === 0 || !pivotResult} size="sm">
            <Download className="w-4 h-4 mr-1" /> {exporting ? 'Exporting...' : 'Export'}
          </Button>
        </div>
      </div>

      {/* Pivot result table */}
      {!pivotResult ? (
        <div className="bg-surface rounded-lg border border-gray-200 p-12 text-center text-gray-400">
          <p className="font-medium">Add fields to Rows and Values to generate pivot</p>
        </div>
      ) : (
        <div className="bg-surface rounded-lg border border-gray-200">
          <div className="overflow-x-auto max-h-[65vh] overflow-y-auto">
            <table className="w-full text-sm border-collapse">
              <thead className="sticky top-0" style={{ zIndex: 5 }}>
                <tr className="bg-gray-100">
                  {config.rows.map((r) => (
                    <th key={r} className="px-3 py-2.5 text-left text-xs font-semibold text-gray-700 border border-gray-200 bg-gray-100 whitespace-nowrap">
                      <span className="inline-flex items-center">
                        {getLabel(r)}
                        <HeaderFilter fieldKey={r} allValues={distinctValues[r] || []} selected={config.filterValues[r] || []} onUpdate={(v) => updateFilterValues(r, v)} />
                      </span>
                    </th>
                  ))}
                  {config.columns.length > 0 ? (
                    pivotResult.sortedCols.map((col) =>
                      config.values.map((v) => (
                        <th key={`${col}_${v.key}`} className="px-3 py-2.5 text-center text-xs font-semibold text-primary-700 dark:text-primary-300 border border-gray-200 bg-gray-100 whitespace-nowrap">{col}</th>
                      ))
                    )
                  ) : (
                    config.values.map((v) => (
                      <th key={v.key} className="px-3 py-2.5 text-center text-xs font-semibold text-primary-700 dark:text-primary-300 border border-gray-200 bg-gray-100 whitespace-nowrap">{v.agg} of {getLabel(v.key)}</th>
                    ))
                  )}
                  {config.columns.length > 0 && <th className="px-3 py-2.5 text-center text-xs font-bold text-gray-900 bg-gray-200 border border-gray-300">Grand Total</th>}
                </tr>
              </thead>
              <tbody>
                {pivotResult.sortedRows.map((rk) => {
                  const rd = pivotResult.rowGroups.get(rk)!;
                  return (
                    <tr key={rk} className="hover:bg-blue-50/40 dark:hover:bg-blue-950/40">
                      {rk.split(' | ').map((p, i) => <td key={i} className="px-3 py-1.5 text-xs font-medium text-gray-900 border border-gray-100 whitespace-nowrap">{p}</td>)}
                      {config.columns.length > 0 ? (
                        pivotResult.sortedCols.map((col) => {
                          const cr = rd.filter((r) => config.columns.map((c) => String(r[c] ?? '-')).join(' | ') === col);
                          return config.values.map((v) => (
                            <td key={`${col}_${v.key}`} className="px-3 py-1.5 text-center text-xs tabular-nums text-gray-700 border border-gray-100">{cr.length ? aggregate(cr, v.key, v.agg).toLocaleString() : '-'}</td>
                          ));
                        })
                      ) : (
                        config.values.map((v) => <td key={v.key} className="px-3 py-1.5 text-center text-xs tabular-nums font-medium text-gray-700 border border-gray-100">{aggregate(rd, v.key, v.agg).toLocaleString()}</td>)
                      )}
                      {config.columns.length > 0 && <td className="px-3 py-1.5 text-center text-xs tabular-nums font-bold text-gray-900 bg-gray-50 border border-gray-200">{aggregate(rd, config.values[0].key, config.values[0].agg).toLocaleString()}</td>}
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="sticky bottom-0" style={{ zIndex: 5 }}>
                <tr className="bg-green-50 dark:bg-green-950 font-bold">
                  <td colSpan={config.rows.length} className="px-3 py-2 text-xs text-gray-900 border border-gray-200 bg-green-50 dark:bg-green-950">Grand Total <span className="font-normal text-gray-500">(sum of {filteredData.length.toLocaleString()} records)</span></td>
                  {config.columns.length > 0 ? (
                    pivotResult.sortedCols.map((col) => {
                      const cr = filteredData.filter((r) => config.columns.map((c) => String(r[c] ?? '-')).join(' | ') === col);
                      return config.values.map((v) => <td key={`t_${col}_${v.key}`} className="px-3 py-2 text-center text-xs tabular-nums font-bold border border-gray-200 bg-green-50 dark:bg-green-950">{aggregate(cr, v.key, v.agg).toLocaleString()}</td>);
                    })
                  ) : (
                    config.values.map((v) => <td key={`t_${v.key}`} className="px-3 py-2 text-center text-xs tabular-nums font-bold border border-gray-200 bg-green-50 dark:bg-green-950">{aggregate(filteredData, v.key, v.agg).toLocaleString()}</td>)
                  )}
                  {config.columns.length > 0 && <td className="px-3 py-2 text-center text-xs tabular-nums font-bold text-green-800 dark:text-green-200 bg-green-100 dark:bg-green-900/60 border border-gray-300">{aggregate(filteredData, config.values[0].key, config.values[0].agg).toLocaleString()}</td>}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
