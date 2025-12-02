import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Sparkles } from 'lucide-react'
import AICoachChat from './AICoachChat'

function AIChatScreen() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-purple-50 animate-fadeIn">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl px-4 sm:px-4 lg:px-4">
          <div className="flex items-center h-16">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg p-2 transition-colors duration-200 mr-4"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline text-xs">Back</span>
            </button>
            
            <div className="flex items-center gap-3">
              
              
            </div>
          </div>
        </div>
      </header>

      {/* Main Chat Container */}
      <main className="max-w-4xl mx-auto px-1 sm:px-4 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden h-[calc(100vh-7rem)]">
          <AICoachChat onClose={() => navigate(-1)} />
        </div>
        
        {/* Info Section */}
        
      </main>
    </div>
  )
}

export default AIChatScreen