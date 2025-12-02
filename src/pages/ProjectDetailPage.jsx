import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, 
  Settings, 
  Calendar, 
  Target, 
  TrendingUp, 
  ListChecks,
  BookOpen,
  Award
} from 'lucide-react'
import { useItems } from '../hooks/useItems'
import AnimatedProgressSphere from '../components/items/AnimatedProgressSphere'
import UpdateProgressModal from '../components/items/UpdateProgressModal'
import { formatDate, isOverdue, daysUntil } from '../utils/dateHelpers'

function ProjectDetailPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { 
    items, 
    refreshData, 
    updateSubTask, 
    deleteSubTask,
    addSubTask,
    toggleSubTaskCompletion 
    } = useItems()
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)

  const project = items?.projects?.find(p => p.id === projectId)

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Project Not Found</h2>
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

  const handleUpdateComplete = (success) => {
    setIsUpdateModalOpen(false)
    if (success) {
      refreshData() // Refresh to show updated progress
    }
  }

  const isUpdateOverdue = isOverdue(project.nextUpdateDeadline)
  const daysToUpdate = daysUntil(project.nextUpdateDeadline)

  // Get latest mood
  const latestMood = project.moodHistory?.[project.moodHistory.length - 1]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
                <p className="text-xs text-gray-500">Project Details</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Left Column - Progress & Stats */}
          <div className="lg:col-span-1 space-y-6">
            {/* Progress Sphere */}
            <div className="card text-center">
              <AnimatedProgressSphere 
                progress={project.currentProgress}
                previousProgress={project.progressHistory?.[project.progressHistory.length - 2]?.progress || 0}
                size={140}
                showTrend={true}
              />
              
              <div className="mt-1 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Current Progress</span>
                  <span className="font-semibold text-gray-900 text-xs">{project.currentProgress}%</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Update Streak</span>
                  <span className="font-semibold text-green-600 text-xs">{project.streakCount} days</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Status</span>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    isUpdateOverdue 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {isUpdateOverdue ? 'Update Overdue' : 'On Track'}
                  </span>
                </div>

                {latestMood && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Last Mood</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                      latestMood.mood === 'smooth' ? 'bg-green-100 text-green-800' :
                      latestMood.mood === 'struggle' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {latestMood.mood}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Next Update Card */}
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-100 rounded-full">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">Next Update</h3>
                  <p className={`text-xs ${
                    isUpdateOverdue ? 'text-red-600' : 'text-gray-500'
                  }`}>
                    {isUpdateOverdue ? 'Overdue!' : `Due in ${daysToUpdate} days`}
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Date:</span>
                  <span className={`text-xs font-medium ${
                    isUpdateOverdue ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {formatDate(project.nextUpdateDeadline)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Final Deadline:</span>
                  <span className="text-xs font-medium text-gray-900">
                    {formatDate(project.completionDeadline)}
                  </span>
                </div>
              </div>

              {/* Update Progress Button */}
              <button
                onClick={() => setIsUpdateModalOpen(true)}
                className="w-[40] m-auto mt-4 btn-primary bg-black flex items-center justify-center gap-2 py-2 rounded-full text-sm"
              >
                Update Progress
              </button>
            </div>
          </div>

          {/* Right Column - Details & Actions */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Description */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Description</h3>
              <p className="text-gray-600">
                {project.description || 'No description provided.'}
              </p>
            </div>

            {/* Sub Tasks */}
            <div className="card">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-100 rounded-lg">
                <ListChecks className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1">
                <h3 className="font-semibold text-gray-900">Sub Tasks</h3>
                <p className="text-sm text-gray-500">Break down your project into manageable steps</p>
                </div>
                <span className="bg-purple-100 text-purple-800 text-sm px-2 py-1 rounded-full">
                {project.subTasks?.length || 0}
                </span>
            </div>
            
            <div className="space-y-3">
                {project.subTasks?.map((subTask) => {
                const statusConfig = {
                    planned: { color: 'bg-gray-100 text-gray-800', label: 'Planned' },
                    yet_to_start: { color: 'bg-blue-100 text-blue-800', label: 'Yet to Start' },
                    in_progress: { color: 'bg-yellow-100 text-yellow-800', label: 'In Progress' },
                    review: { color: 'bg-purple-100 text-purple-800', label: 'Review' },
                    done: { color: 'bg-green-100 text-green-800', label: 'Done' }
                }[subTask.status] || statusConfig.planned

                return (
                    <div
                    key={subTask.id}
                    className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                    >
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                            <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${statusConfig.color}`}>
                            {statusConfig.label}
                            </span>
                        </div>
                        
                        <p className={`text-sm font-medium ${
                            subTask.status === 'done' ? 'text-gray-500 line-through' : 'text-gray-700'
                        }`}>
                            {subTask.text}
                        </p>
                        
                        {subTask.description && (
                            <p className="text-sm text-gray-600 mt-2">
                            {subTask.description}
                            </p>
                        )}
                        </div>
                    </div>
                    
                    {/* Progress indicator for done tasks */}
                    {subTask.status === 'done' && (
                        <div className="flex items-center gap-2 mt-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-xs text-green-600">Completed</span>
                        </div>
                    )}
                    </div>
                )
                })}
                
                {(!project.subTasks || project.subTasks.length === 0) && (
                <div className="text-center py-8">
                    <ListChecks className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">
                    No sub tasks yet. Add some when you update your progress!
                    </p>
                </div>
                )}
            </div>
            </div>

            {/* Takeaways */}
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <BookOpen className="w-5 h-5 text-orange-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Key Takeaways</h3>
                <span className="bg-orange-100 text-orange-800 text-sm px-2 py-1 rounded-full">
                  {project.takeaways?.length || 0}
                </span>
              </div>
              
              <div className="space-y-3">
                {project.takeaways?.map((takeaway, index) => (
                  <div
                    key={index}
                    className="p-3 bg-orange-50 rounded-lg border border-orange-200"
                  >
                    <p className="text-sm text-orange-800">{takeaway.text}</p>
                    <p className="text-xs text-orange-600 mt-1">
                      {formatDate(takeaway.date)}
                    </p>
                  </div>
                ))}
                
                {(!project.takeaways || project.takeaways.length === 0) && (
                  <p className="text-center text-gray-500 text-sm py-4">
                    No takeaways yet. Share what you learn when updating progress!
                  </p>
                )}
              </div>
            </div>

            {/* Progress History */}
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-cyan-100 rounded-lg">
                  <Award className="w-5 h-5 text-cyan-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Progress History</h3>
              </div>
              
              <div className="space-y-2">
                {project.progressHistory?.slice().reverse().map((entry, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <span className="text-sm text-gray-700">
                      {formatDate(entry.date)}
                    </span>
                    <span className="text-sm font-semibold text-cyan-600">
                      {entry.progress}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Update Progress Modal */}
      <UpdateProgressModal
        isOpen={isUpdateModalOpen}
        onClose={handleUpdateComplete}
        project={project}
        updateSubTask={updateSubTask}
        deleteSubTask={deleteSubTask}
        />
    </div>
  )
}

export default ProjectDetailPage