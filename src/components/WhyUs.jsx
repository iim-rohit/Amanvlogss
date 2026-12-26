import { motion } from 'framer-motion'
import { WHY_US } from '../data'
import { TiltCard } from './MotionPrimitives'

export default function WhyUs() {
  return (
    <section className="why" id="why">
      <div className="container">
        <div className="why-header">
          <motion.div className="section-label" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>Why Kyron</motion.div>
          <motion.h2 className="section-heading" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1 }}>
            CREATIVITY THAT <span className="accent">MAKES A DIFFERENCE.</span>
          </motion.h2>
        </div>

        <div className="why-grid">
          {WHY_US.map((item, i) => (
            <TiltCard
              className="why-card"
              key={item.title}
              maxTilt={4}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, delay: i * 0.1 }}
            >
              <div className="why-line" aria-hidden="true" />
              <div className="why-num">{item.num}</div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  )
}
