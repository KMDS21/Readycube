import { useQuery } from "@tanstack/react-query"
import { getPage } from "@/api"

export function usePage(slug: string) {
  return useQuery({
    queryKey: ["page", slug],
    queryFn: () => getPage(slug),
    staleTime: Infinity,
  })
}
