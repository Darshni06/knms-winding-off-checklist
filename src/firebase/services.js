import {
  collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc,
  query, where, serverTimestamp,
} from 'firebase/firestore'
import { signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'firebase/auth'
import { db, auth } from './config'

// ─── Auth ─────────────────────────────────────────────────────────────────────

// The login page remembers which role the person picked, so a teacher who
// picks "Admin" (or the reverse) gets a clear message instead of getting in.
let loginIntent = null
export const setLoginIntent = role => { loginIntent = role }
export const consumeLoginIntent = () => { const r = loginIntent; loginIntent = null; return r }

export const loginUser = (email, password) => signInWithEmailAndPassword(auth, email, password)
export const logoutUser = () => signOut(auth)
export const resetPassword = email => sendPasswordResetEmail(auth, email)

// ─── Account management (admin only) ──────────────────────────────────────────
// Logins are created / changed / deleted by the server function in /api/admin-users.js,
// which updates Firebase Authentication and the staff profile together.
const adminCall = async (action, payload) => {
  const token = await auth.currentUser.getIdToken()
  let res
  try {
    res = await fetch('/api/admin-users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action, ...payload }),
    })
  } catch {
    throw new Error('Could not reach the server. Check your internet connection.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed.')
  return data
}

export const createTeacher = ({ name, email, password, classId }) => adminCall('create', { name, email, password, classId })
export const updateAccount = (uid, patch)                         => adminCall('update', { uid, ...patch })
export const deleteTeacher = uid                                   => adminCall('delete', { uid })

// ─── Staff (users) ────────────────────────────────────────────────────────────

export const getUserProfile = async uid => {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export const getStaff = async () => {
  const snap = await getDocs(collection(db, 'users'))
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => {
      if (a.role !== b.role) return a.role === 'admin' ? -1 : 1
      return String(a.classId || '').localeCompare(String(b.classId || ''), undefined, { numeric: true })
    })
}

// ─── Submissions (one per class per day) ──────────────────────────────────────
// id = "<classId>_<yyyy-mm-dd>"

export const submissionId = (classId, date) => `${classId}_${date}`

export const getSubmission = async (classId, date) => {
  const snap = await getDoc(doc(db, 'submissions', submissionId(classId, date)))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export const saveSubmission = async (data, { isNew, justSubmitted }) => {
  const id  = submissionId(data.classId, data.date)
  const body = { ...data, updatedAt: serverTimestamp() }
  if (isNew) {
    body.createdAt = serverTimestamp()
    body.createdByUid = data.updatedByUid
  }
  if (justSubmitted) body.submittedAt = serverTimestamp()
  await setDoc(doc(db, 'submissions', id), body, { merge: true })
  return id
}

export const deleteSubmission = async (classId, date) => {
  await deleteDoc(doc(db, 'submissions', submissionId(classId, date)))
}

const sortByDateDesc = (a, b) => String(b.date).localeCompare(String(a.date))

// Everything for one class (teacher + admin can both use this)
export const getSubmissionsByClass = async classId => {
  const snap = await getDocs(query(collection(db, 'submissions'), where('classId', '==', classId)))
  return snap.docs.map(d => ({ id: d.id, ...d.data() })).sort(sortByDateDesc)
}

// All classes in a date range (admin only)
export const getSubmissionsByRange = async (from, to) => {
  const snap = await getDocs(query(
    collection(db, 'submissions'),
    where('date', '>=', from),
    where('date', '<=', to),
  ))
  return snap.docs.map(d => ({ id: d.id, ...d.data() })).sort(sortByDateDesc)
}
