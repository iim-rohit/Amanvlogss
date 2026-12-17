import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PORTFOLIO, PORTFOLIO_CATEGORIES } from '../data'

export default function Portfolio() {
  const [active, setActive] = useState('All')

  const items = useMemo(() => {
    if (active === 'All') return PORTFOLIO
    return PORTFOLIO.filter((p) => p.categories.includes(active))
  }, [active])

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

        <div className="portfolio-filters" aria-label="Portfolio filters">
          {PORTFOLIO_CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`filter-btn ${active === cat ? 'active' : ''}`}
              onClick={() => setActive(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <motion.div className="portfolio-grid" layout>
          <AnimatePresence mode="popLayout">
            {items.map((project) => (
              <motion.a
                layout
                key={project.id}
                className="project-card"
                href={project.permalink}
                target="_blank"
                rel="noreferrer noopener"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45 }}
              >
                <div className="project-media">
                  <img src={project.image} alt={project.title} loading="lazy" />
                  <div className="project-media-overlay" aria-hidden="true" />
                  <div className="project-top">
                    <span className="project-type">{project.type}</span>
                    <span className="project-date">{project.date}</span>
                  </div>
                  <div className="project-info">
                    <span className="project-cat">{project.categories.join(' / ')}</span>
                    <h3>{project.title}</h3>
                    <p className="project-excerpt">{project.excerpt}</p>
                    <div className="project-link">View on Instagram <span>&rarr;</span></div>
                  </div>
                </div>
              </motion.a>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
