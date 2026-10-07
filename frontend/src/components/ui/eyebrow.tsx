import { cn } from "cn"

interface EyebrowProps {
  children: string
  dark?: boolean
  className?: string
}

export function Eyebrow({ children, dark, className }: EyebrowProps) {
  return (
    <span className={cn("eyebrow", dark && "eyebrow-dark", className)}>
      {children}
    </span>
  )
}
