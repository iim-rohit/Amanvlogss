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
  FiKey,
  FiShield,
} from 'react-icons/fi'
import { PORTFOLIO, PORTFOLIO_CATEGORIES } from '../data'
import {
  getCustomReels,
  addCustomReel,
  updateCustomReel,
  deleteCustomReel,
  isAdminSessionValid,
  authenticateAdmin,
  logoutAdmin,
  changeAdminPassword,
  isDefaultAdminPassword,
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
  const [unlocked, setUnlocked] = useState(() => isAdminSessionValid())
  const [usingDefaultPass, setUsingDefaultPass] = useState(() => isDefaultAdminPassword())
  const [passInput, setPassInput] = useState('')
  const [showLoginPass, setShowLoginPass] = useState(false)
  const [authError, setAuthError] = useState('')

  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPasswordFields, setShowPasswordFields] = useState({
    current: false,
    next: false,
    confirm: false,
  })
  const [passwordError, setPasswordError] = useState('')

  const [customReels, setCustomReels] = useState(() => getCustomReels())
  const [form, setForm] = useState(INITIAL_FORM)
  const [previewReel, setPreviewReel] = useState(null)
  const [toast, setToast] = useState('')
  const [uploadingThumb, setUploadingThumb] = useState(false)

  useEffect(() => {
    const sync = () => {
      setCustomReels(getCustomReels())
      setUsingDefaultPass(isDefaultAdminPassword())
      const valid = isAdminSessionValid()
      setUnlocked(valid)
      if (!valid) setShowPasswordModal(false)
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
    window.clearTimeout(window.__kpAdminToast)
    window.__kpAdminToast = window.setTimeout(() => setToast(''), 3200)
  }

  const handleLogin = (e) => {
    e.preventDefault()
    if (authenticateAdmin(passInput)) {
      setUnlocked(true)
      setUsingDefaultPass(isDefaultAdminPassword())
      setAuthError('')
      setPassInput('')
      setShowLoginPass(false)
    } else {
      setAuthError('Incorrect password. Access is restricted to admin only.')
    }
  }

  const handleLock = () => {
    logoutAdmin()
    setUnlocked(false)
    setShowPasswordModal(false)
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordError('')
  }

  const openPasswordModal = () => {
    if (!isAdminSessionValid()) {
      setUnlocked(false)
      return
    }
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setShowPasswordFields({ current: false, next: false, confirm: false })
    setPasswordError('')
    setShowPasswordModal(true)
  }

  const closePasswordModal = () => {
    setShowPasswordModal(false)
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordError('')
  }

  const handlePasswordChange = (e) => {
    e.preventDefault()
    if (!isAdminSessionValid()) {
      setUnlocked(false)
      setShowPasswordModal(false)
      return
    }
    if (passwordForm.newPassword.trim() !== passwordForm.confirmPassword.trim()) {
      setPasswordError('New password and confirm password do not match.')
      return
    }

    const result = changeAdminPassword(passwordForm.currentPassword, passwordForm.newPassword)
    if (!result.ok) {
      setPasswordError(result.error)
      return
    }

    setUsingDefaultPass(false)
    closePasswordModal()
    showToast('Admin password updated successfully.')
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
              <>
                <button type="button" className="btn btn-outline" onClick={openPasswordModal}>
                  <FiKey /> Change Password
                </button>
                <button type="button" className="btn btn-outline" onClick={handleLock}>
                  <FiLock /> Lock Admin
                </button>
              </>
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
            <p>Enter the admin password to manage reels and admin security settings.</p>
            <form className="admin-gate-form" onSubmit={handleLogin}>
              <div className="field">
                <label htmlFor="admin-pass">Admin Password</label>
                <div className="admin-pass-input-wrap">
                  <input
                    id="admin-pass"
                    type={showLoginPass ? 'text' : 'password'}
                    placeholder="Enter admin password"
                    value={passInput}
                    onChange={(e) => setPassInput(e.target.value)}
                    autoComplete="current-password"
                    autoFocus
                    required
                  />
                  <button
                    type="button"
                    className="admin-pass-toggle"
                    onClick={() => setShowLoginPass((prev) => !prev)}
                    aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPass ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>
              {authError && <p className="form-status error">{authError}</p>}
              <button type="submit" className="btn btn-primary dash-submit-btn">
                <FiUnlock /> Unlock Admin Panel
              </button>
              <p className="admin-gate-hint">
                <FiShield style={{ verticalAlign: '-2px', marginRight: 5 }} />
                Protected area — admin authentication required.
              </p>
            </form>
          </motion.div>
        ) : (
          <>
            {usingDefaultPass && (
              <div className="admin-security-banner" role="status">
                <div className="admin-security-banner-text">
                  <FiShield />
                  <span>You are using the default admin password. Change it now to keep admin access private.</span>
                </div>
                <button type="button" className="btn btn-outline" onClick={openPasswordModal}>
                  <FiKey /> Change Password
                </button>
              </div>
            )}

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

      {/* Admin-Only Change Password Modal */}
      <AnimatePresence>
        {unlocked && showPasswordModal && (
          <motion.div
            className="project-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Change Admin Password"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePasswordModal}
          >
            <motion.div
              className="admin-password-modal"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="project-modal-close"
                onClick={closePasswordModal}
                aria-label="Close change password dialog"
              >
                ✕
              </button>

              <div className="admin-gate-icon">
                <FiKey />
              </div>
              <h2>Change Admin Password</h2>
              <p>
                Only an authenticated admin can update this password. Verify your current password to set a new one.
              </p>

              <form className="admin-gate-form" onSubmit={handlePasswordChange}>
                <div className="field">
                  <label htmlFor="current-admin-pass">Current Password *</label>
                  <div className="admin-pass-input-wrap">
                    <input
                      id="current-admin-pass"
                      type={showPasswordFields.current ? 'text' : 'password'}
                      placeholder="Enter current admin password"
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm((f) => ({ ...f, currentPassword: e.target.value }))
                      }
                      autoComplete="current-password"
                      autoFocus
                      required
                    />
                    <button
                      type="button"
                      className="admin-pass-toggle"
                      onClick={() =>
                        setShowPasswordFields((s) => ({ ...s, current: !s.current }))
                      }
                      aria-label={showPasswordFields.current ? 'Hide current password' : 'Show current password'}
                    >
                      {showPasswordFields.current ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="new-admin-pass">New Password * (min 6 characters)</label>
                  <div className="admin-pass-input-wrap">
                    <input
                      id="new-admin-pass"
                      type={showPasswordFields.next ? 'text' : 'password'}
                      placeholder="Enter new password"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm((f) => ({ ...f, newPassword: e.target.value }))
                      }
                      autoComplete="new-password"
                      minLength={6}
                      required
                    />
                    <button
                      type="button"
                      className="admin-pass-toggle"
                      onClick={() =>
                        setShowPasswordFields((s) => ({ ...s, next: !s.next }))
                      }
                      aria-label={showPasswordFields.next ? 'Hide new password' : 'Show new password'}
                    >
                      {showPasswordFields.next ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="confirm-admin-pass">Confirm New Password *</label>
                  <div className="admin-pass-input-wrap">
                    <input
                      id="confirm-admin-pass"
                      type={showPasswordFields.confirm ? 'text' : 'password'}
                      placeholder="Re-enter new password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm((f) => ({ ...f, confirmPassword: e.target.value }))
                      }
                      autoComplete="new-password"
                      minLength={6}
                      required
                    />
                    <button
                      type="button"
                      className="admin-pass-toggle"
                      onClick={() =>
                        setShowPasswordFields((s) => ({ ...s, confirm: !s.confirm }))
                      }
                      aria-label={showPasswordFields.confirm ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showPasswordFields.confirm ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>

                {passwordError && <p className="form-status error">{passwordError}</p>}

                <div className="admin-modal-actions">
                  <button type="button" className="btn btn-outline" onClick={closePasswordModal}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <FiCheck /> Update Password
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
