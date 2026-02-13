import { useState } from "react";
import { useNavigate } from "react-router";
import { useIssues, useCreateIssue } from "../hooks/useBeads";
import { BeadsList, CreateBeadForm } from "beads-core";
import type { CreateBeadFormData } from "beads-core";
import { Plus, X } from "lucide-react";

export function IssuesPage() {
  const navigate = useNavigate();
  const { data: issues, isLoading, error } = useIssues();
  const createMutation = useCreateIssue();
  const [showCreate, setShowCreate] = useState(false);

  if (isLoading) {
    return <p className="text-muted-foreground">Loading issues...</p>;
  }

  if (error) {
    return (
      <p className="text-destructive">
        Failed to load issues: {(error as Error).message}
      </p>
    );
  }

  function handleCreate(data: CreateBeadFormData) {
    createMutation.mutate(data, {
      onSuccess: () => setShowCreate(false),
    });
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Issues</h1>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {showCreate ? (
            <>
              <X className="h-4 w-4" /> Cancel
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Create Issue
            </>
          )}
        </button>
      </div>

      {showCreate && (
        <div className="mb-6 rounded-lg border border-border bg-card p-4">
          <h2 className="mb-3 text-lg font-semibold">New Issue</h2>
          <CreateBeadForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
          />
        </div>
      )}

      <BeadsList
        issues={issues ?? []}
        onSelect={(issue) => navigate(`/issues/${issue.id}`)}
      />
    </div>
  );
}
