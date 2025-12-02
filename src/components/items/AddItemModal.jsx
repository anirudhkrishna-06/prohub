import React, { useState } from 'react'
import { X, Target, Book, Heart, Calendar, Save } from 'lucide-react'
import { useItems } from '../../hooks/useItems'

function AddItemModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('project')
  const [formData, setFormData] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const { addProject, addAcademicTask, addPersonalCommitment } = useItems()

  if (!isOpen) return null

  const tabs = [
    { id: 'project', label: 'Project', icon: Target, color: 'text-blue-600' },
    { id: 'academic', label: 'Academic Task', icon: Book, color: 'text-green-600' },
    { id: 'personal', label: 'Personal Commitment', icon: Heart, color: 'text-pink-600' }
  ]

  // Reset form when tab changes
  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    setFormData({})
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    console.log('🔄 Submit button clicked!', formData)
    
    setIsSubmitting(true)

    try {
      let success = false
      let itemType = ''

      switch (activeTab) {
        case 'project':
          if (formData.title && formData.completionDeadline) {
            console.log('📝 Adding project:', formData)
            success = addProject({
              title: formData.title,
              description: formData.description,
              completionDeadline: formData.completionDeadline
            })
            itemType = 'Project'
            console.log('✅ Project add result:', success)
          }
          break

        case 'academic':
          if (formData.title && formData.dateTime) {
            console.log('📝 Adding academic task:', formData)
            success = addAcademicTask({
              title: formData.title,
              description: formData.description,
              dateTime: formData.dateTime
            })
            itemType = 'Academic task'
          }
          break

        case 'personal':
          if (formData.title) {
            console.log('📝 Adding personal commitment:', formData)
            success = addPersonalCommitment({
              title: formData.title,
              notes: formData.notes,
              frequency: formData.frequency
            })
            itemType = 'Personal commitment'
          }
          break
      }

      if (success) {
        console.log('🎉 Item saved successfully!')
        setFormData({})
        if (onClose) {
          onClose(true, itemType)
        }
      } else {
        console.error('❌ Failed to save item')
        alert('Failed to save item. Please try again.')
      }
    } catch (error) {
      console.error('❌ Error adding item:', error)
      alert('An error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Form validation
  const getValidationError = () => {
    switch (activeTab) {
      case 'project':
        if (!formData.title?.trim()) return 'Project title is required'
        if (!formData.completionDeadline) return 'Completion deadline is required'
        break
      case 'academic':
        if (!formData.title?.trim()) return 'Task title is required'
        if (!formData.dateTime) return 'Date and time are required'
        break
      case 'personal':
        if (!formData.title?.trim()) return 'Commitment title is required'
        break
    }
    return null
  }

  const validationError = getValidationError()

  // Check if form is valid for enabling submit button
  const isFormValid = () => {
    switch (activeTab) {
      case 'project':
        return formData.title?.trim() && formData.completionDeadline
      case 'academic':
        return formData.title?.trim() && formData.dateTime
      case 'personal':
        return formData.title?.trim()
      default:
        return false
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-md max-h-[90vh] overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between py-2 px-7 border-b border-gray-200 m ">
          <h2 className="text-sm font-semibold text-gray-900">Add New Item</h2>
          <button
            onClick={() => onClose && onClose()}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            type="button"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-0">
          <div className="flex p-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`text-xs flex-1 flex items-center justify-center gap-4 py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
                type="button"
              >
                <tab.icon className={`w-4 h-4 ${tab.color}`} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form - MOVED BUTTONS INSIDE FORM */}
        <form onSubmit={handleSubmit} className="flex flex-col max-h-[90vh]">
          {/* Form Fields */}
          <div className="p-6 space-y-3 flex-1 overflow-y-auto">
            
            {/* Project Form */}
            {activeTab === 'project' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title || ''}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="input-field text-xs"
                    placeholder="e.g., Website Redesign, Mobile App Development"
                    maxLength={100}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="input-field resize-none text-xs"
                    rows={3}
                    placeholder="Brief description of your project..."
                    maxLength={500}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Completion Deadline *
                  </label>
                  <input
                    type="date"
                    value={formData.completionDeadline || ''}
                    onChange={(e) => handleInputChange('completionDeadline', e.target.value)}
                    className="input-field text-xs"
                    min={new Date().toISOString().split('T')[0]}
                  />
                  <p className="text-[10px] text-gray-500 mt-1">
                    Next update deadline will be automatically set to 2 days from now
                  </p>
                </div>
              </>
            )}

            {/* Academic Task Form */}
            {activeTab === 'academic' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title || ''}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="input-field text-xs"
                    placeholder="e.g., Math Assignment, Research Paper"
                    maxLength={100}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="input-field resize-none text-xs"
                    rows={3}
                    placeholder="Task details, requirements..."
                    maxLength={500}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.dateTime || ''}
                    onChange={(e) => handleInputChange('dateTime', e.target.value)}
                    className="input-field text-xs"
                    min={new Date().toISOString().slice(0, 16)}
                  />
                </div>
              </>
            )}

            {/* Personal Commitment Form */}
            {activeTab === 'personal' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Commitment Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title || ''}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="input-field text-xs"
                    placeholder="e.g., Morning Exercise, Reading, Meditation"
                    maxLength={100}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={formData.notes || ''}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    className="input-field resize-none text-xs"
                    rows={3}
                    placeholder="Any details about your commitment..."
                    maxLength={500}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Frequency
                  </label>
                  <select
                    value={formData.frequency || 'daily'}
                    onChange={(e) => handleInputChange('frequency', e.target.value)}
                    className="input-field text-xs"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </>
            )}

            {/* Validation Error */}
            
          </div>

          {/* Footer - NOW INSIDE THE FORM */}
          <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={() => onClose && onClose()}
              className="flex-1 btn-secondary py-3 text-xs rounded-full"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !isFormValid()}
              className="flex-1 bg-black btn-primary flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed text-sm rounded-full"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 bg-black border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save {tabs.find(tab => tab.id === activeTab)?.label}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddItemModal