import { Schema, model } from "mongoose"
import { imageAssetSchema, seoSchema } from "../../types/schemas.js"

/**
 * Mirrors Contract A `Project` and `frontend/src/mock/projects.json`.
 *
 * Plan §6 also lists `year` and `highlights` for this model, but neither exists
 * in the mock data nor in Contract A — the mock is the source of truth, so they
 * are deliberately omitted rather than seeded as empty.
 */
const projectSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    type: { type: String, default: "" },
    location: { type: String, default: "" },
    status: {
      type: String,
      enum: ["completed", "under construction"],
      default: "completed",
    },
    description: { type: String, default: "" },
    heroImage: { type: imageAssetSchema, required: true },
    gallery: { type: [imageAssetSchema], default: [] },
    videoUrl: { type: String },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { minimize: false, timestamps: false },
)

export const Project = model("Project", projectSchema)
