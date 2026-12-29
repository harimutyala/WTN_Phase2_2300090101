import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { TOKEN_KEY } from '../services/api'
import { authApi, userApi } from '../services/library'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(() => !localStorage.getItem(TOKEN_KEY))

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  // After a page refresh, rebuild the user from the stored token. The server decides the role.
  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY)) {
      userApi.me().then(setUser).catch(logout).finally(() => setReady(true))
    }
    window.addEventListener('library:logout', logout)
    return () => window.removeEventListener('library:logout', logout)
  }, [logout])

  const value = useMemo(() => {
    const accept = ({ token, user }) => {
      localStorage.setItem(TOKEN_KEY, token)
      setUser(user)
      return user
    }
    return {
      user,
      ready,
      logout,
      setUser,
      login: (body) => authApi.login(body).then(accept),
      register: (body) => authApi.register(body).then(accept),
    }
  }, [user, ready, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
