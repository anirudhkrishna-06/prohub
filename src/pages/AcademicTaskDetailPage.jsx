import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, 
  Calendar, 
  BookOpen, 
  CheckCircle2, 
  Clock,
  Edit3,
  Trash2,
  Plus,
  Bookmark
} from 'lucide-react'
import { useItems } from '../hooks/useItems'
import { formatDateTime, isOverdue, daysUntil, hoursUntil } from '../utils/dateHelpers'

function AcademicTaskDetailPage() {
  const { taskId } = useParams()
  const navigate = useNavigate()
  const { items, toggleTaskCompletion, deleteAcademicTask, addTakeaway } = useItems()
  const [newTakeaway, setNewTakeaway] = useState('')
  const [isAddingTakeaway, setIsAddingTakeaway] = useState(false)

  const task = items?.academicTasks?.find(t => t.id === taskId)

  if (!task) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Task Not Found</h2>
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

  const isTaskOverdue = isOverdue(task.dateTime)
  const daysUntilDue = daysUntil(task.dateTime)
  const hoursUntilDue = hoursUntil(task.dateTime)
  const isUrgent = hoursUntilDue < 24 && !task.completed

  const handleAddTakeaway = async () => {
    if (newTakeaway.trim()) {
      setIsAddingTakeaway(true)
      const success = addTakeaway('academicTasks', task.id, newTakeaway.trim())
      if (success) {
        setNewTakeaway('')
      }
      setIsAddingTakeaway(false)
    }
  }

  const handleDeleteTask = () => {
    if (window.confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
      const success = deleteAcademicTask(task.id)
      if (success) {
        navigate('/')
      }
    }
  }

  const handleToggleCompletion = () => {
    toggleTaskCompletion(task.id)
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
                <h1 className="text-2xl font-bold text-gray-900">{task.title}</h1>
                <p className="text-sm text-gray-500">Academic Task</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                <Edit3 className="w-5 h-5 text-gray-600" />
              </button>
              <button 
                onClick={handleDeleteTask}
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
          
          {/* Left Column - Status & Actions */}
          <div className="lg:col-span-1 space-y-6">
            {/* Status Card */}
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-2 rounded-lg ${
                  task.completed ? 'bg-green-100' : 
                  isUrgent ? 'bg-red-100' : 'bg-blue-100'
                }`}>
                  <CheckCircle2 className={`w-5 h-5 ${
                    task.completed ? 'text-green-600' : 
                    isUrgent ? 'text-red-600' : 'text-blue-600'
                  }`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Status</h3>
                  <p className={`text-sm ${
                    task.completed ? 'text-green-600' : 
                    isUrgent ? 'text-red-600' : 'text-blue-600'
                  }`}>
                    {task.completed ? 'Completed' : 
                     isUrgent ? 'Urgent!' : 
                     'In Progress'}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Due Date</span>
                  <span className={`text-sm font-medium ${
                    isTaskOverdue && !task.completed ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {formatDateTime(task.dateTime)}
                  </span>
                </div>
                
                {!task.completed && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Time Left</span>
                    <span className={`text-sm font-medium ${
                      isUrgent ? 'text-red-600' : 'text-gray-900'
                    }`}>
                      {daysUntilDue > 0 ? `${daysUntilDue}d` : `${Math.max(0, hoursUntilDue)}h`}
                    </span>
                  </div>
                )}

                <button
                  onClick={handleToggleCompletion}
                  className={`w-full py-3 rounded-lg font-medium transition-all duration-200 ${
                    task.completed
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                  }`}
                >
                  {task.completed ? 'Mark Incomplete' : 'Mark Complete'}
                </button>
              </div>
            </div>

            {/* Priority Indicator */}
            {!task.completed && (
              <div className={`card ${
                isUrgent 
                  ? 'bg-red-50 border-red-200' 
                  : 'bg-orange-50 border-orange-200'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    isUrgent ? 'bg-red-100' : 'bg-orange-100'
                  }`}>
                    <Clock className={`w-5 h-5 ${
                      isUrgent ? 'text-red-600' : 'text-orange-600'
                    }`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {isUrgent ? 'High Priority' : 'Medium Priority'}
                    </h3>
                    <p className={`text-sm ${
                      isUrgent ? 'text-red-600' : 'text-orange-600'
                    }`}>
                      {isUrgent 
                        ? 'Due within 24 hours!' 
                        : 'Plan your time wisely'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Details & Takeaways */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Description */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Task Description</h3>
              <p className="text-gray-600 leading-relaxed">
                {task.description || 'No description provided for this task.'}
              </p>
            </div>

            {/* Takeaways */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <BookOpen className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Key Takeaways</h3>
                    <p className="text-sm text-gray-500">Learning moments from this task</p>
                  </div>
                </div>
                <span className="bg-purple-100 text-purple-800 text-sm px-2 py-1 rounded-full">
                  {task.takeaways?.length || 0}
                </span>
              </div>

              {/* Add Takeaway */}
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={newTakeaway}
                  onChange={(e) => setNewTakeaway(e.target.value)}
                  placeholder="What did you learn from this task?"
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

              {/* Takeaways List */}
              <div className="space-y-3">
                {task.takeaways?.map((takeaway, index) => (
                  <div
                    key={index}
                    className="p-3 bg-purple-50 rounded-lg border border-purple-200"
                  >
                    <div className="flex items-start gap-3">
                      <Bookmark className="w-4 h-4 text-purple-600 mt-1 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-purple-800">{takeaway.text}</p>
                        <p className="text-xs text-purple-600 mt-1">
                          {formatDateTime(takeaway.date)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                
                {(!task.takeaways || task.takeaways.length === 0) && (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">
                      No takeaways yet. Add what you've learned!
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Study Tips */}
            {!task.completed && (
              <div className="card bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Study Tips</h3>
                </div>
                
                <div className="space-y-2 text-sm text-blue-700">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                    <span>Break the task into 25-minute focused sessions</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                    <span>Review related materials before starting</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                    <span>Take short breaks to maintain focus</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default AcademicTaskDetailPage