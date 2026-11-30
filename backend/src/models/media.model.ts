import { Schema, model } from "mongoose"

/**
 * The media library — a mirror of the backend-owned image folder.
 *
 * Invariant the admin API must never break (plan §6/§7, confirmed this round):
 * a file exists on disk **iff** a row exists here. Upload writes the file then
 * the row; delete removes the row then the file.
 *
 * `origin` distinguishes images that were seeded with the site from ones an
 * admin uploaded. `publicId` stays `""` — there is no Cloudinary (plan §1).
 * `width`/`height` are optional and left unset: no image-size dependency was
 * added, and the admin UI may fill them later.
 *
 * `tags` carries the folder name **plus** every page/module that references the
 * image, so Step 8's library can filter by page for free
 * (e.g. `box-6.webp` → `["box", "home", "about", "units", "projects"]`).
 */
const mediaSchema = new Schema(
  {
    url: { type: String, required: true, unique: true, index: true },
    publicId: { type: String, default: "" },
    origin: { type: String, default: "local" },
    alt: { type: String, default: "" },
    width: { type: Number },
    height: { type: Number },
    tags: { type: [String], default: [] },
    uploadedBy: { type: String, default: "" },
  },
  { minimize: false, timestamps: true },
)

export const Media = model("Media", mediaSchema)
