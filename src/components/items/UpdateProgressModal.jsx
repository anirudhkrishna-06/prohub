import React, { useState, useEffect } from 'react'
import { X, Target, TrendingUp, Calendar, Smile, Meh, Frown, Plus, ListChecks } from 'lucide-react'
import { useItems } from '../../hooks/useItems'
import { formatDate, addRandomDays } from '../../utils/dateHelpers'
import SubTaskItem from './SubTaskItem'

function UpdateProgressModal({ isOpen, onClose, project }) {
  const [progress, setProgress] = useState(project.currentProgress)
  const [mood, setMood] = useState('smooth')
  const [takeaway, setTakeaway] = useState('')
  const [newSubTask, setNewSubTask] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [localSubTasks, setLocalSubTasks] = useState([])
  const [hasSubTaskChanges, setHasSubTaskChanges] = useState(false)
  
  const { updateProjectProgress, addSubTask, updateSubTask, deleteSubTask, toggleSubTaskCompletion, addTakeaway, updateProjectMood } = useItems()

  // Initialize local sub-tasks when project changes
  useEffect(() => {
    if (project?.subTasks) {
      setLocalSubTasks([...project.subTasks])
    } else {
      setLocalSubTasks([])
    }
    setHasSubTaskChanges(false)
  }, [project])

  if (!isOpen || !project) return null

  const moods = [
    { id: 'smooth', label: 'Smooth', icon: Smile, color: 'text-green-600', bgColor: 'bg-green-100' },
    { id: 'struggle', label: 'Struggle', icon: Meh, color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
    { id: 'learned', label: 'Learned', icon: Frown, color: 'text-blue-600', bgColor: 'bg-blue-100' }
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // First update the progress with the "Update Progress" action
      const success = updateProjectProgress(project.id, progress, true)
      
      if (success) {
        // Update mood if different from default
        if (mood !== 'smooth') {
          updateProjectMood(project.id, mood)
        }
        
        // Add takeaway if provided
        if (takeaway.trim()) {
          addTakeaway('projects', project.id, takeaway.trim())
        }
        
        console.log('🎯 Progress updated successfully!')
        onClose(true)
      } else {
        alert('Failed to update progress. Please try again.')
      }
    } catch (error) {
      console.error('Error updating progress:', error)
      alert('An error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAddSubTask = () => {
    if (newSubTask.trim()) {
      const newSubTaskObj = {
        id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        text: newSubTask.trim(),
        description: '',
        status: 'planned',
        createdDate: new Date().toISOString()
      }
      
      // Update local state immediately
      setLocalSubTasks(prev => [...prev, newSubTaskObj])
      setHasSubTaskChanges(true)
      
      // Save to storage
      addSubTask(project.id, newSubTask.trim())
      setNewSubTask('')
    }
  }

  const handleSubTaskUpdate = (subTaskId, updates) => {
    // Update local state immediately for instant UI feedback
    setLocalSubTasks(prev => 
      prev.map(subTask => 
        subTask.id === subTaskId 
          ? { ...subTask, ...updates }
          : subTask
      )
    )
    setHasSubTaskChanges(true)
    
    // Save to storage
    updateSubTask(project.id, subTaskId, updates)
  }

  const handleSubTaskDelete = (subTaskId) => {
    if (window.confirm('Are you sure you want to delete this sub task?')) {
      // Update local state immediately
      setLocalSubTasks(prev => prev.filter(subTask => subTask.id !== subTaskId))
      setHasSubTaskChanges(true)
      
      // Save to storage
      deleteSubTask(project.id, subTaskId)
    }
  }

  const handleSubTaskKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddSubTask()
    }
  }

  const handleSubTaskToggle = (subTaskId) => {
    toggleSubTaskCompletion(project.id, subTaskId)
  }

  // Calculate new deadline
  const newDeadline = addRandomDays(new Date())
  const progressChange = progress - project.currentProgress

  // Check if form has changes (progress change OR sub-task changes)
  const hasChanges = progress !== project.currentProgress || hasSubTaskChanges || takeaway.trim() || mood !== 'smooth'

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Update Progress</h2>
            <p className="text-sm text-gray-500">{project.title}</p>
          </div>
          <button
            onClick={() => onClose(false)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col max-h-[90vh]">
          {/* Form Content */}
          <div className="p-6 space-y-6 flex-1 overflow-y-auto">
            
            {/* Progress Update Section */}
            <div className="card bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Progress Update</h3>
                  <p className="text-sm text-blue-600">
                    Current: {project.currentProgress}% → New: {progress}% 
                    {progressChange !== 0 && (
                      <span className={progressChange > 0 ? 'text-green-600' : 'text-red-600'}>
                        {' '}({progressChange > 0 ? '+' : ''}{progressChange}%)
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Progress Slider */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Progress</span>
                  <span className="text-lg font-bold text-blue-600">{progress}%</span>
                </div>
                
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(e) => setProgress(parseInt(e.target.value))}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  style={{
                    background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${progress}%, #e5e7eb ${progress}%, #e5e7eb 100%)`
                  }}
                />
                
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0%</span>
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>

            {/* Mood Selection */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">How was your progress?</h3>
              <div className="grid grid-cols-3 gap-3">
                {moods.map((moodOption) => (
                  <button
                    key={moodOption.id}
                    type="button"
                    onClick={() => setMood(moodOption.id)}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                      mood === moodOption.id
                        ? `${moodOption.bgColor} border-${moodOption.color.replace('text-', '')} transform scale-105`
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <moodOption.icon className={`w-6 h-6 ${moodOption.color} mx-auto mb-2`} />
                    <span className={`text-sm font-medium ${
                      mood === moodOption.id ? moodOption.color : 'text-gray-700'
                    }`}>
                      {moodOption.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sub Tasks */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Sub Tasks</h3>
                <div className="flex items-center gap-2">
                  <span className="bg-purple-100 text-purple-800 text-sm px-2 py-1 rounded-full">
                    {localSubTasks.length || 0}
                  </span>
                  {hasSubTaskChanges && (
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full animate-pulse">
                      Unsaved changes
                    </span>
                  )}
                </div>
              </div>
              
              {/* Add Sub Task */}
              <div className="space-y-3 mb-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubTask}
                    onChange={(e) => setNewSubTask(e.target.value)}
                    placeholder="Add a new sub task..."
                    className="input-field flex-1"
                    onKeyPress={handleSubTaskKeyPress}
                  />
                  <button
                    type="button"
                    onClick={handleAddSubTask}
                    disabled={!newSubTask.trim()}
                    className="btn-primary px-4 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sub Tasks List */}
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {localSubTasks.map((subTask) => (
                  <SubTaskItem 
                    key={subTask.id} 
                    subTask={subTask}
                    onUpdate={handleSubTaskUpdate}
                    onDelete={handleSubTaskDelete}
                  />
                ))}
                
                {localSubTasks.length === 0 && (
                  <div className="text-center py-6">
                    <ListChecks className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">
                      No sub tasks yet. Break down your project into smaller steps!
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Takeaways */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">Key Takeaways</h3>
              <textarea
                value={takeaway}
                onChange={(e) => setTakeaway(e.target.value)}
                placeholder="What did you learn or accomplish today? This will be saved to your profile achievements..."
                className="input-field resize-none"
                rows={3}
                maxLength={500}
              />
              <p className="text-xs text-gray-500 mt-2">
                {takeaway.length}/500 characters
              </p>
            </div>

            {/* Next Update Info */}
            <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Calendar className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Next Update Scheduled</h3>
                  <p className="text-sm text-green-600">
                    Your next update will be due on {formatDate(newDeadline)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-green-600 mt-2">
                ⚡ The deadline moves randomly (1-3 days) to keep you consistent!
              </p>
            </div>

            {/* Changes Indicator */}
            {hasChanges && (
              <div className="card bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Ready to Update!</h3>
                    <p className="text-sm text-amber-600">
                      You have unsaved changes. Click "Update Progress" to save them.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={() => onClose(false)}
              className="flex-1 btn-secondary py-3"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !hasChanges}
              className="flex-1 btn-primary flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Target className="w-4 h-4" />
                  Update Progress
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UpdateProgressModal