// npm run setup:env
// Paste the "firebaseConfig" block from the Firebase console. This writes the .env file for you.
import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const KEYS = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'VITE_FIREBASE_APP_ID',
}

console.log('\nPaste the whole firebaseConfig block from the Firebase console here.')
console.log('(It starts with "const firebaseConfig = {" and ends with "};"). It will finish by itself.\n')

const rl = readline.createInterface({ input: process.stdin })
let text = ''
const found = () => {
  const out = {}
  for (const k of Object.keys(KEYS)) {
    const m = text.match(new RegExp(k + '\\s*:\\s*["\']([^"\']+)["\']'))
    if (m) out[k] = m[1]
  }
  return out
}

let done = false
const finish = () => {
  if (done) return
  done = true
  rl.close()
  const vals = found()
  const missing = Object.keys(KEYS).filter(k => !vals[k])
  if (missing.length) {
    console.error('\nCould not find: ' + missing.join(', ') + '\nCopy the full block from Firebase → Project settings → Your apps and run the command again.')
    process.exit(1)
  }
  const env = Object.entries(KEYS).map(([k, v]) => `${v}=${vals[k]}`).join('\n') + '\n'
  fs.writeFileSync(path.join(root, '.env'), env)
  console.log('\n✔ .env file created with these 6 lines (you will paste the same lines into Vercel later):\n')
  console.log(env)
}

rl.on('line', line => {
  text += line + '\n'
  if (Object.keys(KEYS).every(k => found()[k])) finish()
})
rl.on('close', finish)
