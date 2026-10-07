import { useQuery } from "@tanstack/react-query"
import { getSettings } from "@/api"

export function useSiteSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
    staleTime: Infinity,
  })
}
