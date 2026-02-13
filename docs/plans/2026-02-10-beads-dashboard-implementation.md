# Beads Dashboard — Implementation Plan

## Phase 1: Project Scaffolding

1. Initialize pnpm workspace with root `package.json`, `pnpm-workspace.yaml`, root `tsconfig.json`
2. Scaffold `packages/beads-core` — package.json, tsconfig, tsup config, src directory structure
3. Scaffold `packages/dashboard` — Vite + React app, Express API server, package.json, tsconfig
4. Install all dependencies
5. Set up Tailwind CSS 4 in both packages
6. Initialize shadcn/ui in dashboard (and core components in beads-core)
7. Verify `pnpm dev` starts successfully (empty app)

## Phase 2: Types & Client

8. Define TypeScript types in `beads-core/src/types/` matching bd's JSON output (Issue, Dependency, Stats, etc.)
9. Build `beadsClient.ts` — typed fetch wrapper for all API endpoints
10. Build tsup config, verify `beads-core` builds and exports types

## Phase 3: Express API Server

11. Build Express server with all endpoints (spawn `bd` CLI, parse JSON, error handling)
12. Add Vite proxy config for `/api` → Express
13. Add concurrent dev script (`pnpm dev` starts both Vite + Express)

## Phase 4: Reusable Components

14. `<BeadStatusBadge>` and `<BeadPriorityBadge>` — small atomic components
15. `<BeadLabelChip>` — label tag with optional remove
16. `<BeadCard>` — compact issue card using the badges
17. `<BeadsList>` — shadcn DataTable with filtering/sorting
18. `<BeadDetail>` — full issue detail panel
19. `<CommentThread>` — comment list
20. `<StatsCards>` — grid of stat cards
21. `<CreateBeadForm>` and `<EditBeadForm>` — issue forms
22. `<DependencyGraph>` — React Flow wrapper with auto-layout
23. `<DependencyTree>` — collapsible tree view
24. Export all components from beads-core barrel

## Phase 5: Dashboard Pages

25. App shell — sidebar layout with nav + stats badges
26. Stats overview page (`/`)
27. Issue list page (`/issues`)
28. Issue detail page (`/issues/:id`)
29. Ready queue page (`/ready`)
30. Dependency graph page (`/graph`)

## Phase 6: Polish

31. Loading states, error boundaries, empty states
32. Verify full flow end-to-end
