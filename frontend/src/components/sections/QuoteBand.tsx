import { LeafDivider } from "@/components/ui/leaf-divider"
import type { QuoteBandProps } from "@/types"

/** Navy band with gold quote text (spec §4.8). */
export function QuoteBand({ props }: { props: QuoteBandProps }) {
  return (
    <section className="bg-navy-700 py-14 md:py-20" aria-label="Quote">
      <div className="container-site text-center">
        <LeafDivider className="mx-auto" />
        <blockquote className="mx-auto mt-6 max-w-3xl font-heading text-3xl text-gold md:text-5xl">
          “{props.quote}”
        </blockquote>
        {props.attribution && (
          <p className="mt-4 text-sm uppercase tracking-widest text-gray-brand">
            {props.attribution}
          </p>
        )}
      </div>
    </section>
  )
}
