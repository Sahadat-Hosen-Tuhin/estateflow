import { useReducedMotion } from 'framer-motion'

const starts = {
  up: { y: 18 },
  side: { x: -16 },
  zoom: { scale: 0.975 },
}

export type Effect = keyof typeof starts

export function useReveal() {
  const reduced = useReducedMotion()

  return (index = 0, effect: Effect = 'up') => ({
    initial: reduced ? false as const : { opacity: 0, ...starts[effect] },
    whileInView: { opacity: 1, x: 0, y: 0, scale: 1 },
    viewport: { once: true, amount: 0.04 },
    transition: {
      duration: reduced ? 0 : 0.52,
      delay: reduced ? 0 : Math.min(index, 3) * 0.075,
      ease: [0.22, 1, 0.36, 1] as const,
      layout: { duration: reduced ? 0 : 0.34, ease: 'easeOut' as const },
    },
  })
}

