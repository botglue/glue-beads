import { useState, useMemo } from "react";
import { cn } from "../lib/utils";
import type { Issue, IssueWithCounts, Status, IssueType } from "../types";
import { BeadStatusBadge } from "./BeadStatusBadge";
import { BeadPriorityBadge } from "./BeadPriorityBadge";
import { BeadLabelChip } from "./BeadLabelChip";
import { ArrowUpDown } from "lucide-react";

const statusRowBorder: Record<string, string> = {
  open: "border-l-blue-500",
  in_progress: "border-l-yellow-500",
  blocked: "border-l-red-500",
  deferred: "border-l-gray-400",
  closed: "border-l-green-500",
  tombstone: "border-l-gray-300",
  pinned: "border-l-purple-500",
  hooked: "border-l-orange-500",
};

type SortField = "id" | "title" | "status" | "priority" | "updated_at";
type SortDir = "asc" | "desc";

export interface BeadsListProps {
  issues: IssueWithCounts[];
  onSelect?: (issue: IssueWithCounts) => void;
  className?: string;
}

export function BeadsList({ issues, onSelect, className }: BeadsListProps) {
  const [sortField, setSortField] = useState<SortField>("priority");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [statusFilter, setStatusFilter] = useState<string>("active");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    let result = issues;
    if (statusFilter === "active") {
      result = result.filter((i) => i.status !== "closed" && i.status !== "tombstone");
    } else if (statusFilter) {
      result = result.filter((i) => i.status === statusFilter);
    }
    if (typeFilter) {
      result = result.filter((i) => i.issue_type === typeFilter);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.id.toLowerCase().includes(q) ||
          i.labels?.some((l) => l.toLowerCase().includes(q)),
      );
    }
    return result;
  }, [issues, statusFilter, typeFilter, searchQuery]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "priority":
          cmp = a.priority - b.priority;
          break;
        case "title":
          cmp = a.title.localeCompare(b.title);
          break;
        case "status":
          cmp = (a.status ?? "").localeCompare(b.status ?? "");
          break;
        case "id":
          cmp = a.id.localeCompare(b.id);
          break;
        case "updated_at":
          cmp = a.updated_at.localeCompare(b.updated_at);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortField, sortDir]);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  const statuses: Status[] = [
    "open",
    "in_progress",
    "blocked",
    "deferred",
    "closed",
  ];
  const types: IssueType[] = [
    "bug",
    "feature",
    "task",
    "epic",
    "chore",
    "event",
  ];

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          placeholder="Search issues..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
        >
          <option value="active">Active (excl. closed)</option>
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
        >
          <option value="">All types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {(
                [
                  ["id", "ID"],
                  ["title", "Title"],
                  ["status", "Status"],
                  ["priority", "Priority"],
                  ["updated_at", "Updated"],
                ] as [SortField, string][]
              ).map(([field, label]) => (
                <th
                  key={field}
                  onClick={() => toggleSort(field)}
                  className="cursor-pointer px-3 py-2 text-left font-medium text-muted-foreground select-none"
                >
                  <span className="inline-flex items-center gap-1">
                    {label}
                    <ArrowUpDown className="h-3 w-3" />
                  </span>
                </th>
              ))}
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                Labels
              </th>
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                Assignee
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((issue) => (
              <tr
                key={issue.id}
                onClick={() => onSelect?.(issue)}
                className={cn(
                  "border-b border-border border-l-3 last:border-b-0",
                  statusRowBorder[issue.status ?? ""] ?? "border-l-transparent",
                  onSelect && "cursor-pointer hover:bg-accent",
                )}
              >
                <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                  {issue.id}
                </td>
                <td className="px-3 py-2 font-medium">{issue.title}</td>
                <td className="px-3 py-2">
                  {issue.status && <BeadStatusBadge status={issue.status} />}
                </td>
                <td className="px-3 py-2">
                  <BeadPriorityBadge priority={issue.priority} />
                </td>
                <td className="px-3 py-2 text-xs text-muted-foreground">
                  {new Date(issue.updated_at).toLocaleDateString()}
                </td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-1">
                    {issue.labels?.map((l) => (
                      <BeadLabelChip key={l} label={l} />
                    ))}
                  </div>
                </td>
                <td className="px-3 py-2 text-xs text-muted-foreground">
                  {issue.assignee ?? ""}
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-8 text-center text-muted-foreground"
                >
                  No issues found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        {sorted.length} of {issues.length} issues
      </p>
    </div>
  );
}
