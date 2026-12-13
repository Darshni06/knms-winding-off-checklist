import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { getStaff, getSubmission, saveSubmission } from '../../firebase/services'
import { PageHeader, Spinner, StatusBadge } from '../../components/UI'
import { ChecklistSections, FinalReport } from '../../components/ChecklistForm'
import {
  CHECKLIST_TITLE, CHECKLIST_SUBTITLE, CHECKLIST_PURPOSE, CLASSES, TOTAL_ITEMS, SECTIONS_WITH_IDS,
} from '../../data/checklist'
import { computeScores } from '../../utils/scoring'
import { todayStr } from '../../utils/dates'

const blankForm = () => ({
  teacherUid: '', checkedByUid: '',
  answers: {},
  remarks: { materials: '', cleanliness: '', missing: '', repairs: '' },
  observations: '',
  rating: 0,
})

export default function ChecklistPage({ role, initial }) {
  const { profile } = useAuth()
  const isAdmin = role === 'admin'

  const [staff,      setStaff]      = useState([])
  const [staffReady, setStaffReady] = useState(false)
  const [classId,    setClassId]    = useState(isAdmin ? (initial?.classId || CLASSES[0]) : profile.classId)
  const [date,       setDate]       = useState(initial?.date || todayStr())
  const [form,       setForm]       = useState(blankForm())
  const [existing,   setExisting]   = useState(null)
  const [loading,    setLoading]    = useState(true)
  const [saving,     setSaving]     = useState(false)
  const [error,      setError]      = useState('')
  const [notice,     setNotice]     = useState('')

  // Staff for the Teacher / Checked by dropdowns
  useEffect(() => {
    getStaff()
      .then(list => setStaff(list.filter(s => s.active !== false)))
      .catch(() => setError('Could not load the staff list. Check your internet connection.'))
      .finally(() => setStaffReady(true))
  }, [])

  const teachers = useMemo(() => staff.filter(s => s.role === 'teacher'), [staff])

  const defaultTeacherFor = cls => {
    if (!isAdmin) return profile.uid
    return teachers.find(t => t.classId === cls)?.uid || ''
  }

  // Load the saved checklist for this class + date (if any)
  useEffect(() => {
    if (!staffReady) return
    let off = false
    setLoading(true); setError(''); setNotice('')
    getSubmission(classId, date)
      .then(sub => {
        if (off) return
        setExisting(sub)
        if (sub) {
          setForm({
            teacherUid: sub.teacherUid || '', checkedByUid: sub.checkedByUid || '',
            answers: sub.answers || {},
            remarks: { ...blankForm().remarks, ...(sub.remarks || {}) },
            observations: sub.observations || '',
            rating: sub.rating || 0,
          })
        } else {
          setForm({ ...blankForm(), teacherUid: defaultTeacherFor(classId) })
        }
      })
      .catch(e => { if (!off) setError('Could not load this checklist. ' + (e.code === 'permission-denied' ? 'You do not have access to it.' : 'Please try again.')) })
      .finally(() => { if (!off) setLoading(false) })
    return () => { off = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId, date, staffReady])

  const scores   = useMemo(() => computeScores(form.answers), [form.answers])
  const locked   = existing?.status === 'submitted' && !isAdmin
  const pctDone  = Math.round((scores.answered / TOTAL_ITEMS) * 100)

  const setAnswer = (id, lvl) => {
    if (locked) return
    setForm(f => {
      const answers = { ...f.answers }
      if (answers[id] === lvl) delete answers[id]; else answers[id] = lvl
      return { ...f, answers }
    })
  }
  const markSection = (secId, lvl) => {
    if (locked) return
    const sec = SECTIONS_WITH_IDS.find(s => s.id === secId)
    setForm(f => {
      const answers = { ...f.answers }
      sec.items.forEach(it => { answers[it.id] = lvl })
      return { ...f, answers }
    })
  }

  const person = uid => staff.find(s => s.uid === uid || s.id === uid)

  const save = async status => {
    setError(''); setNotice('')
    if (status === 'submitted') {
      if (!form.teacherUid)    return setError('Please choose the Teacher.')
      if (!form.checkedByUid)  return setError('Please choose who checked the classroom ("Checked by").')
      if (scores.answered < TOTAL_ITEMS) return setError(`Please tick an answer for every task. ${TOTAL_ITEMS - scores.answered} still left.`)
      if (!form.rating)        return setError('Please choose the Final Teacher Report rating (1, 2 or 3).')
    }
    setSaving(true)
    try {
      await saveSubmission({
        classId, date,
        teacherUid:    form.teacherUid,
        teacherName:   person(form.teacherUid)?.name || '',
        checkedByUid:  form.checkedByUid,
        checkedByName: person(form.checkedByUid)?.name || '',
        answers:  form.answers,
        remarks:  form.remarks,
        observations: form.observations,
        rating:   form.rating || 0,
        status,
        scorePct:      scores.scorePct,
        sectionScores: scores.sectionScores,
        counts:        scores.counts,
        answered:      scores.answered,
        updatedByUid:  profile.uid,
        updatedByName: profile.name,
      }, { isNew: !existing, justSubmitted: status === 'submitted' && existing?.status !== 'submitted' })
      const fresh = await getSubmission(classId, date)
      setExisting(fresh)
      setNotice(status === 'submitted' ? 'Checklist submitted. Thank you!' : 'Draft saved.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      console.error(e)
      setError(e.code === 'permission-denied'
        ? 'You are not allowed to save this checklist (it may already be submitted). Ask the admin to reopen it.'
        : 'Could not save. Check your internet connection and try again.')
    } finally { setSaving(false) }
  }

  return (
    <div>
      <PageHeader role={role} title={CHECKLIST_TITLE} subtitle={CHECKLIST_SUBTITLE} />

      <div className="info-box" style={{ marginBottom: 18, lineHeight: 1.55 }}>{CHECKLIST_PURPOSE}</div>

      {/* Record header: Class / Date / Teacher / Checked by */}
      <div className="glass" style={{ borderRadius: 16, padding: 20, marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          <div style={{ fontFamily: 'Playfair Display', fontSize: 17, fontWeight: 700 }}>Classroom Winding-Off Record</div>
          <StatusBadge status={existing?.status || 'pending'} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 14 }}>
          <div>
            <label className="form-label" htmlFor="cls">Class</label>
            <select id="cls" className="form-select" value={classId} disabled={!isAdmin}
              onChange={e => setClassId(e.target.value)}>
              {(isAdmin ? CLASSES : [profile.classId]).map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="date">Date</label>
            <input id="date" className="form-input" type="date" value={date} max={todayStr()}
              onChange={e => e.target.value && setDate(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="teacher">Teacher</label>
            <select id="teacher" className="form-select" value={form.teacherUid} disabled={locked}
              onChange={e => setForm(f => ({ ...f, teacherUid: e.target.value }))}>
              <option value="">Select teacher</option>
              {teachers.map(t => <option key={t.uid} value={t.uid}>{t.name} ({t.classId})</option>)}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="checker">Checked by</label>
            <select id="checker" className="form-select" value={form.checkedByUid} disabled={locked}
              onChange={e => setForm(f => ({ ...f, checkedByUid: e.target.value }))}>
              <option value="">Select name</option>
              {staff.map(s => <option key={s.uid} value={s.uid}>{s.name}{s.role === 'admin' ? ' (Admin)' : ` (${s.classId})`}</option>)}
            </select>
          </div>
        </div>
      </div>

      {error  && <div className="error-box"   style={{ marginBottom: 14 }} role="alert">{error}</div>}
      {notice && <div className="success-box" style={{ marginBottom: 14 }}>{notice}</div>}
      {locked && <div className="info-box"    style={{ marginBottom: 14 }}>This checklist has been submitted and is locked. If something needs to change, please ask the administrator to reopen it.</div>}

      {loading ? <Spinner center /> : (
        <>
          {/* Winding-off progress */}
          <div className="glass" style={{ borderRadius: 16, padding: '16px 20px', marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
              <span>Winding-off progress</span>
              <span style={{ color: 'var(--moss)' }}>{scores.answered} of {TOTAL_ITEMS} tasks checked · Score {scores.scorePct}%</span>
            </div>
            <div className="progress-bar-bg"><div className="progress-bar-fill" style={{ width: `${pctDone}%` }} /></div>
          </div>

          <ChecklistSections
            answers={form.answers} onAnswer={setAnswer} onMarkSection={markSection}
            sectionScores={scores.sectionScores} readOnly={locked} />

          <FinalReport
            remarks={form.remarks} observations={form.observations} rating={form.rating}
            onRemark={(k, v) => setForm(f => ({ ...f, remarks: { ...f.remarks, [k]: v } }))}
            onObservations={v => setForm(f => ({ ...f, observations: v }))}
            onRating={v => setForm(f => ({ ...f, rating: v }))}
            readOnly={locked} />

          {!locked && (
            <div className="check-sticky">
              <span style={{ fontSize: 12, color: 'var(--moss)', marginRight: 'auto' }}>
                {scores.answered}/{TOTAL_ITEMS} checked{form.rating ? ` · Rating ${form.rating}/3` : ''}
              </span>
              <button className="btn-ghost" onClick={() => save('draft')} disabled={saving}>Save draft</button>
              <button className="btn-primary" onClick={() => save('submitted')} disabled={saving}>
                {saving ? 'Saving…' : existing?.status === 'submitted' ? 'Update submission' : 'Submit checklist'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
