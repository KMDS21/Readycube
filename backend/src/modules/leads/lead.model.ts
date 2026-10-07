import { Schema, model } from "mongoose"

/**
 * Contact-form submissions. Stored only — nothing is emailed (plan §1).
 *
 * The honeypot field `website` is deliberately absent from this schema:
 * Mongoose runs in strict mode, so even if a client posts it, the key is
 * dropped before it can ever reach the database (plan §6).
 *
 * `status`/`notes` are how the admin records an offline outcome (plan §6).
 */
const leadSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: "" },
    projectType: { type: String, default: "" },
    location: { type: String, default: "" },
    budget: { type: String, default: "" },
    timeline: { type: String, default: "" },
    message: { type: String, default: "" },
    source: { type: String, default: "contact" },
    status: { type: String, enum: ["new", "contacted", "closed"], default: "new" },
    notes: { type: String, default: "" },
  },
  { minimize: false, timestamps: true },
)

export const Lead = model("Lead", leadSchema)
