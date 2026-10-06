import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRight, Loader2 } from "lucide-react"
import { useState } from "react"
import { quoteBarSchema, timelines, type QuoteBarValues } from "@/lib/schemas"
import { postLead } from "@/api"
import type { QuoteBarProps } from "@/types"
import { cn } from "cn"

/** White floating bar at the bottom of the hero (spec §4.1). */
export function QuoteBar({ props }: { props: QuoteBarProps }) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  )
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<QuoteBarValues>({
    resolver: zodResolver(quoteBarSchema),
    defaultValues: { projectType: "", location: "", timeline: "" },
  })

  const onSubmit = async (values: QuoteBarValues) => {
    setState("loading")
    try {
      await postLead({
        name: "Website quote bar",
        email: "",
        projectType: values.projectType,
        location: values.location,
        timeline: values.timeline,
        source: props.source,
        website: values.website,
      })
      setState("done")
      reset()
    } catch {
      setState("error")
    }
  }

  const fieldClass =
    "h-10 w-full rounded-lg border border-gray-brand bg-white px-3 text-sm text-navy outline-none transition-colors focus:border-gold focus:ring-2 focus:ring-gold/40 min-[1281px]:h-11"

  if (state === "done") {
    return (
      <div className="rounded-2xl bg-white px-6 py-5 text-center shadow-[0_10px_30px_rgba(19,34,41,0.18)]">
        <p className="font-medium text-navy">
          Thank you! We will be in touch shortly.
        </p>
        <button
          type="button"
          onClick={() => setState("idle")}
          className="mt-1 text-sm text-ink-muted underline underline-offset-4 hover:text-gold-600"
        >
          Submit another
        </button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-2xl bg-white p-3 shadow-[0_10px_30px_rgba(19,34,41,0.18)] min-[1281px]:p-5"
      aria-label="Free estimate form"
    >
      <div className="grid gap-3 md:grid-cols-[1.1fr_1.2fr_1.1fr_auto] md:items-end">
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
            Project type
          </span>
          <Controller
            control={control}
            name="projectType"
            render={({ field }) => (
              <select {...field} className={fieldClass}>
                <option value="">Select type</option>
                {props.projectTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            )}
          />
          {errors.projectType && (
            <span className="mt-1 block text-xs text-destructive">
              {errors.projectType.message}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
            {props.locationLabel}
          </span>
          <Controller
            control={control}
            name="location"
            render={({ field }) => (
              <input
                {...field}
                placeholder="e.g. Brooklyn, NY 11201"
                className={fieldClass}
              />
            )}
          />
          {errors.location && (
            <span className="mt-1 block text-xs text-destructive">
              {errors.location.message}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
            {props.timelineLabel}
          </span>
          <Controller
            control={control}
            name="timeline"
            render={({ field }) => (
              <select {...field} className={fieldClass}>
                <option value="">Select timeline</option>
                {timelines.map((timeline) => (
                  <option key={timeline} value={timeline}>
                    {timeline}
                  </option>
                ))}
              </select>
            )}
          />
          {errors.timeline && (
            <span className="mt-1 block text-xs text-destructive">
              {errors.timeline.message}
            </span>
          )}
        </label>

        <button
          type="submit"
          disabled={state === "loading"}
          className={cn(
            "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-navy px-7 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-navy-700 min-[1281px]:h-11",
            "md:mb-0.5",
          )}
        >
          {state === "loading" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            props.cta
          )}
          {state !== "loading" && <ArrowRight className="size-4" />}
        </button>
      </div>
      {state === "error" && (
        <p className="mt-2 text-xs text-destructive">
          Something went wrong — please try again.
        </p>
      )}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        {...register("website")}
      />
    </form>
  )
}
