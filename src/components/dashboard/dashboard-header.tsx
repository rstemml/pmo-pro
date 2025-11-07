interface DashboardHeaderProps {
  user: {
    name?: string | null;
    role?: string;
  };
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-3xl font-bold">Welcome back, {user.name || 'User'}!</h1>
      <p className="text-muted-foreground">
        Here's what's happening with your projects today.
      </p>
    </div>
  );
}
