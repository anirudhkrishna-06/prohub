import React, { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

function AnimatedProgressSphere({ 
  progress, 
  previousProgress = 0, 
  size = 120, 
  strokeWidth = 12,
  showTrend = false 
}) {
  const [animatedProgress, setAnimatedProgress] = useState(previousProgress)
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI

  // Animate progress change
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress)
    }, 100)
    
    return () => clearTimeout(timer)
  }, [progress])

  const offset = circumference - (animatedProgress / 100) * circumference

  // Color based on progress
  const getProgressColor = (progress) => {
    if (progress < 30) return '#ef4444' // red
    if (progress < 70) return '#f59e0b' // amber
    return '#10b981' // green
  }

  const progressColor = getProgressColor(progress)

  // Trend indicator
  const getTrendIndicator = () => {
    const difference = progress - previousProgress
    if (difference > 0) {
      return { icon: TrendingUp, color: 'text-green-500', text: `+${difference}%` }
    } else if (difference < 0) {
      return { icon: TrendingDown, color: 'text-red-500', text: `${difference}%` }
    } else {
      return { icon: Minus, color: 'text-gray-500', text: '0%' }
    }
  }

  const trend = getTrendIndicator()
  const TrendIcon = trend.icon

  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Background circle */}
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#f3f4f6"
          strokeWidth={strokeWidth}
          fill="none"
        />
        
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={progressColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
          style={{
            filter: `drop-shadow(0 0 8px ${progressColor}30)`
          }}
        />
      </svg>

      {/* Progress text */}
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-gray-900">
          {Math.round(animatedProgress)}%
        </span>
        
        {showTrend && previousProgress !== undefined && (
          <div className="flex items-center gap-1 mt-1">
            <TrendIcon className={`w-3 h-3 ${trend.color}`} />
            <span className={`text-xs ${trend.color} font-medium`}>
              {trend.text}
            </span>
          </div>
        )}
        
        {!showTrend && (
          <span className="text-xs text-gray-500 mt-1">Complete</span>
        )}
      </div>

      {/* Pulsing animation for active projects */}
      {progress > 0 && progress < 100 && (
        <div 
          className="absolute inset-0 rounded-full animate-pulse"
          style={{
            background: `radial-gradient(circle, ${progressColor}15 0%, transparent 70%)`,
            transform: 'scale(1.15)'
          }}
        />
      )}
    </div>
  )
}

export default AnimatedProgressSphere