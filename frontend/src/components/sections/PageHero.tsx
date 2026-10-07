import type { PageHeroProps } from "@/types"
import { Reveal } from "@/components/ui/reveal"

/** Navy hero band for inner pages — tall, image-forward with clear cover photo and centered content. */
export function PageHero({ props }: { props: PageHeroProps }) {
  const hasImage = Boolean(props.image)
  return (
    <section
      className={
        hasImage
          ? "relative isolate flex min-h-[520px] min-h-[75svh] flex-col items-center justify-center overflow-hidden bg-navy pt-28 pb-16 sm:pt-32 md:pt-36 md:pb-20"
          : "relative isolate flex min-h-[360px] flex-col items-center justify-center overflow-hidden bg-navy pt-32 pb-16 md:pt-44 md:pb-24"
      }
    >
      {props.image && (
        <img
          src={props.image.url}
          alt={props.image.alt}
          className="absolute inset-0 -z-10 size-full object-cover object-[center_35%] opacity-75"
        />
      )}
      {/* Centered gradient overlay — ensures high legibility and rich image visibility */}
      <div
        className={
          hasImage
            ? "absolute inset-0 -z-10 bg-gradient-to-b from-navy/75 via-navy/40 to-navy/85"
            : "absolute inset-0 -z-10 bg-navy/80"
        }
      />
      {/* Top nav tint */}
      {hasImage && (
        <div className="absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-navy/60 to-transparent md:h-32" />
      )}
      <div className="container-site flex flex-col items-center text-center">
        <Reveal>
          <div className="mx-auto flex max-w-[900px] flex-col items-center text-center">
            <h1 className="text-white">{props.title}</h1>
            {props.subtitle && (
              <p className="mt-5 max-w-2xl text-base text-gray-brand md:text-lg">
                {props.subtitle}
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
