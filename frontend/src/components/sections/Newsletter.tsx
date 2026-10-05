import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { newsletterSchema, type NewsletterValues } from "@/lib/schemas"
import { postNewsletter } from "@/api"
import type { NewsletterProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Reveal } from "@/components/ui/reveal"

/** Email signup with success and error states (spec §4.9). */
export function Newsletter({ props }: { props: NewsletterProps }) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  )
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
  })

  const onSubmit = async (values: NewsletterValues) => {
    setStatus("loading")
    try {
      await postNewsletter(values)
      setStatus("done")
      reset()
    } catch {
      setStatus("error")
    }
  }

  return (
    <section className="bg-navy py-14 md:py-16">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <h3 className="text-white">{props.title}</h3>
          {status === "done" ? (
            <p className="mt-4 text-gold">Thank you for signing up!</p>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-6 flex flex-col gap-3 sm:flex-row"
              aria-label="Newsletter signup"
            >
              <div className="flex-1 text-left">
                <input
                  type="email"
                  placeholder="Your email address"
                  aria-label="Email address"
                  className="h-12 w-full rounded-full border border-white/25 bg-white/10 px-5 text-sm text-white placeholder:text-white/50 outline-none transition-colors focus:border-gold focus:ring-2 focus:ring-gold/40"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="mt-1 pl-4 text-xs text-gold">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-8 text-xs font-semibold uppercase tracking-widest text-navy transition-colors hover:bg-gold-600"
              >
                {status === "loading" && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                Subscribe
              </button>
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
                {...register("website")}
              />
            </form>
          )}
          {status === "error" && (
            <p className="mt-3 text-sm text-gold">
              Something went wrong — please try again.
            </p>
          )}
        </Reveal>
      </Container>
    </section>
  )
}
