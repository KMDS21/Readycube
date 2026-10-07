import { Schema, model } from "mongoose"
import { linkSchema } from "../../types/schemas.js"

const navItemSchema = new Schema(
  {
    label: { type: String, required: true },
    path: { type: String, required: true },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false },
)

const footerColumnSchema = new Schema(
  {
    title: { type: String, required: true },
    links: { type: [linkSchema], default: [] },
  },
  { _id: false },
)

/**
 * Site-wide settings. One document (`key: "site"`), upserted by the seed and
 * updated wholesale by `PUT /api/admin/settings`.
 *
 * `theme` is `Mixed` rather than an explicit sub-schema: Contract A types it as
 * `Record<string, string>` and the admin must be free to add or remove keys
 * without a schema migration.
 */
const settingsSchema = new Schema(
  {
    key: { type: String, default: "site", unique: true, index: true },
    brand: {
      name: { type: String, required: true },
      logoUrl: { type: String, default: "" },
      faviconUrl: { type: String, default: "" },
      tagline: { type: String, default: "" },
    },
    theme: { type: Schema.Types.Mixed, required: true },
    contact: {
      phone: { type: String, default: "" },
      email: { type: String, default: "" },
      address: { type: String, default: "" },
      mapUrl: { type: String, default: "" },
      whatsapp: { type: String, default: "" },
    },
    social: {
      instagram: { type: String, default: "" },
      youtube: { type: String, default: "" },
      facebook: { type: String, default: "" },
    },
    nav: {
      items: { type: [navItemSchema], default: [] },
      cta: {
        label: { type: String, default: "" },
        path: { type: String, default: "" },
      },
    },
    footer: {
      columns: { type: [footerColumnSchema], default: [] },
      legal: { type: [linkSchema], default: [] },
      copyright: { type: String, default: "" },
    },
    seoDefaults: {
      titleTemplate: { type: String, default: "" },
      description: { type: String, default: "" },
      ogImage: { type: String, default: "" },
    },
  },
  { minimize: false, timestamps: false },
)

export const SiteSettings = model("SiteSettings", settingsSchema)

/** The single document's `key`. */
export const SETTINGS_KEY = "site"
