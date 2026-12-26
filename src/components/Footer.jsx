import { useState } from 'react'
import { FaInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa'
import { BRAND, NAV, SERVICES } from '../data'

export default function Footer({ onNavigate }) {
  const [logoOk, setLogoOk] = useState(true)

  const go = (e, href) => {
    if (!href.startsWith('#')) return
    e.preventDefault()
    if (onNavigate) {
      onNavigate('home', href)
      return
    }
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const goPage = (e, page) => {
    e.preventDefault()
    if (onNavigate) onNavigate(page)
  }

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand" href="#hero" onClick={(e) => go(e, '#hero')} aria-label="Kyron Productions home">
              {logoOk ? (
                <img className="brand-mark" src={BRAND.logo} alt="Kyron Productions logo" onError={() => setLogoOk(false)} loading="lazy" />
              ) : (
                <div className="brand-mark-fallback" aria-hidden="true">K</div>
              )}
              <div className="brand-name">KYRON <span>PRODUCTIONS</span></div>
            </a>
            <p>Kyron Productions is a creative marketing agency in Bhilai building brands through strategy, design, content and cinematic storytelling.</p>
          </div>

          <div className="footer-col">
            <h4>Navigate</h4>
            <ul>
              {NAV.map((item) => (
                <li key={item.href}><a href={item.href} onClick={(e) => go(e, item.href)}>{item.label}</a></li>
              ))}
              <li><a href="#/dashboard" onClick={(e) => goPage(e, 'dashboard')}>Reviews &amp; Visits Dashboard</a></li>
              <li><a href="#/admin-reels" onClick={(e) => goPage(e, 'admin-reels')}>Admin Reels Manager</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Services</h4>
            <ul>
              {SERVICES.slice(0, 5).map((s) => (
                <li key={s.id}><a href="#services" onClick={(e) => go(e, '#services')}>{s.name}</a></li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Connect</h4>
            <ul>
              <li><a href={BRAND.instagram} target="_blank" rel="noreferrer noopener">Instagram</a></li>
              <li><a href={BRAND.threads} target="_blank" rel="noreferrer noopener">Threads</a></li>
              <li><a href={BRAND.youtube} target="_blank" rel="noreferrer noopener">YouTube</a></li>
              <li><a href={BRAND.whatsapp} target="_blank" rel="noreferrer noopener">WhatsApp</a></li>
              <li className="footer-phone">{BRAND.phone}</li>
              <li>{BRAND.location}</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">© 2026 KYRON PRODUCTIONS. All rights reserved.</p>
          <div className="footer-socials">
            <a href={BRAND.instagram} target="_blank" rel="noreferrer noopener" aria-label="Instagram"><FaInstagram /></a>
            <a href={BRAND.threads} target="_blank" rel="noreferrer noopener" aria-label="Threads" style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.04em' }}>@</a>
            <a href={BRAND.youtube} target="_blank" rel="noreferrer noopener" aria-label="YouTube"><FaYoutube /></a>
            <a href={BRAND.whatsapp} target="_blank" rel="noreferrer noopener" aria-label="WhatsApp"><FaWhatsapp /></a>
          </div>
        </div>
      </div>
    </footer>
  )
}
