import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createBeadsClient } from "beads-core/client";
import type { CreateBeadFormData, EditBeadFormData } from "beads-core";

const client = createBeadsClient({ baseUrl: "" });

export function useIssues(params?: { status?: string; label?: string }) {
  return useQuery({
    queryKey: ["issues", params],
    queryFn: () => client.listIssues(params),
  });
}

export function useIssue(id: string) {
  return useQuery({
    queryKey: ["issue", id],
    queryFn: () => client.getIssue(id),
    enabled: !!id,
  });
}

export function useReady() {
  return useQuery({
    queryKey: ["ready"],
    queryFn: () => client.getReady(),
  });
}

export function useBlocked() {
  return useQuery({
    queryKey: ["blocked"],
    queryFn: () => client.getBlocked(),
  });
}

export function useStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: () => client.getStats(),
  });
}

export function useDepTree(id: string) {
  return useQuery({
    queryKey: ["depTree", id],
    queryFn: () => client.getDepTree(id),
    enabled: !!id,
  });
}

export function useCreateIssue() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBeadFormData) =>
      client.createIssue({
        title: data.title,
        description: data.description,
        priority: data.priority,
        type: data.type,
        labels: data.labels,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["issues"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["ready"] });
    },
  });
}

export function useUpdateIssue(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: EditBeadFormData) => client.updateIssue(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["issue", id] });
      qc.invalidateQueries({ queryKey: ["issues"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["ready"] });
    },
  });
}

export function useCloseIssue(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason?: string) => client.closeIssue(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["issue", id] });
      qc.invalidateQueries({ queryKey: ["issues"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["ready"] });
    },
  });
}

export function useReopenIssue(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => client.reopenIssue(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["issue", id] });
      qc.invalidateQueries({ queryKey: ["issues"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["ready"] });
    },
  });
}

export function useClaimIssue(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => client.updateIssue(id, { claim: true }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["issue", id] });
      qc.invalidateQueries({ queryKey: ["issues"] });
    },
  });
}
