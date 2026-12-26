import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { HERO } from '../data'
import { Magnetic } from './MotionPrimitives'

const ease = [0.22, 1, 0.36, 1]

const lineVariant = {
  hidden: { y: '115%', opacity: 0 },
  show: (i) => ({
    y: '0%',
    opacity: 1,
    transition: {
      duration: 0.95,
      ease,
      delay: 0.16 + i * 0.11,
    },
  }),
}

export default function Hero() {
  const sectionRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 72])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.15])

  const go = (e, href) => {
    if (!href.startsWith('#')) return
    e.preventDefault()
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section className="hero" id="hero" ref={sectionRef}>
      <div className="hero-grid-overlay" aria-hidden="true" />
      <div className="hero-vignette" aria-hidden="true" />

      <motion.div
        className="hero-content"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <div className="hero-top-meta">
          <motion.div
            className="section-label hero-eyebrow"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease }}
          >
            {HERO.eyebrow}
          </motion.div>

          <motion.div
            className="hero-hud-tag"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.35 }}
            aria-hidden="true"
          >
            <span className="hero-hud-dot" />
            <span>INTERACTIVE 3D FIELD</span>
          </motion.div>
        </div>

        <h1 className="hero-heading">
          {HERO.heading.map((line, i) => (
            <span className="hero-line-mask" key={line}>
              <motion.span
                custom={i}
                variants={lineVariant}
                initial="hidden"
                animate="show"
                className={
                  i === 2
                    ? 'hero-line outline'
                    : i === 3
                      ? 'hero-line accent'
                      : 'hero-line'
                }
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="hero-bottom">
          <div className="hero-bottom-left">
            <motion.p
              className="hero-sub"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.62, ease }}
            >
              {HERO.supporting}
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.76, ease }}
            >
              <Magnetic>
                <a
                  className="btn btn-primary"
                  href={HERO.primaryCta.href}
                  onClick={(e) => go(e, HERO.primaryCta.href)}
                >
                  {HERO.primaryCta.label} <span className="btn-arrow">→</span>
                </a>
              </Magnetic>
              <Magnetic>
                <a
                  className="btn btn-outline"
                  href={HERO.secondaryCta.href}
                  onClick={(e) => go(e, HERO.secondaryCta.href)}
                >
                  {HERO.secondaryCta.label}
                </a>
              </Magnetic>
            </motion.div>
          </div>

          <motion.div
            className="hero-bottom-right"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.88, ease }}
          >
            <div className="hero-stats">
              <div className="hero-stat">
                <div className="hero-stat-num">BHL</div>
                <div className="hero-stat-label">Based in Bhilai</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-num">360°</div>
                <div className="hero-stat-label">Creative Solutions</div>
              </div>
            </div>

            <div className="hero-scroll" aria-hidden="true">
              <span>Scroll</span>
              <div className="hero-scroll-line" />
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
