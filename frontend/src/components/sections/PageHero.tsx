import type { PageHeroProps } from "@/types"
import { Eyebrow } from "@/components/ui/eyebrow"
import { LeafDivider } from "@/components/ui/leaf-divider"
import { Reveal } from "@/components/ui/reveal"

/** Navy hero band for inner pages — keeps the transparent header readable. */
export function PageHero({ props }: { props: PageHeroProps }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy pt-32 pb-16 md:pt-44 md:pb-24">
      {props.image && (
        <img
          src={props.image.url}
          alt={props.image.alt}
          className="absolute inset-0 -z-10 size-full object-cover opacity-25"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/90 to-navy/60" />
      <div className="container-site">
        <Reveal>
          {props.eyebrow && (
            <Eyebrow dark className="mb-4">
              {props.eyebrow}
            </Eyebrow>
          )}
          <h1 className="max-w-3xl text-white">{props.title}</h1>
          {props.subtitle && (
            <p className="mt-5 max-w-2xl text-base text-gray-brand md:text-lg">
              {props.subtitle}
            </p>
          )}
          <LeafDivider className="mt-7" />
        </Reveal>
      </div>
    </section>
  )
}
