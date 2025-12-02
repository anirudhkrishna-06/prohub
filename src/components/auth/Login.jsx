import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { Eye, EyeOff, LogIn, Users } from 'lucide-react'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  
  const { login, error, clearError } = useAuth()

  // Clear error when component mounts or when inputs change
  useEffect(() => {
    clearError()
  }, [username, password, clearError])

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearError()

    if (!username.trim() || !password.trim()) {
      // We'll handle this validation locally since it's not an auth error
      return
    }

    setIsLoading(true)
    const result = await login(username, password)
    setIsLoading(false)
  }

  // Demo accounts from our CSV
  const demoAccounts = [
    { username: 'john_doe', password: 'password123' },
    { username: 'jane_smith', password: 'hello456' },
    { username: 'test_user', password: 'test789' }
  ]

  const fillDemoAccount = (demo) => {
    setUsername(demo.username)
    setPassword(demo.password)
    clearError()
  }

  // Local validation for empty fields
  const hasEmptyFields = !username.trim() || !password.trim()

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center bg-fit bg-center bg-repeat"
      style={{ backgroundImage: `url("/src/assets/bgimage.jpg")` }}   // <── BACKGROUND ADDED HERE
    >
    <div className="w-full max-w-md mx-4">
      {/* Login Card */}
      <div className="bg-white rounded-[30px] shadow-xl border border-black overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-black px-6 py-8 text-center">
          
          <h1 className="text-2xl font-bold text-white mb-2">
            LOGIN
          </h1>
        </div>

        {/* Login Form */}
        <div className="px-6 py-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label htmlFor="username" className="block text-xs font-medium text-gray-700 mb-2">
                Username
              </label>
              <div className="relative">
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-field pl-10 rounded-full text-sm placeholder:text-sm placeholder:opacity-60 py-2"
                  placeholder="Enter your username"
                  disabled={isLoading}
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Users className="h-5 w-5 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-xs font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10 rounded-full text-sm placeholder:text-sm placeholder:opacity-60 py-2"
                  placeholder="Enter your password"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            {/* Empty Fields Warning */}
            

            

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading || hasEmptyFields}
              className="bg-black text-sm text-white w-[30%] mx-auto flex items-center justify-center gap-1 py-3 rounded-full disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                </>
              )}
            </button>
          </form>
          
        </div>

        {/* Footer */}
        
      </div>
    </div>
    </div>
  )
}

export default Login