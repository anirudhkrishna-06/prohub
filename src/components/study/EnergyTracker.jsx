import React, { useState, useEffect } from 'react'
import { Battery, BatteryCharging, BatteryLow, Zap, Coffee, Moon } from 'lucide-react'
import { useTimer } from '../../contexts/TimerContext'

// Move these constants INSIDE the component file
const ENERGY_LEVELS = [
  {
    level: 5,
    label: 'Peak Energy',
    icon: BatteryCharging,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    description: 'Fully charged and ready to tackle complex tasks'
  },
  {
    level: 4,
    label: 'High Energy',
    icon: Battery,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    description: 'Feeling good and productive'
  },
  {
    level: 3,
    label: 'Moderate Energy',
    icon: Battery,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    description: 'Steady pace, good for routine work'
  },
  {
    level: 2,
    label: 'Low Energy',
    icon: BatteryLow,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    description: 'Time for a break or lighter tasks'
  },
  {
    level: 1,
    label: 'Exhausted',
    icon: BatteryLow,
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    description: 'Need rest and recovery'
  }
]

const ENERGY_BOOSTERS = [
  { icon: Coffee, label: 'Short Break', time: '5 min', effect: '+1 Energy' },
  { icon: Zap, label: 'Quick Walk', time: '10 min', effect: '+2 Energy' },
  { icon: Moon, label: 'Power Nap', time: '20 min', effect: '+3 Energy' }
]

function EnergyTracker() {
  const [currentEnergy, setCurrentEnergy] = useState(3)
  const [energyHistory, setEnergyHistory] = useState([])
  const [selectedBooster, setSelectedBooster] = useState(null)
  
  const { getTodaySessions } = useTimer()

  // Calculate energy based on today's sessions
  useEffect(() => {
    const todaySessions = getTodaySessions()
    const completedSessions = todaySessions.filter(s => s.completed && s.mode === 'focus')
    
    if (completedSessions.length > 0) {
      // Energy decreases with more sessions (fatigue)
      const sessionCount = completedSessions.length
      let calculatedEnergy = 5 - Math.floor(sessionCount / 2)
      
      // But increases with shorter recent breaks (recovery)
      const recentSessions = completedSessions.slice(-3)
      const hasRecentBreak = recentSessions.some(s => 
        s.mode === 'short_break' || s.mode === 'long_break'
      )
      
      if (hasRecentBreak) calculatedEnergy = Math.min(5, calculatedEnergy + 1)
      
      setCurrentEnergy(Math.max(1, Math.min(5, calculatedEnergy)))
    }
  }, [getTodaySessions])

  const currentLevel = ENERGY_LEVELS.find(level => level.level === currentEnergy)
  const Icon = currentLevel?.icon || Battery

  const logEnergyLevel = (level) => {
    setCurrentEnergy(level)
    const log = {
      level,
      timestamp: new Date().toISOString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    setEnergyHistory(prev => [log, ...prev.slice(0, 4)]) // Keep last 5 entries
  }

  const applyBooster = (booster) => {
    setSelectedBooster(booster)
    const boostAmount = parseInt(booster.effect.replace('+', '').replace(' Energy', ''))
    const newEnergy = Math.min(5, currentEnergy + boostAmount)
    setCurrentEnergy(newEnergy)
    
    // Reset selection after animation
    setTimeout(() => setSelectedBooster(null), 1500)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-yellow-100 to-amber-100 rounded-lg">
            <Zap className="w-5 h-5 text-yellow-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Energy Tracker</h3>
            <p className="text-sm text-gray-500">Monitor your mental energy levels</p>
          </div>
        </div>
        
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${currentLevel.bgColor} ${currentLevel.color}`}>
          {currentLevel.label}
        </div>
      </div>

      {/* Current Energy Display */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium text-gray-900">Current Energy Level</h4>
          <div className="text-sm text-gray-500">
            {currentLevel.description}
          </div>
        </div>

        {/* Energy Meter */}
        <div className="relative h-24 mb-4">
          {/* Energy Bars */}
          <div className="absolute inset-0 flex items-end gap-1">
            {[1, 2, 3, 4, 5].map(level => (
              <div
                key={level}
                onClick={() => logEnergyLevel(level)}
                className={`flex-1 rounded-t-lg transition-all duration-300 cursor-pointer hover:opacity-90 ${
                  level <= currentEnergy
                    ? (() => {
                        switch(level) {
                          case 5: return 'bg-gradient-to-t from-green-500 to-green-400';
                          case 4: return 'bg-gradient-to-t from-blue-500 to-blue-400';
                          case 3: return 'bg-gradient-to-t from-yellow-500 to-yellow-400';
                          case 2: return 'bg-gradient-to-t from-orange-500 to-orange-400';
                          case 1: return 'bg-gradient-to-t from-red-500 to-red-400';
                          default: return 'bg-gray-200';
                        }
                      })()
                    : 'bg-gray-200'
                }`}
                style={{ height: `${level * 15 + 20}%` }}
              />
            ))}
          </div>
          
          {/* Level Labels */}
          <div className="absolute -bottom-6 left-0 right-0 flex justify-between text-xs text-gray-500">
            {[1, 2, 3, 4, 5].map(level => (
              <div key={level} className="text-center">
                <div className="font-medium">{level}</div>
                <div className="text-xs">Level</div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center mt-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Icon className={`w-6 h-6 ${currentLevel.color}`} />
            <span className="text-2xl font-bold text-gray-900">{currentEnergy}/5</span>
          </div>
          <p className="text-sm text-gray-600">Click on bars to update your energy level</p>
        </div>
      </div>

      {/* Energy Boosters */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Quick Energy Boosters</h4>
        <div className="grid grid-cols-3 gap-2">
          {ENERGY_BOOSTERS.map((booster, index) => {
            const BoosterIcon = booster.icon
            const isSelected = selectedBooster?.label === booster.label
            
            return (
              <button
                key={booster.label}
                onClick={() => applyBooster(booster)}
                disabled={isSelected}
                className={`p-3 rounded-xl border-2 transition-all duration-300 ${
                  isSelected
                    ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-300 transform scale-105'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <div className={`p-2 rounded-lg ${isSelected ? 'bg-green-100' : 'bg-white'}`}>
                    <BoosterIcon className={`w-4 h-4 ${isSelected ? 'text-green-600' : 'text-gray-400'}`} />
                  </div>
                  <div className="text-center">
                    <div className={`text-xs font-medium ${
                      isSelected ? 'text-green-700' : 'text-gray-700'
                    }`}>
                      {booster.label}
                    </div>
                    <div className="text-xs text-gray-500">{booster.time}</div>
                    {isSelected && (
                      <div className="text-xs text-green-600 font-medium animate-pulse">
                        {booster.effect} ✓
                      </div>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Energy History */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-4">
        <h4 className="font-medium text-gray-900 mb-3">Recent Energy Levels</h4>
        <div className="space-y-2">
          {energyHistory.length > 0 ? (
            energyHistory.map((log, index) => {
              const levelInfo = ENERGY_LEVELS.find(l => l.level === log.level)
              return (
                <div key={index} className="flex items-center justify-between p-2 bg-white/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className={`p-1 rounded ${levelInfo.bgColor}`}>
                      <levelInfo.icon className={`w-3 h-3 ${levelInfo.color}`} />
                    </div>
                    <span className="text-sm text-gray-700">{levelInfo.label}</span>
                  </div>
                  <span className="text-xs text-gray-500">{log.time}</span>
                </div>
              )
            })
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-gray-500">No energy logs yet</p>
              <p className="text-xs text-gray-400">Update your energy level to start tracking</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default EnergyTracker