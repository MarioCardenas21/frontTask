// src/state/AuthContext.js
import React, { createContext, useContext, useState } from 'react'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'))

  function loginSuccess(tok, u) {
    setToken(tok); setUser(u)
    localStorage.setItem('token', tok)
    localStorage.setItem('user', JSON.stringify(u))
  }
  function logout() {
    setToken(''); setUser(null)
    localStorage.removeItem('token'); localStorage.removeItem('user')
  }

  return <Ctx.Provider value={{ token, user, loginSuccess, logout }}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)
