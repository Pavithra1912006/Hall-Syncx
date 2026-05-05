import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../api.js'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('userData')
    if (token && userData) setUser(JSON.parse(userData))
    setLoading(false)
  }, [])

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password })
    localStorage.setItem('token', data.token)
    localStorage.setItem('userData', JSON.stringify(data))
    setUser(data)
  }

  const facultyLogin = async (faculty_id, password) => {
    const { data } = await api.post('/auth/faculty/login', { faculty_id, password })
    localStorage.setItem('token', data.token)
    localStorage.setItem('userData', JSON.stringify(data))
    setUser(data)
  }

  const studentLogin = async (reg_no, password) => {
    const { data } = await api.post('/auth/student/login', { reg_no, password })
    localStorage.setItem('token', data.token)
    localStorage.setItem('userData', JSON.stringify(data))
    setUser(data)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userData')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, facultyLogin, studentLogin, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
