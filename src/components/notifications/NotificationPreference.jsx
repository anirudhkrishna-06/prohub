import React, { useState, useEffect } from 'react'
import { Bell, BellOff, Clock, TrendingUp, Target, Save, X } from 'lucide-react'
import { NOTIFICATION_TYPES } from '../../utils/notificationTypes'

function NotificationPreferences({ isOpen, onClose, preferences, onSave }) {

  // 🔥 Safe defaults (prevents undefined.globalEnabled crash)
  const defaultPrefs = {
    globalEnabled: true,
    enabledTypes: [],
    quietHours: [],
    browserNotifications: false,
    soundEnabled: false
  }

  // 🔥 Ensure state always has values
  const [localPreferences, setLocalPreferences] = useState(preferences ?? defaultPrefs)

  // 🔥 Sync when preferences load later
  useEffect(() => {
    if (preferences) {
      setLocalPreferences({ ...defaultPrefs, ...preferences })
    }
  }, [preferences])


  if (!isOpen) return null

  const notificationTypes = [
    {
      type: NOTIFICATION_TYPES.PATTERN_ALERT,
      label: 'Pattern Alerts',
      description: 'Smart suggestions based on your working habits',
      icon: TrendingUp,
      default: true
    },
    {
      type: NOTIFICATION_TYPES.PROGRESS_NUDGE,
      label: 'Progress Reminders', 
      description: 'Gentle nudges when projects need updates',
      icon: Target,
      default: true
    },
    {
      type: NOTIFICATION_TYPES.STREAK_PROTECTION,
      label: 'Streak Protection',
      description: 'Alerts to maintain your consistency streaks',
      icon: TrendingUp,
      default: true
    },
    {
      type: NOTIFICATION_TYPES.TIME_REMINDER,
      label: 'Deadline Alerts',
      description: 'Reminders for approaching due dates',
      icon: Clock,
      default: true
    }
  ]

  const timingOptions = [
    { label: 'Early Bird (7 AM - 10 AM)', start: 7, end: 10 },
    { label: 'Morning (9 AM - 12 PM)', start: 9, end: 12 },
    { label: 'Afternoon (1 PM - 5 PM)', start: 13, end: 17 },
    { label: 'Evening (6 PM - 9 PM)', start: 18, end: 21 },
    { label: 'Night Owl (8 PM - 11 PM)', start: 20, end: 23 }
  ]

  const handleToggleType = (type) => {
    setLocalPreferences(prev => ({
      ...prev,
      enabledTypes: prev.enabledTypes.includes(type)
        ? prev.enabledTypes.filter(t => t !== type)
        : [...prev.enabledTypes, type]
    }))
  }

  const handleToggleTiming = (timing) => {
    setLocalPreferences(prev => ({
      ...prev,
      quietHours: prev.quietHours.includes(timing)
        ? prev.quietHours.filter(t => t !== timing)
        : [...prev.quietHours, timing]
    }))
  }

  const handleSave = () => {
    onSave(localPreferences)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-slide-up">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Bell className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Notification Preferences</h2>
              <p className="text-sm text-gray-500">Customize your smart reminders</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">

          {/* Global Toggle */}
          <div className="card bg-gradient-to-br from-gray-50 to-blue-50 border-blue-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${localPreferences.globalEnabled ? 'bg-green-100' : 'bg-gray-100'}`}>
                  {localPreferences.globalEnabled
                    ? <Bell className="w-5 h-5 text-green-600" />
                    : <BellOff className="w-5 h-5 text-gray-600" />
                  }
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Enable Notifications</h3>
                  <p className="text-sm text-gray-500">
                    {localPreferences.globalEnabled ? 'Smart reminders are active' : 'All notifications are disabled'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setLocalPreferences(prev => ({ ...prev, globalEnabled: !prev.globalEnabled }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  localPreferences.globalEnabled ? 'bg-green-500' : 'bg-gray-300'
                }`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  localPreferences.globalEnabled ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>


          {/* Notification Types */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Notification Types</h3>
            <div className="space-y-3">
              {notificationTypes.map((typeConfig) => {
                const Icon = typeConfig.icon
                const isEnabled = localPreferences.enabledTypes.includes(typeConfig.type)

                return (
                  <div key={typeConfig.type} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">

                    <div className="flex items-center gap-3 flex-1">
                      <div className={`p-2 rounded-lg ${isEnabled ? 'bg-blue-100' : 'bg-gray-100'}`}>
                        <Icon className={`w-4 h-4 ${isEnabled ? 'text-blue-600' : 'text-gray-400'}`} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{typeConfig.label}</h4>
                        <p className="text-sm text-gray-500">{typeConfig.description}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleType(typeConfig.type)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        isEnabled ? 'bg-blue-500' : 'bg-gray-300'
                      }`}>
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        isEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>


          {/* Quiet Hours */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Preferred Notification Times</h3>
            <p className="text-sm text-gray-500 mb-4">Only receive notifications during these hours (except urgent deadlines)</p>
            <div className="grid grid-cols-1 gap-2">
              {timingOptions.map((timing) => {
                const isSelected = localPreferences.quietHours.includes(timing.label)

                return (
                  <button key={timing.label} onClick={() => handleToggleTiming(timing.label)}
                    className={`p-3 rounded-lg border-2 text-left transition-all duration-200 ${
                      isSelected ? 'bg-blue-50 border-blue-200 transform scale-[1.02]' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}>

                    <div className="flex items-center justify-between">
                      <span className={`font-medium ${isSelected ? 'text-blue-700' : 'text-gray-700'}`}>
                        {timing.label}
                      </span>
                      <div className={`w-3 h-3 rounded-full border-2 ${isSelected ? 'bg-blue-500 border-blue-500' : 'bg-white border-gray-300'}`} />
                    </div>

                    <p className={`text-sm ${isSelected ? 'text-blue-600' : 'text-gray-500'}`}>
                      {timing.start > 12 ? timing.start - 12 : timing.start}{timing.start < 12 ? 'AM' : 'PM'} - {timing.end > 12 ? timing.end - 12 : timing.end}{timing.end < 12 ? 'AM' : 'PM'}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>


          {/* Priority Settings */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Priority Settings</h3>
            <div className="space-y-3">

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Browser Notifications</h4>
                  <p className="text-sm text-gray-500">Show desktop alerts for high priority items</p>
                </div>
                <button onClick={() => setLocalPreferences(prev => ({
                    ...prev, browserNotifications: !prev.browserNotifications
                  }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    localPreferences.browserNotifications ? 'bg-green-500' : 'bg-gray-300'
                  }`}>
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    localPreferences.browserNotifications ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Sound Effects</h4>
                  <p className="text-sm text-gray-500">Play subtle sounds for urgent notifications</p>
                </div>
                <button onClick={() => setLocalPreferences(prev => ({
                    ...prev, soundEnabled: !prev.soundEnabled
                  }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                   localPreferences.soundEnabled ? 'bg-blue-500' : 'bg-gray-300'
                  }`}>
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                   localPreferences.soundEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button onClick={onClose} className="flex-1 btn-secondary py-3">Cancel</button>
          <button onClick={handleSave} className="flex-1 btn-primary flex items-center justify-center gap-2 py-3">
            <Save className="w-4 h-4" />
            Save Preferences
          </button>
        </div>

      </div>
    </div>
  )
}

export default NotificationPreferences
