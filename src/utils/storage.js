import { PORTFOLIO, INSTAGRAM_ITEMS } from '../data'

const KEYS = {
  REVIEWS: 'kp_reviews_v1',
  VISITS: 'kp_visits_v1',
  VISIT_COUNT: 'kp_visit_count_v1',
  CUSTOM_REELS: 'kp_custom_reels_v1',
  HIDDEN_DEFAULT_REELS: 'kp_hidden_default_reels_v1',
  ADMIN_PASS: 'kp_admin_pass_v1',
}

const DEFAULT_REVIEWS = [
  {
    id: 'rev-seed-1',
    name: 'Aarav Sharma',
    role: 'Founder, Brew & Co.',
    rating: 5,
    service: 'Video Production & Editing',
    comment: 'Kyron Productions completely transformed our Instagram presence. The reels had cinematic pacing and doubled our local engagement within weeks.',
    date: '2026-11-18',
    source: 'Portfolio',
  },
  {
    id: 'rev-seed-2',
    name: 'Priya Nair',
    role: 'Marketing Lead, Aura Studio',
    rating: 5,
    service: 'Social Media Marketing',
    comment: 'Super creative team with sharp strategic execution. Every campaign looked cohesive and unmistakably on-brand.',
    date: '2026-12-04',
    source: 'Instagram',
  },
  {
    id: 'rev-seed-3',
    name: 'Rohan Verma',
    role: 'Event Organizer, Rang Rave',
    rating: 4,
    service: 'Creative Advertising',
    comment: 'Fast turnaround on our event promo creatives and reels. Great energy and clear communication from start to finish.',
    date: '2026-12-15',
    source: 'WhatsApp',
  },
]

const DEFAULT_VISITS = [
  {
    id: 'vis-seed-1',
    name: 'Sneha Deshmukh',
    contact: '@sneha.designs',
    purpose: 'Brand Identity & Reels Package',
    source: 'Instagram Bio',
    type: 'Manual',
    notes: 'Interested in monthly 8-reel retainer for boutique launch.',
    visitedAt: '2026-12-20T14:30:00.000Z',
  },
  {
    id: 'vis-seed-2',
    name: 'Karan Patel',
    contact: '+91 98261 44120',
    purpose: 'Product Shoot Enquiry',
    source: 'Direct Website',
    type: 'Manual',
    notes: 'Requested studio shoot availability for January.',
    visitedAt: '2026-12-23T11:15:00.000Z',
  },
]

function safeParse(raw, fallback) {
  if (!raw) return fallback
  try {
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function getReviews() {
  if (typeof window === 'undefined') return DEFAULT_REVIEWS
  const raw = window.localStorage.getItem(KEYS.REVIEWS)
  if (raw === null) {
    window.localStorage.setItem(KEYS.REVIEWS, JSON.stringify(DEFAULT_REVIEWS))
    return DEFAULT_REVIEWS
  }
  return safeParse(raw, [])
}

export function saveReviews(reviews) {
  window.localStorage.setItem(KEYS.REVIEWS, JSON.stringify(reviews))
  window.dispatchEvent(new Event('kp-storage-updated'))
}

export function addReview(review) {
  const list = getReviews()
  const entry = {
    id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: review.name.trim(),
    role: (review.role || '').trim(),
    rating: Number(review.rating) || 5,
    service: review.service || 'General',
    comment: review.comment.trim(),
    date: review.date || new Date().toISOString().slice(0, 10),
    source: review.source || 'Manual Entry',
  }
  const next = [entry, ...list]
  saveReviews(next)
  return next
}

export function deleteReview(id) {
  const next = getReviews().filter((r) => r.id !== id)
  saveReviews(next)
  return next
}

export function getVisits() {
  if (typeof window === 'undefined') return DEFAULT_VISITS
  const raw = window.localStorage.getItem(KEYS.VISITS)
  if (raw === null) {
    window.localStorage.setItem(KEYS.VISITS, JSON.stringify(DEFAULT_VISITS))
    return DEFAULT_VISITS
  }
  return safeParse(raw, [])
}

export function saveVisits(visits) {
  window.localStorage.setItem(KEYS.VISITS, JSON.stringify(visits))
  window.dispatchEvent(new Event('kp-storage-updated'))
}

export function addManualVisit(visit) {
  const list = getVisits()
  const entry = {
    id: `vis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: visit.name.trim(),
    contact: (visit.contact || '').trim(),
    purpose: (visit.purpose || 'Portfolio Visit').trim(),
    source: visit.source || 'Direct Website',
    type: 'Manual',
    notes: (visit.notes || '').trim(),
    visitedAt: visit.visitedAt || new Date().toISOString(),
  }
  const next = [entry, ...list]
  saveVisits(next)
  return next
}

export function deleteVisit(id) {
  const next = getVisits().filter((v) => v.id !== id)
  saveVisits(next)
  return next
}

export function getVisitStats() {
  if (typeof window === 'undefined') return { totalHits: 0, lastVisit: null }
  return safeParse(window.localStorage.getItem(KEYS.VISIT_COUNT), {
    totalHits: 0,
    lastVisit: null,
  })
}

export function recordAutoVisit() {
  if (typeof window === 'undefined') return
  const sessionFlag = 'kp_session_visited'
  if (window.sessionStorage.getItem(sessionFlag)) return
  window.sessionStorage.setItem(sessionFlag, '1')

  const now = new Date().toISOString()
  const stats = getVisitStats()
  const nextStats = {
    totalHits: (stats.totalHits || 0) + 1,
    lastVisit: now,
  }
  window.localStorage.setItem(KEYS.VISIT_COUNT, JSON.stringify(nextStats))

  const visits = getVisits()
  const device = window.innerWidth < 768 ? 'Mobile' : window.innerWidth < 1024 ? 'Tablet' : 'Desktop'
  const referrer = document.referrer ? new URL(document.referrer).hostname : 'Direct'
  const autoEntry = {
    id: `vis-auto-${Date.now()}`,
    name: `Website Visitor #${nextStats.totalHits}`,
    contact: `${device} • ${window.innerWidth}×${window.innerHeight}`,
    purpose: 'Portfolio Page Visit',
    source: referrer,
    type: 'Auto',
    notes: `Visited ${window.location.hash || '/'} automatically logged.`,
    visitedAt: now,
  }
  saveVisits([autoEntry, ...visits].slice(0, 200))
}

export function getCustomReels() {
  if (typeof window === 'undefined') return []
  return safeParse(window.localStorage.getItem(KEYS.CUSTOM_REELS), [])
}

export function saveCustomReels(reels) {
  window.localStorage.setItem(KEYS.CUSTOM_REELS, JSON.stringify(reels))
  window.dispatchEvent(new Event('kp-storage-updated'))
}

export function addCustomReel(reel) {
  const list = getCustomReels()
  const nowMonth = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  const entry = {
    id: `reel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: reel.title.trim().toUpperCase(),
    type: reel.type || 'Reel',
    date: (reel.date || nowMonth).trim(),
    permalink: reel.permalink.trim(),
    videoUrl: (reel.videoUrl || '').trim(),
    categories: reel.categories && reel.categories.length ? reel.categories : ['Video Production'],
    label: (reel.label || reel.title).trim(),
    excerpt: (reel.excerpt || 'Added via Kyron Admin Reels Manager.').trim(),
    image: (reel.image || '').trim() || 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=1200&q=80',
    showInPortfolio: reel.showInPortfolio !== false,
    showInInstagram: reel.showInInstagram !== false,
    isCustom: true,
    createdAt: new Date().toISOString(),
  }
  const next = [entry, ...list]
  saveCustomReels(next)
  return next
}

export function updateCustomReel(id, patch) {
  const next = getCustomReels().map((r) => (r.id === id ? { ...r, ...patch } : r))
  saveCustomReels(next)
  return next
}

export function deleteCustomReel(id) {
  const next = getCustomReels().filter((r) => r.id !== id)
  saveCustomReels(next)
  return next
}

export function getAllPortfolioItems() {
  const custom = getCustomReels().filter((r) => r.showInPortfolio !== false)
  return [...custom, ...PORTFOLIO]
}

export function getAllInstagramItems() {
  const custom = getCustomReels()
    .filter((r) => r.showInInstagram !== false)
    .map((r) => ({
      id: r.id,
      type: r.type || 'Reel',
      permalink: r.permalink || r.videoUrl || '#',
      videoUrl: r.videoUrl || '',
      label: r.label || r.title,
      image: r.image,
      isCustom: true,
    }))
  return [...custom, ...INSTAGRAM_ITEMS]
}

export function getAdminPasscode() {
  if (typeof window === 'undefined') return 'admin123'
  return window.localStorage.getItem(KEYS.ADMIN_PASS) || 'admin123'
}

export function setAdminPasscode(pass) {
  if (!pass || !pass.trim()) return
  window.localStorage.setItem(KEYS.ADMIN_PASS, pass.trim())
}

export function exportAllData() {
  return {
    exportedAt: new Date().toISOString(),
    visitStats: getVisitStats(),
    visits: getVisits(),
    reviews: getReviews(),
    customReels: getCustomReels(),
  }
}

export function isDirectVideoUrl(url) {
  if (!url) return false
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url) || url.startsWith('data:video/')
}
