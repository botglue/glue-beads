import { useCallback, useEffect, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeMouseHandler,
  Handle,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "dagre";
import { cn } from "../lib/utils";
import type { Issue, Status } from "../types";

const statusColors: Record<Status, string> = {
  open: "#3b82f6",
  in_progress: "#eab308",
  blocked: "#ef4444",
  deferred: "#6b7280",
  closed: "#22c55e",
  tombstone: "#9ca3af",
  pinned: "#a855f7",
  hooked: "#f97316",
};

const statusBgColors: Record<Status, string> = {
  open: "#eff6ff",
  in_progress: "#fefce8",
  blocked: "#fef2f2",
  deferred: "#f9fafb",
  closed: "#f0fdf4",
  tombstone: "#f9fafb",
  pinned: "#faf5ff",
  hooked: "#fff7ed",
};

const statusLabels: Record<Status, string> = {
  open: "open",
  in_progress: "wip",
  blocked: "blocked",
  deferred: "deferred",
  closed: "closed",
  tombstone: "del",
  pinned: "pinned",
  hooked: "hooked",
};

export interface GraphIssue {
  id: string;
  title: string;
  status?: Status;
  priority: number;
  [key: string]: unknown;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface DependencyGraphProps {
  issues: GraphIssue[];
  edges: GraphEdge[];
  onNodeClick?: (issueId: string) => void;
  className?: string;
}

function IssueNode({ data }: { data: GraphIssue }) {
  const status = data.status ?? "open";
  const color = statusColors[status] ?? "#3b82f6";
  const bgColor = statusBgColors[status] ?? "#ffffff";
  const label = statusLabels[status] ?? status;

  return (
    <>
      <Handle type="target" position={Position.Top} className="!bg-border" />
      <div
        className="rounded-lg border-2 px-4 py-3 shadow-sm"
        style={{ borderColor: color, backgroundColor: bgColor }}
      >
        <div className="flex items-center gap-1">
          <span
            className="inline-block h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="text-[8px] font-normal" style={{ color }}>
            {label}
          </span>
          <span className="ml-0.5 text-[10px] font-mono text-muted-foreground">
            {data.id}
          </span>
        </div>
        <p className="mt-1.5 max-w-[200px] truncate text-xs font-medium leading-snug">
          {data.title}
        </p>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-border" />
    </>
  );
}

const nodeTypes = { issue: IssueNode };

function layoutGraph(
  nodes: Node[],
  edges: Edge[],
): { nodes: Node[]; edges: Edge[] } {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "TB", nodesep: 60, ranksep: 80 });

  nodes.forEach((node) => {
    g.setNode(node.id, { width: 220, height: 60 });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const laidOut = nodes.map((node) => {
    const pos = g.node(node.id);
    return {
      ...node,
      position: { x: pos.x - 110, y: pos.y - 30 },
    };
  });

  return { nodes: laidOut, edges };
}

export function DependencyGraph({
  issues,
  edges: graphEdges,
  onNodeClick,
  className,
}: DependencyGraphProps) {
  const { nodes: layoutNodes, edges: layoutEdges } = useMemo(() => {
    const nodes: Node[] = issues.map((issue) => ({
      id: issue.id,
      type: "issue",
      position: { x: 0, y: 0 },
      data: issue,
    }));

    const edges: Edge[] = graphEdges.map((e, i) => ({
      id: `e-${i}`,
      source: e.source,
      target: e.target,
      animated: true,
      style: { stroke: "#94a3b8" },
    }));

    return layoutGraph(nodes, edges);
  }, [issues, graphEdges]);

  const [nodes, setNodes, onNodesChange] = useNodesState(layoutNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutEdges);

  useEffect(() => {
    setNodes(layoutNodes);
    setEdges(layoutEdges);
  }, [layoutNodes, layoutEdges, setNodes, setEdges]);

  const handleNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      onNodeClick?.(node.id);
    },
    [onNodeClick],
  );

  return (
    <div className={cn("h-full w-full", className)}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.1}
        maxZoom={2}
      >
        <Background />
        <Controls />
        <MiniMap
          nodeColor={(n) =>
            statusColors[(n.data as unknown as GraphIssue)?.status ?? "open"] ?? "#3b82f6"
          }
        />
      </ReactFlow>
    </div>
  );
}
