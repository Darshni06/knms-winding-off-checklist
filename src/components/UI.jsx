import { useAuth } from '../contexts/AuthContext'
import { logoutUser } from '../firebase/services'
import { RATINGS } from '../data/checklist'

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const ADMIN_NAV = [
  { id: 'dashboard', icon: '⊞',  label: 'Dashboard' },
  { id: 'checklist', icon: '✅', label: 'Checklist' },
  { id: 'teachers',  icon: '👤', label: 'Teachers'  },
  { id: 'reports',   icon: '📊', label: 'Reports'   },
]
const TEACHER_NAV = [
  { id: 'myclass',   icon: '⊞',  label: 'My Class'  },
  { id: 'checklist', icon: '✅', label: 'Checklist' },
  { id: 'reports',   icon: '📊', label: 'Reports'   },
]

export function Sidebar({ active, onNav }) {
  const { profile } = useAuth()
  const role = profile?.role || 'teacher'
  const nav  = role === 'admin' ? ADMIN_NAV : TEACHER_NAV

  return (
    <div className="sidebar">
      <div style={{ padding: '24px 20px 16px', borderBottom: '1px solid rgba(255,255,255,.18)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src="/logo.jpeg" alt="Kamala Niketan" style={{ width: 38, height: 38, borderRadius: 10, objectFit: 'cover' }} />
          <div>
            <div style={{ fontFamily: 'Playfair Display', fontSize: 13, fontWeight: 700, color: 'white', lineHeight: 1.2 }} className="brand-text">Kamala</div>
            <div style={{ fontFamily: 'Playfair Display', fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,.8)', lineHeight: 1.2 }} className="brand-text">Niketan</div>
          </div>
        </div>
        <div style={{ marginTop: 10, fontSize: 11, fontWeight: 700, letterSpacing: 1, color: 'rgba(255,255,255,.6)', textTransform: 'uppercase' }} className="nav-label">
          {role === 'admin' ? 'Administrator' : 'Teacher'}
        </div>
      </div>

      <nav style={{ flex: 1, padding: '10px 0' }}>
        {nav.map(item => (
          <div key={item.id}
            className={`nav-item ${active === item.id ? 'active' : ''}`}
            onClick={() => onNav(item.id)}>
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </div>
        ))}
      </nav>

      <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,.18)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: 'white', fontWeight: 700, flexShrink: 0 }}>
            {(profile?.name || 'U')[0].toUpperCase()}
          </div>
          <div className="user-info">
            <div style={{ fontSize: 13, fontWeight: 600, color: 'white', maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profile?.name || 'User'}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,.7)' }}>{role === 'admin' ? 'Admin' : profile?.classId}</div>
          </div>
        </div>
        <button onClick={() => logoutUser()}
          style={{ width: '100%', background: 'rgba(255,255,255,.14)', border: 'none', borderRadius: 8, padding: '7px', fontSize: 12, color: 'rgba(255,255,255,.9)', cursor: 'pointer', transition: 'all .18s' }}
          onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,255,255,.26)')}
          onMouseOut={e  => (e.currentTarget.style.background = 'rgba(255,255,255,.14)')}>
          Sign out
        </button>
      </div>
    </div>
  )
}

// ─── Small pieces ─────────────────────────────────────────────────────────────
export function Spinner({ size = 36, center = false }) {
  const el = <div className="spinner" style={{ width: size, height: size }} />
  if (center) return <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>{el}</div>
  return el
}

export function PageHeader({ role, title, subtitle, action }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div className="screen-label no-print">{role === 'admin' ? 'Admin View' : 'Teacher View'}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontFamily: 'Playfair Display', fontSize: 26, fontWeight: 700, color: 'var(--ink)' }}>{title}</div>
          {subtitle && <div style={{ fontSize: 14, color: 'var(--moss)', marginTop: 4, maxWidth: 760, lineHeight: 1.5 }}>{subtitle}</div>}
        </div>
        {action}
      </div>
    </div>
  )
}

export function EmptyState({ icon = '📭', message, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--moss)' }}>
      <div style={{ fontSize: 44, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 15, marginBottom: action ? 20 : 0 }}>{message}</div>
      {action}
    </div>
  )
}

export function ConfirmDialog({ message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div style={{ background: 'var(--pearl)', borderRadius: 16, padding: 28, width: 380, boxShadow: '0 20px 60px rgba(31,43,33,.28)', animation: 'slideUp .2s ease' }}
        onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 15, color: 'var(--ink)', textAlign: 'center', marginBottom: 24, lineHeight: 1.5 }}>{message}</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-ghost" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>
          <button className="btn-primary" style={{ flex: 1 }} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}

export function StatCard({ label, value, sub, accent }) {
  return (
    <div className="glass" style={{ borderRadius: 16, padding: '18px 20px' }}>
      <div className="form-label" style={{ marginBottom: 8 }}>{label}</div>
      <div style={{ fontFamily: 'Playfair Display', fontSize: 30, fontWeight: 700, color: accent || 'var(--deep)', lineHeight: 1.1 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--moss)', marginTop: 6 }}>{sub}</div>}
    </div>
  )
}

export function RatingBadge({ rating }) {
  if (!rating) return <span className="badge badge-pending">Not rated</span>
  return <span className={`badge badge-${rating}`}>{rating}/3 · {RATINGS[rating].label}</span>
}

export function StatusBadge({ status }) {
  if (status === 'submitted') return <span className="badge badge-3">Submitted</span>
  if (status === 'draft')     return <span className="badge badge-draft">Draft</span>
  return <span className="badge badge-pending">Pending</span>
}

export function ChartCard({ title, subtitle, children }) {
  return (
    <div className="glass" style={{ borderRadius: 16, padding: 20 }}>
      <div style={{ fontFamily: 'Playfair Display', fontSize: 16, fontWeight: 600, color: 'var(--ink)' }}>{title}</div>
      {subtitle && <div style={{ fontSize: 12, color: 'var(--moss)', marginTop: 2, marginBottom: 6 }}>{subtitle}</div>}
      <div style={{ marginTop: 10 }}>{children}</div>
    </div>
  )
}

export function ConfigMissingScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="glass" style={{ borderRadius: 20, padding: 32, maxWidth: 520 }}>
        <div style={{ fontFamily: 'Playfair Display', fontSize: 22, fontWeight: 700, marginBottom: 10 }}>Firebase is not connected yet</div>
        <p style={{ fontSize: 14, color: 'var(--moss)', lineHeight: 1.6 }}>
          The six <code>VITE_FIREBASE_*</code> settings are missing. Locally, run <code>npm run setup:env</code> and paste your Firebase config.
          On Vercel, add the same six variables under Settings → Environment Variables, then redeploy.
        </p>
      </div>
    </div>
  )
}
