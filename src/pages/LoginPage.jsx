import { useState } from 'react'
import { loginUser, setLoginIntent, resetPassword } from '../firebase/services'
import { useAuth } from '../contexts/AuthContext'

export default function LoginPage() {
  const { authError, clearAuthError } = useAuth()
  const [role,    setRole]    = useState('teacher')
  const [email,   setEmail]   = useState('')
  const [pass,    setPass]    = useState('')
  const [error,   setError]   = useState('')
  const [info,    setInfo]    = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!email || !pass) { setError('Please enter your email and password.'); return }
    setLoading(true); setError(''); setInfo(''); clearAuthError()
    setLoginIntent(role)
    try {
      await loginUser(email.trim(), pass)
    } catch (err) {
      setLoginIntent(null)
      const bad = ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email']
      setError(bad.includes(err.code) ? 'Incorrect email or password.'
        : err.code === 'auth/user-disabled' ? 'This account has been deactivated. Please contact the administrator.'
        : err.code === 'auth/too-many-requests' ? 'Too many attempts. Please wait a few minutes and try again.'
        : err.code === 'auth/network-request-failed' ? 'No internet connection. Please try again.'
        : 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleForgot = async () => {
    if (!email.trim()) { setError('Type your email above first, then tap "Forgot password?".'); return }
    setError(''); setInfo('')
    try {
      await resetPassword(email.trim())
      setInfo('If this email has an account, a password reset link has been sent.')
    } catch {
      setInfo('If this email has an account, a password reset link has been sent.')
    }
  }

  const shownError = error || authError

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #E4ECE5 0%, #F3F6F3 55%, #DDE7DE 100%)',
      backgroundImage: 'radial-gradient(circle at 72% 18%, rgba(135,155,134,.28) 0%, transparent 50%), radial-gradient(circle at 18% 82%, rgba(78,107,83,.16) 0%, transparent 50%)',
      padding: 16,
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img src="/logo.jpeg" alt="Kamala Niketan"
            style={{ width: 72, height: 72, borderRadius: 16, objectFit: 'cover', marginBottom: 12, boxShadow: '0 6px 18px rgba(56,80,62,.25)' }}
            onError={e => { e.target.style.display = 'none' }} />
          <div style={{ fontFamily: 'Playfair Display', fontSize: 28, fontWeight: 700, color: 'var(--ink)' }}>Kamala Niketan</div>
          <div style={{ fontSize: 14, color: 'var(--moss)', marginTop: 4 }}>Classroom Winding-Off Checklist</div>
        </div>

        <div className="glass" style={{ borderRadius: 20, padding: 36 }}>
          <div style={{ fontFamily: 'Playfair Display', fontSize: 20, fontWeight: 600, color: 'var(--ink)', marginBottom: 20 }}>Sign in</div>

          <div style={{ marginBottom: 20 }}>
            <label className="form-label">I am a</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['teacher', 'admin'].map(r => (
                <div key={r} onClick={() => setRole(r)}
                  style={{
                    flex: 1, padding: '11px', borderRadius: 10, cursor: 'pointer', textAlign: 'center',
                    border: `2px solid ${role === r ? 'var(--deep)' : 'rgba(135,155,134,.6)'}`,
                    background: role === r ? 'rgba(78,107,83,.14)' : 'var(--pearl)',
                    color: role === r ? 'var(--deep)' : 'var(--moss)',
                    fontWeight: 600, fontSize: 14, transition: 'all .18s',
                  }}>
                  {r === 'teacher' ? '👤 Teacher' : '🔑 Admin'}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label className="form-label" htmlFor="email">Email</label>
              <input id="email" className="form-input" type="email" autoComplete="username" placeholder="Your email address"
                value={email} onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()} />
            </div>
            <div>
              <label className="form-label" htmlFor="password">Password</label>
              <input id="password" className="form-input" type="password" autoComplete="current-password" placeholder="Your password"
                value={pass} onChange={e => setPass(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()} />
            </div>
            {shownError && <div className="error-box" role="alert">{shownError}</div>}
            {info && <div className="success-box">{info}</div>}
            <button className="btn-primary" style={{ width: '100%', padding: 13, marginTop: 4, fontSize: 15 }}
              onClick={handleLogin} disabled={loading}>
              {loading ? 'Signing in…' : `Sign In as ${role === 'teacher' ? 'Teacher' : 'Admin'}`}
            </button>
          </div>
          <div style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--moss)' }}>
            <button onClick={handleForgot}
              style={{ background: 'none', border: 'none', color: 'var(--deep)', fontSize: 12, fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}>
              Forgot password?
            </button>
            <div style={{ marginTop: 6 }}>Or contact your administrator.</div>
          </div>
        </div>
      </div>
    </div>
  )
}
