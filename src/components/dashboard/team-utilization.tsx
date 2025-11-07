import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export async function TeamUtilization() {
  // TODO: Fetch real data from API
  const teamMembers = [
    { id: '1', name: 'Cloud Engineer 1', utilization: 85 },
    { id: '2', name: 'Cloud Engineer 2', utilization: 70 },
    { id: '3', name: 'Data Scientist 1', utilization: 90 },
    { id: '4', name: 'Data Scientist 2', utilization: 75 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Team Utilization</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {teamMembers.map((member) => (
            <div key={member.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{member.name}</p>
                <p className="text-sm text-muted-foreground">{member.utilization}%</p>
              </div>
              <div className="h-2 rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${member.utilization}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
