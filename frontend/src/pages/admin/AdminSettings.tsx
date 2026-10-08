import { useState, useEffect, useCallback } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { getAdminSettings, updateAdminSettings } from "@/api/admin"
import { MediaPicker } from "@/components/admin/MediaPicker"
import {
  Sparkles,
  Palette,
  Phone,
  Navigation,
  PanelBottom,
  Globe,
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
} from "lucide-react"

interface NavItem {
  label: string
  path: string
  visible: boolean
  order: number
}

interface FooterColumn {
  title: string
  links: Array<{ label: string; path: string }>
}

interface SiteSettingsState {
  brand: {
    name: string
    logoUrl: string
    faviconUrl: string
    tagline: string
  }
  theme: {
    navy: string
    gold: string
    gray: string
    paper: string
    white: string
    navy700: string
    gold600: string
    inkMuted: string
    headingFont?: string
    bodyFont?: string
    radius?: string
    buttonStyle?: string
    [key: string]: string | undefined
  }
  contact: {
    phone: string
    email: string
    address: string
    mapUrl: string
    whatsapp: string
  }
  social: {
    instagram: string
    youtube: string
    facebook: string
  }
  nav: {
    items: NavItem[]
    cta: {
      label: string
      path: string
    }
  }
  footer: {
    columns: FooterColumn[]
    legal: Array<{ label: string; path: string }>
    copyright: string
  }
  seoDefaults: {
    titleTemplate: string
    description: string
    ogImage: string
  }
}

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

export function AdminSettings() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<
    "brand" | "theme" | "contact" | "nav" | "footer" | "seo"
  >("brand")

  const [settings, setSettings] = useState<SiteSettingsState | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // MediaPicker state
  const [mediaPickerField, setMediaPickerField] = useState<string | null>(null)

  // Load settings on mount
  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        const data = (await getAdminSettings()) as unknown as SiteSettingsState
        if (!ignore && data) {
          setSettings(data)
        }
      } catch (err: unknown) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load site settings",
          )
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [])

  // Live update CSS variables in DOM when theme colors change
  const applyLiveThemeVariable = useCallback((key: string, value: string) => {
    const cssVar = CSS_VAR_MAP[key]
    if (cssVar) {
      document.documentElement.style.setProperty(cssVar, value)
    }
  }, [])

  function handleThemeColorChange(key: string, value: string) {
    if (!settings) return
    setSettings((prev) => {
      if (!prev) return null
      return {
        ...prev,
        theme: {
          ...prev.theme,
          [key]: value,
        },
      }
    })
    applyLiveThemeVariable(key, value)
  }

  async function handleSave() {
    if (!settings) return
    setSaving(true)
    setError(null)
    setSaveSuccess(false)
    try {
      await updateAdminSettings(settings as unknown as Record<string, unknown>)
      // Invalidate React Query settings cache
      await queryClient.invalidateQueries({ queryKey: ["settings"] })
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save settings")
    } finally {
      setSaving(false)
    }
  }

  // ── Navigation Manager Helpers ──
  function handleAddNavItem() {
    if (!settings) return
    const newItem: NavItem = {
      label: "New Page",
      path: "/new-page",
      visible: true,
      order: settings.nav.items.length,
    }
    setSettings({
      ...settings,
      nav: {
        ...settings.nav,
        items: [...settings.nav.items, newItem],
      },
    })
  }

  function handleUpdateNavItem(index: number, updates: Partial<NavItem>) {
    if (!settings) return
    const nextItems = [...settings.nav.items]
    nextItems[index] = { ...nextItems[index], ...updates }
    setSettings({
      ...settings,
      nav: {
        ...settings.nav,
        items: nextItems,
      },
    })
  }

  function handleMoveNavItem(index: number, direction: "up" | "down") {
    if (!settings) return
    const targetIndex = direction === "up" ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= settings.nav.items.length) return

    const nextItems = [...settings.nav.items]
    const temp = nextItems[index]
    nextItems[index] = nextItems[targetIndex]
    nextItems[targetIndex] = temp

    // Re-index order
    const ordered = nextItems.map((item, i) => ({ ...item, order: i }))
    setSettings({
      ...settings,
      nav: {
        ...settings.nav,
        items: ordered,
      },
    })
  }

  function handleDeleteNavItem(index: number) {
    if (!settings) return
    const nextItems = settings.nav.items
      .filter((_, i) => i !== index)
      .map((item, i) => ({ ...item, order: i }))
    setSettings({
      ...settings,
      nav: {
        ...settings.nav,
        items: nextItems,
      },
    })
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex items-center gap-2 text-xs text-stone-400">
          <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
          <span>Loading site settings...</span>
        </div>
      </div>
    )
  }

  if (!settings) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-xs text-red-300">
        <AlertCircle className="mx-auto mb-2 h-6 w-6 text-red-400" />
        <span>Failed to load settings: {error || "Unknown error"}</span>
      </div>
    )
  }

  const tabs = [
    { id: "brand", label: "Brand", icon: Sparkles },
    { id: "theme", label: "Theme & Palette", icon: Palette },
    { id: "contact", label: "Contact & Social", icon: Phone },
    { id: "nav", label: "Navigation", icon: Navigation },
    { id: "footer", label: "Footer", icon: PanelBottom },
    { id: "seo", label: "SEO Defaults", icon: Globe },
  ] as const

  return (
    <div className="space-y-6">
      {/* Header and Save Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-light tracking-wide text-stone-100">
            Site Settings
          </h1>
          <p className="mt-1 text-xs text-stone-400">
            Configure global branding, live color palettes, contact info, and site navigation
          </p>
        </div>

        <div className="flex items-center gap-3">
          {saveSuccess && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>Saved &amp; Published</span>
            </span>
          )}

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-stone-950 transition hover:bg-amber-400 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex border-b border-stone-800 bg-stone-900/40 px-2 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-medium whitespace-nowrap transition ${
                isActive
                  ? "border-amber-500 text-amber-400"
                  : "border-transparent text-stone-400 hover:border-stone-700 hover:text-stone-200"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab Panels */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/50 p-6 backdrop-blur-md">
        {/* ── 1. Brand Tab ── */}
        {activeTab === "brand" && (
          <div className="max-w-2xl space-y-6">
            <h2 className="text-sm font-medium tracking-wide text-stone-200 uppercase">
              Brand Identity
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Company / Brand Name
                </label>
                <input
                  type="text"
                  value={settings.brand.name}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      brand: { ...settings.brand, name: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-100 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Brand Tagline
                </label>
                <input
                  type="text"
                  value={settings.brand.tagline}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      brand: { ...settings.brand, tagline: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-100 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Logo Asset */}
              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Primary Logo URL
                </label>
                <div className="mt-1.5 flex items-center gap-3">
                  <input
                    type="text"
                    value={settings.brand.logoUrl}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        brand: { ...settings.brand, logoUrl: e.target.value },
                      })
                    }
                    className="flex-1 rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs font-mono text-stone-200 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    onClick={() => setMediaPickerField("brand.logoUrl")}
                    className="flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-2 text-xs text-stone-200 hover:bg-stone-700"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Choose</span>
                  </button>
                </div>
                {settings.brand.logoUrl && (
                  <div className="mt-2 flex h-14 w-36 items-center justify-center rounded-lg border border-stone-800 bg-stone-950 p-2">
                    <img
                      src={settings.brand.logoUrl}
                      alt="Logo preview"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Favicon Asset */}
              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Favicon / Icon URL
                </label>
                <div className="mt-1.5 flex items-center gap-3">
                  <input
                    type="text"
                    value={settings.brand.faviconUrl}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        brand: { ...settings.brand, faviconUrl: e.target.value },
                      })
                    }
                    className="flex-1 rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs font-mono text-stone-200 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    onClick={() => setMediaPickerField("brand.faviconUrl")}
                    className="flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-2 text-xs text-stone-200 hover:bg-stone-700"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Choose</span>
                  </button>
                </div>
                {settings.brand.faviconUrl && (
                  <div className="mt-2 flex h-10 w-10 items-center justify-center rounded-lg border border-stone-800 bg-stone-950 p-1.5">
                    <img
                      src={settings.brand.faviconUrl}
                      alt="Favicon preview"
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── 2. Theme & Palette Tab ── */}
        {activeTab === "theme" && (
          <div className="space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-medium tracking-wide text-stone-200 uppercase">
                  Palette &amp; Design System
                </h2>
                <p className="text-xs text-stone-400">
                  Color modifications update the public site's CSS variables in real time
                </p>
              </div>

              {/* Live Preview Box */}
              <div
                className="flex items-center gap-3 rounded-xl border border-stone-800 p-3"
                style={{ backgroundColor: settings.theme.paper || "#F6F5F2" }}
              >
                <span
                  className="font-serif text-sm font-medium"
                  style={{ color: settings.theme.navy || "#132229" }}
                >
                  Live Preview
                </span>
                <span
                  className="rounded-full px-3 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: settings.theme.gold || "#DFB16B",
                    color: settings.theme.navy || "#132229",
                  }}
                >
                  Accent Button
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { key: "navy", label: "Primary Dark (Navy)", desc: "Headers, dark cards, footer background" },
                { key: "gold", label: "Accent Highlight (Gold)", desc: "CTA buttons, badges, gold borders" },
                { key: "paper", label: "Base Background (Paper)", desc: "Default public page body surface" },
                { key: "gray", label: "Neutral Gray", desc: "Borders, subtle dividers, inputs" },
                { key: "white", label: "Pure White", desc: "High-contrast text, card highlights" },
                { key: "navy700", label: "Deep Navy 700", desc: "Secondary dark surfaces, dark card backgrounds" },
                { key: "gold600", label: "Deep Gold 600", desc: "Hover states for gold buttons" },
                { key: "inkMuted", label: "Muted Ink Text", desc: "Secondary body and subtitle typography" },
              ].map((item) => {
                const currentColor =
                  (settings.theme[item.key] as string) || "#000000"

                return (
                  <div
                    key={item.key}
                    className="flex flex-col justify-between rounded-xl border border-stone-800 bg-stone-900/60 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-stone-200">
                          {item.label}
                        </span>
                        <div
                          className="h-5 w-5 rounded-md border border-stone-700 shadow-xs"
                          style={{ backgroundColor: currentColor }}
                        />
                      </div>
                      <p className="mt-1 text-[0.6875rem] text-stone-500">{item.desc}</p>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <input
                        type="color"
                        value={currentColor}
                        onChange={(e) =>
                          handleThemeColorChange(item.key, e.target.value)
                        }
                        className="h-8 w-10 cursor-pointer rounded border border-stone-700 bg-transparent p-0.5"
                      />
                      <input
                        type="text"
                        value={currentColor}
                        onChange={(e) =>
                          handleThemeColorChange(item.key, e.target.value)
                        }
                        className="flex-1 rounded border border-stone-800 bg-stone-950 px-2.5 py-1 text-xs font-mono uppercase text-stone-200 focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Typography & Radius */}
            <div className="grid grid-cols-1 gap-4 border-t border-stone-800/80 pt-6 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Corner Radius
                </label>
                <input
                  type="text"
                  value={settings.theme.radius || "0.75rem"}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      theme: { ...settings.theme, radius: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs font-mono text-stone-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Heading Font Family
                </label>
                <input
                  type="text"
                  value={settings.theme.headingFont || "Cormorant Garamond Variable"}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      theme: { ...settings.theme, headingFont: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs font-mono text-stone-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Body Font Family
                </label>
                <input
                  type="text"
                  value={settings.theme.bodyFont || "Jost Variable"}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      theme: { ...settings.theme, bodyFont: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs font-mono text-stone-200 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* ── 3. Contact & Social Tab ── */}
        {activeTab === "contact" && (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Contact details */}
            <div className="space-y-4">
              <h2 className="text-sm font-medium tracking-wide text-stone-200 uppercase">
                Contact Information
              </h2>

              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Direct Phone Number
                </label>
                <input
                  type="text"
                  value={settings.contact.phone}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      contact: { ...settings.contact, phone: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Official Email Address
                </label>
                <input
                  type="email"
                  value={settings.contact.email}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      contact: { ...settings.contact, email: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Office / Headquarters Address
                </label>
                <input
                  type="text"
                  value={settings.contact.address}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      contact: { ...settings.contact, address: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300">
                  WhatsApp Contact Link
                </label>
                <input
                  type="text"
                  placeholder="https://wa.me/..."
                  value={settings.contact.whatsapp}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      contact: { ...settings.contact, whatsapp: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Social channels */}
            <div className="space-y-4">
              <h2 className="text-sm font-medium tracking-wide text-stone-200 uppercase">
                Social Profiles
              </h2>

              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Instagram URL
                </label>
                <input
                  type="text"
                  value={settings.social.instagram}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      social: { ...settings.social, instagram: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300">
                  YouTube Channel URL
                </label>
                <input
                  type="text"
                  value={settings.social.youtube}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      social: { ...settings.social, youtube: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Facebook Page URL
                </label>
                <input
                  type="text"
                  value={settings.social.facebook}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      social: { ...settings.social, facebook: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* ── 4. Navigation Tab ── */}
        {activeTab === "nav" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-medium tracking-wide text-stone-200 uppercase">
                  Header Navigation Items
                </h2>
                <p className="text-xs text-stone-400">
                  Reorder, show, hide, or add pages in the top navigation bar
                </p>
              </div>

              <button
                onClick={handleAddNavItem}
                className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Nav Link</span>
              </button>
            </div>

            <div className="divide-y divide-stone-800/80 rounded-xl border border-stone-800 bg-stone-900/40">
              {settings.nav.items.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-1 items-center gap-3">
                    <span className="w-5 text-center font-mono text-xs text-stone-500">
                      {index + 1}
                    </span>

                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) =>
                        handleUpdateNavItem(index, { label: e.target.value })
                      }
                      placeholder="Label"
                      className="w-36 rounded-lg border border-stone-800 bg-stone-900 px-2.5 py-1 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                    />

                    <input
                      type="text"
                      value={item.path}
                      onChange={(e) =>
                        handleUpdateNavItem(index, { path: e.target.value })
                      }
                      placeholder="/path"
                      className="flex-1 rounded-lg border border-stone-800 bg-stone-900 px-2.5 py-1 text-xs font-mono text-stone-300 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {/* Visibility Toggle */}
                    <button
                      onClick={() =>
                        handleUpdateNavItem(index, { visible: !item.visible })
                      }
                      className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs transition ${
                        item.visible
                          ? "bg-emerald-950/40 text-emerald-400 hover:bg-emerald-950/60"
                          : "bg-stone-800 text-stone-500 hover:text-stone-300"
                      }`}
                    >
                      {item.visible ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>

                    {/* Move Up */}
                    <button
                      disabled={index === 0}
                      onClick={() => handleMoveNavItem(index, "up")}
                      className="rounded p-1 text-stone-400 hover:bg-stone-800 disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>

                    {/* Move Down */}
                    <button
                      disabled={index === settings.nav.items.length - 1}
                      onClick={() => handleMoveNavItem(index, "down")}
                      className="rounded p-1 text-stone-400 hover:bg-stone-800 disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDeleteNavItem(index)}
                      className="rounded p-1 text-stone-500 hover:bg-red-950/30 hover:text-red-400"
                      title="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA Button */}
            <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
              <h3 className="text-xs font-semibold text-stone-200 uppercase">
                Header Call-To-Action (CTA) Button
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[0.6875rem] text-stone-400">
                    Button Label
                  </label>
                  <input
                    type="text"
                    value={settings.nav.cta.label}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        nav: {
                          ...settings.nav,
                          cta: { ...settings.nav.cta, label: e.target.value },
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-1.5 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[0.6875rem] text-stone-400">
                    Destination Path
                  </label>
                  <input
                    type="text"
                    value={settings.nav.cta.path}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        nav: {
                          ...settings.nav,
                          cta: { ...settings.nav.cta, path: e.target.value },
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-1.5 text-xs font-mono text-stone-200 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── 5. Footer Tab ── */}
        {activeTab === "footer" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-medium tracking-wide text-stone-200 uppercase">
                Footer Configuration
              </h2>
              <p className="text-xs text-stone-400">
                Manage column links, legal footer links, and copyright text
              </p>
            </div>

            {/* Copyright */}
            <div>
              <label className="block text-xs font-medium text-stone-300">
                Copyright Notice
              </label>
              <input
                type="text"
                value={settings.footer.copyright}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...settings.footer, copyright: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
              />
            </div>

            {/* Columns preview/edit */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-stone-300 uppercase">
                Footer Columns ({settings.footer.columns.length})
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {settings.footer.columns.map((col, cIdx) => (
                  <div
                    key={cIdx}
                    className="rounded-xl border border-stone-800 bg-stone-900/40 p-4"
                  >
                    <div className="mb-3">
                      <label className="block text-[0.6875rem] text-stone-500 uppercase">
                        Column Title
                      </label>
                      <input
                        type="text"
                        value={col.title}
                        onChange={(e) => {
                          const nextCols = [...settings.footer.columns]
                          nextCols[cIdx].title = e.target.value
                          setSettings({
                            ...settings,
                            footer: { ...settings.footer, columns: nextCols },
                          })
                        }}
                        className="mt-1 w-full rounded-lg border border-stone-800 bg-stone-900 px-2.5 py-1.5 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <span className="block text-[0.6875rem] text-stone-500 uppercase">
                        Links ({col.links.length})
                      </span>
                      {col.links.map((link, lIdx) => (
                        <div key={lIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={link.label}
                            onChange={(e) => {
                              const nextCols = [...settings.footer.columns]
                              nextCols[cIdx].links[lIdx].label = e.target.value
                              setSettings({
                                ...settings,
                                footer: { ...settings.footer, columns: nextCols },
                              })
                            }}
                            className="w-32 rounded border border-stone-800 bg-stone-950 px-2 py-1 text-xs text-stone-300 focus:border-amber-500 focus:outline-none"
                          />
                          <input
                            type="text"
                            value={link.path}
                            onChange={(e) => {
                              const nextCols = [...settings.footer.columns]
                              nextCols[cIdx].links[lIdx].path = e.target.value
                              setSettings({
                                ...settings,
                                footer: { ...settings.footer, columns: nextCols },
                              })
                            }}
                            className="flex-1 rounded border border-stone-800 bg-stone-950 px-2 py-1 text-xs font-mono text-stone-400 focus:border-amber-500 focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 6. SEO Defaults Tab ── */}
        {activeTab === "seo" && (
          <div className="max-w-2xl space-y-6">
            <h2 className="text-sm font-medium tracking-wide text-stone-200 uppercase">
              Global Search Engine Optimization (SEO) Defaults
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Document Title Template
                </label>
                <input
                  type="text"
                  placeholder="Ready Cube LLC | %s"
                  value={settings.seoDefaults.titleTemplate}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seoDefaults: {
                        ...settings.seoDefaults,
                        titleTemplate: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs font-mono text-stone-200 focus:border-amber-500 focus:outline-none"
                />
                <p className="mt-1 text-[0.6875rem] text-stone-500">
                  Use <code>%s</code> as the placeholder for the page-specific title.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Default Meta Description
                </label>
                <textarea
                  rows={3}
                  value={settings.seoDefaults.description}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seoDefaults: {
                        ...settings.seoDefaults,
                        description: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-stone-800 bg-stone-900 p-3 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* OpenGraph Image */}
              <div>
                <label className="block text-xs font-medium text-stone-300">
                  Default OpenGraph Share Image URL
                </label>
                <div className="mt-1.5 flex items-center gap-3">
                  <input
                    type="text"
                    value={settings.seoDefaults.ogImage}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        seoDefaults: {
                          ...settings.seoDefaults,
                          ogImage: e.target.value,
                        },
                      })
                    }
                    className="flex-1 rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-xs font-mono text-stone-200 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    onClick={() => setMediaPickerField("seoDefaults.ogImage")}
                    className="flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-2 text-xs text-stone-200 hover:bg-stone-700"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Choose</span>
                  </button>
                </div>
                {settings.seoDefaults.ogImage && (
                  <div className="mt-2 aspect-12/6 w-64 overflow-hidden rounded-lg border border-stone-800 bg-stone-950">
                    <img
                      src={settings.seoDefaults.ogImage}
                      alt="OG preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MediaPicker Modal */}
      <MediaPicker
        isOpen={Boolean(mediaPickerField)}
        onClose={() => setMediaPickerField(null)}
        onSelect={(img) => {
          if (!settings || !mediaPickerField) return
          if (mediaPickerField === "brand.logoUrl") {
            setSettings({
              ...settings,
              brand: { ...settings.brand, logoUrl: img.url },
            })
          } else if (mediaPickerField === "brand.faviconUrl") {
            setSettings({
              ...settings,
              brand: { ...settings.brand, faviconUrl: img.url },
            })
          } else if (mediaPickerField === "seoDefaults.ogImage") {
            setSettings({
              ...settings,
              seoDefaults: { ...settings.seoDefaults, ogImage: img.url },
            })
          }
        }}
        currentUrl={
          mediaPickerField === "brand.logoUrl"
            ? settings.brand.logoUrl
            : mediaPickerField === "brand.faviconUrl"
              ? settings.brand.faviconUrl
              : mediaPickerField === "seoDefaults.ogImage"
                ? settings.seoDefaults.ogImage
                : undefined
        }
      />
    </div>
  )
}
export default AdminSettings
