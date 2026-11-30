import { Types } from "mongoose"

/**
 * Turns a Mongoose `lean()` / `toObject()` result into the plain JSON the
 * contract expects:
 *   - drops `_id` and `__v`
 *   - converts `Map` → object, `Date` → ISO string, `ObjectId` → string
 *   - recurses through arrays and nested objects
 *
 * Used by every controller so responses match the mock JSON exactly.
 */
export function stripIds<T>(value: unknown): T {
  if (value === null || typeof value !== "object") return value as T

  if (value instanceof Date) return value.toISOString() as T
  if (value instanceof Types.ObjectId) return String(value) as T
  if (value instanceof Map) return stripIds(Object.fromEntries(value)) as T
  if (Array.isArray(value)) return value.map((item) => stripIds(item)) as T

  const out: Record<string, unknown> = {}
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (key === "_id" || key === "__v") continue
    out[key] = stripIds(val)
  }
  return out as T
}
