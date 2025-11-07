import { Suspense } from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { DashboardMetrics } from '@/components/dashboard/dashboard-metrics';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { TeamUtilization } from '@/components/dashboard/team-utilization';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/auth/signin');
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <DashboardHeader user={session.user} />

      <Suspense fallback={<div>Loading metrics...</div>}>
        <DashboardMetrics />
      </Suspense>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Suspense fallback={<div>Loading activity...</div>}>
          <RecentActivity />
        </Suspense>

        <Suspense fallback={<div>Loading team data...</div>}>
          <TeamUtilization />
        </Suspense>
      </div>
    </div>
  );
}
