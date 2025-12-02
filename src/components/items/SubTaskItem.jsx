import React, { useState } from 'react'
import { Edit3, Trash2, Save, X, ChevronDown, ChevronUp } from 'lucide-react'

const STATUS_OPTIONS = [
  { value: 'planned', label: 'Planned', color: 'bg-gray-100 text-gray-800' },
  { value: 'yet_to_start', label: 'Yet to Start', color: 'bg-blue-100 text-blue-800' },
  { value: 'in_progress', label: 'In Progress', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'review', label: 'Review', color: 'bg-purple-100 text-purple-800' },
  { value: 'done', label: 'Done', color: 'bg-green-100 text-green-800' }
]

function SubTaskItem({ subTask, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [editedTask, setEditedTask] = useState({
    text: subTask.text,
    description: subTask.description || '',
    status: subTask.status || 'planned'
  })

  const handleSave = () => {
    onUpdate(subTask.id, editedTask)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditedTask({
      text: subTask.text,
      description: subTask.description || '',
      status: subTask.status || 'planned'
    })
    setIsEditing(false)
  }

  const handleStatusChange = (newStatus) => {
    const updatedTask = { ...editedTask, status: newStatus }
    setEditedTask(updatedTask)
    if (!isEditing) {
      onUpdate(subTask.id, updatedTask)
    }
  }

  const currentStatus = STATUS_OPTIONS.find(s => s.value === (isEditing ? editedTask.status : subTask.status))

  return (
    <div className="border border-gray-200 rounded-lg bg-white hover:shadow-sm transition-shadow duration-200">
      {/* Sub Task Header */}
      <div className="p-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            {/* Status Badge */}
            <select
              value={isEditing ? editedTask.status : subTask.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className={`text-xs font-medium px-2 py-1 rounded-full border-0 focus:ring-2 focus:ring-opacity-50 capitalize ${
                STATUS_OPTIONS.find(s => s.value === (isEditing ? editedTask.status : subTask.status))?.color
              }`}
            >
              {STATUS_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Task Text */}
            <div className="flex-1 min-w-0">
              {isEditing ? (
                <input
                  type="text"
                  value={editedTask.text}
                  onChange={(e) => setEditedTask(prev => ({ ...prev, text: e.target.value }))}
                  className="w-full text-sm border-b border-gray-300 focus:border-blue-500 focus:outline-none py-1"
                  placeholder="Sub task title..."
                />
              ) : (
                <p className={`text-sm ${
                  subTask.status === 'done' ? 'text-gray-500 line-through' : 'text-gray-700'
                }`}>
                  {subTask.text}
                </p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 ml-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  className="p-1 text-green-600 hover:bg-green-100 rounded transition-colors"
                >
                  <Save className="w-3 h-3" />
                </button>
                <button
                  onClick={handleCancel}
                  className="p-1 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                >
                  <Edit3 className="w-3 h-3" />
                </button>
                <button
                  onClick={() => onDelete(subTask.id)}
                  className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </>
            )}
            
            {/* Expand Button */}
            {(subTask.description || isEditing) && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1 text-gray-600 hover:bg-gray-100 rounded transition-colors"
              >
                {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            )}
          </div>
        </div>

        {/* Description */}
        {(isExpanded || isEditing) && (
          <div className="mt-3">
            {isEditing ? (
              <textarea
                value={editedTask.description}
                onChange={(e) => setEditedTask(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Add description (optional)..."
                className="w-full text-sm border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={2}
              />
            ) : (
              subTask.description && (
                <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-2">
                  {subTask.description}
                </p>
              )
            )}
          </div>
        )}
      </div>

      {/* Progress Bar for Done Status */}
      {subTask.status === 'done' && !isEditing && (
        <div className="w-full bg-green-200 h-1 rounded-b-lg">
          <div className="bg-green-500 h-1 rounded-b-lg w-full" />
        </div>
      )}
    </div>
  )
}

export default SubTaskItem