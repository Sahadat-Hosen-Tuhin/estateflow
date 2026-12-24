import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

type CollapseProps = { open: boolean, id?: string, children: ReactNode }

export default function Collapse({ open, id, children }: CollapseProps) {
  const reduced = useReducedMotion()
  return (
    <motion.span
      id={id}
      aria-hidden={!open}
      initial={false}
      animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
      transition={{ duration: reduced ? 0 : 0.26, ease: 'easeInOut' }}
      className="block overflow-hidden"
    >
      {children}
    </motion.span>
  )
}
