export interface Issue {
  id: string;
  title: string;
  description?: string;
  design?: string;
  acceptance_criteria?: string;
  notes?: string;
  status?: Status;
  priority: number;
  issue_type?: IssueType;
  assignee?: string;
  owner?: string;
  estimated_minutes?: number | null;
  created_at: string;
  created_by?: string;
  updated_at: string;
  closed_at?: string | null;
  close_reason?: string;
  due_at?: string | null;
  defer_until?: string | null;
  external_ref?: string | null;
  source_system?: string;
  labels?: string[];
  dependencies?: Dependency[];
  comments?: Comment[];
  pinned?: boolean;
  deleted_at?: string | null;
  metadata?: Record<string, unknown>;
}

export type Status =
  | "open"
  | "in_progress"
  | "blocked"
  | "deferred"
  | "closed"
  | "tombstone"
  | "pinned"
  | "hooked";

export type IssueType =
  | "bug"
  | "feature"
  | "task"
  | "epic"
  | "chore"
  | "event"
  | "message";

export type DependencyType =
  | "blocks"
  | "parent-child"
  | "related"
  | "relates-to"
  | "duplicates"
  | "supersedes"
  | "replies-to"
  | "discovered-from"
  | "caused-by"
  | "validates"
  | "tracks";

export interface Dependency {
  issue_id: string;
  depends_on_id: string;
  type: DependencyType;
  created_at: string;
  created_by?: string;
  metadata?: string;
}

export interface Comment {
  id: string;
  issue_id: string;
  author: string;
  body: string;
  created_at: string;
  updated_at?: string;
}

export interface IssueDetails extends Issue {
  dependents?: IssueWithDependencyMetadata[];
  parent?: string | null;
}

export interface IssueWithDependencyMetadata extends Issue {
  dependency_type?: DependencyType;
}

export interface IssueWithCounts extends Issue {
  dependency_count: number;
  dependent_count: number;
  comment_count: number;
}

export interface BlockedIssue extends Issue {
  blocked_by_count: number;
  blocked_by: string[];
}

export interface Statistics {
  total_issues: number;
  open_issues: number;
  in_progress_issues: number;
  closed_issues: number;
  blocked_issues: number;
  deferred_issues: number;
  ready_issues: number;
  tombstone_issues: number;
  pinned_issues: number;
  epics_eligible_for_closure: number;
  average_lead_time_hours: number;
}

export interface TreeNode extends Issue {
  depth: number;
  parent_id: string;
  truncated: boolean;
}
