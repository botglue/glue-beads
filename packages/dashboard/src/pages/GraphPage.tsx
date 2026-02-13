import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useIssues } from "../hooks/useBeads";
import { DependencyGraph } from "beads-core";
import type { GraphIssue, GraphEdge, Status } from "beads-core";

const statusOptions: { value: string; label: string }[] = [
  { value: "active", label: "Active (excl. closed)" },
  { value: "", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "blocked", label: "Blocked" },
  { value: "deferred", label: "Deferred" },
  { value: "closed", label: "Closed" },
];

export function GraphPage() {
  const navigate = useNavigate();
  const { data: issues, isLoading, error } = useIssues();
  const [statusFilter, setStatusFilter] = useState("active");

  const { graphIssues, graphEdges } = useMemo(() => {
    if (!issues) return { graphIssues: [], graphEdges: [] };

    let filtered = issues;
    if (statusFilter === "active") {
      filtered = issues.filter(
        (i) => i.status !== "closed" && i.status !== "tombstone",
      );
    } else if (statusFilter) {
      filtered = issues.filter((i) => i.status === statusFilter);
    }

    const issueIds = new Set(filtered.map((i) => i.id));

    const graphIssues: GraphIssue[] = filtered.map((i) => ({
      id: i.id,
      title: i.title,
      status: i.status,
      priority: i.priority,
    }));

    const graphEdges: GraphEdge[] = [];
    for (const issue of filtered) {
      if (issue.dependencies) {
        for (const dep of issue.dependencies) {
          if (dep.type === "blocks" && issueIds.has(dep.depends_on_id)) {
            graphEdges.push({
              source: dep.depends_on_id,
              target: issue.id,
            });
          }
        }
      }
    }

    return { graphIssues, graphEdges };
  }, [issues, statusFilter]);

  if (isLoading) {
    return <p className="text-muted-foreground">Loading graph...</p>;
  }

  if (error) {
    return (
      <p className="text-destructive">
        Failed to load issues: {(error as Error).message}
      </p>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center gap-4">
        <h1 className="text-2xl font-bold">Dependency Graph</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <span className="text-xs text-muted-foreground">
          {graphIssues.length} issues
        </span>
      </div>
      {graphIssues.length === 0 ? (
        <p className="text-muted-foreground">
          No issues match the selected filter.
        </p>
      ) : (
        <div className="flex-1 rounded-lg border border-border">
          <DependencyGraph
            issues={graphIssues}
            edges={graphEdges}
            onNodeClick={(id) => navigate(`/issues/${id}`)}
          />
        </div>
      )}
    </div>
  );
}
