import { Schema, model } from "mongoose"

/**
 * Admin accounts. One is created by `src/seed/createAdmin.ts` from
 * `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
 *
 * Fields exist for the full auth spec (plan §8a):
 *   - `failedLogins` + `lockUntil`   → 5 failures / 15 minutes locks the account
 *   - `tokenVersion`                 → logging out everywhere bumps it, instantly
 *                                       invalidating every issued JWT
 *   - `lastLoginAt`                  → audit only
 */
const userSchema = new Schema(
  {
    name: { type: String, default: "" },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin"], default: "admin" },
    failedLogins: { type: Number, default: 0 },
    lockUntil: { type: Date },
    tokenVersion: { type: Number, default: 0 },
    lastLoginAt: { type: Date },
  },
  { minimize: false, timestamps: true },
)

export const User = model("User", userSchema)
