import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa'
import { FiPhone, FiMapPin, FiMail } from 'react-icons/fi'
import { BRAND, SERVICES } from '../data'
import { Magnetic } from './MotionPrimitives'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', service: '', message: '' })
  const [status, setStatus] = useState({ type: '', msg: '' })

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.service || !form.message) {
      setStatus({ type: 'error', msg: 'Please fill in the required fields.' })
      return
    }
    const text = [
      `Hi Kyron Productions,`,
      ``,
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      form.phone ? `Phone: ${form.phone}` : null,
      `Service: ${form.service}`,
      ``,
      `Project: ${form.message}`,
    ].filter(Boolean).join('\n')

    const url = `https://wa.me/${BRAND.phoneTel.replace('+', '')}?text=${encodeURIComponent(text)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    setStatus({ type: 'ok', msg: "WhatsApp opened with your enquiry. We'll get back to you soon." })
    setForm({ name: '', email: '', phone: '', service: '', message: '' })
  }

  return (
    <section className="contact" id="contact">
      <div className="contact-glow" aria-hidden="true" />
      <div className="container contact-grid">
        <motion.div
          className="contact-intro"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8 }}
        >
          <div className="section-label">Contact</div>
          <h2 className="section-heading">HAVE A PROJECT <span className="accent">IN MIND?</span></h2>
          <p className="section-sub">Let's turn your next big idea into something extraordinary.</p>

          <div className="contact-details">
            <div className="contact-detail">
              <div className="contact-detail-icon"><FiPhone /></div>
              <div>
                <span className="contact-detail-label">Phone / WhatsApp</span>
                <div className="contact-detail-value"><a href={`tel:${BRAND.phoneTel}`}>{BRAND.phone}</a></div>
              </div>
            </div>
            <div className="contact-detail">
              <div className="contact-detail-icon"><FiMapPin /></div>
              <div>
                <span className="contact-detail-label">Location</span>
                <div className="contact-detail-value">{BRAND.location}</div>
              </div>
            </div>
            <div className="contact-detail">
              <div className="contact-detail-icon"><FiMail /></div>
              <div>
                <span className="contact-detail-label">Instagram DM</span>
                <div className="contact-detail-value"><a href={BRAND.instagram} target="_blank" rel="noreferrer noopener">{BRAND.instagramHandle}</a></div>
              </div>
            </div>
          </div>

          <div className="contact-socials">
            <Magnetic>
              <a className="social-btn" href={BRAND.instagram} target="_blank" rel="noreferrer noopener" aria-label="Instagram"><FaInstagram /></a>
            </Magnetic>
            <Magnetic>
              <a className="social-btn" href={BRAND.whatsapp} target="_blank" rel="noreferrer noopener" aria-label="WhatsApp"><FaWhatsapp /></a>
            </Magnetic>
            <Magnetic>
              <a className="social-btn" href={BRAND.youtube} target="_blank" rel="noreferrer noopener" aria-label="YouTube"><FaYoutube /></a>
            </Magnetic>
          </div>
        </motion.div>

        <motion.div
          className="contact-form-wrap"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          <form onSubmit={onSubmit} noValidate>
            <div className="form-row">
              <div className="field">
                <label htmlFor="name">Name *</label>
                <input id="name" name="name" type="text" placeholder="Your name" value={form.name} onChange={onChange} required />
              </div>
              <div className="field">
                <label htmlFor="email">Email *</label>
                <input id="email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={onChange} required />
              </div>
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="phone">Phone number</label>
                <input id="phone" name="phone" type="tel" placeholder="+91 ..." value={form.phone} onChange={onChange} />
              </div>
              <div className="field">
                <label htmlFor="service">Service *</label>
                <select id="service" name="service" value={form.service} onChange={onChange} required>
                  <option value="">Select a service</option>
                  {SERVICES.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="message">Project description *</label>
              <textarea id="message" name="message" placeholder="Tell us about your project..." value={form.message} onChange={onChange} required />
            </div>
            <div className="form-footer">
              <Magnetic>
                <button type="submit" className="btn btn-primary">Send Enquiry <span className="btn-arrow">→</span></button>
              </Magnetic>
              <p className="form-note">This will open WhatsApp with your message pre-filled.</p>
            </div>
            {status.msg && <p className={`form-status ${status.type === 'error' ? 'error' : ''}`}>{status.msg}</p>}
          </form>
        </motion.div>
      </div>
    </section>
  )
}
