import { useEffect, useState } from "react"
import { Link, NavLink } from "react-router-dom"
import { Menu } from "lucide-react"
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
      <header className="fixed inset-x-0 top-2 z-50 transition-colors duration-300">
        <div className="container-site">
          <div
            className={cn(
              "mx-3 rounded-2xl px-3 py-1 backdrop-blur-md transition-colors duration-300 sm:mx-0 md:px-5 md:py-1.5",
              scrolled
                ? "bg-white/90 shadow-lg shadow-black/5 backdrop-blur-xl"
                : "bg-white/10 backdrop-blur-md",
            )}
          >
            <div className="flex h-10 items-center justify-between gap-4 md:h-11">
          <Link to="/" className="flex items-center gap-3" aria-label="Ready Cube home">
            <img
              src={settings?.brand.logoUrl ?? "/images/brand/logo.webp"}
              alt={`${settings?.brand.name ?? "Ready Cube"} logo`}
              className="h-11 w-auto md:h-12"
            />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {items?.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    "text-sm font-medium tracking-wide transition-colors hover:text-gold",
                    scrolled ? "text-navy/80" : "text-white/85",
                    isActive && "text-gold",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            {cta && (
              <Link
                to={cta.path}
                className="hidden h-10 items-center rounded-full bg-gold px-4 text-xs font-semibold uppercase tracking-wider text-navy transition-colors hover:bg-gold-600 sm:inline-flex"
              >
                {cta.label}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className={cn(
                "inline-flex size-10 items-center justify-center rounded-full border transition-colors hover:border-gold hover:text-gold lg:hidden",
                scrolled ? "border-navy/25 text-navy" : "border-white/30 text-white",
              )}
            >
              <Menu className="size-5" />
            </button>
          </div>
          </div>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}
