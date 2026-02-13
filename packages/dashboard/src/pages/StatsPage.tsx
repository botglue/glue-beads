import { useStats } from "../hooks/useBeads";
import { StatsCards } from "beads-core";

export function StatsPage() {
  const { data: stats, isLoading, error } = useStats();

  if (isLoading) {
    return <p className="text-muted-foreground">Loading stats...</p>;
  }

  if (error) {
    return (
      <p className="text-destructive">
        Failed to load stats: {(error as Error).message}
      </p>
    );
  }

  if (!stats) return null;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Overview</h1>
      <StatsCards stats={stats} />
    </div>
  );
}
