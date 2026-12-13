// Vercel serverless function: the only place that creates, edits or deletes logins.
// It checks that the caller is an active admin, then changes Firebase Authentication
// and the Firestore "users" profile together, so the two never go out of sync.
import admin from 'firebase-admin'

const CLASSES = ['PP1','PP2','PP3','PP4','PP5','PP6','PP7','PP8','PP9','PP10']
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function init() {
  if (admin.apps.length) return
  let raw = (process.env.FIREBASE_SERVICE_ACCOUNT || '').trim()
  if (!raw) throw Object.assign(new Error('FIREBASE_SERVICE_ACCOUNT is not set on Vercel.'), { status: 500 })

  // Forgive common paste mistakes: wrapping quotes, or the whole JSON escaped once
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) raw = raw.slice(1, -1)
  let sa
  try { sa = JSON.parse(raw) }
  catch {
    try { sa = JSON.parse(raw.replace(/\\"/g, '"')) }
    catch { throw Object.assign(new Error('FIREBASE_SERVICE_ACCOUNT on Vercel is not complete JSON. Copy the ENTIRE key file again (from { to }) and redeploy.'), { status: 500 }) }
  }
  if (!sa.private_key || !sa.client_email || !sa.project_id) {
    throw Object.assign(new Error('FIREBASE_SERVICE_ACCOUNT is missing private_key, client_email or project_id. Paste the whole key file.'), { status: 500 })
  }
  sa.private_key = sa.private_key.replace(/\\n/g, '\n')

  const webProject = process.env.VITE_FIREBASE_PROJECT_ID
  if (webProject && webProject !== sa.project_id) {
    throw Object.assign(new Error(`The service-account key is for project "${sa.project_id}" but the website uses "${webProject}". Download the key from the same Firebase project.`), { status: 500 })
  }
  admin.initializeApp({ credential: admin.credential.cert(sa) })
}

const fail = (status, error, code) => Object.assign(new Error(error), { status, code })

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  try {
    init()
    const auth = admin.auth()
    const db = admin.firestore()

    // 1. Who is calling? Must be a signed-in, active admin.
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : ''
    if (!token) throw fail(401, 'Please sign in again.')
    let caller
    try { caller = await auth.verifyIdToken(token) } catch { throw fail(401, 'Your session has expired. Please sign in again.') }
    const callerDoc = await db.collection('users').doc(caller.uid).get()
    if (!callerDoc.exists || callerDoc.data().role !== 'admin' || callerDoc.data().active !== true) {
      throw fail(403, 'Only the administrator can do this.')
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {})
    const { action } = body
    const stamp = admin.firestore.FieldValue.serverTimestamp()

    // ── Create a teacher ──
    if (action === 'create') {
      const name = String(body.name || '').trim()
      const email = String(body.email || '').trim().toLowerCase()
      const password = String(body.password || '')
      const classId = String(body.classId || '')
      if (!name) throw fail(400, 'Please enter a name.')
      if (!EMAIL_RE.test(email)) throw fail(400, 'This email address is not valid.')
      if (password.length < 6) throw fail(400, 'The password needs at least 6 characters.')
      if (!CLASSES.includes(classId)) throw fail(400, 'Please choose a class.')

      let user
      try {
        user = await auth.createUser({ email, password, displayName: name })
      } catch (e) {
        if (e.code === 'auth/email-already-exists') throw fail(409, 'This email already has an account.')
        throw e
      }
      try {
        await db.collection('users').doc(user.uid).set({
          uid: user.uid, email, name, role: 'teacher', classId, active: true, createdAt: stamp,
        })
      } catch (e) {
        await auth.deleteUser(user.uid).catch(() => {}) // never leave a login without a profile
        throw e
      }
      return res.json({ ok: true, uid: user.uid })
    }

    // The remaining actions work on an existing person
    const uid = String(body.uid || '')
    if (!uid) throw fail(400, 'Missing account.')
    const ref = db.collection('users').doc(uid)
    const snap = await ref.get()
    if (!snap.exists) throw fail(404, 'This account was not found.')
    const target = snap.data()

    // ── Edit name / class / email / active / password ──
    if (action === 'update') {
      const authPatch = {}
      const profilePatch = { updatedAt: stamp }

      if (body.name !== undefined) {
        const name = String(body.name).trim()
        if (!name) throw fail(400, 'Please enter a name.')
        authPatch.displayName = name; profilePatch.name = name
      }
      if (body.password) {
        if (String(body.password).length < 6) throw fail(400, 'The password needs at least 6 characters.')
        authPatch.password = String(body.password)
      }
      if (body.email !== undefined && target.role === 'teacher') {
        const email = String(body.email).trim().toLowerCase()
        if (!EMAIL_RE.test(email)) throw fail(400, 'This email address is not valid.')
        if (email !== target.email) { authPatch.email = email; profilePatch.email = email }
      }
      if (body.classId !== undefined && target.role === 'teacher') {
        if (!CLASSES.includes(body.classId)) throw fail(400, 'Please choose a class.')
        profilePatch.classId = body.classId
      }
      if (body.active !== undefined && target.role === 'teacher') {
        if (uid === caller.uid) throw fail(400, 'You cannot deactivate your own account.')
        profilePatch.active = !!body.active
        authPatch.disabled = !body.active // blocks sign-in at the Firebase level too
      }

      if (Object.keys(authPatch).length) {
        try { await auth.updateUser(uid, authPatch) }
        catch (e) {
          if (e.code === 'auth/email-already-exists') throw fail(409, 'This email already has an account.')
          throw e
        }
      }
      await ref.update(profilePatch)
      return res.json({ ok: true })
    }

    // ── Delete a teacher (login + profile). Past checklists are kept. ──
    if (action === 'delete') {
      if (uid === caller.uid || target.role !== 'teacher') throw fail(400, 'Only teacher accounts can be deleted here.')
      try { await auth.deleteUser(uid) } catch (e) { if (e.code !== 'auth/user-not-found') throw e }
      await ref.delete()
      return res.json({ ok: true })
    }

    throw fail(400, 'Unknown action.')
  } catch (e) {
    console.error(e)
    return res.status(e.status || 500).json({ error: e.status ? e.message : 'Server error: ' + String(e.message || 'unknown').slice(0, 220), code: e.code })
  }
}