import { Link } from "react-router-dom"
import { useSiteSettings } from "@/hooks/useSiteSettings"
import { LeafDivider } from "@/components/ui/leaf-divider"
import {
  FacebookIcon,
  InstagramIcon,
  YoutubeIcon,
} from "@/components/ui/social-icons"

const socialIcons = [
  { key: "instagram", icon: InstagramIcon, label: "Instagram" },
  { key: "youtube", icon: YoutubeIcon, label: "YouTube" },
  { key: "facebook", icon: FacebookIcon, label: "Facebook" },
] as const

function isExternal(path: string) {
  return /^(https?:|mailto:|tel:)/.test(path)
}

/** Navy footer with columns, legal links and socials (spec §3). */
export function Footer() {
  const { data: settings } = useSiteSettings()
  const columns = settings?.footer.columns ?? []
  const socials = socialIcons
    .map((s) => ({ ...s, href: settings?.social[s.key] }))
    .filter((s) => s.href)

  return (
    <footer className="bg-navy text-gray-brand">
      <div className="container-site py-14 md:py-20">
        <div className="mb-10 flex items-center gap-4">
          <img
            src={settings?.brand.logoUrl ?? "/images/brand/logo.webp"}
            alt={`${settings?.brand.name ?? "Ready Cube"} logo`}
            className="h-12 w-auto md:h-14"
          />
          <div>
            <p className="text-base font-semibold tracking-wide text-white">
              {settings?.brand.name ?? "Ready Cube LLC"}
            </p>
            <p className="text-sm text-gold">
              {settings?.brand.tagline ?? "Build Sustainable Today"}
            </p>
            <p className="mt-1 text-sm text-white/60">
              {settings?.contact.address}
            </p>
          </div>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-gold">
                {column.title}
              </h3>
              <ul className="space-y-2 text-sm">
                {column.links.map((link) => (
                  <li key={link.label + link.path}>
                    {isExternal(link.path) ? (
                      <a
                        href={link.path}
                        className="transition-colors hover:text-gold"
                        {...(link.path.startsWith("http")
                          ? { target: "_blank", rel: "noreferrer" }
                          : {})}
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        to={link.path}
                        className="transition-colors hover:text-gold"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-white/10 pt-8 md:flex-row md:items-center">
          <div>
            <LeafDivider className="mb-3" />
            <p className="text-sm text-white/70">
              {settings?.footer.copyright ?? "© Ready Cube LLC"}
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex gap-3">
              {socials.map((social) => (
                <a
                  key={social.key}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="inline-flex size-9 items-center justify-center rounded-full border border-gold/50 text-gold transition-colors hover:bg-gold hover:text-navy"
                >
                  <social.icon className="size-4" />
                </a>
              ))}
            </div>
            <div className="flex gap-4 text-xs uppercase tracking-widest text-white/60">
              {settings?.footer.legal.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="transition-colors hover:text-gold"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
