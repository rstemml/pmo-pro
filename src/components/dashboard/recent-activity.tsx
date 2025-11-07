import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export async function RecentActivity() {
  // TODO: Fetch real data from API
  const activities = [
    {
      id: '1',
      action: 'New lead created',
      description: 'Acme Corporation - AI Integration Project',
      time: '2 hours ago',
    },
    {
      id: '2',
      action: 'Project status updated',
      description: 'TechCorp AI - Moved to TESTING phase',
      time: '4 hours ago',
    },
    {
      id: '3',
      action: 'Sprint completed',
      description: 'DataFlow Inc - Sprint 3 completed with 24 SP',
      time: '1 day ago',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex flex-col gap-1">
              <p className="text-sm font-medium">{activity.action}</p>
              <p className="text-sm text-muted-foreground">{activity.description}</p>
              <p className="text-xs text-muted-foreground">{activity.time}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
