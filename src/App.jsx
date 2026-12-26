import { lazy, Suspense, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Services from './components/Services'
import Portfolio from './components/Portfolio'
import WhyUs from './components/WhyUs'
import Process from './components/Process'
import Instagram from './components/Instagram'
import Contact from './components/Contact'
import Footer from './components/Footer'
import { ScrollProgress } from './components/MotionPrimitives'
import { recordAutoVisit } from './utils/storage'

const HeroParticleCanvas = lazy(() => import('./components/HeroParticleCanvas'))
const DashboardPage = lazy(() => import('./components/DashboardPage'))
const AdminReelsPage = lazy(() => import('./components/AdminReelsPage'))

gsap.registerPlugin(ScrollTrigger)

function resolvePageFromLocation() {
  if (typeof window === 'undefined') return 'home'
  const hash = window.location.hash.toLowerCase()
  const path = window.location.pathname.toLowerCase()
  if (hash.startsWith('#/dashboard') || path === '/dashboard') return 'dashboard'
  if (hash.startsWith('#/admin-reels') || path === '/admin-reels') return 'admin-reels'
  return 'home'
}

export default function App() {
  const [page, setPage] = useState(resolvePageFromLocation)

  useEffect(() => {
    recordAutoVisit()
  }, [])

  useEffect(() => {
    const syncRoute = () => setPage(resolvePageFromLocation())
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) return

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.92,
    })

    lenis.on('scroll', ScrollTrigger.update)

    let rafId = 0
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [page])

  const handleNavigate = (targetPage, sectionHash = '') => {
    if (targetPage === 'dashboard') {
      window.location.hash = '#/dashboard'
      setPage('dashboard')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (targetPage === 'admin-reels') {
      window.location.hash = '#/admin-reels'
      setPage('admin-reels')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const wasOtherPage = page !== 'home'
    if (sectionHash) {
      window.location.hash = sectionHash
    } else if (window.location.hash.startsWith('#/')) {
      window.location.hash = '#hero'
    }
    setPage('home')

    if (sectionHash) {
      window.setTimeout(() => {
        const el = document.querySelector(sectionHash)
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, wasOtherPage ? 80 : 0)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Suspense fallback={null}>
          <HeroParticleCanvas />
        </Suspense>
        <ScrollProgress />
        <div className="noise" aria-hidden="true" />
        <Navbar currentPage={page} onNavigate={handleNavigate} />
        <main className="main-content">
          {page === 'dashboard' ? (
            <Suspense fallback={null}>
              <DashboardPage onNavigate={handleNavigate} />
            </Suspense>
          ) : page === 'admin-reels' ? (
            <Suspense fallback={null}>
              <AdminReelsPage onNavigate={handleNavigate} />
            </Suspense>
          ) : (
            <>
              <Hero />
              <About />
              <Services />
              <Portfolio />
              <WhyUs />
              <Process />
              <Instagram />
              <Contact />
            </>
          )}
        </main>
        <Footer currentPage={page} onNavigate={handleNavigate} />
      </div>
    </MotionConfig>
  )
}
