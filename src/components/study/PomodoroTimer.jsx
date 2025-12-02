import React, { useState } from 'react'
import { Play, Pause, RotateCcw, SkipForward, Settings, Target, Coffee } from 'lucide-react'
import { useTimer } from '../../contexts/TimerContext'
import TimerSettings from './TimerSettings'
import { TIMER_MODES } from '../../utils/timerConstant'

function PomodoroTimer() {
  const {
    isActive,
    isPaused,
    timeLeft,
    mode,
    completedSessions,
    totalFocusTime,
    startTimer,
    pauseTimer,
    resetTimer,
    skipTimer,
    switchMode,
    formatTime,
    settings,
    getTodaySessions
  } = useTimer()

  const [showSettings, setShowSettings] = useState(false)

  // Calculate progress percentage
  const progressPercentage = 100 - (timeLeft / settings[mode] * 100)

  // Get mode display information
  const getModeInfo = () => {
    switch (mode) {
      case TIMER_MODES.FOCUS:
        return {
          title: 'Focus Session',
          subtitle: `Session ${completedSessions + 1}`,
          icon: Target,
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          gradient: 'from-red-50 to-orange-50',
          borderColor: 'border-red-200'
        }
      case TIMER_MODES.SHORT_BREAK:
        return {
          title: 'Short Break',
          subtitle: 'Take a quick breather',
          icon: Coffee,
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          gradient: 'from-green-50 to-emerald-50',
          borderColor: 'border-green-200'
        }
      case TIMER_MODES.LONG_BREAK:
        return {
          title: 'Long Break',
          subtitle: 'You earned a longer break!',
          icon: Coffee,
          color: 'text-blue-600',
          bgColor: 'bg-blue-100',
          gradient: 'from-blue-50 to-cyan-50',
          borderColor: 'border-blue-200'
        }
      default:
        return {
          title: 'Focus Session',
          subtitle: 'Time to work!',
          icon: Target,
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          gradient: 'from-red-50 to-orange-50',
          borderColor: 'border-red-200'
        }
    }
  }

  const modeInfo = getModeInfo()
  const Icon = modeInfo.icon

  return (
    <>
      <div className={`rounded-2xl border ${modeInfo.borderColor} bg-gradient-to-br ${modeInfo.gradient} p-6 shadow-lg`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${modeInfo.bgColor}`}>
              <Icon className={`w-5 h-5 ${modeInfo.color}`} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-base">{modeInfo.title}</h3>
              <p className="text-xs text-gray-600">{modeInfo.subtitle}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">
              {Math.floor(totalFocusTime / 60)} min total
            </span>
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 hover:bg-white/50 rounded-full transition-colors"
            >
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Timer Display */}
        <div className="relative flex justify-center items-center my-2">
          {/* Circular Progress */}
          <div className="relative">
            <svg className="transform -rotate-90" width="240" height="240">
              {/* Background circle */}
              <circle
                cx="120"
                cy="120"
                r="108"
                stroke="#e5e7eb"
                strokeWidth="8"
                fill="none"
              />
              
              {/* Progress circle */}
              <circle
                cx="120"
                cy="120"
                r="108"
                stroke={modeInfo.color.replace('text-', '')}
                strokeWidth="8"
                fill="none"
                strokeDasharray={2 * Math.PI * 108}
                strokeDashoffset={2 * Math.PI * 108 * (1 - progressPercentage / 100)}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
                style={{
                  filter: `drop-shadow(0 0 8px ${modeInfo.color.replace('text-', '')}30)`
                }}
              />
            </svg>

            {/* Time Display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-5xl font-bold text-gray-900 mb-1">
                {formatTime(timeLeft)}
              </div>
              <div className="text-xs text-gray-500">
                {mode === TIMER_MODES.FOCUS ? 'Remaining' : 'Break Time'}
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-4 mb-10">
          {/* Reset Button */}
          <button
            onClick={resetTimer}
            className="p-3 bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors shadow-sm"
            title="Reset Timer"
          >
            <RotateCcw className="w-3 h-3 text-gray-600" />
          </button>

          {/* Main Action Button */}
          <button
            onClick={isActive && !isPaused ? pauseTimer : startTimer}
            className={`p-4 rounded-full shadow-lg transform transition-transform hover:scale-105  ${
              mode === TIMER_MODES.FOCUS 
                ? 'bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600' 
                : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
            }`}
          >
            {isActive && !isPaused ? (
              <Pause className="w-4 h-4 text-white" />
            ) : (
              <Play className="w-4 h-4 text-white" />
            )}
          </button>

          {/* Skip Button */}
          <button
            onClick={skipTimer}
            className="p-3 bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors shadow-sm"
            title="Skip Session"
          >
            <SkipForward className="w-3 h-3 text-gray-600" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="mt-8 flex justify-center gap-3">
          <button
            onClick={() => switchMode(TIMER_MODES.FOCUS)}
            className={`px-4 py-2 rounded-full font-medium transition-all text-sm ${
              mode === TIMER_MODES.FOCUS
                ? 'bg-red-100 text-red-700 border border-red-300'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Focus
          </button>
          <button
            onClick={() => switchMode(TIMER_MODES.SHORT_BREAK)}
            className={`px-4 py-2 rounded-full font-medium transition-all text-sm ${
              mode === TIMER_MODES.SHORT_BREAK
                ? 'bg-green-100 text-green-700 border border-green-300'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Short Break
          </button>
          <button
            onClick={() => switchMode(TIMER_MODES.LONG_BREAK)}
            className={`px-4 py-2 rounded-full font-medium transition-all text-sm ${
              mode === TIMER_MODES.LONG_BREAK
                ? 'bg-blue-100 text-blue-700 border border-blue-300'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Long Break
          </button>
        </div>

        {/* Progress Indicators */}

        {/* Progress Indicators - UPDATED */}
        <div className="mt-6 grid grid-cols-3 gap-4 text-center">
        <div className="p-3 bg-white/50 rounded-lg">
            <div className="text-xs text-gray-600 mb-2">Today's Sessions</div>
            <div className="text-xl font-bold text-gray-900">{completedSessions}</div>
            {getTodaySessions().length > 0 && (
            <div className="text-xs text-green-600 mt-1">
                {getTodaySessions().filter(s => s.completed).length} completed
            </div>
            )}
        </div>
        <div className="p-3 bg-white/50 rounded-lg">
            <div className="text-xs text-gray-600 mb-2">Next Long Break</div>
            <div className="text-xl font-bold text-blue-600">
            {settings.sessionsBeforeLongBreak - (completedSessions % settings.sessionsBeforeLongBreak)}
            </div>
            <div className="text-xs text-blue-600 mt-1">
            After {completedSessions % settings.sessionsBeforeLongBreak} more
            </div>
        </div>
        <div className="p-3 bg-white/50 rounded-lg">
            <div className="text-xs text-gray-600 mb-2">Focus Today</div>
            <div className="text-xl font-bold text-green-600">
            {Math.floor(getTodaySessions()
                .filter(s => s.completed && s.mode === 'focus')
                .reduce((sum, s) => sum + (s.duration || 0), 0) / 60)}m
            </div>
            <div className="text-xs text-green-600 mt-1">
            {totalFocusTime > 0 ? `${Math.floor(totalFocusTime / 3600)}h total` : 'Start tracking'}
            </div>
        </div>
        </div>
      </div>

      {/* Settings Modal */}
      <TimerSettings isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </>
  )
}

export default PomodoroTimer