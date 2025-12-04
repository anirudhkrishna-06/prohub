import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useItems } from '../../hooks/useItems'
import { Menu, LogOut, Plus, Target, Book, Heart, Calendar, CheckCircle2, Sparkles, BookOpen } from 'lucide-react'
import FloatingActionButton from './FloatingActionButton'
import { formatDate, formatDateTime, isOverdue, daysUntil } from '../../utils/dateHelpers'
import ProgressSphere from '../items/ProgressSphere'
import { useNavigate, Link } from 'react-router-dom'
import NotificationCenter from '../notifications/NotificationCenter'
import PomodoroTimer from '../study/PomodoroTimer'
import AICoachDashboard from '../ai/AICoachDashboard'
import AddItemModal from '../items/AddItemModal'
import Sidebar from '../layout/sidebar'


function Dashboard() {
  const { user, logout } = useAuth()
  const { items, loading, toggleTaskCompletion, toggleCommitmentCompletion } = useItems()
  const navigate = useNavigate()
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [notificationCount, setNotificationCount] = useState(3)


  const handleLogout = () => {
    logout()
  }

  if (loading || !items) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  const { projects, academicTasks, personalCommitments } = items

  return (
    <div className="min-h-screen bg-gray-50 pb-20 animate-fadeIn">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10 animate-slideUp">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-3">
          <div className="flex justify-between items-center h-16">
            <div>
              <img 
                src="/src/assets/logo.png" 
                alt="Logo"
                className="h-12 w-auto object-contain"
              />
              
            </div>
            <div className="flex items-center gap-4 animate-fadeIn">
              <Link
                to="/subject-verse"
                className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors"
              >
                <BookOpen className="w-5 h-5" />
                <span>Subject Verse</span>
              </Link>
              <Link 
                to="/add-item"
                className="flex items-center gap-2 px-4 py-2 text-sm bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-full hover:from-primary-600 hover:to-primary-700 transition-all shadow-md hover:shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Add New
              </Link>
              <Link 
                to="/ai-chat" 
                className="flex items-center gap-2 px-4 py-2 text-sm bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full hover:from-blue-600 hover:to-purple-600 transition-all shadow-md hover:shadow-lg"
              >
                <Sparkles className="w-4 h-4" />
              </Link>
              <NotificationCenter />
              <Link to="/study" className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors">
                <Target className="w-4 h-4" />
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-xs text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <LogOut className="w-4 h-4" />
              </button>
              
          
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - New Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Left Column - Projects, Tasks, Commitments */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Projects Section */}
            <section className='animate-slideUp'>
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Target className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-gray-900">Projects</h2>
                  <p className="text-xs text-gray-500">Track progress with deadlines</p>
                </div>
                <span className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full">
                  {projects.length} {projects.length === 1 ? 'project' : 'projects'}
                </span>
              </div>

              {projects.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border-2 border-dashed border-gray-300">
                  <Target className="w-8 h-8 text-gray-400 mx-auto mb-1" />
                  <h3 className="text-sm font-medium text-gray-900 mb-0">No projects yet</h3>
                  <p className="text-gray-500 mb-4 text-xs">Start by creating your first project</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {projects.map(project => {
                    const isUpdateOverdue = isOverdue(project.nextUpdateDeadline)
                    const daysToUpdate = daysUntil(project.nextUpdateDeadline)
                    
                    return (
                      <div 
                        key={project.id} 
                        className="card hover:shadow-lg transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:scale-[1.01] animate-pop text-xs"
                        onClick={() => navigate(`/project/${project.id}`)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900 text-xl">{project.title}</h3>
                          <div className="flex items-center gap-2 text-xs">
                            <div className={`w-3 h-3 rounded-full text-xs ${
                              isUpdateOverdue ? 'bg-red-400' : 'bg-green-400'
                            } animate-pulse`}></div>
                            <span className={`text-xs ${
                              isUpdateOverdue ? 'text-red-600' : 'text-gray-500'
                            }`}>
                              {isUpdateOverdue ? 'Overdue' : `${daysToUpdate}d`}
                            </span>
                          </div>
                        </div>
                        
                        {/* Progress Sphere */}
                        <div className="flex justify-center my-4 text-xs animate-pop ">
                          <ProgressSphere 
                            progress={project.currentProgress} 
                            size={100}
                            strokeWidth={6}
                            className= "text-xs"
                          />
                        </div>
                        
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-gray-500">Next Update:</span>
                            <span className={`font-medium ${
                              isUpdateOverdue ? 'text-red-600' : 'text-gray-900'
                            }`}>
                              {formatDate(project.nextUpdateDeadline)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">Deadline:</span>
                            <span className="font-medium">{formatDate(project.completionDeadline)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">Streak:</span>
                            <span className="font-medium">{project.streakCount} days</span>
                          </div>
                        </div>

                        {project.description && (
                          <p className="mt-3 text-xs text-gray-600 line-clamp-2">
                            {project.description}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </section>

            {/* Tasks & Commitments Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Academic Tasks Section */}
              <section className='animate-slideUp'>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Book className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-gray-900">Academic Tasks</h2>
                    <p className="text-xs text-gray-500">Assignments & studies</p>
                  </div>
                  <span className="bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full">
                    {academicTasks.length} {academicTasks.length === 1 ? 'task' : 'tasks'}
                  </span>
                </div>

                {academicTasks.length === 0 ? (
                  <div className="text-center py-8 bg-white rounded-xl border-2 border-dashed border-gray-300">
                    <Book className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                    <p className=" text-xs text-gray-500">No academic tasks</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                    {academicTasks.map(task => (
                      <div 
                        key={task.id} 
                        className="card cursor-pointer hover:shadow-md transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] animate-pop text-xs"
                        onClick={() => navigate(`/academic-task/${task.id}`)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className={`font-medium ${
                                task.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                              }`}>
                                {task.title}
                              </h3>
                              {task.completed && (
                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Calendar className="w-4 h-4" />
                              {formatDateTime(task.dateTime)}
                            </div>
                            {task.description && (
                              <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                                {task.description}
                              </p>
                            )}
                          </div>
                          <div className={`w-3 h-3 rounded-full ${
                            task.completed ? 'bg-green-400' : 'bg-yellow-400'
                          }`}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Personal Commitments Section */}
              <section className='animate-slideUp'>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-pink-100 rounded-lg">
                    <Heart className="w-4 h-4 text-pink-600" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-gray-900">Personals</h2>
                    <p className="text-xs text-gray-500">Habits & personal goals</p>
                  </div>
                  <span className="bg-pink-100 text-pink-800 text-xs px-3 py-1 rounded-full">
                    {personalCommitments.length} {personalCommitments.length === 1 ? 'commitment' : 'commitments'}
                  </span>
                </div>

                {personalCommitments.length === 0 ? (
                  <div className="text-center py-8 bg-white rounded-xl border-2 border-dashed border-gray-300">
                    <Heart className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                    <p className=" text-xs text-gray-500">No personal commitments</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                    {personalCommitments.map(commitment => (
                      <div 
                        key={commitment.id} 
                        className="card cursor-pointer hover:shadow-md transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] animate-pop text-xs"
                        onClick={() => navigate(`/personal-commitment/${commitment.id}`)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className={`font-medium ${
                                commitment.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                              }`}>
                                {commitment.title}
                              </h3>
                              {commitment.completed && (
                                <CheckCircle2 className="w-4 h-4 text-purple-500" />
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-500 capitalize">
                              <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs">
                                {commitment.frequency}
                              </span>
                            </div>
                            {commitment.notes && (
                              <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                                {commitment.notes}
                              </p>
                            )}
                          </div>
                          <div className={`w-3 h-3 rounded-full ${
                            commitment.completed ? 'bg-purple-400' : 'bg-purple-400'
                          }`}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

            </div>
            <section className="mb-8 animate-slideUp">
              <AICoachDashboard />
            </section>
          </div>

          {/* Right Column - Pomodoro Timer */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 animate-slideUp">
              <PomodoroTimer />
              
              {/* Quick Stats Card */}
              <div className="mt-6 card bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <Target className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Today's Summary</h3>
                    <p className="text-sm text-indigo-600">Your productivity at a glance</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Active Projects</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {projects.filter(p => p.currentProgress < 100).length}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Pending Tasks</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {academicTasks.filter(t => !t.completed).length}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Active Commitments</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {personalCommitments.filter(c => !c.completed).length}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total Updates Today</span>
                    <span className="text-sm font-semibold text-green-600">
                      {projects.reduce((acc, p) => acc + (p.progressHistory?.filter(h => 
                        new Date(h.date).toDateString() === new Date().toDateString()
                      ).length || 0), 0)}
                    </span>
                  </div>
                </div>
              </div>

              
            </div>
          </div>
        </div>
      </main>
      
      
    </div>
  )
}

export default Dashboard