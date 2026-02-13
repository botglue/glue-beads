import { cn } from "../lib/utils";
import type { Status } from "../types";

const statusConfig: Record<Status, { label: string; className: string }> = {
  open: { label: "Open", className: "bg-blue-100 text-blue-800" },
  in_progress: {
    label: "In Progress",
    className: "bg-yellow-100 text-yellow-800",
  },
  blocked: { label: "Blocked", className: "bg-red-100 text-red-800" },
  deferred: { label: "Deferred", className: "bg-gray-100 text-gray-600" },
  closed: { label: "Closed", className: "bg-green-100 text-green-800" },
  tombstone: { label: "Deleted", className: "bg-gray-100 text-gray-400" },
  pinned: { label: "Pinned", className: "bg-purple-100 text-purple-800" },
  hooked: { label: "Hooked", className: "bg-orange-100 text-orange-800" },
};

export interface BeadStatusBadgeProps {
  status: Status;
  className?: string;
}

export function BeadStatusBadge({ status, className }: BeadStatusBadgeProps) {
  const config = statusConfig[status] ?? {
    label: status,
    className: "bg-gray-100 text-gray-800",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        config.className,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
