import { Schema, model } from "mongoose"

/**
 * Newsletter signups. Stored only — there is no email server and no
 * verification flow (plan §1).
 *
 * The honeypot field `website` is intentionally not in the schema.
 */
const subscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    source: { type: String, default: "website" },
  },
  { minimize: false, timestamps: true },
)

export const Subscriber = model("Subscriber", subscriberSchema)
