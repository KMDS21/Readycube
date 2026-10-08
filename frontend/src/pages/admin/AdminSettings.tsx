import { useState, useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { getAdminSettings, updateAdminSettings } from "@/api/admin"
import { Save, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"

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

export function AdminSettings() {
  const queryClient = useQueryClient()

  const [settings, setSettings] = useState<SiteSettingsState | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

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

  return (
    <div className="space-y-6">
      {/* Header and Save Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-light tracking-wide text-stone-100">
            Site Settings
          </h1>
          <p className="mt-1 text-xs text-stone-400">
            Update your contact details, office address, and social media links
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

      {/* Contact & Social */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/50 p-6 backdrop-blur-md">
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

      </div>

    </div>
  )
}
export default AdminSettings
