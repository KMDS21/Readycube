import { AnimatePresence, motion } from "framer-motion"
import { Mail, MapPin, Phone, X } from "lucide-react"
import { Link } from "react-router-dom"
import { useSiteSettings } from "@/hooks/useSiteSettings"
import { LeafDivider } from "@/components/ui/leaf-divider"
import {
  FacebookIcon,
  InstagramIcon,
  YoutubeIcon,
} from "@/components/ui/social-icons"

interface MobileMenuProps {
  open: boolean
  onClose: () => void
}

/** Full-screen overlay with links, contact details and socials (spec §1). */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const { data: settings } = useSiteSettings()
  const items = settings?.nav.items
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order)

  const socials = [
    { icon: InstagramIcon, href: settings?.social.instagram, label: "Instagram" },
    { icon: YoutubeIcon, href: settings?.social.youtube, label: "YouTube" },
    { icon: FacebookIcon, href: settings?.social.facebook, label: "Facebook" },
  ].filter((s) => s.href)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] bg-navy lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          <div className="container-site flex h-full flex-col">
            <div className="flex h-16 items-center justify-between md:h-20">
              <img
                src={settings?.brand.logoUrl ?? "/images/brand/logo.webp"}
                alt={`${settings?.brand.name ?? "Ready Cube"} logo`}
                className="h-9 w-auto"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="inline-flex size-10 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-gold hover:text-gold"
              >
                <X className="size-5" />
              </button>
            </div>

            <nav
              className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto"
              aria-label="Mobile"
            >
              {items?.map((item, index) => (
                <motion.div
                  key={item.path}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * index + 0.1 }}
                >
                  <Link
                    to={item.path}
                    onClick={onClose}
                    className="block border-b border-white/10 py-4 font-heading text-3xl text-white transition-colors hover:text-gold"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="space-y-3 pb-10 text-sm text-white/80">
              <LeafDivider />
              <a
                href={`tel:${settings?.contact.phone.replace(/[^0-9+]/g, "") ?? "+19178319687"}`}
                className="flex items-center gap-3 hover:text-gold"
              >
                <Phone className="size-4 text-gold" />
                {settings?.contact.phone ?? "(917) 831 9687"}
              </a>
              {settings?.contact.email && (
                <a
                  href={`mailto:${settings.contact.email}`}
                  className="flex items-center gap-3 hover:text-gold"
                >
                  <Mail className="size-4 text-gold" />
                  {settings.contact.email}
                </a>
              )}
              <p className="flex items-center gap-3">
                <MapPin className="size-4 text-gold" />
                {settings?.contact.address ?? "New York, NY"}
              </p>
              <div className="flex gap-4 pt-2">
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
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
