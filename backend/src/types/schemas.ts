import { Schema } from "mongoose"

/**
 * Sub-schemas shared by more than one model.
 *
 * `_id: false` everywhere so the stored documents match `frontend/src/mock/*.json`
 * field-for-field — otherwise Mongoose injects an `_id` into every nested object
 * and the Step 5 mock-vs-response diff starts failing on noise.
 */

/** `seo: { title?, description?, ogImage? }` — mirrors Contract A `Seo`. */
export const seoSchema = new Schema(
  {
    title: { type: String },
    description: { type: String },
    ogImage: { type: String },
  },
  { _id: false },
)

/** `{ url, alt }` — mirrors Contract A `ImageAsset`. */
export const imageAssetSchema = new Schema(
  {
    url: { type: String, required: true },
    alt: { type: String, default: "" },
  },
  { _id: false },
)

/** `{ label, path }` — footer and nav links. */
export const linkSchema = new Schema(
  {
    label: { type: String, required: true },
    path: { type: String, required: true },
  },
  { _id: false },
)
