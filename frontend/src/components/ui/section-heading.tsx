import type { ReactNode } from "react"
import { cn } from "cn"
import { Eyebrow } from "@/components/ui/eyebrow"

interface SectionHeadingProps {
  eyebrow?: string
  title: string
  text?: string
  align?: "left" | "center"
  dark?: boolean
  className?: string
  children?: ReactNode
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  dark,
  className,
  children,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <Eyebrow dark={dark} className="mb-4">
          {eyebrow}
        </Eyebrow>
      )}
      <h2 className={cn(dark ? "text-white" : "text-navy")}>{title}</h2>
      {text && (
        <p
          className={cn(
            "mt-4 text-base md:text-lg",
            dark ? "text-gray-brand/80" : "text-ink-muted",
          )}
        >
          {text}
        </p>
      )}
      {children}
    </div>
  )
}
