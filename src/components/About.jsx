import { motion } from 'framer-motion'
import { ABOUT } from '../data'
import { TiltCard } from './MotionPrimitives'

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: i * 0.1 },
  }),
}

export default function About() {
  return (
    <section className="about" id="about">
      <div className="container about-grid">
        <motion.div
          className="about-visual"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          <div className="about-frame" aria-hidden="true" />
          <motion.div
            initial={{ opacity: 0, clipPath: 'inset(12% 0% 0% 0%)' }}
            whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          >
            <TiltCard className="about-img-wrap" maxTilt={4}>
              <img
                src="https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=900&q=80"
                alt="Creative marketing agency team at work"
                loading="lazy"
              />
              <div className="about-img-overlay" aria-hidden="true" />
            </TiltCard>
          </motion.div>
        </motion.div>

        <motion.div
          className="about-content"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          <motion.div className="section-label" variants={fadeUp} custom={0}>
            Who we are
          </motion.div>
          <motion.h2 className="section-heading" variants={fadeUp} custom={1}>
            WE ARE <span className="accent">KYRON.</span>
          </motion.h2>
          <motion.p className="about-lead" variants={fadeUp} custom={2}>
            {ABOUT.body}
          </motion.p>

          <motion.div className="about-pillars" variants={fadeUp} custom={3}>
            <div className="about-pillar">
              <div className="about-pillar-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/></svg>
              </div>
              <h4>Story First</h4>
              <p>Every brand has a story.</p>
            </div>
            <div className="about-pillar">
              <div className="about-pillar-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 7h4l2-2h4l2 2h4v12H4z"/><circle cx="12" cy="13" r="3"/></svg>
              </div>
              <h4>Visual Craft</h4>
              <p>Cinematic &amp; bold.</p>
            </div>
            <div className="about-pillar">
              <div className="about-pillar-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 19h16M6 16V9M12 16V5M18 16v-7"/></svg>
              </div>
              <h4>Real Growth</h4>
              <p>Strategy that performs.</p>
            </div>
          </motion.div>

          <motion.p className="about-note" variants={fadeUp} custom={4}>
            <strong>&ldquo;{ABOUT.note}&rdquo;</strong>
          </motion.p>

          <motion.div className="about-brandline" variants={fadeUp} custom={5}>
            <span className="about-brandline-name">KYRON PRODUCTIONS</span>
            <span className="about-brandline-sub">Marketing Agency &bull; Bhilai</span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
