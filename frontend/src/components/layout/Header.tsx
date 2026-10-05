import { useEffect, useState } from "react"
import { Link, NavLink } from "react-router-dom"
import { Menu, Phone } from "lucide-react"
import { useSiteSettings } from "@/hooks/useSiteSettings"
import { MobileMenu } from "@/components/layout/MobileMenu"
import { cn } from "cn"

/**
 * Transparent over the hero with white text and a gold CTA; navy
 * background with a thin gold bottom line after scrolling (spec §3).
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { data: settings } = useSiteSettings()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const items = settings?.nav.items
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order)
  const cta = settings?.nav.cta

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
          scrolled
            ? "border-b border-gold/40 bg-navy/95 backdrop-blur"
            : "bg-transparent",
        )}
      >
        <div className="container-site flex h-16 items-center justify-between gap-4 md:h-20">
          <Link to="/" className="flex items-center gap-3" aria-label="Ready Cube home">
            <img
              src={settings?.brand.logoUrl ?? "/images/logo.svg"}
              alt=""
              className="h-9 w-auto md:h-10"
            />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {items?.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    "text-sm font-medium tracking-wide text-white/85 transition-colors hover:text-gold",
                    isActive && "text-gold",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <a
              href={`tel:${settings?.contact.phone.replace(/[^0-9+]/g, "") ?? "+19178319687"}`}
              className="hidden items-center gap-2 text-sm text-white/85 transition-colors hover:text-gold md:flex"
            >
              <Phone className="size-4 text-gold" />
              {settings?.contact.phone ?? "(917) 831 9687"}
            </a>
            {cta && (
              <Link
                to={cta.path}
                className="hidden h-10 items-center rounded-full bg-gold px-6 text-xs font-semibold uppercase tracking-wider text-navy transition-colors hover:bg-gold-600 sm:inline-flex"
              >
                {cta.label}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex size-10 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-gold hover:text-gold lg:hidden"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
        {scrolled && (
          <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
        )}
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}
