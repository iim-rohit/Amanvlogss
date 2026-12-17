import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { SERVICES } from '../data'

const icons = {
  growth: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19h16" /><path d="M6 16l4-5 3 3 5-8" /><path d="M14 6h4v4" />
    </svg>
  ),
  social: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  brand: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9L12 3z" />
    </svg>
  ),
  video: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.5" y="5" width="14" height="14" rx="2.5" /><path d="M16.5 10l5-2.5v9l-5-2.5z" /><path d="M9 10l3 2-3 2z" fill="currentColor" stroke="none" />
    </svg>
  ),
  ads: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11v2a2 2 0 002 2h1l3 4v-4h5l5 3V4l-5 3H5a2 2 0 00-2 2v2z" /><path d="M16 9a3 3 0 010 6" />
    </svg>
  ),
  motion: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l7 4v8l-7 4-7-4V6l7-4z" /><path d="M12 2v8l7 4" /><path d="M12 10L5 6" />
    </svg>
  ),
}

function ServiceCard({ service, index }) {
  return (
    <motion.article
      className="service-card"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay: (index % SERVICES.length) * 0.06, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="service-card-glow" aria-hidden="true" />
      <div className="service-num">0{(index % SERVICES.length) + 1}</div>
      <div className="service-icon" aria-hidden="true">{icons[service.icon]}</div>
      <h3>{service.name}</h3>
      <p>{service.description}</p>
      <div className="service-tags">
        {service.items.slice(0, 4).map((item) => (
          <span className="service-tag" key={item}>{item}</span>
        ))}
      </div>
    </motion.article>
  )
}

export default function Services() {
  const trackRef = useRef(null)
  const pausedRef = useRef(false)
  const pauseTimerRef = useRef(null)

  const scrollBy = (dir) => {
    const el = trackRef.current
    if (!el) return
    const amount = Math.min(el.clientWidth * 0.8, 420)
    el.scrollBy({ left: dir * amount, behavior: 'smooth' })
    // pause briefly after manual control
    pausedRef.current = true
    window.clearTimeout(pauseTimerRef.current)
    pauseTimerRef.current = window.setTimeout(() => { pausedRef.current = false }, 1600)
  }

  useEffect(() => {
    const el = trackRef.current
    if (!el) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) return

    let raf = 0
    let last = 0
    const speed = 0.06 // px per ms (slow)

    const tick = (t) => {
      if (!last) last = t
      const dt = t - last
      last = t

      if (!pausedRef.current && !document.hidden) {
        el.scrollLeft += speed * dt
        // loop seamlessly (track contains duplicated items)
        const half = el.scrollWidth / 2
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half
        }
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(pauseTimerRef.current)
    }
  }, [])

  const pause = () => { pausedRef.current = true }
  const resume = () => {
    window.clearTimeout(pauseTimerRef.current)
    pausedRef.current = false
  }
  const pauseBriefly = () => {
    pausedRef.current = true
    window.clearTimeout(pauseTimerRef.current)
    pauseTimerRef.current = window.setTimeout(() => { pausedRef.current = false }, 1200)
  }

  // duplicate for seamless auto-scroll loop
  const loopItems = [...SERVICES, ...SERVICES]

  return (
    <section className="services" id="services">
      <div className="container">
        <div className="services-header">
          <div>
            <motion.div className="section-label" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>What we do</motion.div>
            <motion.h2 className="section-heading" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1 }}>
              WHAT WE <span className="accent">DO.</span>
            </motion.h2>
          </div>
          <div className="services-head-right">
            <motion.p className="section-sub" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.15 }}>
              Creative strategy, powerful content and digital growth - built around the brand.
            </motion.p>
            <div className="services-arrows">
              <button className="arrow-btn" onClick={() => scrollBy(-1)} aria-label="Scroll services left">&#8592;</button>
              <button className="arrow-btn" onClick={() => scrollBy(1)} aria-label="Scroll services right">&#8594;</button>
            </div>
          </div>
        </div>
      </div>

      <div
        className="services-track"
        ref={trackRef}
        aria-label="Services list"
        onMouseEnter={pause}
        onMouseLeave={resume}
        onFocusIn={pause}
        onFocusOut={resume}
        onTouchStart={pause}
        onTouchEnd={pauseBriefly}
        onWheel={pauseBriefly}
      >
        <div className="services-track-inner">
          {SERVICES.map((service, i) => (
            <ServiceCard key={`${service.id}-${i}`} service={service} index={i} />
          ))}
          {SERVICES.map((service, i) => (
            <div key={`${service.id}-dup-${i}`} aria-hidden="true" style={{ display: 'contents' }}>
              <ServiceCard service={service} index={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
