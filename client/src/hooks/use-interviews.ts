import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useInterviews() {
  return useQuery({
    queryKey: [api.interviews.list.path],
    queryFn: async () => {
      const res = await fetch(api.interviews.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch interview sessions");
      return api.interviews.list.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateQuestions() {
  return useMutation({
    mutationFn: async (jobId?: number) => {
      const res = await fetch(api.interviews.generateQuestions.path, {
        method: api.interviews.generateQuestions.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate questions");
      return api.interviews.generateQuestions.responses[200].parse(await res.json());
    },
  });
}

export function useSubmitAnswer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { jobId?: number; question: string; answer: string }) => {
      const res = await fetch(api.interviews.answer.path, {
        method: api.interviews.answer.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to submit answer");
      return api.interviews.answer.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.interviews.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
    },
  });
}
