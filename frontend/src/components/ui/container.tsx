import type { ReactNode } from "react"
import { cn } from "cn"

interface ContainerProps {
  children: ReactNode
  className?: string
}

export function Container({ children, className }: ContainerProps) {
  return <div className={cn("container-site", className)}>{children}</div>
}
