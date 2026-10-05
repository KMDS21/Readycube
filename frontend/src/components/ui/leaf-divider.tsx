import { cn } from "cn"

interface LeafDividerProps {
  className?: string
}

/**
 * Gold line-art leaf ornament (readycube-site-spec.md §1 — nature-line
 * dividers borrowed from the reference site).
 */
export function LeafDivider({ className }: LeafDividerProps) {
  return (
    <svg
      viewBox="0 0 120 40"
      aria-hidden="true"
      className={cn("h-8 w-24 text-gold", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M4 32 C 40 32, 76 24, 116 8" />
      <path d="M28 30 C 30 22, 36 16, 46 14 C 42 22, 36 28, 28 30 Z" />
      <path d="M58 24 C 60 16, 66 10, 76 8 C 72 16, 66 22, 58 24 Z" />
      <path d="M86 15 C 88 9, 93 4, 101 3 C 98 9, 93 13, 86 15 Z" />
    </svg>
  )
}
