import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiStar,
  FiUsers,
  FiMessageSquare,
  FiPlus,
  FiTrash2,
  FiDownload,
  FiSearch,
  FiArrowLeft,
  FiTrendingUp,
  FiClock,
  FiFilm,
} from 'react-icons/fi'
import { SERVICES } from '../data'
import {
  getReviews,
  addReview,
  deleteReview,
  getVisits,
  addManualVisit,
  deleteVisit,
  getVisitStats,
  exportAllData,
} from '../utils/storage'
import { Magnetic } from './MotionPrimitives'

export default function DashboardPage({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('reviews') // 'reviews' | 'visits'
  const [reviews, setReviews] = useState(() => getReviews())
  const [visits, setVisits] = useState(() => getVisits())
  const [visitStats, setVisitStats] = useState(() => getVisitStats())

  const [search, setSearch] = useState('')
  const [ratingFilter, setRatingFilter] = useState('All')
  const [visitTypeFilter, setVisitTypeFilter] = useState('All')
  const [toast, setToast] = useState('')

  const [reviewForm, setReviewForm] = useState({
    name: '',
    role: '',
    rating: 5,
    service: SERVICES[0]?.name || 'Video Production & Editing',
    comment: '',
    source: 'Portfolio',
  })

  const [visitForm, setVisitForm] = useState({
    name: '',
    contact: '',
    purpose: '',
    source: 'Direct Website',
    notes: '',
  })

  useEffect(() => {
    const sync = () => {
      setReviews(getReviews())
      setVisits(getVisits())
      setVisitStats(getVisitStats())
    }
    window.addEventListener('kp-storage-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('kp-storage-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const showToast = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__kpToastTimer)
    window.__kpToastTimer = window.setTimeout(() => setToast(''), 3200)
  }

  const avgRating = useMemo(() => {
    if (!reviews.length) return '0.0'
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0)
    return (sum / reviews.length).toFixed(1)
  }, [reviews])

  const fiveStarPct = useMemo(() => {
    if (!reviews.length) return 0
    const count = reviews.filter((r) => Number(r.rating) === 5).length
    return Math.round((count / reviews.length) * 100)
  }, [reviews])

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase()
    return reviews.filter((r) => {
      if (ratingFilter !== 'All' && Number(r.rating) !== Number(ratingFilter)) return false
      if (!q) return true
      return (
        r.name.toLowerCase().includes(q) ||
        (r.role || '').toLowerCase().includes(q) ||
        (r.service || '').toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q)
      )
    })
  }, [reviews, search, ratingFilter])

  const filteredVisits = useMemo(() => {
    const q = search.trim().toLowerCase()
    return visits.filter((v) => {
      if (visitTypeFilter !== 'All' && v.type !== visitTypeFilter) return false
      if (!q) return true
      return (
        v.name.toLowerCase().includes(q) ||
        (v.contact || '').toLowerCase().includes(q) ||
        (v.purpose || '').toLowerCase().includes(q) ||
        (v.source || '').toLowerCase().includes(q) ||
        (v.notes || '').toLowerCase().includes(q)
      )
    })
  }, [visits, search, visitTypeFilter])

  const handleAddReview = (e) => {
    e.preventDefault()
    if (!reviewForm.name.trim() || !reviewForm.comment.trim()) {
      showToast('Please enter a name and review message.')
      return
    }
    const next = addReview(reviewForm)
    setReviews(next)
    setReviewForm({
      name: '',
      role: '',
      rating: 5,
      service: SERVICES[0]?.name || 'Video Production & Editing',
      comment: '',
      source: 'Portfolio',
    })
    showToast('Review saved to dashboard.')
  }

  const handleAddVisit = (e) => {
    e.preventDefault()
    if (!visitForm.name.trim()) {
      showToast('Please enter the visitor name.')
      return
    }
    const next = addManualVisit(visitForm)
    setVisits(next)
    setVisitForm({
      name: '',
      contact: '',
      purpose: '',
      source: 'Direct Website',
      notes: '',
    })
    showToast('Visitor record stored successfully.')
  }

  const handleDeleteReview = (id) => {
    setReviews(deleteReview(id))
    showToast('Review deleted.')
  }

  const handleDeleteVisit = (id) => {
    setVisits(deleteVisit(id))
    showToast('Visitor entry removed.')
  }

  const handleExport = () => {
    const data = exportAllData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kyron-dashboard-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Dashboard JSON exported.')
  }

  const formatDateTime = (iso) => {
    if (!iso) return 'Just now'
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return iso
    }
  }

  return (
    <section className="page-shell dashboard-page">
      <div className="container">
        <div className="page-topbar">
          <button type="button" className="btn btn-outline page-back-btn" onClick={() => onNavigate('home')}>
            <FiArrowLeft /> Back to Portfolio
          </button>
          <div className="page-topbar-actions">
            <button type="button" className="btn btn-outline" onClick={handleExport}>
              <FiDownload /> Export Data
            </button>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('admin-reels')}>
              <FiFilm /> Admin Reels
            </button>
          </div>
        </div>

        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label">Portfolio Dashboard</div>
          <h1 className="section-heading">
            VISITS &amp; <span className="accent">REVIEWS.</span>
          </h1>
          <p className="section-sub">
            Track user visits automatically, log visitor details manually, and collect or store client reviews directly on the website.
          </p>
        </motion.div>

        {toast && (
          <div className="dash-toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}

        {/* KPI Cards */}
        <div className="dash-stats-grid">
          <div className="dash-stat-card">
            <div className="dash-stat-head">
              <span>Total Stored Visits</span>
              <FiUsers className="dash-stat-icon" />
            </div>
            <div className="dash-stat-value">{visits.length}</div>
            <div className="dash-stat-meta">
              {visitStats.totalHits || 0} auto-tracked sessions • {visits.filter((v) => v.type === 'Manual').length} manual
            </div>
          </div>

          <div className="dash-stat-card">
            <div className="dash-stat-head">
              <span>Total Reviews</span>
              <FiMessageSquare className="dash-stat-icon" />
            </div>
            <div className="dash-stat-value">{reviews.length}</div>
            <div className="dash-stat-meta">Stored locally in browser</div>
          </div>

          <div className="dash-stat-card">
            <div className="dash-stat-head">
              <span>Average Rating</span>
              <FiStar className="dash-stat-icon" />
            </div>
            <div className="dash-stat-value">
              {avgRating} <span className="dash-star-inline">★</span>
            </div>
            <div className="dash-stat-meta">{fiveStarPct}% five-star feedback</div>
          </div>

          <div className="dash-stat-card">
            <div className="dash-stat-head">
              <span>Last Visit</span>
              <FiTrendingUp className="dash-stat-icon" />
            </div>
            <div className="dash-stat-value dash-stat-value-sm">
              {visitStats.lastVisit ? formatDateTime(visitStats.lastVisit) : 'Active Now'}
            </div>
            <div className="dash-stat-meta">Auto-logged on portfolio open</div>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="dash-tabs-bar">
          <div className="dash-tabs" role="tablist" aria-label="Dashboard sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reviews'}
              className={`filter-btn ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              <FiMessageSquare /> User Reviews ({reviews.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'visits'}
              className={`filter-btn ${activeTab === 'visits' ? 'active' : ''}`}
              onClick={() => setActiveTab('visits')}
            >
              <FiUsers /> Visitor Logs ({visits.length})
            </button>
          </div>

          <div className="dash-search-wrap">
            <FiSearch className="dash-search-icon" />
            <input
              type="text"
              placeholder={activeTab === 'reviews' ? 'Search reviews...' : 'Search visitors...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Main Split Grid */}
        <div className="dash-main-grid">
          {/* Left Column: Add Form */}
          <div className="dash-panel dash-form-panel">
            {activeTab === 'reviews' ? (
              <>
                <div className="dash-panel-title">
                  <FiPlus /> Add &amp; Store Review
                </div>
                <p className="dash-panel-sub">
                  Visitors or admins can submit and permanently store a review here.
                </p>
                <form className="dash-form" onSubmit={handleAddReview}>
                  <div className="field">
                    <label htmlFor="rev-name">Your Name *</label>
                    <input
                      id="rev-name"
                      type="text"
                      placeholder="e.g. Aman Verma"
                      value={reviewForm.name}
                      onChange={(e) => setReviewForm((f) => ({ ...f, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="rev-role">Company / Instagram Handle</label>
                    <input
                      id="rev-role"
                      type="text"
                      placeholder="e.g. @brandname or Founder"
                      value={reviewForm.role}
                      onChange={(e) => setReviewForm((f) => ({ ...f, role: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label>Rating *</label>
                    <div className="star-picker" role="radiogroup" aria-label="Rating out of 5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={`star-btn ${reviewForm.rating >= star ? 'filled' : ''}`}
                          onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                          aria-label={`${star} star${star > 1 ? 's' : ''}`}
                        >
                          ★
                        </button>
                      ))}
                      <span className="star-picker-label">{reviewForm.rating} / 5</span>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="field">
                      <label htmlFor="rev-service">Service</label>
                      <select
                        id="rev-service"
                        value={reviewForm.service}
                        onChange={(e) => setReviewForm((f) => ({ ...f, service: e.target.value }))}
                      >
                        {SERVICES.map((s) => (
                          <option key={s.id} value={s.name}>{s.name}</option>
                        ))}
                        <option value="General">General</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="rev-source">Source</label>
                      <select
                        id="rev-source"
                        value={reviewForm.source}
                        onChange={(e) => setReviewForm((f) => ({ ...f, source: e.target.value }))}
                      >
                        <option value="Portfolio">Portfolio</option>
                        <option value="Instagram">Instagram</option>
                        <option value="WhatsApp">WhatsApp</option>
                        <option value="Manual Entry">Manual Entry</option>
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="rev-comment">Review / Feedback *</label>
                    <textarea
                      id="rev-comment"
                      placeholder="Share your experience with Kyron Productions..."
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                      required
                    />
                  </div>
                  <Magnetic>
                    <button type="submit" className="btn btn-primary dash-submit-btn">
                      Save Review <span className="btn-arrow">→</span>
                    </button>
                  </Magnetic>
                </form>
              </>
            ) : (
              <>
                <div className="dash-panel-title">
                  <FiPlus /> Add Visitor Data Manually
                </div>
                <p className="dash-panel-sub">
                  Record a manual visitor, walk-in lead, or portfolio check-in to store in the dashboard.
                </p>
                <form className="dash-form" onSubmit={handleAddVisit}>
                  <div className="field">
                    <label htmlFor="vis-name">Visitor Name *</label>
                    <input
                      id="vis-name"
                      type="text"
                      placeholder="e.g. Rahul Singh"
                      value={visitForm.name}
                      onChange={(e) => setVisitForm((f) => ({ ...f, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="vis-contact">Phone / Email / Instagram</label>
                    <input
                      id="vis-contact"
                      type="text"
                      placeholder="e.g. +91 98xxx or @handle"
                      value={visitForm.contact}
                      onChange={(e) => setVisitForm((f) => ({ ...f, contact: e.target.value }))}
                    />
                  </div>
                  <div className="form-row">
                    <div className="field">
                      <label htmlFor="vis-purpose">Visit Purpose / Interest</label>
                      <input
                        id="vis-purpose"
                        type="text"
                        placeholder="e.g. Reel Shoot, Branding"
                        value={visitForm.purpose}
                        onChange={(e) => setVisitForm((f) => ({ ...f, purpose: e.target.value }))}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="vis-source">Traffic Source</label>
                      <select
                        id="vis-source"
                        value={visitForm.source}
                        onChange={(e) => setVisitForm((f) => ({ ...f, source: e.target.value }))}
                      >
                        <option value="Direct Website">Direct Website</option>
                        <option value="Instagram Bio">Instagram Bio</option>
                        <option value="WhatsApp">WhatsApp</option>
                        <option value="Referral">Referral</option>
                        <option value="Walk-in / Offline">Walk-in / Offline</option>
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="vis-notes">Notes</label>
                    <textarea
                      id="vis-notes"
                      placeholder="Any follow-up details or feedback from this visit..."
                      value={visitForm.notes}
                      onChange={(e) => setVisitForm((f) => ({ ...f, notes: e.target.value }))}
                    />
                  </div>
                  <Magnetic>
                    <button type="submit" className="btn btn-primary dash-submit-btn">
                      Store Visitor Log <span className="btn-arrow">→</span>
                    </button>
                  </Magnetic>
                </form>
              </>
            )}
          </div>

          {/* Right Column: Stored Records List */}
          <div className="dash-panel dash-list-panel">
            <div className="dash-list-header">
              <div className="dash-panel-title">
                {activeTab === 'reviews' ? 'Stored Reviews' : 'Stored Visitor Records'}
              </div>
              {activeTab === 'reviews' ? (
                <div className="dash-mini-filters">
                  {['All', '5', '4', '3'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={`dash-chip ${ratingFilter === val ? 'active' : ''}`}
                      onClick={() => setRatingFilter(val)}
                    >
                      {val === 'All' ? 'All' : `${val} ★`}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="dash-mini-filters">
                  {['All', 'Manual', 'Auto'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={`dash-chip ${visitTypeFilter === val ? 'active' : ''}`}
                      onClick={() => setVisitTypeFilter(val)}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {activeTab === 'reviews' ? (
              <div className="dash-cards-list">
                <AnimatePresence mode="popLayout">
                  {filteredReviews.length === 0 ? (
                    <div className="dash-empty">No reviews match your filter yet. Add one on the left!</div>
                  ) : (
                    filteredReviews.map((rev) => (
                      <motion.article
                        key={rev.id}
                        layout
                        className="dash-record-card"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                      >
                        <div className="dash-record-top">
                          <div>
                            <h3 className="dash-record-name">{rev.name}</h3>
                            {rev.role && <span className="dash-record-sub">{rev.role}</span>}
                          </div>
                          <div className="dash-record-right">
                            <span className="dash-rating-badge" aria-label={`${rev.rating} out of 5 stars`}>
                              {'★'.repeat(Number(rev.rating) || 5)}
                              <span className="dash-rating-dim">{'★'.repeat(Math.max(0, 5 - (Number(rev.rating) || 5)))}</span>
                            </span>
                            <button
                              type="button"
                              className="dash-icon-btn danger"
                              onClick={() => handleDeleteReview(rev.id)}
                              aria-label={`Delete review by ${rev.name}`}
                              title="Delete review"
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </div>
                        <p className="dash-record-body">"{rev.comment}"</p>
                        <div className="dash-record-meta">
                          <span className="dash-tag">{rev.service}</span>
                          <span className="dash-tag muted">{rev.source}</span>
                          <span className="dash-date">{rev.date}</span>
                        </div>
                      </motion.article>
                    ))
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="dash-cards-list">
                <AnimatePresence mode="popLayout">
                  {filteredVisits.length === 0 ? (
                    <div className="dash-empty">No visitor records found.</div>
                  ) : (
                    filteredVisits.map((vis) => (
                      <motion.article
                        key={vis.id}
                        layout
                        className="dash-record-card"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                      >
                        <div className="dash-record-top">
                          <div>
                            <h3 className="dash-record-name">{vis.name}</h3>
                            {vis.contact && <span className="dash-record-sub">{vis.contact}</span>}
                          </div>
                          <div className="dash-record-right">
                            <span className={`dash-type-badge ${vis.type === 'Manual' ? 'manual' : 'auto'}`}>
                              {vis.type}
                            </span>
                            <button
                              type="button"
                              className="dash-icon-btn danger"
                              onClick={() => handleDeleteVisit(vis.id)}
                              aria-label={`Delete visit by ${vis.name}`}
                              title="Delete visit"
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </div>
                        {vis.purpose && <div className="dash-visit-purpose">{vis.purpose}</div>}
                        {vis.notes && <p className="dash-record-body">{vis.notes}</p>}
                        <div className="dash-record-meta">
                          <span className="dash-tag">{vis.source}</span>
                          <span className="dash-date">
                            <FiClock style={{ marginRight: 4, verticalAlign: '-2px' }} />
                            {formatDateTime(vis.visitedAt)}
                          </span>
                        </div>
                      </motion.article>
                    ))
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
