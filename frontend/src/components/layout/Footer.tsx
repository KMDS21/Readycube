import { Link } from "react-router-dom"
import { useSiteSettings } from "@/hooks/useSiteSettings"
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
    <footer className="bg-[#132229] text-gray-brand">
      <div className="container-site pt-12 pb-8">
        <div className="mb-5 flex flex-col gap-16 xl:flex-row xl:items-start xl:justify-center xl:gap-44">
          <div className="flex shrink-0 flex-col items-start gap-4">
            <div className="rounded-2xl bg-white p-2 md:p-2.5">
              <img
                src="/images/brand/logo.webp"
                alt={`${settings?.brand.name ?? "Ready Cube"} logo`}
                className="h-12 w-auto md:h-14"
              />
            </div>
            <div className="flex flex-col gap-1">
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
            <div className="flex gap-3">
              {socials.map((social) => (
                <a
                  key={social.key}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="inline-flex size-8 items-center justify-center rounded-full border border-gold/50 text-gold transition-colors hover:bg-gold hover:text-navy"
                >
                  <social.icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-[200px_300px_1fr]">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-gold">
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
        </div>
      </div>

      <div className="container-site">
        <div className="flex flex-col items-start justify-between gap-2 border-t border-white/10 py-3 md:flex-row md:items-center">
          <p className="text-xs text-gray-brand">
            © 2026.{" "}
            <a
              href="https://www.cyrusit.net/"
              target="_blank"
              rel="noreferrer"
              className="text-gray-brand transition-colors hover:text-gold"
            >
              Cyrus Information Technologies (Pvt) Ltd
            </a>
            . All rights reserved.
          </p>
          <div className="flex gap-4 text-xs uppercase tracking-widest text-gray-brand">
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
    </footer>
  )
}
