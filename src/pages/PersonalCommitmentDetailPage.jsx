import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, 
  Heart, 
  Calendar, 
  CheckCircle2, 
  TrendingUp,
  Edit3,
  Trash2,
  Plus,
  Target,
  BarChart3
} from 'lucide-react'
import { useItems } from '../hooks/useItems'
import { formatDate } from '../utils/dateHelpers'

function PersonalCommitmentDetailPage() {
  const { commitmentId } = useParams()
  const navigate = useNavigate()
  const { items, toggleCommitmentCompletion, deletePersonalCommitment, addTakeaway } = useItems()
  const [newTakeaway, setNewTakeaway] = useState('')
  const [isAddingTakeaway, setIsAddingTakeaway] = useState(false)

  const commitment = items?.personalCommitments?.find(c => c.id === commitmentId)

  if (!commitment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Commitment Not Found</h2>
          <button 
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const completionRate = commitment.takeaways?.length > 0 
    ? Math.round((commitment.takeaways.filter(t => t.completed).length / commitment.takeaways.length) * 100)
    : 0

  const handleAddTakeaway = async () => {
    if (newTakeaway.trim()) {
      setIsAddingTakeaway(true)
      const success = addTakeaway('personalCommitments', commitment.id, newTakeaway.trim())
      if (success) {
        setNewTakeaway('')
      }
      setIsAddingTakeaway(false)
    }
  }

  const handleDeleteCommitment = () => {
    if (window.confirm('Are you sure you want to delete this commitment? This action cannot be undone.')) {
      const success = deletePersonalCommitment(commitment.id)
      if (success) {
        navigate('/')
      }
    }
  }

  const handleToggleCompletion = () => {
    toggleCommitmentCompletion(commitment.id)
  }

  const getFrequencyColor = (frequency) => {
    switch (frequency) {
      case 'daily': return 'bg-green-100 text-green-800'
      case 'weekly': return 'bg-blue-100 text-blue-800'
      case 'monthly': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{commitment.title}</h1>
                <p className="text-sm text-gray-500">Personal Commitment</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                <Edit3 className="w-5 h-5 text-gray-600" />
              </button>
              <button 
                onClick={handleDeleteCommitment}
                className="p-2 hover:bg-red-100 rounded-lg transition-colors duration-200"
              >
                <Trash2 className="w-5 h-5 text-red-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Status & Habits */}
          <div className="lg:col-span-1 space-y-6">
            {/* Status Card */}
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-2 rounded-lg ${
                  commitment.completed ? 'bg-green-100' : 'bg-pink-100'
                }`}>
                  <Heart className={`w-5 h-5 ${
                    commitment.completed ? 'text-green-600' : 'text-pink-600'
                  }`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Status</h3>
                  <p className={`text-sm ${
                    commitment.completed ? 'text-green-600' : 'text-pink-600'
                  }`}>
                    {commitment.completed ? 'Active Habit' : 'Building Habit'}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Frequency</span>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${getFrequencyColor(commitment.frequency)}`}>
                    {commitment.frequency}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Completion Rate</span>
                  <span className="text-sm font-medium text-gray-900">
                    {completionRate}%
                  </span>
                </div>

                <button
                  onClick={handleToggleCompletion}
                  className={`w-full py-3 rounded-lg font-medium transition-all duration-200 ${
                    commitment.completed
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-pink-100 text-pink-700 hover:bg-pink-200'
                  }`}
                >
                  {commitment.completed ? 'Mark as Building' : 'Mark as Active Habit'}
                </button>
              </div>
            </div>

            {/* Habit Streak */}
            <div className="card bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Habit Formation</h3>
                  <p className="text-sm text-orange-600">
                    {commitment.takeaways?.length || 0} reflections
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm text-orange-700">
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0" />
                  <span>21 days to form a habit</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0" />
                  <span>Consistency beats intensity</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0" />
                  <span>Small steps lead to big changes</span>
                </div>
              </div>
            </div>

            {/* Progress Visualization */}
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-indigo-100 rounded-lg">
                  <BarChart3 className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Progress</h3>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Habit Strength</span>
                  <span className="font-medium text-gray-900">{completionRate}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 text-center">
                  Based on your consistency
                </p>
              </div>
            </div>
          </div>

          {/* Right Column - Details & Reflections */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Notes */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Commitment Details</h3>
              <p className="text-gray-600 leading-relaxed">
                {commitment.notes || 'No additional details provided for this commitment.'}
              </p>
            </div>

            {/* Reflections */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-100 rounded-lg">
                    <Target className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Reflections</h3>
                    <p className="text-sm text-gray-500">Track your journey and insights</p>
                  </div>
                </div>
                <span className="bg-teal-100 text-teal-800 text-sm px-2 py-1 rounded-full">
                  {commitment.takeaways?.length || 0}
                </span>
              </div>

              {/* Add Reflection */}
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={newTakeaway}
                  onChange={(e) => setNewTakeaway(e.target.value)}
                  placeholder="How did this commitment impact your day?"
                  className="input-field flex-1"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTakeaway()}
                />
                <button
                  onClick={handleAddTakeaway}
                  disabled={!newTakeaway.trim() || isAddingTakeaway}
                  className="btn-primary px-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Reflections List */}
              <div className="space-y-3">
                {commitment.takeaways?.map((takeaway, index) => (
                  <div
                    key={index}
                    className="p-3 bg-teal-50 rounded-lg border border-teal-200"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-teal-600 mt-1 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-teal-800">{takeaway.text}</p>
                        <p className="text-xs text-teal-600 mt-1">
                          {formatDate(takeaway.date)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                
                {(!commitment.takeaways || commitment.takeaways.length === 0) && (
                  <div className="text-center py-8">
                    <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">
                      No reflections yet. Start tracking your habit journey!
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Benefits Card */}
            <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Heart className="w-5 h-5 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Benefits of This Habit</h3>
              </div>
              
              <div className="space-y-2 text-sm text-green-700">
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0" />
                  <span>Improves daily routine and discipline</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0" />
                  <span>Builds long-term personal growth</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0" />
                  <span>Creates positive momentum in other areas</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default PersonalCommitmentDetailPage