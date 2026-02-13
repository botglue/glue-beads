import { cn } from "../lib/utils";
import type { IssueDetails } from "../types";
import { BeadStatusBadge } from "./BeadStatusBadge";
import { BeadPriorityBadge } from "./BeadPriorityBadge";
import { BeadLabelChip } from "./BeadLabelChip";
import { CommentThread } from "./CommentThread";
import { Clock, User, GitBranch, ArrowRight } from "lucide-react";

export interface BeadDetailProps {
  issue: IssueDetails;
  onClose?: (reason?: string) => void;
  onReopen?: () => void;
  onClaim?: () => void;
  onNavigate?: (id: string) => void;
  onRemoveLabel?: (label: string) => void;
  className?: string;
}

export function BeadDetail({
  issue,
  onClose,
  onReopen,
  onClaim,
  onNavigate,
  onRemoveLabel,
  className,
}: BeadDetailProps) {
  const blockedBy =
    issue.dependencies?.filter((d) => d.type === "blocks") ?? [];
  const dependents =
    issue.dependents?.filter((d) => d.dependency_type === "blocks") ?? [];

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm text-muted-foreground">
            {issue.id}
          </span>
          <BeadPriorityBadge priority={issue.priority} />
          {issue.status && <BeadStatusBadge status={issue.status} />}
          {issue.issue_type && (
            <span className="rounded bg-muted px-2 py-0.5 text-xs">
              {issue.issue_type}
            </span>
          )}
        </div>
        <h2 className="mt-2 text-xl font-semibold">{issue.title}</h2>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        {issue.status !== "closed" && (
          <>
            {!issue.assignee && onClaim && (
              <button
                onClick={onClaim}
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                Claim
              </button>
            )}
            {onClose && (
              <button
                onClick={() => onClose()}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent"
              >
                Close
              </button>
            )}
          </>
        )}
        {issue.status === "closed" && onReopen && (
          <button
            onClick={onReopen}
            className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent"
          >
            Reopen
          </button>
        )}
      </div>

      {/* Metadata */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        {issue.assignee && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <User className="h-4 w-4" />
            <span>{issue.assignee}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>Updated {new Date(issue.updated_at).toLocaleString()}</span>
        </div>
      </div>

      {/* Labels */}
      {issue.labels && issue.labels.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {issue.labels.map((label) => (
            <BeadLabelChip
              key={label}
              label={label}
              onRemove={onRemoveLabel ? () => onRemoveLabel(label) : undefined}
            />
          ))}
        </div>
      )}

      {/* Description */}
      {issue.description && (
        <div>
          <h3 className="mb-1 text-sm font-medium text-muted-foreground">
            Description
          </h3>
          <p className="whitespace-pre-wrap text-sm">{issue.description}</p>
        </div>
      )}

      {/* Acceptance Criteria */}
      {issue.acceptance_criteria && (
        <div>
          <h3 className="mb-1 text-sm font-medium text-muted-foreground">
            Acceptance Criteria
          </h3>
          <p className="whitespace-pre-wrap text-sm">
            {issue.acceptance_criteria}
          </p>
        </div>
      )}

      {/* Dependencies */}
      {blockedBy.length > 0 && (
        <div>
          <h3 className="mb-2 flex items-center gap-1 text-sm font-medium text-muted-foreground">
            <GitBranch className="h-4 w-4" />
            Blocked by
          </h3>
          <div className="space-y-1">
            {blockedBy.map((dep) => (
              <button
                key={dep.depends_on_id}
                onClick={() => onNavigate?.(dep.depends_on_id)}
                className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-accent"
              >
                <ArrowRight className="h-3 w-3" />
                <span className="font-mono text-xs">{dep.depends_on_id}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {dependents.length > 0 && (
        <div>
          <h3 className="mb-2 flex items-center gap-1 text-sm font-medium text-muted-foreground">
            <GitBranch className="h-4 w-4" />
            Blocks
          </h3>
          <div className="space-y-1">
            {dependents.map((dep) => (
              <button
                key={dep.id}
                onClick={() => onNavigate?.(dep.id)}
                className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-accent"
              >
                <ArrowRight className="h-3 w-3" />
                <span className="font-mono text-xs">{dep.id}</span>
                <span className="text-muted-foreground">{dep.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Comments */}
      {issue.comments && issue.comments.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-medium text-muted-foreground">
            Comments ({issue.comments.length})
          </h3>
          <CommentThread comments={issue.comments} />
        </div>
      )}
    </div>
  );
}
