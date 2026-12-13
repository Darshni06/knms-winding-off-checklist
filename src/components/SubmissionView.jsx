import { ChecklistSections, FinalReport } from './ChecklistForm'
import { RatingBadge } from './UI'
import { CHECKLIST_TITLE } from '../data/checklist'
import { fmtDay } from '../utils/dates'

// Read-only view of one saved checklist (opens from the Reports tables)
export default function SubmissionView({ sub, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-wide" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <div>
            <div style={{ fontFamily: 'Playfair Display', fontSize: 22, fontWeight: 700 }}>{CHECKLIST_TITLE}</div>
            <div style={{ fontSize: 13, color: 'var(--moss)', marginTop: 4 }}>
              Class <b>{sub.classId}</b> · {fmtDay(sub.date)}
            </div>
          </div>
          <div className="no-print" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <button className="btn-ghost btn-small" onClick={() => window.print()}>Print / PDF</button>
            <button className="btn-primary btn-small" onClick={onClose}>Close</button>
          </div>
        </div>

        <div className="glass" style={{ borderRadius: 14, padding: 16, marginBottom: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14 }}>
          <Info label="Teacher" value={sub.teacherName} />
          <Info label="Checked by" value={sub.checkedByName} />
          <Info label="Score" value={`${sub.scorePct ?? 0}%`} />
          <div><div className="form-label">Final rating</div><RatingBadge rating={sub.rating} /></div>
        </div>

        <ChecklistSections answers={sub.answers || {}} sectionScores={sub.sectionScores} readOnly />
        <FinalReport remarks={sub.remarks} observations={sub.observations} rating={sub.rating} readOnly />
      </div>
    </div>
  )
}

const Info = ({ label, value }) => (
  <div>
    <div className="form-label">{label}</div>
    <div style={{ fontSize: 14, fontWeight: 600 }}>{value || '—'}</div>
  </div>
)
