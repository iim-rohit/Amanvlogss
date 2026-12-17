import { motion } from 'framer-motion'
import { PROCESS } from '../data'

export default function Process() {
  return (
    <section className="process" id="process">
      <div className="container">
        <div className="process-header">
          <motion.div className="section-label" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>Our process</motion.div>
          <motion.h2 className="section-heading" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1 }}>
            HOW WE <span className="accent">WORK.</span>
          </motion.h2>
        </div>

        <div className="process-timeline">
          <div className="process-line" aria-hidden="true">
            <motion.div
              className="process-line-fill"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          {PROCESS.map((step, i) => (
            <motion.div
              className="process-step"
              key={step.number}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, delay: i * 0.12 }}
            >
              <div className="process-dot" aria-hidden="true" />
              <span className="process-num">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
