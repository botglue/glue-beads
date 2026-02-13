import { Outlet, NavLink } from "react-router";
import {
  BarChart3,
  List,
  Zap,
  GitBranch,
  Circle,
  Ban,
} from "lucide-react";
import { useStats } from "./hooks/useBeads";
import { cn } from "./lib/utils";

function Badge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
      {count}
    </span>
  );
}

const navItems = [
  { to: "/", icon: BarChart3, label: "Overview", end: true },
  { to: "/issues", icon: List, label: "Issues" },
  { to: "/ready", icon: Zap, label: "Ready" },
  { to: "/graph", icon: GitBranch, label: "Graph" },
] as const;

export function Layout() {
  const { data: stats } = useStats();

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <nav className="flex w-56 shrink-0 flex-col border-r border-border bg-sidebar-background">
        <div className="border-b border-border px-4 py-3">
          <h1 className="text-lg font-bold">Beads</h1>
          <p className="text-xs text-muted-foreground">Issue Dashboard</p>
        </div>
        <div className="flex-1 space-y-1 p-2">
          {navItems.map(({ to, icon: Icon, label, ...rest }) => (
            <NavLink
              key={to}
              to={to}
              end={"end" in rest}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/50",
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
              {stats && label === "Issues" && (
                <Badge count={stats.open_issues} />
              )}
              {stats && label === "Ready" && (
                <Badge count={stats.ready_issues} />
              )}
            </NavLink>
          ))}
        </div>
        {/* Sidebar footer stats */}
        {stats && (
          <div className="border-t border-border p-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Circle className="h-3 w-3 text-blue-500" />
              <span>{stats.open_issues} open</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <Ban className="h-3 w-3 text-red-500" />
              <span>{stats.blocked_issues} blocked</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <Zap className="h-3 w-3 text-green-500" />
              <span>{stats.ready_issues} ready</span>
            </div>
          </div>
        )}
      </nav>

      {/* Main content */}
      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
