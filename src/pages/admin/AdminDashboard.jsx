import { useEffect, useMemo, useState } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { getStaff, getSubmissionsByRange } from '../../firebase/services'
import { PageHeader, Spinner, StatCard, StatusBadge, ChartCard, RatingBadge } from '../../components/UI'
import { CLASSES } from '../../data/checklist'
import { avg, round1, band } from '../../utils/scoring'
import { todayStr, presetRange, fmtShort, fmtDay } from '../../utils/dates'

export default function AdminDashboard({ onNav }) {
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [staff,   setStaff]   = useState([])
  const [subs,    setSubs]    = useState([])
  const today = todayStr()

  useEffect(() => {
    const { from, to } = presetRange('7d')
    Promise.all([getStaff(), getSubmissionsByRange(from, to)])
      .then(([st, sb]) => { setStaff(st); setSubs(sb) })
      .catch(() => setError('Could not load the dashboard. Check your internet connection and try again.'))
      .finally(() => setLoading(false))
  }, [])

  const teacherOf = cls => staff.find(s => s.role === 'teacher' && s.classId === cls && s.active !== false)
  const todayMap  = useMemo(() => Object.fromEntries(subs.filter(s => s.date === today).map(s => [s.classId, s])), [subs, today])

  const submittedToday = Object.values(todayMap).filter(s => s.status === 'submitted')
  const draftsToday    = Object.values(todayMap).filter(s => s.status === 'draft')
  const attention = submittedToday.filter(s => s.rating === 1 || (s.scorePct ?? 0) < 50)

  const daily = useMemo(() => {
    const days = {}
    subs.filter(s => s.status === 'submitted').forEach(s => { (days[s.date] ||= []).push(s.scorePct ?? 0) })
    return Object.keys(days).sort().map(d => ({ date: fmtShort(d), score: round1(avg(days[d])), count: days[d].length }))
  }, [subs])

  if (loading) return <Spinner center />

  return (
    <div>
      <PageHeader role="admin" title="Dashboard" subtitle={`Today · ${fmtDay(today)}`} />
      {error && <div className="error-box" style={{ marginBottom: 14 }}>{error}</div>}

      <div className="stat-grid">
        <StatCard label="Submitted today" value={`${submittedToday.length} / ${CLASSES.length}`} sub={draftsToday.length ? `${draftsToday.length} still in draft` : 'classes'} />
        <StatCard label="Average score today" value={submittedToday.length ? `${round1(avg(submittedToday.map(s => s.scorePct ?? 0)))}%` : '—'} />
        <StatCard label="Needs attention" value={attention.length} sub="rated 1, or score under 50%" accent={attention.length ? 'var(--clay)' : undefined} />
        <StatCard label="Active teachers" value={staff.filter(s => s.role === 'teacher' && s.active !== false).length} sub={`${staff.filter(s => s.role === 'admin').length} admin`} />
      </div>

      <div style={{ fontFamily: 'Playfair Display', fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Today by class</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))', gap: 14, marginBottom: 24 }}>
        {CLASSES.map(c => {
          const s = todayMap[c]
          const t = teacherOf(c)
          return (
            <div key={c} className="glass class-tile" onClick={() => onNav('checklist', { classId: c, date: today })}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontFamily: 'Playfair Display', fontSize: 20, fontWeight: 700 }}>{c}</span>
                <StatusBadge status={s?.status} />
              </div>
              <div style={{ fontSize: 12, color: 'var(--moss)', marginBottom: 10, minHeight: 16 }}>{s?.teacherName || t?.name || 'No teacher assigned'}</div>
              {s?.status === 'submitted'
                ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span className="heat-cell" style={{ background: band(s.scorePct ?? 0).bg, color: band(s.scorePct ?? 0).fg, minWidth: 0, padding: '5px 10px' }}>{s.scorePct ?? 0}%</span>
                    <RatingBadge rating={s.rating} />
                  </div>
                : <div style={{ fontSize: 12, color: 'var(--moss)' }}>{s ? `${s.answered || 0} of 36 ticked` : 'Not started'}</div>}
            </div>
          )
        })}
      </div>

      <div className="chart-grid">
        <ChartCard title="School average, last 7 days" subtitle="Average score % of all submitted classes each day">
          {daily.length ? (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={daily} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashMetal" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8FAE94" /><stop offset="40%" stopColor="#5F7F64" /><stop offset="100%" stopColor="#38503E" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(135,155,134,.35)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#526355' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#526355' }} />
                <Tooltip contentStyle={{ background: '#F3F6F3', border: '1px solid #879B86', borderRadius: 10, fontSize: 12 }}
                  cursor={{ fill: 'rgba(135,155,134,.15)' }} formatter={(v, _n, p) => [`${v}% (${p.payload.count} classes)`, 'Average']} />
                <Bar dataKey="score" fill="url(#dashMetal)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--moss)', fontSize: 14 }}>No submitted checklists in the last 7 days.</div>}
        </ChartCard>

        <ChartCard title="Needs attention today" subtitle="Submitted today with rating 1 or score under 50%">
          {attention.length ? attention.map(s => (
            <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(135,155,134,.3)' }}>
              <div><b>{s.classId}</b> <span style={{ fontSize: 12, color: 'var(--moss)' }}>· {s.teacherName}</span></div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ fontWeight: 700 }}>{s.scorePct}%</span><RatingBadge rating={s.rating} /></div>
            </div>
          )) : <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--moss)', fontSize: 14 }}>Nothing needs attention right now.</div>}
        </ChartCard>
      </div>
    </div>
  )
}
