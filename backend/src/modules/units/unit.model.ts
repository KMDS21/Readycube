import { Schema, model } from "mongoose"
import { imageAssetSchema, seoSchema } from "../../types/schemas.js"

const factSchema = new Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false },
)

const stepSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
  },
  { _id: false },
)

/** Mirrors Contract A `Unit` and `frontend/src/mock/units.json`. */
const unitSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    tagline: { type: String, default: "" },
    heroImage: { type: imageAssetSchema, required: true },
    gallery: { type: [imageAssetSchema], default: [] },
    summary: { type: String, default: "" },
    highlights: { type: [String], default: [] },
    facts: { type: [factSchema], default: [] },
    steps: { type: [stepSchema], default: [] },
    /** Ids only — the Testimonial module is deferred, nothing is dereferenced. */
    testimonialIds: { type: [String], default: [] },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { minimize: false, timestamps: false },
)

export const Unit = model("Unit", unitSchema)
