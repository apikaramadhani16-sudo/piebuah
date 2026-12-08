import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('nial_token')))

  useEffect(() => {
    if (!localStorage.getItem('nial_token')) return
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => localStorage.removeItem('nial_token'))
      .finally(() => setLoading(false))
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    signIn: (data) => {
      localStorage.setItem('nial_token', data.token)
      setUser(data.user)
    },
    signOut: async () => {
      try {
        await api.post('/auth/logout')
      } finally {
        localStorage.removeItem('nial_token')
        setUser(null)
      }
    },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
