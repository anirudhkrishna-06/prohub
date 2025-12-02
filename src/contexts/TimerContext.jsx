import React, { createContext, useContext, useState, useEffect, useRef } from 'react'
import { TIMER_MODES, DEFAULT_TIMER_SETTINGS } from '../utils/timerConstant'

const TimerContext = createContext()

export function useTimer() {
  const context = useContext(TimerContext)
  if (!context) {
    throw new Error('useTimer must be used within TimerProvider')
  }
  return context
}

export function TimerProvider({ children }) {
  const [isActive, setIsActive] = useState(false)
  const [isPaused, setIsPaused] = useState(true)
  const [timeLeft, setTimeLeft] = useState(DEFAULT_TIMER_SETTINGS[TIMER_MODES.FOCUS])
  const [mode, setMode] = useState(TIMER_MODES.FOCUS)
  const [completedSessions, setCompletedSessions] = useState(0)
  const [totalFocusTime, setTotalFocusTime] = useState(0)
  const [settings, setSettings] = useState(DEFAULT_TIMER_SETTINGS)
  
  const timerRef = useRef(null)
  const sessionHistory = useRef([])

  // Format time for display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Start the timer
  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    
    setIsActive(true)
    setIsPaused(false)
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleTimerComplete()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    // Record session start
    if (mode === TIMER_MODES.FOCUS && timeLeft === settings[TIMER_MODES.FOCUS]) {
      sessionHistory.current.push({
        id: Date.now(),
        mode,
        startTime: new Date().toISOString(),
        duration: settings[TIMER_MODES.FOCUS],
        completed: false
      })
    }
  }

  // Pause the timer
  const pauseTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
      setIsPaused(true)
    }
  }

  // Reset the timer
  const resetTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    
    setIsActive(false)
    setIsPaused(true)
    setTimeLeft(settings[mode])
    
    // Mark current session as incomplete
    if (sessionHistory.current.length > 0) {
      const lastSession = sessionHistory.current[sessionHistory.current.length - 1]
      if (!lastSession.completed) {
        sessionHistory.current[sessionHistory.current.length - 1].completed = false
      }
    }
  }

  // Skip current session
  const skipTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    
    handleTimerComplete()
  }

  // Handle timer completion
  const handleTimerComplete = () => {
    // Mark session as completed
    if (sessionHistory.current.length > 0) {
      const lastSession = sessionHistory.current[sessionHistory.current.length - 1]
      lastSession.completed = true
      lastSession.endTime = new Date().toISOString()
      
      if (mode === TIMER_MODES.FOCUS) {
        setCompletedSessions(prev => prev + 1)
        setTotalFocusTime(prev => prev + settings[TIMER_MODES.FOCUS])
      }
    }

    // Play sound
    if (settings.soundEnabled) {
      playNotificationSound()
    }

    // Show desktop notification
    if (settings.desktopNotifications && Notification.permission === 'granted') {
      const notificationTitle = mode === TIMER_MODES.FOCUS ? 'Focus Session Complete! 🎯' : 'Break Time! ☕️'
      const notificationBody = mode === TIMER_MODES.FOCUS 
        ? 'Great work! Time for a break.' 
        : 'Break is over. Ready to focus?'
      
      new Notification(notificationTitle, {
        body: notificationBody,
        icon: '/favicon.ico'
      })
    }

    // Switch to next mode
    switchMode()
  }

  // Switch to next timer mode
  const switchMode = (manualMode = null) => {
    let nextMode = mode
    
    if (manualMode) {
      nextMode = manualMode
    } else if (mode === TIMER_MODES.FOCUS) {
      nextMode = completedSessions % settings.sessionsBeforeLongBreak === 0 
        ? TIMER_MODES.LONG_BREAK 
        : TIMER_MODES.SHORT_BREAK
    } else {
      nextMode = TIMER_MODES.FOCUS
    }
    
    setMode(nextMode)
    setTimeLeft(settings[nextMode])
    setIsActive(false)
    setIsPaused(true)
    
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  // Update settings
  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
    localStorage.setItem('pomodoroSettings', JSON.stringify({ ...settings, ...newSettings }))
    
    // Update current time if mode changed
    setTimeLeft(({ ...settings, ...newSettings })[mode])
  }

  // Play notification sound
  const playNotificationSound = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)()
    
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1)
    
    gainNode.gain.setValueAtTime(0.5, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.5)
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('pomodoroSettings')
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }, [])

  useEffect(() => {
    if (sessionHistory.current.length > 0) {
        const sessionsToSave = sessionHistory.current.slice(-50) // Keep last 50 sessions
        localStorage.setItem('pomodoroSessions', JSON.stringify(sessionsToSave))
    }
    }, [sessionHistory.current])

  useEffect(() => {
    const savedSessions = localStorage.getItem('pomodoroSessions')
    if (savedSessions) {
        try {
        const parsedSessions = JSON.parse(savedSessions)
        sessionHistory.current = parsedSessions
        
        // Calculate totals from saved sessions
        const completedFocusSessions = parsedSessions.filter(s => 
            s.completed && s.mode === TIMER_MODES.FOCUS
        )
        setCompletedSessions(completedFocusSessions.length)
        
        const totalFocus = completedFocusSessions.reduce((sum, s) => sum + (s.duration || 0), 0)
        setTotalFocusTime(totalFocus)
        } catch (error) {
        console.error('Error loading saved sessions:', error)
        }
    }
    }, [])


  const value = {
    // State
    isActive,
    isPaused,
    timeLeft,
    mode,
    completedSessions,
    totalFocusTime,
    settings,
    
    // Actions
    startTimer,
    pauseTimer,
    resetTimer,
    skipTimer,
    switchMode,
    updateSettings,
    formatTime,
    
    // Data
    getSessionHistory: () => sessionHistory.current,
    getTodaySessions: () => {
      const today = new Date().toDateString()
      return sessionHistory.current.filter(session => 
        new Date(session.startTime).toDateString() === today
      )
    }
  }

  return (
    <TimerContext.Provider value={value}>
      {children}
    </TimerContext.Provider>
  )
}