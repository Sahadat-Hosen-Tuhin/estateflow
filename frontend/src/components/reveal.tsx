import { motion, type HTMLMotionProps } from 'framer-motion'
import { useReveal, type Effect } from './use-reveal'

type RevealProps = HTMLMotionProps<'div'> & { step?: number, effect?: Effect }

export default function Reveal({ step, effect, ...props }: RevealProps) {
  const reveal = useReveal()
  return <motion.div {...reveal(step, effect)} {...props} />
}
