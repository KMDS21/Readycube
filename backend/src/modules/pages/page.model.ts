import { Schema, model } from "mongoose"
import { seoSchema } from "../../types/schemas.js"

/**
 * The 17 section types the frontend registers (`SectionVariantMap` in
 * `frontend/src/types/index.ts`). `props` stays `Mixed` — each section's shape
 * is the frontend's concern (plan §6).
 */
export const SECTION_TYPES = [
  "hero",
  "quoteBar",
  "aboutIntro",
  "unitCarousel",
  "featureListWithImage",
  "stepsRow",
  "threeColumnFeatures",
  "projectsTeaser",
  "testimonials",
  "quoteBand",
  "newsletter",
  "finalCta",
  "richText",
  "imageTextRow",
  "faq",
  "pageHero",
  "cardsGrid",
] as const

export type SectionType = (typeof SECTION_TYPES)[number]

const sectionSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: {
        values: [...SECTION_TYPES],
        message: "`{VALUE}` is not a registered section type",
      },
      required: true,
    },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    props: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false },
)

/**
 * No Mongoose timestamps here, deliberately: `updatedAt` must round-trip the
 * exact value from `frontend/src/mock/pages/*.json` so the Step 5 response diff
 * against the mock is byte-for-byte. `PUT /api/admin/settings`-style page
 * updates in Step 7 set it explicitly.
 */
const pageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    seo: { type: seoSchema, default: () => ({}) },
    sections: { type: [sectionSchema], default: [] },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    updatedBy: { type: String },
    updatedAt: { type: Date },
  },
  { minimize: false, timestamps: false },
)

export const Page = model("Page", pageSchema)
