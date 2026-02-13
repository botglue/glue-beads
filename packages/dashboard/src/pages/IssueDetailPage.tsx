import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  useIssue,
  useCloseIssue,
  useReopenIssue,
  useClaimIssue,
  useUpdateIssue,
} from "../hooks/useBeads";
import { BeadDetail, EditBeadForm } from "beads-core";
import type { EditBeadFormData } from "beads-core";
import { ArrowLeft, Pencil } from "lucide-react";

export function IssueDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: issue, isLoading, error } = useIssue(id!);
  const closeMutation = useCloseIssue(id!);
  const reopenMutation = useReopenIssue(id!);
  const claimMutation = useClaimIssue(id!);
  const updateMutation = useUpdateIssue(id!);
  const [editing, setEditing] = useState(false);

  // Collect mutation errors for display
  const mutationError =
    closeMutation.error ||
    reopenMutation.error ||
    claimMutation.error ||
    updateMutation.error;

  if (isLoading) {
    return <p className="text-muted-foreground">Loading issue...</p>;
  }

  if (error) {
    return (
      <p className="text-destructive">
        Failed to load issue: {(error as Error).message}
      </p>
    );
  }

  if (!issue) return null;

  function handleUpdate(data: EditBeadFormData) {
    updateMutation.mutate(data, {
      onSuccess: () => setEditing(false),
    });
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <button
          onClick={() => navigate(-1)}
          className="rounded-md p-1.5 hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          onClick={() => setEditing(!editing)}
          className="rounded-md border border-border px-2 py-1 text-xs hover:bg-accent"
        >
          <Pencil className="inline h-3 w-3" /> {editing ? "Cancel" : "Edit"}
        </button>
      </div>

      {mutationError && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {(mutationError as Error).message}
        </div>
      )}

      {editing ? (
        <div className="rounded-lg border border-border bg-card p-4">
          <h2 className="mb-3 text-lg font-semibold">Edit Issue</h2>
          <EditBeadForm
            issue={issue}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
          />
        </div>
      ) : (
        <BeadDetail
          issue={issue}
          onClose={(reason) => closeMutation.mutate(reason)}
          onReopen={() => reopenMutation.mutate()}
          onClaim={() => claimMutation.mutate()}
          onNavigate={(depId) => navigate(`/issues/${depId}`)}
        />
      )}
    </div>
  );
}
