import { NotFoundBlock } from "@/pages/PageView"
import { Seo } from "@/components/Seo"

export function NotFound() {
  return (
    <>
      <Seo title="Page not found" />
      <NotFoundBlock />
    </>
  )
}
