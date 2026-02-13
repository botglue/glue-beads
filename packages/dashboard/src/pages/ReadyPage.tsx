import { useNavigate } from "react-router";
import { useReady } from "../hooks/useBeads";
import { BeadCard } from "beads-core";

export function ReadyPage() {
  const navigate = useNavigate();
  const { data: issues, isLoading, error } = useReady();

  if (isLoading) {
    return <p className="text-muted-foreground">Loading ready issues...</p>;
  }

  if (error) {
    return (
      <p className="text-destructive">
        Failed to load ready issues: {(error as Error).message}
      </p>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">Ready Queue</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Issues with no open blockers — ready to work on.
      </p>

      {issues && issues.length === 0 && (
        <p className="text-muted-foreground">No issues are ready right now.</p>
      )}

      <div className="space-y-2">
        {issues?.map((issue) => (
          <BeadCard
            key={issue.id}
            issue={issue}
            onClick={() => navigate(`/issues/${issue.id}`)}
          />
        ))}
      </div>
    </div>
  );
}
