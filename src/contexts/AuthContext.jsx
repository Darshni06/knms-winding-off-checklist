import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase/config'
import { getUserProfile, logoutUser, consumeLoginIntent } from '../firebase/services'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,      setUser]      = useState(null)
  const [profile,   setProfile]   = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async fbUser => {
      if (!fbUser) {
        setUser(null); setProfile(null); setLoading(false)
        return
      }
      try {
        const intent = consumeLoginIntent()
        const prof = await getUserProfile(fbUser.uid)

        let problem = ''
        if (!prof)                              problem = 'This account is not set up for the checklist. Please contact the administrator.'
        else if (prof.active === false)         problem = 'This account has been deactivated. Please contact the administrator.'
        else if (intent && prof.role !== intent) problem = `This is a ${prof.role === 'admin' ? 'Admin' : 'Teacher'} account. Please choose "${prof.role === 'admin' ? 'Admin' : 'Teacher'}" and sign in again.`

        if (problem) {
          setAuthError(problem)
          setUser(null); setProfile(null)
          await logoutUser()
        } else {
          setAuthError('')
          setUser(fbUser); setProfile(prof)
        }
      } catch (e) {
        console.error(e)
        setAuthError('Could not load your account. Check your internet connection and try again.')
        setUser(null); setProfile(null)
        await logoutUser()
      } finally {
        setLoading(false)
      }
    })
    return unsub
  }, [])

  return (
    <AuthContext.Provider value={{ user, profile, loading, authError, clearAuthError: () => setAuthError('') }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
