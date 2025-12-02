import React, { useState } from 'react'
import { Bell, X, Clock, TrendingUp, Target, Calendar, Settings, CheckCircle2, MoreVertical } from 'lucide-react'
import { useNotifications } from '../../contexts/NotificationContext'
import { NOTIFICATION_TYPES, NOTIFICATION_PRIORITY } from '../../utils/notificationTypes'
import  NotificationPreferences  from './NotificationPreference'

function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(null)
  const [showPreferences, setShowPreferences] = useState(false)
  
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    dismissNotification, 
    isEnabled, 
    toggleNotifications,
    preferences,
    updatePreferences,
    snoozeNotification
  } = useNotifications()

  const snoozeOptions = [
    { label: '30 minutes', minutes: 30 },
    { label: '1 hour', minutes: 60 },
    { label: '2 hours', minutes: 120 },
    { label: 'Until tomorrow', minutes: 24 * 60 },
    { label: 'Custom time...', minutes: null }
  ]

  const handleSnooze = (notificationId, minutes) => {
    if (minutes) {
      snoozeNotification(notificationId, minutes)
      setMenuOpen(null)
    }
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case NOTIFICATION_TYPES.PATTERN_ALERT: return TrendingUp
      case NOTIFICATION_TYPES.PROGRESS_NUDGE: return Target
      case NOTIFICATION_TYPES.STREAK_PROTECTION: return TrendingUp
      case NOTIFICATION_TYPES.TIME_REMINDER: return Clock
      default: return Bell
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case NOTIFICATION_PRIORITY.URGENT: return 'bg-red-100 text-red-800 border-red-200'
      case NOTIFICATION_PRIORITY.HIGH: return 'bg-orange-100 text-orange-800 border-orange-200'
      case NOTIFICATION_PRIORITY.MEDIUM: return 'bg-blue-100 text-blue-800 border-blue-200'
      case NOTIFICATION_PRIORITY.LOW: return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const handleNotificationClick = (notification) => {
    markAsRead(notification.timestamp)
    // TODO: Navigate to relevant page based on notification.action
    setIsOpen(false)
  }

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
      >
        <Bell className="w-5 h-5 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {isOpen && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Notifications</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={markAllAsRead}
                disabled={notifications.length === 0}
                className="text-sm text-blue-600 hover:text-blue-700 disabled:opacity-50"
              >
                Mark all read
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-64 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No new notifications</p>
                <p className="text-gray-400 text-xs mt-1">You're all caught up!</p>
              </div>
            ) : (
              notifications.map((notification) => {
                const Icon = getNotificationIcon(notification.type)
                return (
                  <div
                    key={notification.timestamp}
                    className="p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200 group relative"
                  >
                    <div 
                      className="flex items-start gap-3 cursor-pointer"
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className={`p-2 rounded-lg ${getPriorityColor(notification.priority).split(' ')[0]}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-gray-900 flex-1">
                            {notification.title}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(notification.priority)}`}>
                            {notification.priority}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(notification.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>

                    {/* Snooze Menu Button */}
                    <div className="absolute top-2 right-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setMenuOpen(menuOpen === notification.timestamp ? null : notification.timestamp)
                        }}
                        className="p-1 hover:bg-gray-200 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="w-3 h-3 text-gray-500" />
                      </button>
                      
                      {/* Snooze Dropdown Menu */}
                      {menuOpen === notification.timestamp && (
                        <div className="absolute right-0 top-6 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10 min-w-32">
                          <div className="px-3 py-2 text-xs text-gray-500 border-b border-gray-200">
                            Snooze for:
                          </div>
                          {snoozeOptions.map(option => (
                            <button
                              key={option.label}
                              onClick={(e) => {
                                e.stopPropagation()
                                handleSnooze(notification.timestamp, option.minutes)
                              }}
                              className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                            >
                              {option.label}
                            </button>
                          ))}
                          <div className="border-t border-gray-200 my-1" />
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              dismissNotification(notification.timestamp)
                              setMenuOpen(null)
                            }}
                            className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            Dismiss
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
            <button
              onClick={toggleNotifications}
              className={`text-sm ${
                isEnabled ? 'text-green-600 hover:text-green-700' : 'text-gray-600 hover:text-gray-700'
              }`}
            >
              {isEnabled ? '✓ Enabled' : 'Disabled'}
            </button>
            <button
              onClick={() => setShowPreferences(true)}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Settings className="w-3 h-3" />
              Settings
            </button>
          </div>
        </div>
      )}

      {/* Preferences Modal - You'll need to import and implement this */}
      <NotificationPreferences
        isOpen={showPreferences}
        onClose={() => setShowPreferences(false)}
        preferences={preferences}
        onSave={updatePreferences}
      /> 
    </div>
  )
}

export default NotificationCenter