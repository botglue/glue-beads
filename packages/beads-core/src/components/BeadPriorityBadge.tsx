import { cn } from "../lib/utils";

const priorityConfig: Record<number, { label: string; className: string }> = {
  0: { label: "P0", className: "bg-red-600 text-white" },
  1: { label: "P1", className: "bg-orange-500 text-white" },
  2: { label: "P2", className: "bg-yellow-500 text-white" },
  3: { label: "P3", className: "bg-blue-500 text-white" },
  4: { label: "P4", className: "bg-gray-400 text-white" },
};

export interface BeadPriorityBadgeProps {
  priority: number;
  className?: string;
}

export function BeadPriorityBadge({
  priority,
  className,
}: BeadPriorityBadgeProps) {
  const config = priorityConfig[priority] ?? {
    label: `P${priority}`,
    className: "bg-gray-400 text-white",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-1.5 py-0.5 text-xs font-bold",
        config.className,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
