import { useEffect } from "react"
import { useSiteSettings } from "@/hooks/useSiteSettings"

const CSS_VAR_MAP: Record<string, string> = {
  navy: "--navy",
  gold: "--gold",
  gray: "--gray",
  paper: "--paper",
  white: "--white",
  navy700: "--navy-700",
  gold600: "--gold-600",
  inkMuted: "--ink-muted",
}

/**
 * Applies SiteSettings.theme to :root CSS variables on load, so admin
 * color/font changes take effect without a rebuild (stack plan §8).
 */
export function useSiteTheme() {
  const { data } = useSiteSettings()

  useEffect(() => {
    if (!data?.theme) return
    const root = document.documentElement
    for (const [key, cssVar] of Object.entries(CSS_VAR_MAP)) {
      const value = data.theme[key]
      if (value) root.style.setProperty(cssVar, value)
    }
    if (data.theme.headingFont) {
      root.style.setProperty("--font-heading", `"${data.theme.headingFont}"`)
    }
    if (data.theme.bodyFont) {
      root.style.setProperty("--font-sans", `"${data.theme.bodyFont}"`)
    }
    if (data.theme.radius) {
      root.style.setProperty("--radius", data.theme.radius)
    }
  }, [data])
}
