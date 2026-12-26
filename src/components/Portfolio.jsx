import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PORTFOLIO_CATEGORIES } from '../data'
import { getAllPortfolioItems, isDirectVideoUrl } from '../utils/storage'
import { TiltCard, Magnetic } from './MotionPrimitives'

export default function Portfolio() {
  const [active, setActive] = useState('All')
  const [preview, setPreview] = useState(null)
  const [allItems, setAllItems] = useState(() => getAllPortfolioItems())

  useEffect(() => {
    const sync = () => setAllItems(getAllPortfolioItems())
    window.addEventListener('kp-storage-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('kp-storage-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const items = useMemo(() => {
    if (active === 'All') return allItems
    return allItems.filter((p) => p.categories.includes(active))
  }, [active, allItems])

  useEffect(() => {
    if (!preview) return
    const onKey = (e) => {
      if (e.key === 'Escape') setPreview(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [preview])

  return (
    <section className="portfolio" id="work">
      <div className="container">
        <div className="portfolio-header">
          <motion.div className="section-label" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>Our work</motion.div>
          <motion.h2 className="section-heading" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1 }}>
            OUR WORK <span className="accent">SPEAKS.</span>
          </motion.h2>
          <motion.p className="section-sub" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.15 }}>
            Real posts and reels from the official Kyron Productions Instagram - creative, festive, and brand-led.
          </motion.p>
        </div>

        <div className="portfolio-filters" role="tablist" aria-label="Portfolio filters">
          {PORTFOLIO_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active === cat}
              className={`filter-btn ${active === cat ? 'active' : ''}`}
              onClick={() => setActive(cat)}
            >
              <span>{cat}</span>
              {active === cat && (
                <motion.span
                  layoutId="portfolio-filter-indicator"
                  className="filter-indicator"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>

        <motion.div className="portfolio-grid" layout>
          <AnimatePresence mode="popLayout">
            {items.map((project, idx) => (
              <TiltCard
                as="article"
                layout
                key={project.id}
                className="project-card"
                maxTilt={4}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, delay: idx * 0.04 }}
              >
                <div className="project-media">
                  <img src={project.image} alt={project.title} loading="lazy" />
                  <div className="project-media-overlay" aria-hidden="true" />
                  <div className="project-top">
                    <span className="project-type">{project.type}</span>
                    <div className="project-top-right">
                      <span className="project-date">{project.date}</span>
                      <button
                        type="button"
                        className="project-preview-btn"
                        onClick={() => setPreview(project)}
                        aria-label={`Preview ${project.title}`}
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                  <a
                    className="project-info"
                    href={project.permalink}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    <span className="project-cat">{project.categories.join(' / ')}</span>
                    <h3>{project.title}</h3>
                    <p className="project-excerpt">{project.excerpt}</p>
                    <div className="project-link">View on Instagram <span>&rarr;</span></div>
                  </a>
                </div>
              </TiltCard>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Interactive Project Preview Modal */}
      <AnimatePresence>
        {preview && (
          <motion.div
            className="project-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={preview.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreview(null)}
          >
            <motion.div
              className="project-modal"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="project-modal-close"
                onClick={() => setPreview(null)}
                aria-label="Close preview"
              >
                ✕
              </button>
              <div className="project-modal-media">
                {isDirectVideoUrl(preview.videoUrl || preview.permalink) ? (
                  <video
                    src={preview.videoUrl || preview.permalink}
                    poster={preview.image}
                    controls
                    playsInline
                    className="reel-modal-video"
                  />
                ) : (
                  <img src={preview.image} alt={preview.title} />
                )}
              </div>
              <div className="project-modal-body">
                <div className="project-modal-meta">
                  <span className="project-type">{preview.type}</span>
                  <span className="project-date">{preview.date}</span>
                  <span className="project-cat">{preview.label}</span>
                </div>
                <h3>{preview.title}</h3>
                <p>{preview.excerpt}</p>
                <div className="project-modal-tags">
                  {preview.categories.map((c) => (
                    <span key={c} className="service-tag">{c}</span>
                  ))}
                </div>
                <div className="project-modal-actions">
                  <Magnetic>
                    <a
                      className="btn btn-primary"
                      href={preview.permalink}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      View on Instagram <span className="btn-arrow">→</span>
                    </a>
                  </Magnetic>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
