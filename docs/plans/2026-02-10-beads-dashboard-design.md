# Beads Dashboard — Design Document

## Overview

A developer dashboard for visualizing and managing [beads](https://github.com/steveyegge/beads) issues. Beads is a git-backed issue tracker designed for AI agents; this UI gives human developers oversight and control.

The project is split into two packages: a reusable component library (`beads-core`) and the dashboard app (`dashboard`).

## Architecture

```
glue-beads/
├── packages/
│   ├── beads-core/           # Reusable React components + bd client library
│   │   ├── src/
│   │   │   ├── client/       # TypeScript wrapper around REST API
│   │   │   ├── components/   # Reusable beads UI components
│   │   │   └── types/        # Shared TypeScript types matching bd's schema
│   │   └── package.json
│   └── dashboard/            # The dashboard Vite app
│       ├── src/
│       │   ├── pages/        # Dashboard views
│       │   ├── api/          # Express backend (shells out to bd CLI)
│       │   └── main.tsx
│       └── package.json
├── package.json              # pnpm workspace root
└── tsconfig.json
```

**Data flow:** Browser → Express API → spawns `bd <command> --json` → parses JSON → returns via REST.

No database, no auth, no sessions. The Express server takes a `BD_PATH` env var pointing to the repo with `.beads/`.

## Backend API

Endpoints map directly to `bd` CLI commands:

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

Each endpoint spawns `bd` with `--json`, parses stdout, and returns it. Non-zero exits map to appropriate HTTP status codes.

## Frontend Pages

Five routes using React Router:

| Route | View | Data source |
|-------|------|-------------|
| `/` | Stats overview — cards with key counts, chart breakdown | `bd stats --json` |
| `/issues` | Issue list — filterable/sortable DataTable, "Create Issue" button | `bd list --json` |
| `/issues/:id` | Issue detail — full info, deps, comments, action buttons | `bd show <id> --json` |
| `/ready` | Ready queue — unblocked issues, "what to work on next" | `bd ready --json` |
| `/graph` | Dependency graph — full-viewport interactive React Flow canvas | `bd list --json` + deps |

**Layout:** Persistent sidebar with nav links and live stats badges (open, blocked, ready counts). Main content area to the right.

## Reusable Components (`beads-core`)

All components are presentational — they accept data via props and don't fetch data themselves.

### Display Components

| Component | Purpose |
|-----------|---------|
| `<BeadCard>` | Compact issue card (ID, title, status badge, priority, type icon) |
| `<BeadDetail>` | Full issue detail panel (all fields, description, metadata) |
| `<BeadsList>` | Sortable/filterable table of issues |
| `<BeadStatusBadge>` | Colored status badge (open=blue, in_progress=yellow, blocked=red, closed=gray) |
| `<BeadPriorityBadge>` | P0-P4 indicator |
| `<BeadLabelChip>` | Label tag, optionally removable |
| `<CommentThread>` | List of comments with timestamps and authors |
| `<DependencyGraph>` | React Flow wrapper, takes nodes/edges arrays, handles layout |
| `<DependencyTree>` | Collapsible tree view (for detail panels) |
| `<StatsCards>` | Grid of stat cards |

### Form Components

| Component | Purpose |
|-----------|---------|
| `<CreateBeadForm>` | Form for creating issues (title, description, priority, type, labels) |
| `<EditBeadForm>` | Form for editing existing issues |

### Client Library

```
beads-core/src/client/
  types.ts         — TypeScript interfaces matching bd's JSON output
  beadsClient.ts   — Typed fetch wrapper: getIssues(), getIssue(id), createIssue(), etc.
```

The client is a thin typed wrapper around `fetch()`. Consumers point it at their own API base URL.

**Peer dependencies:** React, shadcn/ui primitives (Radix), Tailwind CSS. The types and client modules have zero dependencies.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Language | TypeScript 5.x |
| Monorepo | pnpm workspaces |
| Frontend framework | React 19 |
| Build (app) | Vite 6 |
| Build (library) | tsup (ESM + .d.ts) |
| Routing | React Router 7 |
| Data fetching | @tanstack/react-query |
| Styling | Tailwind CSS 4 + shadcn/ui |
| Graph visualization | @xyflow/react (React Flow v12) |
| Backend | Express 5 |
| Backend ↔ CLI | child_process.execFile → `bd ... --json` |

**Dev workflow:** `pnpm dev` starts Vite dev server + Express API concurrently. Vite proxies `/api` to Express.
