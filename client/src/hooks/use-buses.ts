import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type errorSchemas } from "@shared/routes";
import { type InsertBus, type Bus } from "@shared/schema";
import { z } from "zod";

export function useBuses() {
  return useQuery({
    queryKey: [api.buses.list.path],
    queryFn: async () => {
      const res = await fetch(api.buses.list.path);
      if (!res.ok) throw new Error("Failed to fetch buses");
      return api.buses.list.responses[200].parse(await res.json());
    },
  });
}

export function useBus(id: number) {
  return useQuery({
    queryKey: [api.buses.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.buses.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch bus");
      return api.buses.get.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateBus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertBus>) => {
      const validated = api.buses.update.input.parse(updates);
      const url = buildUrl(api.buses.update.path, { id });
      const res = await fetch(url, {
        method: api.buses.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        if (res.status === 404) throw new Error("Bus not found");
        throw new Error("Failed to update bus");
      }
      return api.buses.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.buses.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.buses.get.path, data.id] });
    },
  });
}
