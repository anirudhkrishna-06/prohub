import React from 'react'
import { useAuth } from '../contexts/AuthContext'
import LoginPage from '../pages/LoginPage'
import DashboardPage from '../pages/DashboardPage'

function AppRouter() {
  const { user, loading } = useAuth()

  console.log('🔄 AppRouter render - user:', user?.username, 'loading:', loading)

  if (loading) {
    console.log('⏳ AppRouter showing loading state')
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  console.log('🎯 AppRouter decision - showing:', user ? 'Dashboard' : 'Login')

  return user ? <DashboardPage /> : <LoginPage />
}

export default AppRouter