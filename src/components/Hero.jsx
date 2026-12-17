import { motion } from 'framer-motion'
import { HERO } from '../data'

const lineVariant = {
  hidden: { y: '120%', skewY: 4, opacity: 0 },
  show: (i) => ({
    y: '0%',
    skewY: 0,
    opacity: 1,
    transition: {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      delay: 0.2 + i * 0.16,
    },
  }),
}

export default function Hero() {
  const go = (e, href) => {
    e.preventDefault()
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section className="hero" id="hero">
      <div className="hero-bg" aria-hidden="true" />
      <div className="hero-video-bg" aria-hidden="true">
        <iframe
          className="hero-video hero-video-iframe"
          src="https://www.youtube-nocookie.com/embed/abMdpAIXKsc?autoplay=1&mute=1&loop=1&playlist=abMdpAIXKsc&controls=0&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&fs=0"
          title="Hero background video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          tabIndex={-1}
        />
        <div className="hero-video-overlay" />
      </div>
      <div className="hero-grid" aria-hidden="true" />



      <div className="hero-content">
        <motion.div
          className="section-label hero-eyebrow"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          {HERO.eyebrow}
        </motion.div>

        <h1 className="hero-heading">
          {HERO.heading.map((line, i) => (
            <span className="line" key={i}>
              <motion.span
                custom={i}
                variants={lineVariant}
                initial="hidden"
                animate="show"
                className={i === 2 ? 'outline' : i === 3 ? 'violet' : ''}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="hero-bottom">
          <div>
            <motion.p
              className="hero-sub"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.9 }}
            >
              {HERO.supporting}
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 1.05 }}
            >
              <a className="btn btn-primary" href={HERO.primaryCta.href} onClick={(e) => go(e, HERO.primaryCta.href)}>
                {HERO.primaryCta.label} <span className="btn-arrow">→</span>
              </a>
              <a className="btn btn-outline" href={HERO.secondaryCta.href} onClick={(e) => go(e, HERO.secondaryCta.href)}>
                {HERO.secondaryCta.label}
              </a>
            </motion.div>
          </div>

          <div className="hero-scroll" aria-hidden="true">
            <span>Scroll</span>
            <div className="hero-scroll-line" />
          </div>
        </div>

        <motion.div
          className="hero-stats"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
        >
          <div>
            <div className="hero-stat-num">BHL</div>
            <div className="hero-stat-label">Based in Bhilai</div>
          </div>
          <div>
            <div className="hero-stat-num">360°</div>
            <div className="hero-stat-label">Creative Solutions</div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
