import React, { createContext, useContext, useState, useEffect } from 'react'
import { SmartReminderEngine } from '../utils/reminderEngine'
import { useItems } from '../hooks/useItems'
import { useAuth } from './AuthContext'
import { NOTIFICATION_TYPES } from '../utils/notificationTypes'

const NotificationContext = createContext()

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isEnabled, setIsEnabled] = useState(true)
  const [preferences, setPreferences] = useState({
    globalEnabled: true,
    enabledTypes: Object.values(NOTIFICATION_TYPES),
    quietHours: ['Morning (9 AM - 12 PM)', 'Afternoon (1 PM - 5 PM)'],
    browserNotifications: true,
    soundEnabled: false
  })

  const { user } = useAuth()
  const { items } = useItems()

  // Load preferences on mount
  useEffect(() => {
    const savedPreferences = localStorage.getItem('notificationPreferences')
    if (savedPreferences) {
      try {
        const parsed = JSON.parse(savedPreferences)
        setPreferences(parsed)
        setIsEnabled(parsed.globalEnabled)
      } catch (error) {
        console.error('Error loading notification preferences:', error)
      }
    }
  }, [])

  // Generate notifications when data changes
  useEffect(() => {
    if (user && items) {
      const engine = new SmartReminderEngine(items)
      
      // Generate filtered notifications based on preferences
      const newNotifications = engine.generateFilteredNotifications(preferences)
      
      setNotifications(newNotifications)
      setUnreadCount(newNotifications.length)
      
      // Show browser notifications for high priority alerts
      if (preferences.browserNotifications && isEnabled) {
        newNotifications
          .filter(n => n.priority === 'urgent' || n.priority === 'high')
          .forEach(notification => {
            if ('Notification' in window && Notification.permission === 'granted') {
              try {
                new Notification(notification.title, {
                  body: notification.message,
                  icon: '/favicon.ico',
                  tag: notification.type
                })
              } catch (error) {
                console.error('Error showing browser notification:', error)
              }
            }
          })
      }
    }
  }, [user, items, preferences, isEnabled])

  const markAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.filter(n => 
        n.timestamp !== notificationId && 
        n.projectId !== notificationId && 
        n.taskId !== notificationId
      )
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const markAllAsRead = () => {
    setNotifications([])
    setUnreadCount(0)
  }

  const dismissNotification = (notificationId) => {
    markAsRead(notificationId)
  }

  const toggleNotifications = () => {
    const newEnabledState = !isEnabled
    setIsEnabled(newEnabledState)
    
    // Update preferences when toggling
    const updatedPreferences = {
      ...preferences,
      globalEnabled: newEnabledState
    }
    
    setPreferences(updatedPreferences)
    localStorage.setItem('notificationPreferences', JSON.stringify(updatedPreferences))
    
    // Request notification permission if enabling
    if (newEnabledState && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }

  const updatePreferences = (newPreferences) => {
    setPreferences(newPreferences)
    setIsEnabled(newPreferences.globalEnabled)
    localStorage.setItem('notificationPreferences', JSON.stringify(newPreferences))
  }

  const snoozeNotification = (notificationId, minutes) => {
    if (!minutes) return
    
    // Create a temporary snoozed notification
    const snoozedUntil = new Date(Date.now() + minutes * 60 * 1000)
    const snoozedNotifications = JSON.parse(localStorage.getItem('snoozedNotifications') || '{}')
    
    snoozedNotifications[notificationId] = snoozedUntil.toISOString()
    localStorage.setItem('snoozedNotifications', JSON.stringify(snoozedNotifications))
    
    // Remove from current notifications
    markAsRead(notificationId)
    
    return snoozedUntil
  }

  const value = {
    notifications,
    unreadCount,
    isEnabled,
    preferences,
    markAsRead,
    markAllAsRead,
    dismissNotification,
    toggleNotifications,
    updatePreferences,
    snoozeNotification
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}