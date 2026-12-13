import {
  collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc,
  query, where, serverTimestamp,
} from 'firebase/firestore'
import {
  getAuth, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
} from 'firebase/auth'
import { initializeApp, getApps, deleteApp } from 'firebase/app'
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

// Admin creates a new staff login. A temporary second Firebase app is used,
// so the admin stays signed in.
export const createStaffUser = async (email, password, profileData) => {
  const secondaryApp  = initializeApp(getApps()[0].options, 'secondary_' + Date.now())
  const secondaryAuth = getAuth(secondaryApp)
  try {
    const cred = await createUserWithEmailAndPassword(secondaryAuth, email, password)
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      email,
      active: true,
      ...profileData,
      createdAt: serverTimestamp(),
    })
    await signOut(secondaryAuth)
    return cred.user
  } finally {
    await deleteApp(secondaryApp)
  }
}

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

export const updateStaff = async (uid, data) => {
  await updateDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() })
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
