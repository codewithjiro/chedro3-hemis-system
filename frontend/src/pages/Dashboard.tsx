import RecordActions from '@/components/common/RecordActions';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '@/auth/session';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Building2, GraduationCap, Users, TrendingUp } from 'lucide-react';
import StatsCard from '@/components/dashboard/StatsCard';
import RecentActivity from '@/components/dashboard/RecentActivity';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorAlert from '@/components/common/ErrorAlert';
import type { DashboardStats } from '@/types';

export default function Dashboard() {
  const [year, setYear] = useState(''),
    [search, setSearch] = useState('');
  const { data: user } = useSession();
  const { data, isLoading, error, refetch } = useQuery<{ data: DashboardStats }>({
    queryKey: ['dashboard-stats', year],
    queryFn: async () => {
      const response = await api.get('/reports/dashboard-stats', {
        params: { academic_year_id: year || undefined },
      });
      return response.data;
    },
  });

  const stats = data?.data;
  const mine = useQuery({
    queryKey: ['upload-history', 'mine', year],
    enabled: user?.role === 'Staff',
    queryFn: async () =>
      (
        await api.get('/upload/history', {
          params: { mine: true, academic_year_id: year || undefined, limit: 5 },
        })
      ).data.data,
  });
  const years = useQuery({
    queryKey: ['academic-years'],
    queryFn: async () => (await api.get('/academic-years')).data,
  });
  const maximum = Math.max(1, ...(stats?.trends || []).flatMap((t) => [t.enrollment, t.graduates]));

  if (isLoading) return <LoadingSpinner label="Loading dashboard..." />;
  if (error) return <ErrorAlert message="Failed to load dashboard data" onRetry={refetch} />;

  const statCards = [
    {
      title: 'Total Institutions',
      value: stats?.total_institutions || 0,
      icon: Building2,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Programs',
      value: stats?.total_programs || 0,
      icon: GraduationCap,
      color: 'bg-green-500',
    },
    { title: 'Total Faculty', value: stats?.total_faculty || 0, icon: Users, color: 'bg-purple-500' },
    {
      title: 'Total Enrollment',
      value: stats?.total_enrollment || 0,
      icon: TrendingUp,
      color: 'bg-orange-500',
    },
    {
      title: 'Total Graduates',
      value: stats?.total_graduates || 0,
      icon: GraduationCap,
      color: 'bg-indigo-500',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <div className="flex flex-wrap gap-4 items-center mb-4">
          <select
            aria-label="Academic year"
            className="bg-surface border border-slate-200 p-2 rounded-lg"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            <option value="">All academic years</option>
            {years.data?.data?.map((y: { id: number; year_label: string }) => (
              <option key={y.id} value={y.id}>
                {y.year_label}
              </option>
            ))}
          </select>
          {stats?.pending !== undefined && (
            <Link className="text-blue-800 dark:text-blue-200 font-semibold" to="/admin/users">
              {stats.pending} pending account requests →
            </Link>
          )}
          <Link className="ml-auto rounded-lg bg-blue-800 px-4 py-2 text-white" to="/upload">
            Upload data
          </Link>
        </div>
        {user?.role === 'Admin' && (
          <details className="bg-surface mb-4 border border-gray-200 rounded-lg p-4">
            <summary className="cursor-pointer font-semibold">Manage academic years</summary>
            <Link to="/upload" className="text-blue-700 dark:text-blue-300 text-sm">
              Add a year from Upload Data
            </Link>
            {years.data?.data?.map((y: { id: number; year_label: string; is_active: boolean }) => (
              <div key={y.id} className="flex gap-4 flex-wrap justify-between mt-3">
                <span>
                  {y.year_label} {y.is_active ? '· Active' : ''}
                </span>
                <RecordActions kind="academic-years" record={y} onDeleted={() => setYear('')} />
              </div>
            ))}
          </details>
        )}
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of HEMIS data for CHED Region III</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6 mb-8">
        {statCards.map((s) => (
          <StatsCard key={s.title} {...s} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-surface rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold">Regional trends · All years</h2>
          <p className="text-sm my-3">
            <span className="text-blue-700 dark:text-blue-300">Enrollment</span> /{' '}
            <span className="text-emerald-700 dark:text-emerald-300">Graduates</span>
          </p>
          {!stats?.trends.length && <p>No academic years yet.</p>}
          {stats?.trends.map((t) => (
            <div key={t.year_label} className="my-4 text-sm">
              <div className="flex justify-between">
                <span>{t.year_label}</span>
                <span>
                  {t.enrollment.toLocaleString()} / {t.graduates.toLocaleString()}
                </span>
              </div>
              <div
                className="h-2 my-1 rounded bg-blue-600"
                style={{ width: (t.enrollment / maximum) * 100 + '%' }}
              />
              <div
                className="h-2 rounded bg-emerald-600"
                style={{ width: (t.graduates / maximum) * 100 + '%' }}
              />
            </div>
          ))}
        </section>
        {user?.role === 'Staff' && (
          <div>
            <h2 className="font-semibold mb-2">My uploads</h2>
            <RecentActivity uploads={mine.data || []} />
          </div>
        )}
        <RecentActivity uploads={stats?.recent_uploads || []} />
      </div>
      <section className="bg-surface border border-gray-200 mt-6 p-6 rounded-lg">
        <h2 className="font-semibold text-lg">Submission monitoring</h2>
        <p className="text-sm text-gray-500">
          Known institutions only. A dash means no successful upload is recorded.
        </p>
        <input
          type="search"
          className="my-4 p-2 border rounded border-gray-300"
          placeholder="Search institutions"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="overflow-auto max-h-96">
          <table className="text-left text-sm w-full">
            <thead>
              <tr>
                {['Institution', 'Year', 'A1', 'B/C', 'E5', 'PRC'].map((k) => (
                  <th className="p-2" key={k}>
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats?.receipts
                .filter((r) => r.institution_name.toLowerCase().includes(search.toLowerCase()))
                .map((r) => (
                  <tr key={r.id} className="border-t border-slate-100">
                    <td className="p-2">{r.institution_name}</td>
                    <td>{r.year_label}</td>
                    {['A1', 'B/C', 'E5', 'PRC'].map((f) => (
                      <td className="p-2" key={f}>
                        {r.forms.includes(f) ? 'Received' : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
          {!stats?.receipts.length && <p className="p-2">No institutions yet.</p>}
        </div>
      </section>
    </div>
  );
}
