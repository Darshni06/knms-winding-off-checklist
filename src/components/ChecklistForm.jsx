import { useState } from 'react'
import {
  SECTIONS_WITH_IDS, LEVELS, LEVEL_BY_ID, VERIFICATION_ROWS, RATINGS,
} from '../data/checklist'

const Tick = ({ level, checked, disabled, onChange, name }) => (
  <label className={`tick tick-${level.id} ${disabled ? 'disabled' : ''}`}>
    <input type="checkbox" checked={checked} disabled={disabled} onChange={onChange}
      aria-label={`${name}: ${level.label}`} />
    <span className="tick-box" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M2.5 7.5l3 3 6-7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
    <span className="tick-label">{level.label}</span>
  </label>
)

// ─── Six sections with tick boxes ─────────────────────────────────────────────
export function ChecklistSections({ answers, onAnswer, onMarkSection, sectionScores, readOnly }) {
  const [closed, setClosed] = useState({})

  return (
    <>
      {SECTIONS_WITH_IDS.map(sec => {
        const done = sec.items.filter(it => answers[it.id]).length
        const open = !closed[sec.id]
        return (
          <div key={sec.id} className="glass sec-card">
            <div className="sec-head" onClick={() => setClosed(c => ({ ...c, [sec.id]: open }))}>
              <span className={`sec-chev ${open ? 'open' : ''}`}>▶</span>
              <span className="sec-title">{sec.title}</span>
              {sectionScores && <span className="sec-pill">{sectionScores[sec.id] ?? 0}%</span>}
              <span className="sec-pill">{done}/{sec.items.length}</span>
            </div>

            {open && (
              <div>
                <div className="item-grid">
                  <div>Task</div>
                  {LEVELS.map(l => (
                    <div key={l.id}>
                      {l.label}
                      {!readOnly && onMarkSection && l.id === 'C' && (
                        <button className="quick" onClick={() => onMarkSection(sec.id, 'C')}>Tick all</button>
                      )}
                    </div>
                  ))}
                </div>
                {sec.items.map((it, idx) => (
                  <div key={it.id} className="item-row">
                    <div className="item-text"><span className="item-no">{sec.id.slice(1)}.{idx + 1}</span>{it.text}</div>
                    <div className="item-opts">
                      {LEVELS.map(l => (
                        <Tick key={l.id} level={l} name={it.text}
                          checked={answers[it.id] === l.id}
                          disabled={readOnly}
                          onChange={() => onAnswer(it.id, l.id)} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </>
  )
}

// ─── Final Teacher Report: remarks + rating out of 3 ──────────────────────────
export function FinalReport({ remarks, observations, rating, onRemark, onObservations, onRating, readOnly }) {
  return (
    <div className="glass" style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 16 }}>
      <div className="sec-head" style={{ cursor: 'default' }}>
        <span className="sec-title">Final Teacher Report</span>
        {rating ? <span className="sec-pill">{rating}/3 · {RATINGS[rating].label}</span> : <span className="sec-pill">Rating pending</span>}
      </div>
      <div style={{ padding: 18 }}>
        <div className="form-label" style={{ marginBottom: 10 }}>Final Teacher Verification</div>
        <div className="data-table-wrap" style={{ marginBottom: 18 }}>
          <table className="data-table">
            <thead><tr><th style={{ width: '34%' }}>Criteria</th><th>Remarks</th></tr></thead>
            <tbody>
              {VERIFICATION_ROWS.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600 }}>{r.label}</td>
                  <td>
                    {readOnly
                      ? <span style={{ color: remarks?.[r.id] ? 'var(--ink)' : 'var(--moss)' }}>{remarks?.[r.id] || '—'}</span>
                      : <input className="form-input" value={remarks?.[r.id] || ''} maxLength={300}
                          aria-label={`${r.label} remarks`}
                          onChange={e => onRemark(r.id, e.target.value)} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <label className="form-label" htmlFor="observations">Other observations (can write)</label>
        {readOnly
          ? <div style={{ fontSize: 14, color: observations ? 'var(--ink)' : 'var(--moss)', whiteSpace: 'pre-wrap', marginBottom: 18 }}>{observations || '—'}</div>
          : <textarea id="observations" className="form-textarea" style={{ marginBottom: 18 }} maxLength={1000}
              value={observations || ''} onChange={e => onObservations(e.target.value)} />}

        <div className="form-label" style={{ marginBottom: 10 }}>Rating (out of 3)</div>
        <div className="rating-grid" role="radiogroup" aria-label="Final teacher rating">
          {[3, 2, 1].map(n => (
            <button key={n} type="button" role="radio" aria-checked={rating === n}
              disabled={readOnly}
              className={`rating-card ${rating === n ? `sel sel-${n}` : ''}`}
              onClick={() => onRating(rating === n ? 0 : n)}>
              <div className="rc-num">{n}<small> / 3</small></div>
              <div className="rc-label">{RATINGS[n].label}</div>
              <div className="rc-desc">{RATINGS[n].desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// Read-only summary legend for answers (used in print/detail views)
export const answerLabel = id => LEVEL_BY_ID[id]?.label || 'Not answered'
