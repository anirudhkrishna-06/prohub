import React, { useState, useEffect, useRef } from 'react'
import { AlertTriangle, Target, Zap, Shield, BarChart3 } from 'lucide-react'

function DistractionMonitor() {
  const [tabSwitches, setTabSwitches] = useState(0)
  const [focusScore, setFocusScore] = useState(100)
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [sessionStart, setSessionStart] = useState(null)
  const [sessionDuration, setSessionDuration] = useState(0)
  
  const lastSwitchTime = useRef(Date.now())
  const switchCount = useRef(0)
  const sessionTimer = useRef(null)

  // Start monitoring
  const startMonitoring = () => {
    setIsMonitoring(true)
    setSessionStart(new Date())
    switchCount.current = 0
    setTabSwitches(0)
    setFocusScore(100)
    
    // Start session timer
    sessionTimer.current = setInterval(() => {
      setSessionDuration(prev => prev + 1)
    }, 1000)

    // Listen for visibility changes (tab switches)
    document.addEventListener('visibilitychange', handleVisibilityChange)
  }

  // Stop monitoring
  const stopMonitoring = () => {
    setIsMonitoring(false)
    if (sessionTimer.current) {
      clearInterval(sessionTimer.current)
    }
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }

  // Handle tab visibility changes
  const handleVisibilityChange = () => {
    if (document.hidden) {
      // User switched tabs
      const now = Date.now()
      const timeSinceLastSwitch = now - lastSwitchTime.current
      
      // Only count as distraction if at least 5 seconds since last switch
      if (timeSinceLastSwitch > 5000) {
        switchCount.current += 1
        setTabSwitches(switchCount.current)
        
        // Calculate new focus score (max 100, min 0)
        const newScore = Math.max(0, 100 - (switchCount.current * 15))
        setFocusScore(newScore)
        
        // Show gentle notification if score drops below 50
        if (newScore < 50 && isMonitoring) {
          showFocusNotification()
        }
      }
      
      lastSwitchTime.current = now
    }
  }

  // Show browser notification
  const showFocusNotification = () => {
    if (Notification.permission === 'granted') {
      new Notification('Focus Alert 🎯', {
        body: 'You\'re switching tabs frequently. Try to stay focused!',
        icon: '/favicon.ico',
        requireInteraction: false
      })
    }
  }

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Get focus level description
  const getFocusLevel = () => {
    if (focusScore >= 80) return { label: 'Excellent', color: 'text-green-600', bgColor: 'bg-green-100' }
    if (focusScore >= 60) return { label: 'Good', color: 'text-blue-600', bgColor: 'bg-blue-100' }
    if (focusScore >= 40) return { label: 'Fair', color: 'text-yellow-600', bgColor: 'bg-yellow-100' }
    return { label: 'Needs Improvement', color: 'text-red-600', bgColor: 'bg-red-100' }
  }

  // Cleanup
  useEffect(() => {
    return () => {
      stopMonitoring()
    }
  }, [])

  useEffect(() => {
  if (isMonitoring && sessionStart) {
    const sessions = getSessionHistory()
    const todaySessions = sessions.filter(s => 
      s.completed && 
      new Date(s.startTime).toDateString() === new Date().toDateString()
    )
    
    const totalFocusTime = todaySessions.reduce((sum, session) => 
      sum + (session.duration || 0), 0
    )
    
    setSessionDuration(Math.floor(totalFocusTime / 60)) // Convert to minutes
  }
}, [isMonitoring, sessionStart])

  const focusLevel = getFocusLevel()

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-orange-100 to-amber-100 rounded-lg">
            <Shield className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Distraction Monitor</h3>
            <p className="text-sm text-gray-500">Track your focus and minimize distractions</p>
          </div>
        </div>
        
        <button
          onClick={isMonitoring ? stopMonitoring : startMonitoring}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            isMonitoring
              ? 'bg-red-100 text-red-700 hover:bg-red-200'
              : 'bg-green-100 text-green-700 hover:bg-green-200'
          }`}
        >
          {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
        </button>
      </div>

      {/* Focus Score */}
      <div className="mb-6">
        <div className="bg-gray-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-gray-900">
                {sessionDuration > 0 && tabSwitches > 0 
                ? `${Math.round(sessionDuration / tabSwitches)}m` 
                : '0m'}
            </div>
            <div className="text-sm text-gray-500">Avg Focus Time</div>
        </div>
        
        <div className="relative h-6 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 transition-all duration-500"
            style={{ width: `${focusScore}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-bold text-gray-900 mix-blend-overlay">
              {focusScore}/100
            </span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{tabSwitches}</div>
          <div className="text-sm text-gray-500">Tab Switches</div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">
            {sessionDuration > 0 ? formatTime(sessionDuration) : '00:00'}
          </div>
          <div className="text-sm text-gray-500">Session Time</div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">
            {sessionDuration > 0 ? Math.round((sessionDuration / (tabSwitches || 1)) / 60) : '0'}m
          </div>
          <div className="text-sm text-gray-500">Avg Focus Time</div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
            <Zap className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-1">Focus Tips</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Use the Pomodoro technique (25 mins focus, 5 mins break)</li>
              <li>• Close unnecessary browser tabs</li>
              <li>• Put your phone on silent and out of sight</li>
              <li>• Use ambient sounds to mask distractions</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Warnings */}
      {focusScore < 50 && isMonitoring && (
        <div className="mt-4 bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-100 rounded-lg flex-shrink-0">
              <AlertTriangle className="w-4 h-4 text-red-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-1">Focus Alert</h4>
              <p className="text-sm text-red-700">
                You're switching tabs frequently. Try to stay on task for longer periods!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DistractionMonitor