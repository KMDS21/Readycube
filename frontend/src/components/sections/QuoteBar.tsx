import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRight } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { quoteBarSchema, type QuoteBarValues } from "@/lib/schemas"
import type { QuoteBarProps } from "@/types"
import { cn } from "cn"

/** Quick estimate bar — collects project type, location and budget then
 *  redirects to the contact page with those values pre-filled. */
export function QuoteBar({ props }: { props: QuoteBarProps }) {
  const navigate = useNavigate()
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<QuoteBarValues>({
    resolver: zodResolver(quoteBarSchema),
    defaultValues: { projectType: "", location: "", budget: "" },
  })

  const onSubmit = (values: QuoteBarValues) => {
    // Pass data to contact page via URL search params — pre-fills the form
    const params = new URLSearchParams()
    if (values.projectType) params.set("projectType", values.projectType)
    if (values.location) params.set("location", values.location)
    if (values.budget) params.set("budget", values.budget)
    navigate(`/contact?${params.toString()}`)
  }

  const fieldClass =
    "h-10 w-full rounded-lg border border-white/20 bg-white/10 px-3 text-sm text-white placeholder:text-white/50 outline-none transition-colors focus:border-gold focus:ring-2 focus:ring-gold/40 min-[1281px]:h-11 backdrop-blur-md"

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-2xl border border-white/20 bg-white/10 p-4 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl min-[1281px]:p-5"
      aria-label="Project details form"
    >
      {/* Heading */}
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-white/80">
        Enter your details — we'll evaluate and send you a full project breakdown
      </p>

      <div className="grid gap-3 md:grid-cols-[1.1fr_1.2fr_1.1fr_auto] md:items-end">
        {/* Project type */}
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-gold">
            Project type
          </span>
          <Controller
            control={control}
            name="projectType"
            render={({ field }) => (
              <select
                {...field}
                className={cn(fieldClass, "[&>option]:bg-navy [&>option]:text-white")}
              >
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
            <span className="mt-1 block text-xs text-gold">
              {errors.projectType.message}
            </span>
          )}
        </label>

        {/* Location */}
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-gold">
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
            <span className="mt-1 block text-xs text-gold">
              {errors.location.message}
            </span>
          )}
        </label>

        {/* Budget */}
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-gold">
            {props.budgetLabel}
          </span>
          <Controller
            control={control}
            name="budget"
            render={({ field }) => (
              <input
                {...field}
                placeholder="e.g. $150k or Not sure"
                className={fieldClass}
              />
            )}
          />
        </label>

        {/* Submit — goes to contact page */}
        <button
          type="submit"
          className={cn(
            "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-gold px-7 text-xs font-semibold uppercase tracking-wider text-navy shadow-lg shadow-gold/20 transition-all hover:bg-gold-600 hover:shadow-gold/30 min-[1281px]:h-11",
            "md:mb-0.5",
          )}
        >
          {props.cta}
          <ArrowRight className="size-4" />
        </button>
      </div>

      {/* Honeypot */}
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
