import { motion, useReducedMotion } from "framer-motion"
import type { ReactNode } from "react"
import { cn } from "cn"

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
}

/** Fade-up on scroll (spec §2 motion: 400ms). */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={cn(className)}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  )
}
