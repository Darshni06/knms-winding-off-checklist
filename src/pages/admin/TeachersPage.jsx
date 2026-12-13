import { useEffect, useMemo, useState } from 'react'
import { getStaff, createTeacher, updateAccount, deleteTeacher } from '../../firebase/services'
import { PageHeader, Spinner, EmptyState, ConfirmDialog } from '../../components/UI'
import { CLASSES } from '../../data/checklist'

const BLANK = { name: '', email: '', password: '', classId: CLASSES[0], active: true }

export default function TeachersPage() {
  const [staff,   setStaff]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(null) // 'add' | 'edit'
  const [form,    setForm]    = useState(BLANK)
  const [search,  setSearch]  = useState('')
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState('')
  const [success, setSuccess] = useState('')
  const [confirm, setConfirm] = useState(null)

  const load = async () => {
    setLoading(true)
    try { setStaff(await getStaff()) }
    catch { setError('Could not load the staff list.') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const flash = msg => { setSuccess(msg); setTimeout(() => setSuccess(''), 5000) }

  const filtered = useMemo(() => staff.filter(t => {
    const q = search.toLowerCase()
    return !q || t.name?.toLowerCase().includes(q) || t.email?.toLowerCase().includes(q) || t.classId?.toLowerCase().includes(q)
  }), [staff, search])

  const uncovered = CLASSES.filter(c => !staff.some(s => s.role === 'teacher' && s.active !== false && s.classId === c))

  const openAdd  = () => { setForm(BLANK); setError(''); setModal('add') }
  const openEdit = t => {
    setForm({ id: t.id, role: t.role, name: t.name, email: t.email, classId: t.classId || CLASSES[0], active: t.active !== false, password: '', origEmail: t.email })
    setError(''); setModal('edit')
  }

  const save = async () => {
    if (!form.name.trim()) return setError('Please enter a name.')
    if (modal === 'add') {
      if (!form.email.trim()) return setError('Please enter an email.')
      if (form.password.length < 6) return setError('The password needs at least 6 characters.')
    } else if (form.password && form.password.length < 6) {
      return setError('The new password needs at least 6 characters.')
    }
    setSaving(true); setError('')
    try {
      if (modal === 'add') {
        await createTeacher({ name: form.name.trim(), email: form.email.trim(), password: form.password, classId: form.classId })
        flash(`Teacher account created. Sign-in: ${form.email.trim()} / ${form.password}`)
      } else {
        const patch = { name: form.name.trim() }
        if (form.password) patch.password = form.password
        if (form.role === 'teacher') {
          patch.classId = form.classId
          patch.active  = form.active
          if (form.email.trim().toLowerCase() !== form.origEmail) patch.email = form.email.trim()
        }
        await updateAccount(form.id, patch)
        flash(form.password ? `Saved. New password for ${form.name.trim()}: ${form.password}` : 'Saved.')
      }
      setModal(null); load()
    } catch (e) {
      setError(e.message || 'Could not save. Please try again.')
    } finally { setSaving(false) }
  }

  const remove = async () => {
    const t = confirm; setConfirm(null)
    try { await deleteTeacher(t.id); flash(`${t.name} was deleted.`); load() }
    catch (e) { setError(e.message || 'Could not delete.') }
  }

  return (
    <div>
      <PageHeader role="admin" title="Teachers" subtitle="Create teacher logins, set their passwords and assign classes."
        action={<button className="btn-primary" onClick={openAdd}>+ Add teacher</button>} />

      {success && <div className="success-box" style={{ marginBottom: 14 }}>{success}</div>}
      {error && !modal && <div className="error-box" style={{ marginBottom: 14 }}>{error}</div>}
      {uncovered.length > 0 && !loading && (
        <div className="info-box" style={{ marginBottom: 14 }}>Classes without an active teacher: <b>{uncovered.join(', ')}</b></div>
      )}

      <input className="form-input" style={{ maxWidth: 340, marginBottom: 16 }} placeholder="Search name, email or class"
        value={search} onChange={e => setSearch(e.target.value)} aria-label="Search staff" />

      {loading ? <Spinner center /> : !filtered.length ? <EmptyState icon="👤" message="No teachers yet. Click “Add teacher” to create the first login." /> : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Class</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} style={{ opacity: t.active === false ? .55 : 1 }}>
                  <td style={{ fontWeight: 600 }}>{t.name}</td>
                  <td>{t.email}</td>
                  <td>{t.role === 'admin' ? 'Admin' : 'Teacher'}</td>
                  <td>{t.role === 'admin' ? '—' : t.classId}</td>
                  <td>{t.active === false ? <span className="badge badge-draft">Inactive</span> : <span className="badge badge-3">Active</span>}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn-ghost btn-small" onClick={() => openEdit(t)}>Edit / password</button>{' '}
                    {t.role === 'teacher' && <button className="btn-danger btn-small" onClick={() => setConfirm(t)}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {confirm && (
        <ConfirmDialog
          message={`Delete ${confirm.name}? Their login is removed. Checklists they already submitted stay in the reports.`}
          confirmLabel="Delete" onConfirm={remove} onCancel={() => setConfirm(null)} />
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily: 'Playfair Display', fontSize: 22, fontWeight: 700, marginBottom: 18 }}>
              {modal === 'add' ? 'Add teacher' : `Edit ${form.role === 'admin' ? 'admin' : 'teacher'}`}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label className="form-label">Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>

              <div><label className="form-label">Email (used to sign in)</label>
                <input className="form-input" type="email" value={form.email} disabled={form.role === 'admin'}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>

              <div>
                <label className="form-label">{modal === 'add' ? 'Password (at least 6 characters)' : 'New password (leave empty to keep the current one)'}</label>
                <input className="form-input" type="text" autoComplete="off" value={form.password}
                  placeholder={modal === 'add' ? 'Choose an easy password' : 'Type a new password'}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
              </div>

              {form.role !== 'admin' && (
                <div><label className="form-label">Class</label>
                  <select className="form-select" value={form.classId} onChange={e => setForm(f => ({ ...f, classId: e.target.value }))}>
                    {CLASSES.map(c => <option key={c}>{c}</option>)}
                  </select></div>
              )}
              {modal === 'edit' && form.role === 'teacher' && (
                <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} style={{ width: 18, height: 18, accentColor: '#4E6B53' }} />
                  Account is active (untick to block sign-in)
                </label>
              )}
              {error && <div className="error-box">{error}</div>}
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button className="btn-ghost" style={{ flex: 1 }} onClick={() => setModal(null)}>Cancel</button>
                <button className="btn-primary" style={{ flex: 1 }} onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
