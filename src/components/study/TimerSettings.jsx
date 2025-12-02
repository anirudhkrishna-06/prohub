import React, { useState } from 'react'
import { X, Save, Volume2, Bell, RefreshCw } from 'lucide-react'
import { useTimer } from '../../contexts/TimerContext'
import { TIMER_MODES } from '../../utils/timerConstant'

function TimerSettings({ isOpen, onClose }) {
  const { settings, updateSettings } = useTimer()
  const [localSettings, setLocalSettings] = useState(settings)

  if (!isOpen) return null

  const handleSave = () => {
    updateSettings(localSettings)
    onClose()
  }

  const handleReset = () => {
    setLocalSettings({
      [TIMER_MODES.FOCUS]: 25 * 60,
      [TIMER_MODES.SHORT_BREAK]: 5 * 60,
      [TIMER_MODES.LONG_BREAK]: 15 * 60,
      sessionsBeforeLongBreak: 4,
      autoStartBreaks: true,
      autoStartFocus: false,
      soundEnabled: true,
      desktopNotifications: true
    })
  }

  const formatMinutes = (seconds) => Math.floor(seconds / 60)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-sm font-semibold text-gray-900">Timer Settings</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-2 max-h-[70vh] overflow-y-auto">
          {/* Timer Durations */}
          <div className="space-y-1">
            <h3 className="font-semibold text-gray-900">Timer Durations</h3>
            
            <div className="space-y-1 text-xs">
              {Object.entries(TIMER_MODES).map(([key, mode]) => (
                <div key={mode} className="flex items-center justify-between">
                  <label className="text-sm text-gray-700 capitalize">
                    {mode.replace('_', ' ')} (minutes)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={formatMinutes(localSettings[mode])}
                    onChange={(e) => setLocalSettings(prev => ({
                      ...prev,
                      [mode]: parseInt(e.target.value) * 60
                    }))}
                    className="w-20 px-3 py-1 border border-gray-300 rounded-lg text-center"
                  />
                </div>
              ))}
              
              <div className="flex items-center justify-between">
                <label className="text-sm text-gray-700">
                  Sessions before long break
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={localSettings.sessionsBeforeLongBreak}
                  onChange={(e) => setLocalSettings(prev => ({
                    ...prev,
                    sessionsBeforeLongBreak: parseInt(e.target.value)
                  }))}
                  className="w-20 px-3 py-1 border border-gray-300 rounded-lg text-center"
                />
              </div>
            </div>
          </div>

          {/* Auto Start Settings */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900">Auto Start</h3>
            
            {[
              { key: 'autoStartBreaks', label: 'Auto-start breaks', icon: RefreshCw },
              { key: 'autoStartFocus', label: 'Auto-start focus sessions', icon: RefreshCw }
            ].map(setting => (
              <div key={setting.key} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <setting.icon className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700">{setting.label}</span>
                </div>
                <button
                  onClick={() => setLocalSettings(prev => ({
                    ...prev,
                    [setting.key]: !prev[setting.key]
                  }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    localSettings[setting.key] ? 'bg-blue-500' : 'bg-gray-300'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    localSettings[setting.key] ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            ))}
          </div>

          {/* Sound & Notifications */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900">Sound & Notifications</h3>
            
            {[
              { key: 'soundEnabled', label: 'Sound effects', icon: Volume2 },
              { key: 'desktopNotifications', label: 'Desktop notifications', icon: Bell }
            ].map(setting => (
              <div key={setting.key} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <setting.icon className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700">{setting.label}</span>
                </div>
                <button
                  onClick={() => setLocalSettings(prev => ({
                    ...prev,
                    [setting.key]: !prev[setting.key]
                  }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    localSettings[setting.key] ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    localSettings[setting.key] ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            ))}
          </div>

          {/* Reset Button */}
          <div className="pt-4 border-t border-gray-200">
            <button
              onClick={handleReset}
              className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              Reset to Default Settings
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="flex-1 btn-secondary py-3"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 btn-primary flex items-center justify-center gap-2 py-3"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  )
}

export default TimerSettings