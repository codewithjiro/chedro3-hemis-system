import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Building2, GraduationCap, Users, TrendingUp } from 'lucide-react';
import StatsCard from '@/components/dashboard/StatsCard';
import RecentActivity from '@/components/dashboard/RecentActivity';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorAlert from '@/components/common/ErrorAlert';
import type { DashboardStats } from '@/types';

export default function Dashboard() {
  const { data, isLoading, error, refetch } = useQuery<{ data: DashboardStats }>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await api.get('/reports/dashboard-stats');
      return response.data;
    },
  });

  const stats = data?.data;

  if (isLoading) return <LoadingSpinner label="Loading dashboard..." />;
  if (error) return <ErrorAlert message="Failed to load dashboard data" onRetry={refetch} />;

  const statCards = [
    { title: 'Total Institutions', value: stats?.total_institutions || 0, icon: Building2, color: 'bg-blue-500' },
    { title: 'Total Programs', value: stats?.total_programs || 0, icon: GraduationCap, color: 'bg-green-500' },
    { title: 'Total Faculty', value: stats?.total_faculty || 0, icon: Users, color: 'bg-purple-500' },
    { title: 'Total Enrollment', value: stats?.total_enrollment || 0, icon: TrendingUp, color: 'bg-orange-500' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of HEMIS data for CHED Region III</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {statCards.map((s) => (
          <StatsCard key={s.title} {...s} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivity uploads={stats?.recent_uploads || []} />
      </div>
    </div>
  );
}
