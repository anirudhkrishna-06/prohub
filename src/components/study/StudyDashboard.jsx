import React, { useState } from 'react'
import { Target, Music, Shield, BarChart3, Zap, Grid, List } from 'lucide-react'
import PomodoroTimer from './PomodoroTimer'
import AmbientSounds from './AmbientSounds'
import DistractionMonitor from './DistractionMonitor'
import StudyAnalytics from './StudyAnalytics'
import EnergyTracker from './EnergyTracker'

function StudyDashboard() {
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'

  const studyFeatures = [
    {
      id: 'timer',
      title: 'Pomodoro Timer',
      description: 'Stay focused with timed work sessions',
      component: <PomodoroTimer />,
      icon: Target,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    },
    {
      id: 'sounds',
      title: 'Ambient Sounds',
      description: 'Background sounds for better concentration',
      component: <AmbientSounds />,
      icon: Music,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      id: 'monitor',
      title: 'Distraction Monitor',
      description: 'Track and minimize distractions',
      component: <DistractionMonitor />,
      icon: Shield,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    },
    {
      id: 'analytics',
      title: 'Study Analytics',
      description: 'Insights into your study patterns',
      component: <StudyAnalytics />,
      icon: BarChart3,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100'
    },
    {
      id: 'energy',
      title: 'Energy Tracker',
      description: 'Monitor your mental energy levels',
      component: <EnergyTracker />,
      icon: Zap,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-lg">
                <Target className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Study Companion</h1>
                <p className="text-sm text-gray-500">Your personal productivity assistant</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {viewMode === 'grid' ? (
          // Grid View
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {studyFeatures.map(feature => (
              <div key={feature.id} className="animate-fade-in">
                {feature.component}
              </div>
            ))}
          </div>
        ) : (
          // List View (for smaller screens)
          <div className="space-y-8">
            {studyFeatures.map(feature => {
              const Icon = feature.icon
              return (
                <div key={feature.id} className="animate-slide-up">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-lg ${feature.bgColor}`}>
                      <Icon className={`w-5 h-5 ${feature.color}`} />
                    </div>
                    <div>
                      <h2 className="font-semibold text-gray-900">{feature.title}</h2>
                      <p className="text-sm text-gray-500">{feature.description}</p>
                    </div>
                  </div>
                  {feature.component}
                </div>
              )
            })}
          </div>
        )}

        {/* Study Tips */}
        <div className="mt-12 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Study Success Tips</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white/50 rounded-xl p-4">
                <div className="text-3xl font-bold text-blue-600 mb-2">25/5</div>
                <h3 className="font-semibold text-gray-900 mb-2">Pomodoro Technique</h3>
                <p className="text-sm text-gray-600">
                  25 minutes of focused work followed by 5-minute breaks
                </p>
              </div>
              <div className="bg-white/50 rounded-xl p-4">
                <div className="text-3xl font-bold text-green-600 mb-2">90 Min</div>
                <h3 className="font-semibold text-gray-900 mb-2">Ultradian Rhythms</h3>
                <p className="text-sm text-gray-600">
                  Work in 90-minute cycles followed by 20-minute breaks
                </p>
              </div>
              <div className="bg-white/50 rounded-xl p-4">
                <div className="text-3xl font-bold text-purple-600 mb-2">8 Hours</div>
                <h3 className="font-semibold text-gray-900 mb-2">Quality Sleep</h3>
                <p className="text-sm text-gray-600">
                  Consistent sleep improves memory and learning by 40%
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default StudyDashboard