import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useTechDomains() {
  return useQuery({
    queryKey: [api.techDomains.list.path],
    queryFn: async () => {
      const res = await fetch(api.techDomains.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tech domains");
      return api.techDomains.list.responses[200].parse(await res.json());
    },
  });
}
