import type { Request, Response } from "express"
import bcrypt from "bcryptjs"
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/apiError.js"
import { signAuthToken, setAuthCookie, clearAuthCookie } from "../utils/token.js"
import { limits } from "../config/limits.js"
import type { LoginDto } from "../schemas/auth.schema.js"

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as LoginDto
  const normalizedEmail = email.trim().toLowerCase()

  const user = await User.findOne({ email: normalizedEmail })

  // 1. Check account lockout
  if (user && user.lockUntil && user.lockUntil > new Date()) {
    throw ApiError.tooMany(
      "Account temporarily locked due to repeated failed logins. Please try again in 15 minutes."
    )
  }

  // 2. Validate password
  const isValid = user ? await bcrypt.compare(password, user.passwordHash) : false

  if (!user || !isValid) {
    if (user) {
      user.failedLogins = (user.failedLogins || 0) + 1
      if (user.failedLogins >= limits.lockoutMaxAttempts) {
        user.lockUntil = new Date(Date.now() + limits.lockoutMinutes * 60 * 1000)
        user.failedLogins = 0
      }
      await user.save()
    }
    throw ApiError.unauthorized("Invalid email or password")
  }

  // 3. Reset failed logins on successful authentication
  user.failedLogins = 0
  user.lockUntil = undefined
  user.lastLoginAt = new Date()
  await user.save()

  // 4. Sign JWT and set httpOnly cookie
  const token = signAuthToken({
    id: String(user._id),
    role: user.role as "admin" | "editor",
    tokenVersion: user.tokenVersion,
  })

  setAuthCookie(res, token)

  res.json({
    ok: true,
    user: {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
    },
  })
}

export async function logout(_req: Request, res: Response): Promise<void> {
  clearAuthCookie(res)
  res.json({ ok: true })
}

export async function getMe(req: Request, res: Response): Promise<void> {
  const userId = req.user?.id
  const user = await User.findById(userId).lean()
  if (!user) {
    throw ApiError.unauthorized("User not found")
  }

  res.json({
    ok: true,
    user: {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      lastLoginAt: user.lastLoginAt,
    },
  })
}
