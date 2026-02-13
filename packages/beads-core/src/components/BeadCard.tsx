import { cn } from "../lib/utils";
import type { Issue } from "../types";
import { BeadStatusBadge } from "./BeadStatusBadge";
import { BeadPriorityBadge } from "./BeadPriorityBadge";
import { BeadLabelChip } from "./BeadLabelChip";
import {
  Bug,
  Lightbulb,
  CheckSquare,
  Layers,
  Wrench,
  Calendar,
} from "lucide-react";
import type { IssueType } from "../types";

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  bug: Bug,
  feature: Lightbulb,
  task: CheckSquare,
  epic: Layers,
  chore: Wrench,
  event: Calendar,
};

export interface BeadCardProps {
  issue: Issue;
  onClick?: () => void;
  className?: string;
}

export function BeadCard({ issue, onClick, className }: BeadCardProps) {
  const TypeIcon = typeIcons[issue.issue_type ?? "task"] ?? CheckSquare;

  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-start gap-3 rounded-lg border border-border bg-card p-3 transition-colors",
        onClick && "cursor-pointer hover:bg-accent",
        className,
      )}
    >
      <TypeIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground">
            {issue.id}
          </span>
          <BeadPriorityBadge priority={issue.priority} />
          {issue.status && <BeadStatusBadge status={issue.status} />}
        </div>
        <p className="mt-1 text-sm font-medium leading-tight">{issue.title}</p>
        {issue.labels && issue.labels.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {issue.labels.map((label) => (
              <BeadLabelChip key={label} label={label} />
            ))}
          </div>
        )}
        {issue.assignee && (
          <p className="mt-1 text-xs text-muted-foreground">
            {issue.assignee}
          </p>
        )}
      </div>
    </div>
  );
}
