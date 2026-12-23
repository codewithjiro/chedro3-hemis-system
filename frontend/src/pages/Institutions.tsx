import RecordActions from '@/components/common/RecordActions'
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorAlert from '@/components/common/ErrorAlert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { toast } from 'sonner';
import {
  Building2, ChevronRight, ArrowLeft, Search, Save,
  MapPin, Phone, User, GraduationCap, Pencil, X,
} from 'lucide-react';
import type { Institution, AcademicYear, PaginatedResponse } from '@/types';

function EditableField({
  label, value, field, editing, onChange,
}: {
  label: string; value: any; field: string; editing: boolean;
  onChange: (field: string, value: string) => void;
}) {
  const display = value ?? '';
  if (!editing) {
    return (
      <div className="flex justify-between py-2.5 border-b border-gray-100 last:border-0">
        <span className="text-sm text-gray-500">{label}</span>
        <span className="text-sm font-medium text-gray-900 text-right max-w-[60%]">
          {display || <span className="text-gray-300">-</span>}
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500 w-40 shrink-0">{label}</span>
      <Input
        value={String(display)}
        onChange={(e) => onChange(field, e.target.value)}
        className="flex-1 h-8 text-sm"
      />
    </div>
  );
}

export default function Institutions() {
  const queryClient = useQueryClient();
  const [academicYearId, setAcademicYearId] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [heiSearch, setHeiSearch] = useState('');
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<Record<string, any>>({});

  const { data: yearsRes } = useQuery<{ data: AcademicYear[] }>({
    queryKey: ['academic-years'],
    queryFn: () => api.get('/academic-years').then((r) => r.data),
  });

  const { data, isLoading, error, refetch } = useQuery<PaginatedResponse<Institution>>({
    queryKey: ['institutions', academicYearId],
    queryFn: () =>
      api.get('/institutions', {
        params: { limit: 500, ...(academicYearId && { academic_year_id: academicYearId }) },
      }).then((r) => r.data),
  });

  const { data: detailRes, isLoading: detailLoading } = useQuery<{ data: Institution }>({
    queryKey: ['institution', selectedId],
    queryFn: () => api.get(`/institutions/${selectedId}`).then((r) => r.data),
    enabled: !!selectedId,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: Record<string, any>) =>
      api.put(`/institutions/${selectedId}`, payload).then((r) => r.data),
    onSuccess: () => {
      toast.success('Institution updated');
      setEditing(false);
      queryClient.invalidateQueries({ queryKey: ['institution', selectedId] });
      queryClient.invalidateQueries({ queryKey: ['institutions'] });
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Update failed'),
  });

  const institutions = data?.data || [];
  const filtered = heiSearch
    ? institutions.filter((i) => i.institution_name.toLowerCase().includes(heiSearch.toLowerCase()))
    : institutions;

  const inst = detailRes?.data;

  const startEdit = () => {
    if (!inst) return;
    setEditData({ ...inst });
    setEditing(true);
  };

  const handleFieldChange = (field: string, value: string) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    updateMutation.mutate(editData);
  };

  const renderField = (label: string, field: string) => (
    <EditableField
      label={label}
      value={editing ? editData[field] : (inst as any)?.[field]}
      field={field}
      editing={editing}
      onChange={handleFieldChange}
    />
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          {selectedId && inst ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setSelectedId(null); setEditing(false); }}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{inst.institution_name}</h1>
                <p className="text-gray-500 text-sm">
                  {[inst.municipality_city, inst.province].filter(Boolean).join(', ')}
                  {inst.academicYear && ` | AY ${inst.academicYear.year_label}`}
                </p>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Institutions</h1>
              <p className="text-gray-500 mt-1">Select an institution to view and edit details</p>
            </div>
          )}
        </div>
        <div className="flex gap-3">
          {selectedId && inst && !editing && <RecordActions kind="institutions" record={inst} onDeleted={()=>setSelectedId(null)}/>}
{selectedId && inst && !editing && (
            <Button variant="outline" onClick={startEdit}>
              <Pencil className="w-4 h-4 mr-2" /> Edit
            </Button>
          )}
          {editing && (
            <>
              <Button variant="ghost" onClick={() => setEditing(false)}>
                <X className="w-4 h-4 mr-2" /> Cancel
              </Button>
              <Button onClick={handleSave} disabled={updateMutation.isPending}>
                <Save className="w-4 h-4 mr-2" /> {updateMutation.isPending ? 'Saving...' : 'Save'}
              </Button>
            </>
          )}
          {!selectedId && (
            <Select value={academicYearId} onChange={(e) => setAcademicYearId(e.target.value)} className="w-48">
              <option value="">All Academic Years</option>
              {yearsRes?.data?.map((y) => (
                <option key={y.id} value={y.id}>{y.year_label}</option>
              ))}
            </Select>
          )}
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading institutions..." />
      ) : error ? (
        <ErrorAlert message="Failed to load institutions" onRetry={refetch} />
      ) : selectedId ? (
        detailLoading ? (
          <LoadingSpinner label="Loading institution details..." />
        ) : inst ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Institutional Profile */}
              <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
                <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary-600 dark:text-primary-300" />
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Profile</h3>
                </div>
                <div className="p-5">
                  {renderField('Institution Name', 'institution_name')}
                  {renderField('UII', 'uii')}
                  {renderField('Ownership', 'ownership')}
                  {renderField('Institutional Type', 'institutional_type')}
                  {renderField('Year Established', 'year_established')}
                  {renderField('SEC Registration', 'sec_registration')}
                  {renderField('Year Granted', 'year_granted')}
                  {renderField('College Status Year', 'year_college_status')}
                  {renderField('University Status Year', 'year_university_status')}
                </div>
              </div>

              {/* Location + Contact */}
              <div className="space-y-6">
                <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
                  <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary-600 dark:text-primary-300" />
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Location</h3>
                  </div>
                  <div className="p-5">
                    {renderField('Street', 'street')}
                    {renderField('Municipality/City', 'municipality_city')}
                    {renderField('Province', 'province')}
                    {renderField('Region', 'region')}
                    {renderField('Postal Code', 'postal_code')}
                    {renderField('X-Coordinate', 'x_coordinate')}
                    {renderField('Y-Coordinate', 'y_coordinate')}
                  </div>
                </div>

                <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
                  <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary-600 dark:text-primary-300" />
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Contact</h3>
                  </div>
                  <div className="p-5">
                    {renderField('Telephone', 'telephone')}
                    {renderField('Fax', 'fax')}
                    {renderField("Head's Telephone", 'head_telephone')}
                    {renderField('Email', 'email')}
                    {renderField('Website', 'website')}
                  </div>
                </div>
              </div>
            </div>

            {/* Institutional Head */}
            <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
                <User className="w-4 h-4 text-primary-600 dark:text-primary-300" />
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Institutional Head</h3>
              </div>
              <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-x-8">
                {renderField('Name', 'institutional_head_name')}
                {renderField('Title', 'head_title')}
                {renderField('Highest Education', 'head_education')}
              </div>
            </div>

            {/* Former Names */}
            {((inst.formerNames && inst.formerNames.length > 0) || editing) && (
              <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
                <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Former Names <Badge variant="secondary" className="ml-2">{(editing ? editData._formerNames : inst.formerNames)?.length || 0}</Badge>
                  </h3>
                  {editing && (
                    <button
                      type="button"
                      onClick={() => {
                        const current = editData._formerNames || inst.formerNames || [];
                        setEditData((prev) => ({
                          ...prev,
                          _formerNames: [...current, { id: Date.now(), former_name: '', year_used: '' }],
                        }));
                      }}
                      className="text-xs text-primary-600 dark:text-primary-300 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
                    >
                      + Add Row
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-5 py-2.5 text-left font-medium text-gray-600">Name</th>
                        <th className="px-5 py-2.5 text-right font-medium text-gray-600 w-32">Year</th>
                        {editing && <th className="w-10" />}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(editing ? (editData._formerNames || inst.formerNames || []) : (inst.formerNames || [])).map((fn: any, idx: number) => (
                        <tr key={fn.id || idx} className="hover:bg-gray-50">
                          {editing ? (
                            <>
                              <td className="px-5 py-1.5">
                                <Input
                                  value={fn.former_name || ''}
                                  onChange={(e) => {
                                    const list = [...(editData._formerNames || inst.formerNames || [])];
                                    list[idx] = { ...list[idx], former_name: e.target.value };
                                    setEditData((prev) => ({ ...prev, _formerNames: list }));
                                  }}
                                  className="h-8 text-sm"
                                />
                              </td>
                              <td className="px-5 py-1.5">
                                <Input
                                  value={fn.year_used || ''}
                                  onChange={(e) => {
                                    const list = [...(editData._formerNames || inst.formerNames || [])];
                                    list[idx] = { ...list[idx], year_used: e.target.value };
                                    setEditData((prev) => ({ ...prev, _formerNames: list }));
                                  }}
                                  className="h-8 text-sm w-24 ml-auto"
                                />
                              </td>
                              <td className="px-2">
                                <button
                                  onClick={() => {
                                    const list = [...(editData._formerNames || inst.formerNames || [])];
                                    list.splice(idx, 1);
                                    setEditData((prev) => ({ ...prev, _formerNames: list }));
                                  }}
                                  className="p-1 text-gray-400 hover:text-red-500 dark:hover:text-red-400"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="px-5 py-2.5 text-gray-900">{fn.former_name}</td>
                              <td className="px-5 py-2.5 text-right text-gray-600">{fn.year_used || '-'}</td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Deans */}
            {((inst.deans && inst.deans.length > 0) || editing) && (
              <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
                <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-primary-600 dark:text-primary-300" />
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                      Dean Profile <Badge variant="secondary" className="ml-2">{(editing ? editData._deans : inst.deans)?.length || 0}</Badge>
                    </h3>
                  </div>
                  {editing && (
                    <button
                      type="button"
                      onClick={() => {
                        const current = editData._deans || inst.deans || [];
                        setEditData((prev) => ({
                          ...prev,
                          _deans: [...current, { id: Date.now(), full_name: '', designation: '', college_assignment: '', baccalaureate: '', masters: '', doctoral: '' }],
                        }));
                      }}
                      className="text-xs text-primary-600 dark:text-primary-300 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
                    >
                      + Add Row
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2.5 text-left font-medium text-gray-600">Name</th>
                        <th className="px-4 py-2.5 text-left font-medium text-gray-600">Designation</th>
                        <th className="px-4 py-2.5 text-left font-medium text-gray-600">College/Discipline</th>
                        <th className="px-4 py-2.5 text-left font-medium text-gray-600">Baccalaureate</th>
                        <th className="px-4 py-2.5 text-left font-medium text-gray-600">Masters</th>
                        <th className="px-4 py-2.5 text-left font-medium text-gray-600">Doctoral</th>
                        {editing && <th className="w-10" />}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(editing ? (editData._deans || inst.deans || []) : (inst.deans || [])).map((d: any, idx: number) => {
                        const deanFields = ['full_name', 'designation', 'college_assignment', 'baccalaureate', 'masters', 'doctoral'] as const;
                        return (
                          <tr key={d.id || idx} className="hover:bg-gray-50">
                            {editing ? (
                              <>
                                {deanFields.map((f) => (
                                  <td key={f} className="px-3 py-1.5">
                                    <Input
                                      value={d[f] || ''}
                                      onChange={(e) => {
                                        const list = [...(editData._deans || inst.deans || [])];
                                        list[idx] = { ...list[idx], [f]: e.target.value };
                                        setEditData((prev) => ({ ...prev, _deans: list }));
                                      }}
                                      className="h-8 text-xs min-w-[100px]"
                                    />
                                  </td>
                                ))}
                                <td className="px-2">
                                  <button
                                    onClick={() => {
                                      const list = [...(editData._deans || inst.deans || [])];
                                      list.splice(idx, 1);
                                      setEditData((prev) => ({ ...prev, _deans: list }));
                                    }}
                                    className="p-1 text-gray-400 hover:text-red-500 dark:hover:text-red-400"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </td>
                              </>
                            ) : (
                              <>
                                <td className="px-4 py-2.5 font-medium text-gray-900 whitespace-nowrap">{d.full_name}</td>
                                <td className="px-4 py-2.5 text-gray-600">{d.designation || '-'}</td>
                                <td className="px-4 py-2.5 text-gray-600">{d.college_assignment || '-'}</td>
                                <td className="px-4 py-2.5 text-gray-600 text-xs">{d.baccalaureate || '-'}</td>
                                <td className="px-4 py-2.5 text-gray-600 text-xs">{d.masters || '-'}</td>
                                <td className="px-4 py-2.5 text-gray-600 text-xs">{d.doctoral || '-'}</td>
                              </>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        ) : null
      ) : (
        /* HEI card list */
        <div>
          <div className="relative mb-4 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search institutions..." value={heiSearch} onChange={(e) => setHeiSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="space-y-2">
            {filtered.length === 0 ? (
              <div className="bg-surface rounded-lg border border-gray-200 p-8 text-center text-gray-500">No institutions found</div>
            ) : (
              filtered.map((inst) => (
                <motion.button
                  key={inst.id}
                  onClick={() => setSelectedId(inst.id)}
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
                        <p className="font-semibold text-gray-900 truncate">{inst.institution_name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {[inst.municipality_city, inst.province].filter(Boolean).join(', ') || 'No location'}
                          {inst.ownership && <> &middot; {inst.ownership}</>}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right hidden sm:block">
                        <p className="text-sm text-gray-500">
                          {inst.institutional_head_name && (
                            <span className="font-medium text-gray-700">{inst.institutional_head_name}</span>
                          )}
                        </p>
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
