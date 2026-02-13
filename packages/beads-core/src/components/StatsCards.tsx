import { cn } from "../lib/utils";
import type { Statistics } from "../types";
import {
  Circle,
  Play,
  Ban,
  Clock,
  CheckCircle,
  Zap,
  BarChart3,
} from "lucide-react";

interface StatCardConfig {
  key: keyof Statistics;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  border: string;
  bg: string;
}

const cards: StatCardConfig[] = [
  {
    key: "open_issues",
    label: "Open",
    icon: Circle,
    color: "text-blue-600",
    border: "border-t-blue-500",
    bg: "bg-blue-50",
  },
  {
    key: "in_progress_issues",
    label: "In Progress",
    icon: Play,
    color: "text-yellow-600",
    border: "border-t-yellow-500",
    bg: "bg-yellow-50",
  },
  {
    key: "blocked_issues",
    label: "Blocked",
    icon: Ban,
    color: "text-red-600",
    border: "border-t-red-500",
    bg: "bg-red-50",
  },
  {
    key: "ready_issues",
    label: "Ready",
    icon: Zap,
    color: "text-green-600",
    border: "border-t-green-500",
    bg: "bg-green-50",
  },
  {
    key: "deferred_issues",
    label: "Deferred",
    icon: Clock,
    color: "text-gray-500",
    border: "border-t-gray-400",
    bg: "bg-gray-50",
  },
  {
    key: "closed_issues",
    label: "Closed",
    icon: CheckCircle,
    color: "text-green-700",
    border: "border-t-green-600",
    bg: "bg-green-50",
  },
  {
    key: "total_issues",
    label: "Total",
    icon: BarChart3,
    color: "text-foreground",
    border: "border-t-gray-800",
    bg: "bg-gray-50",
  },
];

export interface StatsCardsProps {
  stats: Statistics;
  className?: string;
}

export function StatsCards({ stats, className }: StatsCardsProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4",
        className,
      )}
    >
      {cards.map(({ key, label, icon: Icon, color, border, bg }) => (
        <div
          key={key}
          className={cn(
            "rounded-lg border border-border border-t-3 p-4",
            border,
            bg,
          )}
        >
          <div className="flex items-center gap-2">
            <Icon className={cn("h-4 w-4", color)} />
            <span className="text-sm text-muted-foreground">{label}</span>
          </div>
          <p className={cn("mt-2 text-2xl font-bold", color)}>{stats[key]}</p>
        </div>
      ))}
      {stats.average_lead_time_hours > 0 && (
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Avg Lead Time
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold">
            {stats.average_lead_time_hours.toFixed(1)}h
          </p>
        </div>
      )}
    </div>
  );
}
