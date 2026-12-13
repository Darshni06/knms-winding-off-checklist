// npm run seed
// Creates the 1 admin + 10 teacher logins (from scripts/people.json) in Firebase Authentication
// and writes their profiles into Firestore. Safe to run again: existing people are kept.
//
//   npm run seed                      create anything missing
//   npm run seed -- --reset all       also give everyone a NEW password
//   npm run seed -- --reset pp3.teacher@kamalaniketan.example   new password for one person
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import admin from 'firebase-admin'

const here = path.dirname(fileURLToPath(import.meta.url))
const keyPath = path.join(here, 'serviceAccountKey.json')
const peoplePath = path.join(here, 'people.json')

if (!fs.existsSync(keyPath)) {
  console.error('\n✘ scripts/serviceAccountKey.json was not found.')
  console.error('  Firebase console → Project settings → Service accounts → Generate new private key,')
  console.error('  then save the downloaded file as scripts/serviceAccountKey.json\n')
  process.exit(1)
}

const people = JSON.parse(fs.readFileSync(peoplePath, 'utf8'))
const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'))
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) })
const auth = admin.auth()
const db = admin.firestore()

const resetIdx = process.argv.indexOf('--reset')
const resetArg = resetIdx > -1 ? (process.argv[resetIdx + 1] || 'all').toLowerCase() : null

// 10 characters, easy to read out loud (no 0/O, 1/l/I)
const ALPHA = 'abcdefghjkmnpqrstuvwxyz'
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const DIGIT = '23456789'
const pick = set => set[crypto.randomInt(set.length)]
const newPassword = () => {
  const chars = [pick(UPPER), pick(UPPER), pick(ALPHA), pick(ALPHA), pick(ALPHA), pick(ALPHA), pick(DIGIT), pick(DIGIT), pick(DIGIT), pick(DIGIT)]
  for (let i = chars.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]] }
  return chars.join('')
}

const everyone = [
  { ...people.admin, role: 'admin' },
  ...people.teachers.map(t => ({ ...t, role: 'teacher' })),
]

const rows = []
for (const p of everyone) {
  const email = p.email.trim().toLowerCase()
  let user, password = '', status = ''
  try {
    user = await auth.getUserByEmail(email)
    const wantsReset = resetArg === 'all' || resetArg === email
    if (wantsReset) {
      password = newPassword()
      await auth.updateUser(user.uid, { password, displayName: p.name })
      status = 'password reset'
    } else {
      await auth.updateUser(user.uid, { displayName: p.name })
      status = 'already existed (password unchanged)'
    }
  } catch (e) {
    if (e.code !== 'auth/user-not-found') { console.error('\n✘ ' + e.message); process.exit(1) }
    password = newPassword()
    user = await auth.createUser({ email, password, displayName: p.name })
    status = 'created'
  }

  const profile = {
    uid: user.uid, email, name: p.name, role: p.role, active: true,
    ...(p.role === 'teacher' ? { classId: p.classId } : {}),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }
  try {
    await db.collection('users').doc(user.uid).set(profile, { merge: true })
  } catch (e) {
    console.error('\n✘ Could not write to Firestore: ' + e.message)
    console.error('  Make sure you created the Firestore Database in the Firebase console (Build → Firestore Database → Create database).\n')
    process.exit(1)
  }
  rows.push({ name: p.name, email, role: p.role, classId: p.classId || '', password: password || '(unchanged)', status })
  console.log(`✔ ${p.role.padEnd(7)} ${(p.classId || '').padEnd(5)} ${email}  –  ${status}`)
}

const csv = ['Name,Role,Class,Email,Password,Status',
  ...rows.map(r => [r.name, r.role, r.classId, r.email, r.password, r.status].map(v => `"${v}"`).join(','))].join('\n')
const out = path.join(here, 'login-credentials.csv')
fs.writeFileSync(out, csv + '\n')

console.log('\nDone. Logins and passwords are saved in:\n  ' + out)
console.log('Give each teacher their own row only. Do NOT upload this file anywhere (it is git-ignored).\n')
process.exit(0)
