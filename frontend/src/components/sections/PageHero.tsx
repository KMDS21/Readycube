import type { PageHeroProps } from "@/types"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"

/** Navy hero band for inner pages — tall, image-forward with clear cover photo. */
export function PageHero({ props }: { props: PageHeroProps }) {
  const hasImage = Boolean(props.image)
  return (
    <section
      className={
        hasImage
          ? "relative isolate flex min-h-[520px] min-h-[75svh] flex-col justify-end overflow-hidden bg-navy pb-12 md:pb-24"
          : "relative isolate overflow-hidden bg-navy pt-32 pb-16 md:pt-44 md:pb-24"
      }
    >
      {props.image && (
        <img
          src={props.image.url}
          alt={props.image.alt}
          className="absolute inset-0 -z-10 size-full object-cover object-[center_30%] opacity-75"
        />
      )}
      {/* Bottom-to-top fade — text legible, image visible above */}
      <div
        className={
          hasImage
            ? "absolute inset-0 -z-10 bg-gradient-to-t from-navy/85 via-navy/30 to-transparent"
            : "absolute inset-0 -z-10 bg-navy/80"
        }
      />
      {/* Slim top tint — just enough for the nav, doesn't eat image */}
      {hasImage && (
        <div className="absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-navy/60 to-transparent md:h-32" />
      )}
      <div
        className={
          hasImage
            ? "container-site pb-2 pt-28 sm:pt-32 md:pt-40"
            : "container-site pt-32 md:pt-44"
        }
      >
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
        </Reveal>
      </div>
    </section>
  )
}
