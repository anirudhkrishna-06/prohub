import React, { createContext, useContext, useState, useEffect } from 'react'
import { loginUser, validateSession } from '../utils/auth'

const AuthContext = createContext()

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    console.log('🔐 AuthProvider mounted - checking session...')
    const checkAuth = async () => {
      try {
        const userData = validateSession()
        console.log('📋 Session check result:', userData)
        if (userData) {
          setUser(userData)
          console.log('✅ User session restored:', userData.username)
        } else {
          console.log('❌ No active session found')
        }
      } catch (error) {
        console.log('🚫 Session validation error:', error)
      } finally {
        setLoading(false)
        console.log('🏁 Auth initialization complete')
      }
    }

    checkAuth()
  }, [])

  const login = async (username, password) => {
    console.log('🔐 Login attempt for:', username)
    try {
      setError('')
      setLoading(true)
      const userData = await loginUser(username, password)
      console.log('✅ Login successful:', userData)
      setUser(userData)
      setLoading(false)
      return { success: true }
    } catch (error) {
      const errorMessage = error.message || 'Login failed. Please try again.'
      console.log('❌ Login failed:', errorMessage)
      setError(errorMessage)
      setLoading(false)
      return { success: false, error: errorMessage }
    }
  }

  const logout = () => {
    console.log('🚪 Logging out user:', user?.username)
    localStorage.removeItem('currentUser')
    setUser(null)
    setError('')
  }

  const clearError = () => {
    setError('')
  }

  const value = {
    user,
    login,
    logout,
    loading,
    error,
    clearError
  }

  console.log('🔄 AuthContext render - user:', user?.username, 'loading:', loading)

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}