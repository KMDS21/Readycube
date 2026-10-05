import { Link, type LinkProps } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "cn"

/**
 * Router-aware CTA button (pill, uppercase — spec §2 component colors:
 * primary navy on light, gold on dark).
 */
interface LinkButtonProps extends Omit<LinkProps, "className"> {
  variant?: "primary" | "outline" | "gold"
  className?: string
}

const variantClasses: Record<NonNullable<LinkButtonProps["variant"]>, string> =
  {
    primary: "bg-navy text-white hover:bg-navy-700 uppercase tracking-wide",
    outline:
      "border border-gold text-navy bg-transparent hover:bg-gold hover:text-navy uppercase tracking-wide",
    gold: "bg-gold text-navy hover:bg-gold-600 uppercase tracking-wide",
  }

export function LinkButton({
  variant = "primary",
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={cn(
        buttonVariants(),
        "h-11 gap-2 rounded-full px-8 text-sm font-medium",
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {children}
    </Link>
  )
}

interface ExternalLinkButtonProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: "primary" | "outline" | "gold"
}

export function ExternalLinkButton({
  variant = "primary",
  className,
  children,
  ...props
}: ExternalLinkButtonProps) {
  return (
    <a
      className={cn(
        buttonVariants(),
        "inline-flex h-11 items-center gap-2 rounded-full px-8 text-sm font-medium",
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {children}
    </a>
  )
}
