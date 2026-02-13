# Beads Dashboard

A developer dashboard for visualizing and managing [beads](https://github.com/steveyegge/beads) issues. Beads is a git-backed issue tracker designed for AI agents; this UI gives human developers oversight and control.

## Architecture

```
glue-beads/
├── packages/
│   ├── beads-core/           # Reusable React components + typed API client
│   │   ├── src/
│   │   │   ├── client/       # Typed fetch wrapper for all API endpoints
│   │   │   ├── components/   # Presentational UI components (shadcn/ui + Radix)
│   │   │   └── types/        # TypeScript types matching bd's JSON schema
│   │   └── package.json
│   └── dashboard/            # Vite + React dashboard app
│       ├── src/
│       │   ├── pages/        # Route-level views
│       │   ├── api/          # Express server (shells out to bd CLI)
│       │   └── hooks/        # React Query data hooks
│       └── package.json
├── package.json              # pnpm workspace root
└── docs/plans/               # Design and implementation docs
```

**Data flow:** Browser → Express API → spawns `bd <command> --json` → parses JSON → returns via REST.

No database, no auth, no sessions. The Express server shells out to the `bd` CLI in a repo that has a `.beads/` directory.

## Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- [pnpm](https://pnpm.io/) (v9+)
- [beads (`bd` CLI)](https://github.com/steveyegge/beads) installed and on your `PATH`
- A git repository with `.beads/` initialized (`bd init`)

## Getting Started

```bash
# Install dependencies
pnpm install

# Start dev server (Vite + Express API concurrently)
BD_PATH=/path/to/your/beads-repo pnpm dev
```

The dashboard opens at `http://localhost:5173`. The Express API runs on port 3001 and Vite proxies `/api` requests to it.

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `BD_PATH` | `process.cwd()` | Path to the git repo containing `.beads/` |
| `API_PORT` | `3001` | Port for the Express API server |

## Pages

| Route | View | Description |
|-------|------|-------------|
| `/` | Stats overview | Key counts and breakdown cards |
| `/issues` | Issue list | Filterable/sortable DataTable with create button |
| `/issues/:id` | Issue detail | Full info, dependencies, comments, action buttons |
| `/ready` | Ready queue | Unblocked issues ready to work on |
| `/graph` | Dependency graph | Interactive React Flow visualization |

## API Endpoints

The Express API maps directly to `bd` CLI commands:

```
GET    /api/issues                    → bd list --json [--status X] [--label Y]
GET    /api/issues/ready              → bd ready --json
GET    /api/issues/blocked            → bd blocked --json
GET    /api/issues/:id                → bd show <id> --json
GET    /api/stats                     → bd stats --json
GET    /api/deps/tree/:id             → bd dep tree <id> --json
POST   /api/issues                    → bd create "title" -p N -t type ...
PUT    /api/issues/:id                → bd update <id> --status S --title T ...
POST   /api/issues/:id/close          → bd close <id> --reason "..."
POST   /api/issues/:id/reopen         → bd reopen <id>
POST   /api/deps                      → bd dep add <child> <parent>
DELETE /api/deps                      → bd dep remove <child> <parent>
POST   /api/issues/:id/labels         → bd label add <id> <label>
DELETE /api/issues/:id/labels/:label  → bd label remove <id> <label>
POST   /api/issues/:id/comments       → bd comment add <id> -m "..."
```

## Packages

### `beads-core`

Reusable library with three exports:

- **`beads-core`** — All components, types, and client re-exported
- **`beads-core/client`** — Typed fetch wrapper (`getIssues()`, `getIssue(id)`, `createIssue()`, etc.)
- **`beads-core/types`** — TypeScript interfaces (`Issue`, `Dependency`, `Statistics`, etc.)

Components are presentational — they accept data via props and never fetch data themselves. Key components:

- `BeadCard`, `BeadDetail`, `BeadsList` — Issue display at different levels of detail
- `BeadStatusBadge`, `BeadPriorityBadge`, `BeadLabelChip` — Atomic display elements
- `CreateBeadForm`, `EditBeadForm` — Issue mutation forms
- `DependencyGraph` — React Flow interactive graph with dagre auto-layout
- `DependencyTree` — Collapsible tree view
- `StatsCards`, `CommentThread` — Supporting views

### `dashboard`

The Vite + React app that wires everything together. Uses React Router for routing and `@tanstack/react-query` for data fetching via a `useBeads()` hook.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Language | TypeScript 5 |
| Monorepo | pnpm workspaces |
| Frontend | React 19 |
| Build (app) | Vite 6 |
| Build (library) | tsup (ESM + .d.ts) |
| Routing | React Router 7 |
| Data fetching | @tanstack/react-query 5 |
| Styling | Tailwind CSS 4 + shadcn/ui |
| Graph visualization | @xyflow/react 12 |
| Backend | Express 5 |

## Scripts

```bash
pnpm dev          # Start dashboard dev server (Vite + Express)
pnpm build        # Build beads-core then dashboard
pnpm build:core   # Build beads-core only
```
