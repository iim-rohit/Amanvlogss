import { PORTFOLIO, INSTAGRAM_ITEMS } from '../data'

const KEYS = {
  REVIEWS: 'kp_reviews_v1',
  VISITS: 'kp_visits_v1',
  VISIT_COUNT: 'kp_visit_count_v1',
  CUSTOM_REELS: 'kp_custom_reels_v1',
  HIDDEN_DEFAULT_REELS: 'kp_hidden_default_reels_v1',
  ADMIN_PASS: 'kp_admin_pass_v1',
  ACCESS_PASS: 'kp_access_pass_v1',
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

const ADMIN_SESSION_KEY = 'kp_admin_session_v1'
const DEFAULT_ADMIN_SALT = 'kp_default_salt_v1'
const DEFAULT_ACCESS_SALT = 'kp_access_salt_v1'
const SESSION_PEPPER = 'kp_admin_session_pepper_v1'
const DEFAULT_ADMIN_SEED = 'admin123'
const DEFAULT_ACCESS_SEED = 'kyron2026'

function sha256Hex(input) {
  const utf8 = unescape(encodeURIComponent(String(input)))
  const bytes = []
  for (let i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i))

  const bitLen = bytes.length * 8
  bytes.push(0x80)
  while (bytes.length % 64 !== 56) bytes.push(0)
  for (let i = 7; i >= 0; i--) {
    bytes.push((bitLen / Math.pow(2, i * 8)) & 0xff)
  }

  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]

  const rotr = (x, n) => (x >>> n) | (x << (32 - n))
  const w = new Array(64)

  for (let offset = 0; offset < bytes.length; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] =
        (bytes[offset + i * 4] << 24) |
        (bytes[offset + i * 4 + 1] << 16) |
        (bytes[offset + i * 4 + 2] << 8) |
        bytes[offset + i * 4 + 3]
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0
    }

    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (S0 + maj) >>> 0

      h = g
      g = f
      f = e
      e = (d + temp1) >>> 0
      d = c
      c = b
      b = a
      a = (temp1 + temp2) >>> 0
    }

    H[0] = (H[0] + a) >>> 0
    H[1] = (H[1] + b) >>> 0
    H[2] = (H[2] + c) >>> 0
    H[3] = (H[3] + d) >>> 0
    H[4] = (H[4] + e) >>> 0
    H[5] = (H[5] + f) >>> 0
    H[6] = (H[6] + g) >>> 0
    H[7] = (H[7] + h) >>> 0
  }

  return H.map((v) => v.toString(16).padStart(8, '0')).join('')
}

function generateSalt() {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint8Array(16)
    window.crypto.getRandomValues(arr)
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('')
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

function hashAdminSecret(password, salt) {
  return sha256Hex(`${salt}:${password}:kyron_admin_auth`)
}

function getStoredAdminRecord() {
  if (typeof window === 'undefined') {
    return {
      salt: DEFAULT_ADMIN_SALT,
      hash: hashAdminSecret(DEFAULT_ADMIN_SEED, DEFAULT_ADMIN_SALT),
      isDefault: true,
    }
  }
  const raw = window.localStorage.getItem(KEYS.ADMIN_PASS)
  if (!raw) {
    return {
      salt: DEFAULT_ADMIN_SALT,
      hash: hashAdminSecret(DEFAULT_ADMIN_SEED, DEFAULT_ADMIN_SALT),
      isDefault: true,
    }
  }
  try {
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return { ...parsed, isDefault: false }
    }
  } catch {
    // Legacy plaintext password stored before hashing was introduced
  }
  const salt = generateSalt()
  const migrated = {
    salt,
    hash: hashAdminSecret(raw.trim(), salt),
    updatedAt: new Date().toISOString(),
  }
  window.localStorage.setItem(KEYS.ADMIN_PASS, JSON.stringify(migrated))
  return { ...migrated, isDefault: false }
}

function getStoredAccessRecord() {
  if (typeof window === 'undefined') {
    return {
      salt: DEFAULT_ACCESS_SALT,
      hash: hashAdminSecret(DEFAULT_ACCESS_SEED, DEFAULT_ACCESS_SALT),
      isDefault: true,
    }
  }
  const raw = window.localStorage.getItem(KEYS.ACCESS_PASS)
  if (!raw) {
    return {
      salt: DEFAULT_ACCESS_SALT,
      hash: hashAdminSecret(DEFAULT_ACCESS_SEED, DEFAULT_ACCESS_SALT),
      isDefault: true,
    }
  }
  try {
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return { ...parsed, isDefault: false }
    }
  } catch {
    // Fallback to default if corrupted
  }
  return {
    salt: DEFAULT_ACCESS_SALT,
    hash: hashAdminSecret(DEFAULT_ACCESS_SEED, DEFAULT_ACCESS_SALT),
    isDefault: true,
  }
}

function computeSessionToken(role, recordHash) {
  return sha256Hex(`${role}:${recordHash}:${SESSION_PEPPER}`)
}

export function isDefaultAdminPassword() {
  return getStoredAdminRecord().isDefault
}

export function isDefaultAccessPassword() {
  return getStoredAccessRecord().isDefault
}

export function getReelsSessionRole() {
  if (typeof window === 'undefined') return null
  const token = window.sessionStorage.getItem(ADMIN_SESSION_KEY)
  if (!token) return null

  const adminRecord = getStoredAdminRecord()
  if (token === computeSessionToken('admin', adminRecord.hash)) {
    return 'admin'
  }

  const accessRecord = getStoredAccessRecord()
  if (token === computeSessionToken('member', accessRecord.hash)) {
    return 'member'
  }

  return null
}

export function isAdminSessionValid() {
  return getReelsSessionRole() === 'admin'
}

export function isReelsAccessValid() {
  return getReelsSessionRole() !== null
}

export function authenticateReelsAccess(password) {
  if (typeof window === 'undefined') return { ok: false, role: null }
  const candidate = String(password || '').trim()
  if (!candidate) return { ok: false, role: null }

  const adminRecord = getStoredAdminRecord()
  if (hashAdminSecret(candidate, adminRecord.salt) === adminRecord.hash) {
    window.sessionStorage.removeItem('kp_admin_unlocked')
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, computeSessionToken('admin', adminRecord.hash))
    return { ok: true, role: 'admin' }
  }

  const accessRecord = getStoredAccessRecord()
  if (hashAdminSecret(candidate, accessRecord.salt) === accessRecord.hash) {
    window.sessionStorage.removeItem('kp_admin_unlocked')
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, computeSessionToken('member', accessRecord.hash))
    return { ok: true, role: 'member' }
  }

  return { ok: false, role: null }
}

export function authenticateAdmin(password) {
  return authenticateReelsAccess(password).role === 'admin'
}

export function logoutAdmin() {
  if (typeof window === 'undefined') return
  window.sessionStorage.removeItem(ADMIN_SESSION_KEY)
  window.sessionStorage.removeItem('kp_admin_unlocked')
}

export function changeAdminPassword(currentPassword, newPassword) {
  if (typeof window === 'undefined') {
    return { ok: false, error: 'Unavailable in this environment.' }
  }
  if (!isAdminSessionValid()) {
    return { ok: false, error: 'Only an authenticated admin can change passwords.' }
  }

  const current = String(currentPassword || '').trim()
  const next = String(newPassword || '').trim()

  if (!current) {
    return { ok: false, error: 'Please enter your current admin password.' }
  }

  const record = getStoredAdminRecord()
  if (hashAdminSecret(current, record.salt) !== record.hash) {
    return { ok: false, error: 'Current admin password is incorrect.' }
  }

  if (next.length < 6) {
    return { ok: false, error: 'New admin password must be at least 6 characters long.' }
  }

  if (next === current) {
    return { ok: false, error: 'New admin password must be different from the current password.' }
  }

  const accessRecord = getStoredAccessRecord()
  if (hashAdminSecret(next, accessRecord.salt) === accessRecord.hash) {
    return { ok: false, error: 'Admin password must be different from the shared access password.' }
  }

  const salt = generateSalt()
  const updatedRecord = {
    salt,
    hash: hashAdminSecret(next, salt),
    updatedAt: new Date().toISOString(),
  }

  window.localStorage.setItem(KEYS.ADMIN_PASS, JSON.stringify(updatedRecord))
  window.sessionStorage.setItem(ADMIN_SESSION_KEY, computeSessionToken('admin', updatedRecord.hash))
  window.dispatchEvent(new Event('kp-storage-updated'))
  return { ok: true }
}

export function changeAccessPassword(currentAdminPassword, newAccessPassword) {
  if (typeof window === 'undefined') {
    return { ok: false, error: 'Unavailable in this environment.' }
  }
  if (!isAdminSessionValid()) {
    return { ok: false, error: 'Only an authenticated admin can change the access password.' }
  }

  const adminCurrent = String(currentAdminPassword || '').trim()
  const next = String(newAccessPassword || '').trim()

  if (!adminCurrent) {
    return { ok: false, error: 'Please verify your admin password.' }
  }

  const adminRecord = getStoredAdminRecord()
  if (hashAdminSecret(adminCurrent, adminRecord.salt) !== adminRecord.hash) {
    return { ok: false, error: 'Admin password is incorrect.' }
  }

  if (next.length < 4) {
    return { ok: false, error: 'Access password must be at least 4 characters long.' }
  }

  if (hashAdminSecret(next, adminRecord.salt) === adminRecord.hash) {
    return { ok: false, error: 'Access password must be different from the admin password.' }
  }

  const salt = generateSalt()
  const updatedRecord = {
    salt,
    hash: hashAdminSecret(next, salt),
    updatedAt: new Date().toISOString(),
  }

  window.localStorage.setItem(KEYS.ACCESS_PASS, JSON.stringify(updatedRecord))
  window.dispatchEvent(new Event('kp-storage-updated'))
  return { ok: true }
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
