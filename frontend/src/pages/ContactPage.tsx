import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Mail, MapPin, Phone } from "lucide-react"
import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { contactFormSchema, projectTypes, type ContactFormValues } from "@/lib/schemas"
import { postLead } from "@/api"
import { useSiteSettings } from "@/hooks/useSiteSettings"
import { PageView } from "@/pages/PageView"
import { Container } from "@/components/ui/container"
import { Reveal } from "@/components/ui/reveal"
import {
  FacebookIcon,
  InstagramIcon,
  YoutubeIcon,
} from "@/components/ui/social-icons"
import { cn } from "cn"

const inputClass =
  "h-12 w-full rounded-xl border border-gray-brand bg-white px-4 text-sm text-navy outline-none transition-colors focus:border-gold focus:ring-2 focus:ring-gold/40"
const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-widest text-ink-muted"

export function ContactPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle")
  const { data: settings } = useSiteSettings()

  // Read pre-filled values from QuoteBar redirect (URL search params)
  const [searchParams] = useSearchParams()
  const preProjectType = searchParams.get("projectType") ?? ""
  const preLocation = searchParams.get("location") ?? ""
  const preBudget = searchParams.get("budget") ?? ""
  const hasPreFill = Boolean(preProjectType || preLocation || preBudget)

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      projectType: preProjectType,
      location: preLocation,
      budget: preBudget,
      message: "",
    },
  })

  const onSubmit = async (values: ContactFormValues) => {
    setStatus("loading")
    try {
      await postLead({ ...values, source: "contact page" })
      setStatus("done")
      reset()
    } catch {
      setStatus("error")
    }
  }

  const socials = [
    { icon: InstagramIcon, href: settings?.social.instagram, label: "Instagram" },
    { icon: YoutubeIcon, href: settings?.social.youtube, label: "YouTube" },
    { icon: FacebookIcon, href: settings?.social.facebook, label: "Facebook" },
  ].filter((s) => s.href)

  return (
    <>
      <PageView slug="contact" />

      <section className="section bg-white pt-4 md:pt-6">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
            <Reveal>
              {status === "done" ? (
                <div className="rounded-2xl border border-gold bg-paper p-10 text-center">
                  <h2 className="text-navy">Thank you for reaching out!</h2>
                  <p className="mt-3 text-ink-muted">
                    We'll evaluate your project details and send you a full breakdown shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus("idle")}
                    className="mt-5 text-sm font-semibold uppercase tracking-widest text-gold-600 underline underline-offset-4"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  aria-label="Contact form"
                  className="rounded-2xl border border-gray-brand bg-paper p-6 md:p-8"
                >
                  <h2 className="text-navy">Tell us about your project</h2>

                  {/* Pre-fill notice when arriving from QuoteBar */}
                  {hasPreFill && (
                    <div className="mt-4 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-navy">
                      <span className="font-semibold">Your details have been pre-filled</span> from
                      the estimate form — just complete the remaining fields and submit.
                    </div>
                  )}

                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    {/* Name */}
                    <label className="block">
                      <span className={labelClass}>Name *</span>
                      <input className={inputClass} placeholder="Your name" {...register("name")} />
                      {errors.name && (
                        <span className="mt-1 block text-xs text-destructive">
                          {errors.name.message}
                        </span>
                      )}
                    </label>

                    {/* Email */}
                    <label className="block">
                      <span className={labelClass}>Email *</span>
                      <input
                        type="email"
                        className={inputClass}
                        placeholder="you@example.com"
                        {...register("email")}
                      />
                      {errors.email && (
                        <span className="mt-1 block text-xs text-destructive">
                          {errors.email.message}
                        </span>
                      )}
                    </label>

                    {/* Phone */}
                    <label className="block">
                      <span className={labelClass}>Phone</span>
                      <input
                        type="tel"
                        className={inputClass}
                        placeholder="(917) 000 0000"
                        {...register("phone")}
                      />
                      {errors.phone && (
                        <span className="mt-1 block text-xs text-destructive">
                          {errors.phone.message}
                        </span>
                      )}
                    </label>

                    {/* Project type */}
                    <label className="block">
                      <span className={labelClass}>Project type *</span>
                      <Controller
                        control={control}
                        name="projectType"
                        render={({ field }) => (
                          <select {...field} className={inputClass}>
                            <option value="">Select type</option>
                            {projectTypes.map((type) => (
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

                    {/* Location */}
                    <label className="block">
                      <span className={labelClass}>Location *</span>
                      <input
                        className={inputClass}
                        placeholder="City, state or ZIP"
                        {...register("location")}
                      />
                      {errors.location && (
                        <span className="mt-1 block text-xs text-destructive">
                          {errors.location.message}
                        </span>
                      )}
                    </label>

                    {/* Budget */}
                    <label className="block">
                      <span className={labelClass}>Estimated budget</span>
                      <input
                        className={inputClass}
                        placeholder="e.g. $150k or Not sure yet"
                        {...register("budget")}
                      />
                    </label>

                    {/* Message */}
                    <label className="block sm:col-span-2">
                      <span className={labelClass}>Message *</span>
                      <textarea
                        rows={5}
                        className={cn(inputClass, "h-auto py-3")}
                        placeholder="Tell us what you are planning to build..."
                        {...register("message")}
                      />
                      {errors.message && (
                        <span className="mt-1 block text-xs text-destructive">
                          {errors.message.message}
                        </span>
                      )}
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-navy px-10 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-navy-700"
                  >
                    {status === "loading" && <Loader2 className="size-4 animate-spin" />}
                    Send my details
                  </button>

                  {status === "error" && (
                    <p className="mt-3 text-sm text-destructive">
                      Something went wrong — please try again or call us.
                    </p>
                  )}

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
              )}
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-2xl bg-navy p-7 text-white">
                <h3 className="text-xl text-white">Reach us directly</h3>
                <ul className="mt-5 space-y-4 text-sm">
                  <li>
                    <a
                      href={`tel:${(settings?.contact.phone ?? "+19178319687").replace(/[^0-9+]/g, "")}`}
                      className="flex items-center gap-3 hover:text-gold"
                    >
                      <Phone className="size-4 text-gold" />
                      {settings?.contact.phone ?? "(917) 831 9687"}
                    </a>
                  </li>
                  {settings?.contact.email && (
                    <li>
                      <a
                        href={`mailto:${settings.contact.email}`}
                        className="flex items-center gap-3 hover:text-gold"
                      >
                        <Mail className="size-4 text-gold" />
                        {settings.contact.email}
                      </a>
                    </li>
                  )}
                  <li className="flex items-center gap-3">
                    <MapPin className="size-4 text-gold" />
                    {settings?.contact.address ?? "New York, NY"}
                  </li>
                </ul>

                <div className="mt-6 rounded-xl border border-white/15 bg-white/5 p-4 text-sm leading-relaxed text-gray-brand">
                  <p className="font-semibold text-gold">How it works</p>
                  <ol className="mt-3 space-y-2">
                    <li className="flex gap-2">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-navy">1</span>
                      Fill in your project details above
                    </li>
                    <li className="flex gap-2">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-navy">2</span>
                      We evaluate and prepare a tailored plan
                    </li>
                    <li className="flex gap-2">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-navy">3</span>
                      You receive full project details within 24–48 hours
                    </li>
                  </ol>
                </div>

                <div className="mt-7 flex gap-3">
                  {socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                      className="inline-flex size-10 items-center justify-center rounded-full border border-gold/50 text-gold transition-colors hover:bg-gold hover:text-navy"
                    >
                      <social.icon className="size-4" />
                    </a>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  )
}
