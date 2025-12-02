import React from 'react'

function ProgressSphere({ progress, size = 120, strokeWidth = 12 }) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (progress / 100) * circumference

  // Color based on progress
  const getProgressColor = (progress) => {
    if (progress < 30) return '#ef4444' // red
    if (progress < 70) return '#f59e0b' // amber
    return '#10b981' // green
  }

  const progressColor = getProgressColor(progress)

  return (
    <div className="relative inline-flex items-center justify-center text-xs">
      {/* Background circle */}
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          fill="none"
          className="transition-all duration-300"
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
            filter: `drop-shadow(0 0 6px ${progressColor}40)`
          }}
        />
      </svg>

      {/* Progress text */}
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-xl font-bold text-gray-900">
          {Math.round(progress)}%
        </span>
        <span className="text-[10px] text-gray-500">
          Complete
        </span>
      </div>

      {/* Glow effect */}
      <div 
        className="absolute inset-0 rounded-full blur-md opacity-30 transition-all duration-1000"
        style={{
          background: `radial-gradient(circle, ${progressColor}40 0%, transparent 70%)`,
          transform: 'scale(1.1)'
        }}
      />
    </div>
  )
}

export default ProgressSphere