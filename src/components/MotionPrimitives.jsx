import { useRef, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'

const isFinePointer = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <motion.div
      className="scroll-progress-bar"
      style={{ scaleX }}
      aria-hidden="true"
    />
  )
}

export function Magnetic({ children, strength = 0.22, className = '' }) {
  const ref = useRef(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })

  const handleMove = (e) => {
    if (!isFinePointer() || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const relX = e.clientX - (rect.left + rect.width / 2)
    const relY = e.clientY - (rect.top + rect.height / 2)
    setPos({
      x: Math.max(-8, Math.min(8, relX * strength)),
      y: Math.max(-8, Math.min(8, relY * strength)),
    })
  }

  const handleLeave = () => setPos({ x: 0, y: 0 })

  return (
    <motion.span
      ref={ref}
      className={`magnetic-wrap ${className}`.trim()}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: 'spring', stiffness: 280, damping: 20, mass: 0.4 }}
    >
      {children}
    </motion.span>
  )
}

export function TiltCard({
  children,
  className = '',
  maxTilt = 5,
  as = 'div',
  ...rest
}) {
  const ref = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })

  const handleMove = (e) => {
    if (!isFinePointer() || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const ry = (px - 0.5) * (maxTilt * 2)
    const rx = (0.5 - py) * (maxTilt * 2)
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, active: true })
  }

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })
  }

  const MotionTag = motion[as] || motion.div

  return (
    <MotionTag
      ref={ref}
      className={`tilt-card ${className}`.trim()}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transformPerspective: 900,
        '--tilt-gx': `${tilt.gx}%`,
        '--tilt-gy': `${tilt.gy}%`,
      }}
      animate={{
        rotateX: tilt.rx,
        rotateY: tilt.ry,
      }}
      transition={{ type: 'spring', stiffness: 240, damping: 24, mass: 0.6 }}
      data-tilt-active={tilt.active ? 'true' : 'false'}
      {...rest}
    >
      {children}
    </MotionTag>
  )
}
