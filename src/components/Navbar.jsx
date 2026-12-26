import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { NAV, BRAND } from '../data'
import { Magnetic } from './MotionPrimitives'

const PAGE_NAV = [
  { label: 'Dashboard', page: 'dashboard', href: '#/dashboard' },
  { label: 'Admin Reels', page: 'admin-reels', href: '#/admin-reels' },
]

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark'
  const saved = window.localStorage.getItem('kp-theme')
  if (saved === 'light' || saved === 'dark') return saved
  return 'dark'
}

export default function Navbar({ currentPage = 'home', onNavigate }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [logoOk, setLogoOk] = useState(true)
  const [theme, setTheme] = useState(getInitialTheme)
  const [activeHref, setActiveHref] = useState('#hero')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36 || currentPage !== 'home')
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [currentPage])

  useEffect(() => {
    if (currentPage !== 'home') return
    const ids = NAV.map((n) => n.href.replace('#', ''))
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean)
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target?.id) {
          setActiveHref(`#${visible[0].target.id}`)
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [currentPage])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem('kp-theme', theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'light' ? '#F1EFEA' : '#000000')
  }, [theme])

  const go = (e, href) => {
    if (!href.startsWith('#')) return
    e.preventDefault()
    setOpen(false)
    setActiveHref(href)
    if (onNavigate) {
      onNavigate('home', href)
      return
    }
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const goPage = (e, page) => {
    e.preventDefault()
    setOpen(false)
    if (onNavigate) onNavigate(page)
  }

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  return (
    <motion.header
      className={`nav ${scrolled ? 'scrolled' : ''}`}
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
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
          {NAV.map((item) => {
            const isActive = currentPage === 'home' && activeHref === item.href
            return (
              <a
                key={item.href}
                href={item.href}
                className={isActive ? 'active' : ''}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => go(e, item.href)}
              >
                <span className="nav-link-text">{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-indicator"
                    className="nav-active-indicator"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  />
                )}
              </a>
            )
          })}
          {PAGE_NAV.map((item) => {
            const isActive = currentPage === item.page
            return (
              <a
                key={item.page}
                href={item.href}
                className={`nav-page-link ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => goPage(e, item.page)}
              >
                <span className="nav-link-text">{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-indicator"
                    className="nav-active-indicator"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  />
                )}
              </a>
            )
          })}
        </nav>

        <div className="nav-actions">
          <button
            className="theme-toggle"
            type="button"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2.5v2.2M12 19.3v2.2M4.22 4.22l1.55 1.55M18.23 18.23l1.55 1.55M2.5 12h2.2M19.3 12h2.2M4.22 19.78l1.55-1.55M18.23 5.77l1.55-1.55" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
              </svg>
            )}
          </button>
          <Magnetic strength={0.18}>
            <a className="nav-cta" href="#contact" onClick={(e) => go(e, '#contact')}>Let's Talk</a>
          </Magnetic>
        </div>

        <button
          className={`nav-toggle ${open ? 'open' : ''}`}
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>

      <div className={`mobile-menu ${open ? 'open' : ''}`}>
        {NAV.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={currentPage === 'home' && activeHref === item.href ? 'active' : ''}
            onClick={(e) => go(e, item.href)}
          >
            {item.label}
          </a>
        ))}
        {PAGE_NAV.map((item) => (
          <a
            key={item.page}
            href={item.href}
            className={currentPage === item.page ? 'active' : ''}
            onClick={(e) => goPage(e, item.page)}
          >
            {item.label}
          </a>
        ))}
        <div className="mobile-menu-actions">
          <button
            className="theme-toggle mobile-theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2.5v2.2M12 19.3v2.2M4.22 4.22l1.55 1.55M18.23 18.23l1.55 1.55M2.5 12h2.2M19.3 12h2.2M4.22 19.78l1.55-1.55M18.23 5.77l1.55-1.55" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
              </svg>
            )}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
          <a className="mobile-cta nav-cta" href="#contact" onClick={(e) => go(e, '#contact')}>Let's Talk</a>
        </div>
      </div>
    </motion.header>
  )
}
