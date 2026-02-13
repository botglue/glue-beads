import { useState } from "react";
import { cn } from "../lib/utils";
import type { TreeNode, Status } from "../types";
import { ChevronRight, ChevronDown } from "lucide-react";
import { BeadStatusBadge } from "./BeadStatusBadge";

export interface DependencyTreeProps {
  nodes: TreeNode[];
  onSelect?: (id: string) => void;
  className?: string;
}

interface TreeItemProps {
  node: TreeNode;
  children?: TreeNode[];
  allNodes: TreeNode[];
  onSelect?: (id: string) => void;
}

function TreeItem({ node, allNodes, onSelect }: TreeItemProps) {
  const [expanded, setExpanded] = useState(true);
  const children = allNodes.filter(
    (n) => n.parent_id === node.id && n.depth === node.depth + 1,
  );

  return (
    <div>
      <div
        className="flex items-center gap-1 rounded px-1 py-0.5 hover:bg-accent"
        style={{ paddingLeft: `${node.depth * 20 + 4}px` }}
      >
        {children.length > 0 ? (
          <button
            onClick={() => setExpanded(!expanded)}
            className="shrink-0 p-0.5"
          >
            {expanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </button>
        ) : (
          <span className="w-4" />
        )}
        <button
          onClick={() => onSelect?.(node.id)}
          className="flex min-w-0 items-center gap-2 text-sm"
        >
          <span className="shrink-0 font-mono text-xs text-muted-foreground">
            {node.id}
          </span>
          {node.status && <BeadStatusBadge status={node.status} />}
          <span className="truncate">{node.title}</span>
        </button>
        {node.truncated && (
          <span className="text-xs text-muted-foreground">(truncated)</span>
        )}
      </div>
      {expanded &&
        children.map((child) => (
          <TreeItem
            key={child.id}
            node={child}
            allNodes={allNodes}
            onSelect={onSelect}
          />
        ))}
    </div>
  );
}

export function DependencyTree({
  nodes,
  onSelect,
  className,
}: DependencyTreeProps) {
  const roots = nodes.filter((n) => n.depth === 0);

  if (nodes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No dependencies found</p>
    );
  }

  return (
    <div className={cn("space-y-0.5", className)}>
      {roots.map((root) => (
        <TreeItem
          key={root.id}
          node={root}
          allNodes={nodes}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
