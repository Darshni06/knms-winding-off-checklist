import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { getSubmissionsByClass } from '../../firebase/services'
import { PageHeader, Spinner, StatCard, StatusBadge, RatingBadge, EmptyState } from '../../components/UI'
import SubmissionView from '../../components/SubmissionView'
import { avg, round1, band } from '../../utils/scoring'
import { todayStr, fmtDate, fmtDay, presetRange } from '../../utils/dates'

export default function MyClassPage({ onNav }) {
  const { profile } = useAuth()
  const [subs, setSubs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [view, setView] = useState(null)
  const today = todayStr()

  useEffect(() => {
    getSubmissionsByClass(profile.classId)
      .then(setSubs)
      .catch(() => setError('Could not load your class. Check your internet connection and try again.'))
      .finally(() => setLoading(false))
  }, [profile.classId])

  const todaySub  = subs.find(s => s.date === today)
  const from30    = presetRange('30d').from
  const last30    = useMemo(() => subs.filter(s => s.status === 'submitted' && s.date >= from30), [subs, from30])
  const recent    = subs.slice(0, 7)
  const rated     = last30.filter(s => s.rating)

  if (loading) return <Spinner center />

  const cta = !todaySub ? "Start today's checklist" : todaySub.status === 'draft' ? 'Continue draft' : 'View today’s checklist'

  return (
    <div>
      <PageHeader role="teacher" title={`Hello, ${profile.name.split(' ')[0]}`} subtitle={`Class ${profile.classId} · ${fmtDay(today)}`} />
      {error && <div className="error-box" style={{ marginBottom: 14 }}>{error}</div>}

      <div className="glass" style={{ borderRadius: 18, padding: 24, marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div className="form-label">Today’s winding-off checklist</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
            <StatusBadge status={todaySub?.status} />
            {todaySub?.status === 'submitted' && <RatingBadge rating={todaySub.rating} />}
            {todaySub && <span style={{ fontSize: 13, color: 'var(--moss)' }}>{todaySub.status === 'submitted' ? `Score ${todaySub.scorePct}%` : `${todaySub.answered || 0} of 36 ticked`}</span>}
          </div>
        </div>
        <button className="btn-primary" style={{ padding: '12px 26px', fontSize: 15 }} onClick={() => onNav('checklist', { classId: profile.classId, date: today })}>{cta}</button>
      </div>

      <div className="stat-grid">
        <StatCard label="Submitted, last 30 days" value={last30.length} />
        <StatCard label="Average score" value={last30.length ? `${round1(avg(last30.map(s => s.scorePct ?? 0)))}%` : '—'} />
        <StatCard label="Average rating" value={rated.length ? `${round1(avg(rated.map(s => s.rating)))} / 3` : '—'} />
      </div>

      <div style={{ fontFamily: 'Playfair Display', fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Recent checklists</div>
      {!recent.length ? <EmptyState icon="📋" message="No checklists yet. Your first one will show up here." /> : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Status</th><th className="num">Score</th><th>Final rating</th><th></th></tr></thead>
            <tbody>
              {recent.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{fmtDate(s.date)}</td>
                  <td><StatusBadge status={s.status} /></td>
                  <td className="num">{s.status === 'submitted'
                    ? <span className="heat-cell" style={{ background: band(s.scorePct ?? 0).bg, color: band(s.scorePct ?? 0).fg, display: 'inline-block' }}>{s.scorePct ?? 0}%</span> : '—'}</td>
                  <td><RatingBadge rating={s.rating} /></td>
                  <td>{s.status === 'submitted'
                    ? <button className="btn-ghost btn-small" onClick={() => setView(s)}>View</button>
                    : <button className="btn-ghost btn-small" onClick={() => onNav('checklist', { classId: s.classId, date: s.date })}>Continue</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {view && <SubmissionView sub={view} onClose={() => setView(null)} />}
    </div>
  )
}
