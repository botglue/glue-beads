import type {
  Issue,
  IssueDetails,
  IssueWithCounts,
  BlockedIssue,
  Statistics,
  TreeNode,
} from "../types";

export interface BeadsClientOptions {
  baseUrl: string;
}

export function createBeadsClient({ baseUrl }: BeadsClientOptions) {
  const base = baseUrl.replace(/\/$/, "");

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${base}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`API error ${res.status}: ${body}`);
    }
    return res.json();
  }

  return {
    // Queries
    listIssues(params?: {
      status?: string;
      label?: string;
    }): Promise<IssueWithCounts[]> {
      const query = new URLSearchParams();
      if (params?.status) query.set("status", params.status);
      if (params?.label) query.set("label", params.label);
      const qs = query.toString();
      return request(`/api/issues${qs ? `?${qs}` : ""}`);
    },

    getIssue(id: string): Promise<IssueDetails> {
      return request(`/api/issues/${encodeURIComponent(id)}`);
    },

    getReady(): Promise<Issue[]> {
      return request("/api/issues/ready");
    },

    getBlocked(): Promise<BlockedIssue[]> {
      return request("/api/issues/blocked");
    },

    getStats(): Promise<Statistics> {
      return request("/api/stats");
    },

    getDepTree(id: string): Promise<TreeNode[]> {
      return request(`/api/deps/tree/${encodeURIComponent(id)}`);
    },

    // Mutations
    createIssue(data: {
      title: string;
      description?: string;
      priority?: number;
      type?: string;
      labels?: string[];
    }): Promise<Issue> {
      return request("/api/issues", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },

    updateIssue(
      id: string,
      data: {
        title?: string;
        status?: string;
        priority?: number;
        assignee?: string;
        claim?: boolean;
      },
    ): Promise<Issue> {
      return request(`/api/issues/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },

    closeIssue(id: string, reason?: string): Promise<Issue> {
      return request(`/api/issues/${encodeURIComponent(id)}/close`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
    },

    reopenIssue(id: string): Promise<Issue> {
      return request(`/api/issues/${encodeURIComponent(id)}/reopen`, {
        method: "POST",
      });
    },

    addDep(child: string, parent: string): Promise<void> {
      return request("/api/deps", {
        method: "POST",
        body: JSON.stringify({ child, parent }),
      });
    },

    removeDep(child: string, parent: string): Promise<void> {
      return request("/api/deps", {
        method: "DELETE",
        body: JSON.stringify({ child, parent }),
      });
    },

    addLabel(id: string, label: string): Promise<void> {
      return request(`/api/issues/${encodeURIComponent(id)}/labels`, {
        method: "POST",
        body: JSON.stringify({ label }),
      });
    },

    removeLabel(id: string, label: string): Promise<void> {
      return request(
        `/api/issues/${encodeURIComponent(id)}/labels/${encodeURIComponent(label)}`,
        { method: "DELETE" },
      );
    },

    addComment(id: string, body: string): Promise<void> {
      return request(`/api/issues/${encodeURIComponent(id)}/comments`, {
        method: "POST",
        body: JSON.stringify({ body }),
      });
    },
  };
}

export type BeadsClient = ReturnType<typeof createBeadsClient>;
