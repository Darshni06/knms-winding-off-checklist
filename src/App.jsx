import { useState } from 'react'
import { useAuth } from './contexts/AuthContext'
import { Sidebar, ConfigMissingScreen } from './components/UI'
import { configMissing } from './firebase/config'

import LoginPage      from './pages/LoginPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import TeachersPage   from './pages/admin/TeachersPage'
import ChecklistPage  from './pages/shared/ChecklistPage'
import ReportsPage    from './pages/shared/ReportsPage'
import MyClassPage    from './pages/teacher/MyClassPage'

function AppLayout({ children, screen, onNav }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar active={screen} onNav={id => onNav(id)} />
      <div className="main">{children}</div>
    </div>
  )
}

function AdminApp() {
  const [nav, setNav] = useState({ screen: 'dashboard', params: null, key: 0 })
  const go = (screen, params = null) => setNav(n => ({ screen, params, key: n.key + 1 }))
  const screens = {
    dashboard: <AdminDashboard onNav={go} />,
    checklist: <ChecklistPage role="admin" initial={nav.params} />,
    teachers:  <TeachersPage />,
    reports:   <ReportsPage role="admin" />,
  }
  return (
    <AppLayout screen={nav.screen} onNav={go}>
      <div key={`${nav.screen}-${nav.key}`}>{screens[nav.screen]}</div>
    </AppLayout>
  )
}

function TeacherApp() {
  const [nav, setNav] = useState({ screen: 'myclass', params: null, key: 0 })
  const go = (screen, params = null) => setNav(n => ({ screen, params, key: n.key + 1 }))
  const screens = {
    myclass:   <MyClassPage onNav={go} />,
    checklist: <ChecklistPage role="teacher" initial={nav.params} />,
    reports:   <ReportsPage role="teacher" />,
  }
  return (
    <AppLayout screen={nav.screen} onNav={go}>
      <div key={`${nav.screen}-${nav.key}`}>{screens[nav.screen]}</div>
    </AppLayout>
  )
}

export default function App() {
  const { user, profile, loading } = useAuth()

  if (configMissing) return <ConfigMissingScreen />

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <img src="/logo.jpeg" alt="Kamala Niketan" style={{ width: 64, height: 64, borderRadius: 14, objectFit: 'cover', marginBottom: 16 }} />
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      </div>
    )
  }

  if (!user || !profile) return <LoginPage />
  if (profile.role === 'admin')   return <AdminApp />
  if (profile.role === 'teacher') return <TeacherApp />
  return <LoginPage />
}
