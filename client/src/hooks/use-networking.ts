import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertRecruiterMessage } from "@shared/routes";

export function useNetworkingMessages() {
  return useQuery({
    queryKey: [api.networking.list.path],
    queryFn: async () => {
      const res = await fetch(api.networking.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return api.networking.list.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateMessage() {
  return useMutation({
    mutationFn: async (data: { recruiterName: string; company: string; jobTitle: string; type: 'outreach' | 'followup' | 'referral' }) => {
      const res = await fetch(api.networking.generate.path, {
        method: api.networking.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate message");
      return api.networking.generate.responses[200].parse(await res.json());
    },
  });
}

export function useSaveMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertRecruiterMessage) => {
      const res = await fetch(api.networking.save.path, {
        method: api.networking.save.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to save message");
      return api.networking.save.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.networking.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
    },
  });
}
