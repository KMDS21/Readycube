import bcrypt from "bcryptjs"

import { connectDB, disconnectDB } from "../config/db.js"
import { requireEnv } from "../config/env.js"
import { User } from "../modules/auth/user.model.js"

/**
 * Creates the first admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
 *
 * Idempotent by design: if the address already exists the account is left
 * completely untouched — the password is never re-hashed (bcrypt salts are
 * random, so a re-hash would produce different bytes) and `tokenVersion` is
 * never bumped. That keeps `npm run create-admin` safe to re-run.
 */

const BCRYPT_ROUNDS = 12

async function main(): Promise<void> {
  const email = requireEnv("ADMIN_EMAIL").trim().toLowerCase()
  const password = requireEnv("ADMIN_PASSWORD")

  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters.")
  }

  await connectDB()
  await User.init()

  const existing = await User.findOne({ email })
  if (existing) {
    console.log(`Admin ${email} already exists — left unchanged.`)
    console.log(`  users=1  tokenVersion=${existing.tokenVersion}  hash=${describe(existing.passwordHash)}`)
    return
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
  await User.create({
    name: "Administrator",
    email,
    passwordHash,
    role: "admin",
    failedLogins: 0,
    tokenVersion: 0,
  })

  console.log(`Created admin ${email}`)
  console.log(`  users=${await User.countDocuments()}  tokenVersion=0  hash=${describe(passwordHash)}`)
}

/** Identifies a bcrypt hash without revealing the salt or digest. */
function describe(hash: string): string {
  const [algorithm, cost] = hash.split("$").slice(1, 3)
  return `${algorithm}/${cost}, ${hash.length} chars`
}

main()
  .catch((error: unknown) => {
    console.error("\nCREATE ADMIN FAILED:", error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(() => disconnectDB())
