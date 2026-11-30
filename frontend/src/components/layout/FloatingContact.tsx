import { Phone } from "lucide-react"
import { useSiteSettings } from "@/hooks/useSiteSettings"

/** Gold circle with a navy icon, fixed bottom right (spec §3). */
export function FloatingContact() {
  const { data: settings } = useSiteSettings()
  const phone = settings?.contact.phone ?? "(917) 831 9687"

  return (
    <a
      href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
      aria-label={`Call ${phone}`}
      className="fixed right-5 bottom-5 z-40 inline-flex size-14 items-center justify-center rounded-full bg-gold text-navy shadow-[0_10px_30px_rgba(19,34,41,0.25)] transition-transform hover:scale-105 hover:bg-gold-600"
    >
      <Phone className="size-6" />
    </a>
  )
}
