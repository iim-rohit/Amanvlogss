import { useEffect, useState } from 'react'
import { NAV, BRAND } from '../data'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [logoOk, setLogoOk] = useState(true)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (e, href) => {
    if (!href.startsWith('#')) return
    e.preventDefault()
    setOpen(false)
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner">
        <a className="brand" href="#hero" onClick={(e) => go(e, '#hero')} aria-label="Kyron Productions home">
          {logoOk ? (
            <img
              className="brand-mark"
              src={BRAND.logo}
              alt="Kyron Productions logo"
              onError={() => setLogoOk(false)}
              loading="eager"
            />
          ) : (
            <div className="brand-mark-fallback" aria-hidden="true">K</div>
          )}
          <div className="brand-name">KYRON <span>PRODUCTIONS</span></div>
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} onClick={(e) => go(e, item.href)}>{item.label}</a>
          ))}
        </nav>

        <a className="nav-cta" href="#contact" onClick={(e) => go(e, '#contact')}>Let's Talk</a>

        <button className={`nav-toggle ${open ? 'open' : ''}`} aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(v => !v)}>
          <span />
          <span />
        </button>
      </div>

      <div className={`mobile-menu ${open ? 'open' : ''}`}>
        {NAV.map((item) => (
          <a key={item.href} href={item.href} onClick={(e) => go(e, item.href)}>{item.label}</a>
        ))}
        <a className="mobile-cta nav-cta" href="#contact" onClick={(e) => go(e, '#contact')}>Let's Talk</a>
      </div>
    </header>
  )
}
