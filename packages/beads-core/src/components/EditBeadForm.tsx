import { useState } from "react";
import { cn } from "../lib/utils";
import type { Issue, Status } from "../types";

export interface EditBeadFormData {
  title?: string;
  status?: Status;
  priority?: number;
  assignee?: string;
}

export interface EditBeadFormProps {
  issue: Issue;
  onSubmit: (data: EditBeadFormData) => void;
  onCancel?: () => void;
  className?: string;
}

const statuses: Status[] = [
  "open",
  "in_progress",
  "blocked",
  "deferred",
  "closed",
];

export function EditBeadForm({
  issue,
  onSubmit,
  onCancel,
  className,
}: EditBeadFormProps) {
  const [title, setTitle] = useState(issue.title);
  const [status, setStatus] = useState<Status>(issue.status ?? "open");
  const [priority, setPriority] = useState(issue.priority);
  const [assignee, setAssignee] = useState(issue.assignee ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data: EditBeadFormData = {};
    if (title !== issue.title) data.title = title;
    if (status !== issue.status) data.status = status;
    if (priority !== issue.priority) data.priority = priority;
    if (assignee !== (issue.assignee ?? ""))
      data.assignee = assignee || undefined;
    onSubmit(data);
  }

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-4", className)}>
      <div>
        <label className="mb-1 block text-sm font-medium">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="flex gap-4">
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as Status)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value))}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {[0, 1, 2, 3, 4].map((p) => (
              <option key={p} value={p}>
                P{p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Assignee</label>
        <input
          type="text"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder="Assignee name"
        />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Save Changes
        </button>
      </div>
    </form>
  );
}
