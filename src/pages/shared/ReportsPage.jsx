import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, Legend,
} from 'recharts'
import { useAuth } from '../../contexts/AuthContext'
import { getSubmissionsByClass, getSubmissionsByRange } from '../../firebase/services'
import { PageHeader, Spinner, EmptyState, StatCard, RatingBadge, ChartCard } from '../../components/UI'
import SubmissionView from '../../components/SubmissionView'
import { CLASSES, SECTIONS_WITH_IDS, RATINGS } from '../../data/checklist'
import { avg, round1, band } from '../../utils/scoring'
import { PRESETS, presetRange, fmtDate, fmtShort } from '../../utils/dates'
import { exportClassReport, exportComparison } from '../../utils/exportUtils'

const SHORT = { s1: 'Materials', s2: 'Drum', s3: 'Shelves', s4: 'Practical Life', s5: 'Cleanliness', s6: 'Readiness' }
const AXIS = { fontSize: 12, fill: '#526355' }
const TIP  = { background: '#F3F6F3', border: '1px solid #879B86', borderRadius: 10, fontSize: 12 }

const MetalDefs = () => (
  <defs>
    <linearGradient id="metalBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"  stopColor="#8FAE94" />
      <stop offset="35%" stopColor="#5F7F64" />
      <stop offset="70%" stopColor="#4E6B53" />
      <stop offset="100%" stopColor="#38503E" />
    </linearGradient>
    <linearGradient id="metalBarH" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"  stopColor="#8FAE94" />
      <stop offset="40%" stopColor="#5F7F64" />
      <stop offset="100%" stopColor="#38503E" />
    </linearGradient>
  </defs>
)

// ─── Period picker ────────────────────────────────────────────────────────────
function RangePicker({ preset, range, onPreset, onRange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
      <div>
        <div className="form-label">Period</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {PRESETS.map(p => (
            <button key={p.id} className={`chip ${preset === p.id ? 'active' : ''}`} onClick={() => onPreset(p.id)}>{p.label}</button>
          ))}
        </div>
      </div>
      {preset === 'custom' && (
        <>
          <div><label className="form-label">From</label>
            <input className="form-input" type="date" value={range.from} max={range.to} onChange={e => e.target.value && onRange({ ...range, from: e.target.value })} /></div>
          <div><label className="form-label">To</label>
            <input className="form-input" type="date" value={range.to} min={range.from} onChange={e => e.target.value && onRange({ ...range, to: e.target.value })} /></div>
        </>
      )}
    </div>
  )
}

function usePeriod(initial = '30d') {
  const [preset, setPreset] = useState(initial)
  const [range,  setRange]  = useState(presetRange(initial))
  return {
    preset, range,
    onPreset: id => { setPreset(id); if (id !== 'custom') setRange(presetRange(id)) },
    onRange: setRange,
  }
}

// ─── Report 1: class-wise ─────────────────────────────────────────────────────
function ClassWiseReport({ role }) {
  const { profile } = useAuth()
  const isAdmin = role === 'admin'
  const [classId, setClassId] = useState(isAdmin ? CLASSES[0] : profile.classId)
  const period = usePeriod('30d')
  const [all, setAll] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [view, setView] = useState(null)

  useEffect(() => {
    let off = false
    setLoading(true); setError('')
    getSubmissionsByClass(classId)
      .then(d => { if (!off) setAll(d) })
      .catch(() => { if (!off) setError('Could not load the report. Check your internet connection and try again.') })
      .finally(() => { if (!off) setLoading(false) })
    return () => { off = true }
  }, [classId])

  const subs = useMemo(
    () => all.filter(s => s.status === 'submitted' && s.date >= period.range.from && s.date <= period.range.to),
    [all, period.range]
  )
  const asc = useMemo(() => [...subs].sort((a, b) => a.date.localeCompare(b.date)), [subs])
  const rated = subs.filter(s => s.rating)

  const trend = asc.map(s => ({ date: fmtShort(s.date), score: s.scorePct ?? 0, rating: s.rating || null }))
  const sectionData = SECTIONS_WITH_IDS.map(sec => ({
    name: SHORT[sec.id], value: round1(avg(subs.map(s => s.sectionScores?.[sec.id] ?? 0))),
  }))
  const dist = [3, 2, 1].map(n => ({ name: RATINGS[n].label, value: rated.filter(s => s.rating === n).length, color: RATINGS[n].color }))

  return (
    <div>
      <div className="glass no-print" style={{ borderRadius: 16, padding: 18, marginBottom: 18, display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ minWidth: 160 }}>
          <label className="form-label" htmlFor="rcls">Class</label>
          <select id="rcls" className="form-select" value={classId} disabled={!isAdmin} onChange={e => setClassId(e.target.value)}>
            {(isAdmin ? CLASSES : [profile.classId]).map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <RangePicker {...period} />
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="btn-ghost" disabled={!subs.length} onClick={() => exportClassReport({ classId, subs, range: period.range })}>Export Excel</button>
          <button className="btn-primary" onClick={() => window.print()}>Print / Save PDF</button>
        </div>
      </div>

      <div style={{ fontSize: 13, color: 'var(--moss)', marginBottom: 14 }}>
        Class <b>{classId}</b> · {fmtDate(period.range.from)} to {fmtDate(period.range.to)} · submitted checklists only
      </div>

      {error && <div className="error-box" style={{ marginBottom: 14 }}>{error}</div>}
      {loading ? <Spinner center /> : !subs.length ? (
        <EmptyState icon="📋" message="No submitted checklists for this class in this period." />
      ) : (
        <>
          <div className="stat-grid">
            <StatCard label="Checklists submitted" value={subs.length} />
            <StatCard label="Average score" value={`${round1(avg(subs.map(s => s.scorePct ?? 0)))}%`} sub={band(avg(subs.map(s => s.scorePct ?? 0))).name} />
            <StatCard label="Average rating" value={rated.length ? `${round1(avg(rated.map(s => s.rating)))} / 3` : '—'} />
            <StatCard label="Latest rating" value={subs[0]?.rating ? `${subs[0].rating} / 3` : '—'} sub={subs[0] ? fmtDate(subs[0].date) : ''} />
          </div>

          <div className="chart-grid">
            <ChartCard title="Score trend" subtitle="Score % for each submitted day">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={trend} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(135,155,134,.35)" strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={AXIS} /><YAxis domain={[0, 100]} tick={AXIS} />
                  <Tooltip contentStyle={TIP} formatter={v => [`${v}%`, 'Score']} />
                  <Line type="monotone" dataKey="score" stroke="#4E6B53" strokeWidth={3} dot={{ r: 4, fill: '#4E6B53', stroke: '#F3F6F3', strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Section-wise average" subtitle="Average % in each of the six sections">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={sectionData} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                  <MetalDefs />
                  <CartesianGrid stroke="rgba(135,155,134,.35)" strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={AXIS} />
                  <YAxis type="category" dataKey="name" width={96} tick={AXIS} />
                  <Tooltip contentStyle={TIP} formatter={v => [`${v}%`, 'Average']} cursor={{ fill: 'rgba(135,155,134,.15)' }} />
                  <Bar dataKey="value" fill="url(#metalBarH)" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Final teacher rating" subtitle="How many days were rated 3, 2 or 1">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={dist} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(135,155,134,.35)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={AXIS} /><YAxis allowDecimals={false} tick={AXIS} />
                  <Tooltip contentStyle={TIP} cursor={{ fill: 'rgba(135,155,134,.15)' }} formatter={v => [v, 'Days']} />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {dist.map(d => <Cell key={d.name} fill={d.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div style={{ fontFamily: 'Playfair Display', fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Daily records</div>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead><tr><th>Date</th><th>Teacher</th><th>Checked by</th><th className="num">Score</th><th>Final rating</th><th className="no-print"></th></tr></thead>
              <tbody>
                {subs.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>{fmtDate(s.date)}</td>
                    <td>{s.teacherName || '—'}</td>
                    <td>{s.checkedByName || '—'}</td>
                    <td className="num"><span className="heat-cell" style={{ background: band(s.scorePct ?? 0).bg, color: band(s.scorePct ?? 0).fg, display: 'inline-block' }}>{s.scorePct ?? 0}%</span></td>
                    <td><RatingBadge rating={s.rating} /></td>
                    <td className="no-print"><button className="btn-ghost btn-small" onClick={() => setView(s)}>View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {view && <SubmissionView sub={view} onClose={() => setView(null)} />}
    </div>
  )
}

// ─── Report 2: overall class comparison (admin) ───────────────────────────────
function ComparisonReport() {
  const period = usePeriod('30d')
  const [subsAll, setSubsAll] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [view, setView] = useState(null)

  useEffect(() => {
    let off = false
    setLoading(true); setError('')
    getSubmissionsByRange(period.range.from, period.range.to)
      .then(d => { if (!off) setSubsAll(d) })
      .catch(() => { if (!off) setError('Could not load the report. Check your internet connection and try again.') })
      .finally(() => { if (!off) setLoading(false) })
    return () => { off = true }
  }, [period.range.from, period.range.to])

  const subs = useMemo(() => subsAll.filter(s => s.status === 'submitted'), [subsAll])

  const rows = useMemo(() => CLASSES.map(classId => {
    const mine  = subs.filter(s => s.classId === classId)
    const rated = mine.filter(s => s.rating)
    const sections = {}
    SECTIONS_WITH_IDS.forEach(sec => { sections[sec.id] = avg(mine.map(s => s.sectionScores?.[sec.id] ?? 0)) })
    return {
      classId, count: mine.length,
      teacher: mine[0]?.teacherName || '',
      avgScore: avg(mine.map(s => s.scorePct ?? 0)),
      avgRating: avg(rated.map(s => s.rating)), ratedCount: rated.length,
      dist: { 3: rated.filter(s => s.rating === 3).length, 2: rated.filter(s => s.rating === 2).length, 1: rated.filter(s => s.rating === 1).length },
      sections, last: mine[0],
    }
  }), [subs])

  const ranked = useMemo(() => [...rows].filter(r => r.count).sort((a, b) => b.avgScore - a.avgScore), [rows])
  const overallAvg = avg(subs.map(s => s.scorePct ?? 0))
  const barData = rows.map(r => ({ name: r.classId, score: r.count ? round1(r.avgScore) : 0, count: r.count }))
  const stackData = rows.map(r => ({ name: r.classId, Excellent: r.dist[3], Satisfactory: r.dist[2], 'Needs Improvement': r.dist[1] }))

  return (
    <div>
      <div className="glass no-print" style={{ borderRadius: 16, padding: 18, marginBottom: 18, display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <RangePicker {...period} />
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="btn-ghost" disabled={!subs.length} onClick={() => exportComparison({ rows, subs, range: period.range })}>Export Excel</button>
          <button className="btn-primary" onClick={() => window.print()}>Print / Save PDF</button>
        </div>
      </div>

      <div style={{ fontSize: 13, color: 'var(--moss)', marginBottom: 14 }}>
        All classes · {fmtDate(period.range.from)} to {fmtDate(period.range.to)} · submitted checklists only
      </div>

      {error && <div className="error-box" style={{ marginBottom: 14 }}>{error}</div>}
      {loading ? <Spinner center /> : !subs.length ? (
        <EmptyState icon="📊" message="No submitted checklists in this period yet." />
      ) : (
        <>
          <div className="stat-grid">
            <StatCard label="Checklists submitted" value={subs.length} sub={`${ranked.length} of ${CLASSES.length} classes reporting`} />
            <StatCard label="School average score" value={`${round1(overallAvg)}%`} sub={band(overallAvg).name} />
            <StatCard label="Top class" value={ranked[0]?.classId || '—'} sub={ranked[0] ? `${round1(ranked[0].avgScore)}% average` : ''} />
            <StatCard label="Needs most attention" value={ranked.length > 1 ? ranked[ranked.length - 1].classId : '—'} sub={ranked.length > 1 ? `${round1(ranked[ranked.length - 1].avgScore)}% average` : ''} accent="var(--clay)" />
          </div>

          <div className="chart-grid">
            <ChartCard title="Average score by class" subtitle="Average score % across the period">
              <ResponsiveContainer width="100%" height={270}>
                <BarChart data={barData} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                  <MetalDefs />
                  <CartesianGrid stroke="rgba(135,155,134,.35)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={AXIS} /><YAxis domain={[0, 100]} tick={AXIS} />
                  <Tooltip contentStyle={TIP} cursor={{ fill: 'rgba(135,155,134,.15)' }}
                    formatter={(v, _n, p) => [p.payload.count ? `${v}%` : 'No data', 'Average']} />
                  <Bar dataKey="score" fill="url(#metalBar)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Final rating mix by class" subtitle="Number of days rated 3, 2 and 1">
              <ResponsiveContainer width="100%" height={270}>
                <BarChart data={stackData} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(135,155,134,.35)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={AXIS} /><YAxis allowDecimals={false} tick={AXIS} />
                  <Tooltip contentStyle={TIP} cursor={{ fill: 'rgba(135,155,134,.15)' }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Excellent" stackId="r" fill={RATINGS[3].color} />
                  <Bar dataKey="Satisfactory" stackId="r" fill={RATINGS[2].color} />
                  <Bar dataKey="Needs Improvement" stackId="r" fill={RATINGS[1].color} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div style={{ fontFamily: 'Playfair Display', fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Section-wise heat map</div>
          <div style={{ fontSize: 12, color: 'var(--moss)', marginBottom: 10, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {[[90, '85%+ Strong'], [70, '65–84% Good'], [50, '40–64% Fair'], [20, 'Below 40% Low']].map(([v, l]) => (
              <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 14, height: 14, borderRadius: 4, background: band(v).bg, display: 'inline-block' }} />{l}
              </span>
            ))}
          </div>
          <div className="data-table-wrap" style={{ marginBottom: 22 }}>
            <table className="data-table">
              <thead><tr><th>Class</th>{SECTIONS_WITH_IDS.map(s => <th key={s.id} className="num">{SHORT[s.id]}</th>)}</tr></thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.classId}>
                    <td style={{ fontWeight: 700 }}>{r.classId}</td>
                    {SECTIONS_WITH_IDS.map(s => (
                      <td key={s.id} className="num">
                        {r.count
                          ? <div className="heat-cell" style={{ background: band(r.sections[s.id]).bg, color: band(r.sections[s.id]).fg }}>{round1(r.sections[s.id])}%</div>
                          : <span style={{ color: 'var(--moss)' }}>—</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ fontFamily: 'Playfair Display', fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Class ranking</div>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead><tr><th className="num">Rank</th><th>Class</th><th>Teacher</th><th className="num">Submitted</th><th className="num">Avg score</th><th className="num">Avg rating</th><th>Latest rating</th><th className="no-print"></th></tr></thead>
              <tbody>
                {ranked.map((r, i) => (
                  <tr key={r.classId}>
                    <td className="num" style={{ fontWeight: 700 }}>{i + 1}</td>
                    <td style={{ fontWeight: 700 }}>{r.classId}</td>
                    <td>{r.teacher || '—'}</td>
                    <td className="num">{r.count}</td>
                    <td className="num"><span className="heat-cell" style={{ background: band(r.avgScore).bg, color: band(r.avgScore).fg, display: 'inline-block' }}>{round1(r.avgScore)}%</span></td>
                    <td className="num">{r.ratedCount ? `${round1(r.avgRating)} / 3` : '—'}</td>
                    <td><RatingBadge rating={r.last?.rating} /></td>
                    <td className="no-print">{r.last && <button className="btn-ghost btn-small" onClick={() => setView(r.last)}>Latest</button>}</td>
                  </tr>
                ))}
                {rows.filter(r => !r.count).map(r => (
                  <tr key={r.classId} style={{ opacity: .6 }}>
                    <td className="num">—</td><td style={{ fontWeight: 700 }}>{r.classId}</td>
                    <td colSpan={6} style={{ color: 'var(--moss)' }}>No submitted checklists in this period</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {view && <SubmissionView sub={view} onClose={() => setView(null)} />}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ReportsPage({ role }) {
  const isAdmin = role === 'admin'
  const [tab, setTab] = useState('class')

  return (
    <div>
      <PageHeader role={role} title="Reports"
        subtitle={isAdmin ? 'Class-wise detail, or compare all ten classes side by side.' : 'Your class report: scores, ratings and daily records.'} />

      {isAdmin && (
        <div className="no-print" style={{ display: 'flex', gap: 6, marginBottom: 18, flexWrap: 'wrap' }}>
          <button className={`tab ${tab === 'class' ? 'active' : ''}`} onClick={() => setTab('class')}>Class-wise report</button>
          <button className={`tab ${tab === 'compare' ? 'active' : ''}`} onClick={() => setTab('compare')}>Overall class comparison</button>
        </div>
      )}

      {tab === 'class' || !isAdmin ? <ClassWiseReport role={role} /> : <ComparisonReport />}
    </div>
  )
}
