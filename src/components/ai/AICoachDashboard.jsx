import React, { useState, useEffect } from 'react'
import { Bot, Sparkles, Target, Zap, TrendingUp, MessageCircle, RefreshCw, Settings, Lightbulb, Clock, Award } from 'lucide-react'
import { useAICoach } from '../../contexts/AICoachContext'
import { useItems } from '../../hooks/useItems'
import AICoachChat from './AICoachChat'

function AICoachDashboard() {
  const {
    insights,
    isLoading,
    error,
    analyzeProductivity,
    getMotivationalQuote
  } = useAICoach()
  
  const { items } = useItems()
  const [motivationalQuote, setMotivationalQuote] = useState('')
  const [lastAnalysis, setLastAnalysis] = useState(null)

  useEffect(() => {
    if (!insights) {
      analyzeProductivity()
    }
  }, [insights, analyzeProductivity])

  useEffect(() => {
    const loadMotivation = async () => {
      try {
        const quote = await getMotivationalQuote()
        setMotivationalQuote(quote)
      } catch (error) {
        console.error('Failed to get motivational quote:', error)
        setMotivationalQuote("Progress, not perfection. Small consistent steps lead to big achievements.")
      }
    }
    loadMotivation()
  }, [getMotivationalQuote])

  const handleRefreshInsights = async () => {
    setLastAnalysis(new Date())
    await analyzeProductivity()
    
    try {
      const quote = await getMotivationalQuote()
      setMotivationalQuote(quote)
    } catch (error) {
      console.error('Failed to refresh motivation:', error)
    }
  }

  const getConfidenceColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100'
    if (score >= 60) return 'text-blue-600 bg-blue-100'
    if (score >= 40) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  return (
    <>
      <div className="bg-gradient-to-br from-blue-50 via-white to-purple-50 rounded-2xl border border-gray-200 p-6 shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg">
              <Bot className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">AI Productivity Coach</h3>
              <p className="text-sm text-gray-500">Powered by Gemini AI</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            
            
            <button
              onClick={handleRefreshInsights}
              disabled={isLoading}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              title="Refresh Insights"
            >
              <RefreshCw className={`w-4 h-4 text-gray-600 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-red-700 text-sm">{error}</p>
            <p className="text-xs text-red-600 mt-1">Check if Gemini API key is correctly set in the code</p>
          </div>
        )}

        {isLoading && !insights ? (
          <div className="py-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Analyzing your productivity patterns...</p>
            <p className="text-sm text-gray-500 mt-1">Our AI coach is reviewing your data</p>
          </div>
        ) : insights ? (
          <div className="space-y-6">
            {/* Confidence Score */}
  

            {/* Main Bottleneck */}
            <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-red-100 rounded-lg flex-shrink-0">
                  <Target className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Main Bottleneck Identified</h4>
                  <p className="text-sm text-red-700">{insights.bottleneck}</p>
                </div>
              </div>
            </div>

            {/* Actionable Advice */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <h4 className="font-semibold text-gray-900">Actionable Steps</h4>
                </div>
                <ul className="space-y-2">
                  {insights.actionableAdvice?.slice(0, 3).map((advice, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-sm text-gray-700">{advice}</span>
                    </li>
                  ))}
                  {(!insights.actionableAdvice || insights.actionableAdvice.length === 0) && (
                    <li className="text-sm text-gray-500 italic">No specific advice available</li>
                  )}
                </ul>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <h4 className="font-semibold text-gray-900">Today's Priority</h4>
                </div>
                <div className="space-y-2">
                  {insights.priorityOrder?.slice(0, 3).map((task, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                      <div className="w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
                        {index + 1}
                      </div>
                      <span className="text-sm text-gray-700 truncate">{task}</span>
                    </div>
                  ))}
                  {(!insights.priorityOrder || insights.priorityOrder.length === 0) && (
                    <p className="text-sm text-gray-500 italic">No specific priority order suggested</p>
                  )}
                </div>
              </div>
            </div>

            {/* Habit Suggestion */}
            {insights.habitSuggestion && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-green-100 rounded-lg flex-shrink-0">
                    <Lightbulb className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Habit to Try Today</h4>
                    <p className="text-sm text-green-700">{insights.habitSuggestion}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Motivation */}
            {motivationalQuote && (
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg flex-shrink-0">
                    <Award className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Motivation</h4>
                    <p className="text-sm text-purple-700 italic">"{motivationalQuote}"</p>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border border-gray-200 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-gray-900">{items?.projects?.length || 0}</div>
                <div className="text-xs text-gray-500">Active Projects</div>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-gray-900">
                  {items?.projects?.reduce((sum, p) => sum + (p.streakCount || 0), 0) || 0}
                </div>
                <div className="text-xs text-gray-500">Total Streaks</div>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-gray-900">
                  {items?.academicTasks?.filter(t => !t.completed).length || 0}
                </div>
                <div className="text-xs text-gray-500">Pending Tasks</div>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-gray-900">
                  {items?.personalCommitments?.filter(c => c.completed).length || 0}
                </div>
                <div className="text-xs text-gray-500">Active Habits</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Bot className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600">No insights available yet</p>
            <button
              onClick={analyzeProductivity}
              className="mt-4 btn-primary"
            >
              Generate AI Insights
            </button>
          </div>
        )}

        {/* Last Analysis Time */}
        {lastAnalysis && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Clock className="w-3 h-3" />
              Last analyzed: {lastAnalysis.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        )}
      </div>

      {/* Chat Modal */}
      
    </>
  )
}

export default AICoachDashboard
