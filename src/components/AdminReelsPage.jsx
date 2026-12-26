import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiFilm,
  FiPlus,
  FiTrash2,
  FiArrowLeft,
  FiLock,
  FiUnlock,
  FiExternalLink,
  FiEye,
  FiEyeOff,
  FiUpload,
  FiCheck,
  FiBarChart2,
} from 'react-icons/fi'
import { PORTFOLIO, PORTFOLIO_CATEGORIES } from '../data'
import {
  getCustomReels,
  addCustomReel,
  updateCustomReel,
  deleteCustomReel,
  getAdminPasscode,
  isDirectVideoUrl,
} from '../utils/storage'
import { Magnetic } from './MotionPrimitives'

const AVAILABLE_CATEGORIES = PORTFOLIO_CATEGORIES.filter((c) => c !== 'All')

const INITIAL_FORM = {
  title: '',
  type: 'Reel',
  permalink: '',
  videoUrl: '',
  image: '',
  date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
  categories: ['Video Production', 'Social Media Creatives'],
  label: '',
  excerpt: '',
  showInPortfolio: true,
  showInInstagram: true,
}

export default function AdminReelsPage({ onNavigate }) {
  const [unlocked, setUnlocked] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.sessionStorage.getItem('kp_admin_unlocked') === '1'
  })
  const [passInput, setPassInput] = useState('')
  const [authError, setAuthError] = useState('')

  const [customReels, setCustomReels] = useState(() => getCustomReels())
  const [form, setForm] = useState(INITIAL_FORM)
  const [previewReel, setPreviewReel] = useState(null)
  const [toast, setToast] = useState('')
  const [uploadingThumb, setUploadingThumb] = useState(false)

  useEffect(() => {
    const sync = () => setCustomReels(getCustomReels())
    window.addEventListener('kp-storage-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('kp-storage-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const showToast = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__kpAdminToast)
    window.__kpAdminToast = window.setTimeout(() => setToast(''), 3200)
  }

  const handleLogin = (e) => {
    e.preventDefault()
    if (passInput.trim() === getAdminPasscode()) {
      window.sessionStorage.setItem('kp_admin_unlocked', '1')
      setUnlocked(true)
      setAuthError('')
      setPassInput('')
    } else {
      setAuthError('Incorrect passcode. Default passcode is admin123.')
    }
  }

  const handleLock = () => {
    window.sessionStorage.removeItem('kp_admin_unlocked')
    setUnlocked(false)
  }

  const toggleCategory = (cat) => {
    setForm((f) => {
      const exists = f.categories.includes(cat)
      const next = exists ? f.categories.filter((c) => c !== cat) : [...f.categories, cat]
      return { ...f, categories: next.length ? next : [cat] }
    })
  }

  const handleThumbUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2.5 * 1024 * 1024) {
      showToast('Please choose a thumbnail image smaller than 2.5 MB.')
      return
    }
    setUploadingThumb(true)
    const reader = new FileReader()
    reader.onload = () => {
      setForm((f) => ({ ...f, image: String(reader.result || '') }))
      setUploadingThumb(false)
      showToast('Thumbnail image attached.')
    }
    reader.onerror = () => {
      setUploadingThumb(false)
      showToast('Failed to read image file.')
    }
    reader.readAsDataURL(file)
  }

  const handleAddReel = (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      showToast('Please enter a reel title.')
      return
    }
    if (!form.permalink.trim() && !form.videoUrl.trim()) {
      showToast('Please provide an Instagram/Reel URL or a direct video URL.')
      return
    }

    const payload = {
      ...form,
      permalink: form.permalink.trim() || form.videoUrl.trim(),
    }
    const next = addCustomReel(payload)
    setCustomReels(next)
    setForm(INITIAL_FORM)
    showToast('Reel published and stored on the website!')
  }

  const handleTogglePortfolio = (reel) => {
    const next = updateCustomReel(reel.id, { showInPortfolio: !reel.showInPortfolio })
    setCustomReels(next)
    showToast(reel.showInPortfolio ? 'Hidden from Portfolio section.' : 'Visible in Portfolio section.')
  }

  const handleToggleInstagram = (reel) => {
    const next = updateCustomReel(reel.id, { showInInstagram: !reel.showInInstagram })
    setCustomReels(next)
    showToast(reel.showInInstagram ? 'Hidden from Instagram feed.' : 'Visible in Instagram feed.')
  }

  const handleDelete = (id) => {
    setCustomReels(deleteCustomReel(id))
    showToast('Reel removed from website.')
  }

  const liveCount = useMemo(
    () => customReels.filter((r) => r.showInPortfolio || r.showInInstagram).length,
    [customReels]
  )

  return (
    <section className="page-shell admin-page">
      <div className="container">
        <div className="page-topbar">
          <button type="button" className="btn btn-outline page-back-btn" onClick={() => onNavigate('home')}>
            <FiArrowLeft /> Back to Portfolio
          </button>
          <div className="page-topbar-actions">
            <button type="button" className="btn btn-outline" onClick={() => onNavigate('dashboard')}>
              <FiBarChart2 /> Visits &amp; Reviews
            </button>
            {unlocked && (
              <button type="button" className="btn btn-outline" onClick={handleLock}>
                <FiLock /> Lock Admin
              </button>
            )}
          </div>
        </div>

        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label">Admin Studio</div>
          <h1 className="section-heading">
            ADMIN <span className="accent">REELS MANAGER.</span>
          </h1>
          <p className="section-sub">
            Add new reels with links, direct video URLs, or custom thumbnails — stored instantly and synced live to the Portfolio &amp; Instagram sections.
          </p>
        </motion.div>

        {toast && (
          <div className="dash-toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}

        {!unlocked ? (
          <motion.div
            className="admin-gate-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="admin-gate-icon">
              <FiLock />
            </div>
            <h2>Admin Access Required</h2>
            <p>Enter the admin passcode to add, edit, or delete reels on the website.</p>
            <form className="admin-gate-form" onSubmit={handleLogin}>
              <div className="field">
                <label htmlFor="admin-pass">Passcode</label>
                <input
                  id="admin-pass"
                  type="password"
                  placeholder="Enter passcode (default: admin123)"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              {authError && <p className="form-status error">{authError}</p>}
              <button type="submit" className="btn btn-primary dash-submit-btn">
                <FiUnlock /> Unlock Admin Reels
              </button>
              <p className="admin-gate-hint">Default passcode: <code>admin123</code></p>
            </form>
          </motion.div>
        ) : (
          <>
            {/* Admin Summary Stats */}
            <div className="dash-stats-grid admin-stats-grid">
              <div className="dash-stat-card">
                <div className="dash-stat-head">
                  <span>Admin Added Reels</span>
                  <FiFilm className="dash-stat-icon" />
                </div>
                <div className="dash-stat-value">{customReels.length}</div>
                <div className="dash-stat-meta">{liveCount} live on website</div>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-head">
                  <span>Default Portfolio Reels</span>
                  <FiCheck className="dash-stat-icon" />
                </div>
                <div className="dash-stat-value">{PORTFOLIO.length}</div>
                <div className="dash-stat-meta">Built-in showcase items</div>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-head">
                  <span>Total Published Items</span>
                  <FiExternalLink className="dash-stat-icon" />
                </div>
                <div className="dash-stat-value">
                  {PORTFOLIO.length + customReels.filter((r) => r.showInPortfolio).length}
                </div>
                <div className="dash-stat-meta">Visible in Work section</div>
              </div>
            </div>

            <div className="dash-main-grid">
              {/* Add Reel Form */}
              <div className="dash-panel dash-form-panel">
                <div className="dash-panel-title">
                  <FiPlus /> Add New Reel to Website
                </div>
                <p className="dash-panel-sub">
                  Publish a reel immediately to your Portfolio Work grid and Instagram Feed.
                </p>

                <form className="dash-form" onSubmit={handleAddReel}>
                  <div className="field">
                    <label htmlFor="reel-title">Reel Title *</label>
                    <input
                      id="reel-title"
                      type="text"
                      placeholder="e.g. SUMMER BRAND CAMPAIGN REEL"
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="field">
                      <label htmlFor="reel-type">Format</label>
                      <select
                        id="reel-type"
                        value={form.type}
                        onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                      >
                        <option value="Reel">Reel</option>
                        <option value="Short">YouTube Short</option>
                        <option value="Promo">Promo Video</option>
                        <option value="BTS">BTS Reel</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="reel-date">Date Label</label>
                      <input
                        id="reel-date"
                        type="text"
                        placeholder="e.g. Dec 2026"
                        value={form.date}
                        onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="reel-url">Instagram / Reel Link *</label>
                    <input
                      id="reel-url"
                      type="url"
                      placeholder="https://www.instagram.com/kyron.productions/reel/..."
                      value={form.permalink}
                      onChange={(e) => setForm((f) => ({ ...f, permalink: e.target.value }))}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="reel-video-url">Direct Video URL (Optional .mp4 / .webm for inline playback)</label>
                    <input
                      id="reel-video-url"
                      type="url"
                      placeholder="https://example.com/reel.mp4"
                      value={form.videoUrl}
                      onChange={(e) => setForm((f) => ({ ...f, videoUrl: e.target.value }))}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="reel-thumb">Thumbnail Image URL or Upload</label>
                    <div className="thumb-input-row">
                      <input
                        id="reel-thumb"
                        type="text"
                        placeholder="https://images.unsplash.com/... (optional)"
                        value={form.image}
                        onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                      />
                      <label className="thumb-upload-btn" title="Upload thumbnail image">
                        <FiUpload /> {uploadingThumb ? '...' : 'Upload'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleThumbUpload}
                          hidden
                        />
                      </label>
                    </div>
                    {form.image && (
                      <div className="thumb-preview-strip">
                        <img src={form.image} alt="Thumbnail preview" />
                        <button
                          type="button"
                          className="dash-chip"
                          onClick={() => setForm((f) => ({ ...f, image: '' }))}
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="field">
                    <label>Categories</label>
                    <div className="cat-pill-group">
                      {AVAILABLE_CATEGORIES.map((cat) => {
                        const active = form.categories.includes(cat)
                        return (
                          <button
                            key={cat}
                            type="button"
                            className={`dash-chip ${active ? 'active' : ''}`}
                            onClick={() => toggleCategory(cat)}
                          >
                            {cat}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="reel-excerpt">Caption / Description</label>
                    <textarea
                      id="reel-excerpt"
                      placeholder="Short story or campaign note for this reel..."
                      value={form.excerpt}
                      onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                    />
                  </div>

                  <div className="admin-toggle-row">
                    <label className="admin-checkbox">
                      <input
                        type="checkbox"
                        checked={form.showInPortfolio}
                        onChange={(e) => setForm((f) => ({ ...f, showInPortfolio: e.target.checked }))}
                      />
                      <span>Show in Portfolio Work</span>
                    </label>
                    <label className="admin-checkbox">
                      <input
                        type="checkbox"
                        checked={form.showInInstagram}
                        onChange={(e) => setForm((f) => ({ ...f, showInInstagram: e.target.checked }))}
                      />
                      <span>Show in Instagram Feed</span>
                    </label>
                  </div>

                  <Magnetic>
                    <button type="submit" className="btn btn-primary dash-submit-btn">
                      Publish &amp; Store Reel <span className="btn-arrow">→</span>
                    </button>
                  </Magnetic>
                </form>
              </div>

              {/* Stored Reels List */}
              <div className="dash-panel dash-list-panel">
                <div className="dash-list-header">
                  <div className="dash-panel-title">Stored Custom Reels ({customReels.length})</div>
                  <button
                    type="button"
                    className="dash-chip active"
                    onClick={() => onNavigate('home', '#work')}
                  >
                    View Live on Site ↗
                  </button>
                </div>

                {customReels.length === 0 ? (
                  <div className="dash-empty">
                    No custom reels added yet. Use the form on the left to add your first reel — it will appear on the website immediately!
                  </div>
                ) : (
                  <div className="admin-reels-list">
                    <AnimatePresence mode="popLayout">
                      {customReels.map((reel) => (
                        <motion.article
                          key={reel.id}
                          layout
                          className="admin-reel-item"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                        >
                          <div className="admin-reel-thumb" onClick={() => setPreviewReel(reel)}>
                            <img src={reel.image} alt={reel.title} />
                            <span className="admin-reel-badge">{reel.type}</span>
                          </div>
                          <div className="admin-reel-body">
                            <div className="admin-reel-top">
                              <div>
                                <h3>{reel.title}</h3>
                                <span className="dash-record-sub">
                                  {reel.date} • {reel.categories.join(' / ')}
                                </span>
                              </div>
                              <div className="admin-reel-actions">
                                <button
                                  type="button"
                                  className="dash-icon-btn"
                                  onClick={() => setPreviewReel(reel)}
                                  title="Preview reel"
                                  aria-label={`Preview ${reel.title}`}
                                >
                                  <FiEye />
                                </button>
                                <a
                                  className="dash-icon-btn"
                                  href={reel.permalink}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  title="Open link"
                                  aria-label={`Open ${reel.title}`}
                                >
                                  <FiExternalLink />
                                </a>
                                <button
                                  type="button"
                                  className="dash-icon-btn danger"
                                  onClick={() => handleDelete(reel.id)}
                                  title="Delete reel"
                                  aria-label={`Delete ${reel.title}`}
                                >
                                  <FiTrash2 />
                                </button>
                              </div>
                            </div>
                            <p className="dash-record-body">{reel.excerpt}</p>
                            <div className="admin-reel-toggles">
                              <button
                                type="button"
                                className={`dash-chip ${reel.showInPortfolio ? 'active' : ''}`}
                                onClick={() => handleTogglePortfolio(reel)}
                              >
                                {reel.showInPortfolio ? <FiEye /> : <FiEyeOff />} Portfolio
                              </button>
                              <button
                                type="button"
                                className={`dash-chip ${reel.showInInstagram ? 'active' : ''}`}
                                onClick={() => handleToggleInstagram(reel)}
                              >
                                {reel.showInInstagram ? <FiEye /> : <FiEyeOff />} Instagram Feed
                              </button>
                            </div>
                          </div>
                        </motion.article>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Reel Preview Modal */}
      <AnimatePresence>
        {previewReel && (
          <motion.div
            className="project-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={previewReel.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewReel(null)}
          >
            <motion.div
              className="project-modal"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="project-modal-close"
                onClick={() => setPreviewReel(null)}
                aria-label="Close preview"
              >
                ✕
              </button>
              <div className="project-modal-media">
                {isDirectVideoUrl(previewReel.videoUrl || previewReel.permalink) ? (
                  <video
                    src={previewReel.videoUrl || previewReel.permalink}
                    poster={previewReel.image}
                    controls
                    playsInline
                    className="reel-modal-video"
                  />
                ) : (
                  <img src={previewReel.image} alt={previewReel.title} />
                )}
              </div>
              <div className="project-modal-body">
                <div className="project-modal-meta">
                  <span className="project-type">{previewReel.type}</span>
                  <span className="project-date">{previewReel.date}</span>
                </div>
                <h3>{previewReel.title}</h3>
                <p>{previewReel.excerpt}</p>
                <div className="project-modal-actions">
                  <a
                    className="btn btn-primary"
                    href={previewReel.permalink}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Open Reel Link <span className="btn-arrow">→</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
