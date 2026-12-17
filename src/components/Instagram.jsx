import { motion } from 'framer-motion'
import { FaInstagram } from 'react-icons/fa'
import { INSTAGRAM_ITEMS, BRAND } from '../data'

export default function Instagram() {
  return (
    <section className="instagram" id="instagram">
      <div className="container">
        <div className="instagram-header">
          <div>
            <motion.div className="section-label" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>Instagram</motion.div>
            <motion.h2 className="section-heading" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1 }}>
              FOLLOW OUR <span className="accent">CREATIVE JOURNEY.</span>
            </motion.h2>
            <a className="instagram-handle" href={BRAND.instagram} target="_blank" rel="noreferrer noopener">
              <FaInstagram /> {BRAND.instagramHandle}
            </a>
          </div>
          <motion.a
            className="btn btn-outline"
            href={BRAND.instagram}
            target="_blank"
            rel="noreferrer noopener"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            View Profile <span className="btn-arrow">↗</span>
          </motion.a>
        </div>

        <div className="instagram-grid">
          {INSTAGRAM_ITEMS.map((item, i) => (
            <motion.a
              key={item.permalink}
              className="insta-card"
              href={item.permalink}
              target="_blank"
              rel="noreferrer noopener"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
            >
              <img src={item.image} alt={item.label} loading="lazy" />
              <div className="insta-overlay">
                <span className="insta-type">{item.type}</span>
                <span className="insta-label">{item.label}</span>
              </div>
              <div className="insta-arrow" aria-hidden="true">↗</div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  )
}
