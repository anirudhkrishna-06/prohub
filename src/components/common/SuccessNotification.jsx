import React, { useEffect } from 'react'
import { CheckCircle2 } from 'lucide-react'

function SuccessNotification({ message, isVisible, onHide }) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onHide()
      }, 3000)

      return () => clearTimeout(timer)
    }
  }, [isVisible, onHide])

  if (!isVisible) return null

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-up">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 shadow-lg flex items-center gap-3 min-w-80">
        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
        <div>
          <p className="text-green-800 font-medium text-sm">{message}</p>
        </div>
      </div>
    </div>
  )
}

export default SuccessNotification