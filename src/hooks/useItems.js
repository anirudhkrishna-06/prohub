import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { getUserData, saveUserData } from '../utils/storage'
import { getInitialUpdateDeadline, addRandomDays } from '../utils/dateHelpers'

export function useItems() {
  const { user } = useAuth()
  const [items, setItems] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadUserData()
    }
  }, [user])

  const loadUserData = () => {
    try {
      const userData = getUserData(user.username)
      console.log('📂 Loaded user data:', userData)
      
      // Ensure all required arrays exist
      const safeUserData = {
        projects: userData.projects || [],
        academicTasks: userData.academicTasks || [],
        personalCommitments: userData.personalCommitments || [],
        profileTakeaways: userData.profileTakeaways || []
      }
      
      setItems(safeUserData)
    } catch (error) {
      console.error('❌ Error loading user data:', error)
      // Initialize with empty structure
      setItems({
        projects: [],
        academicTasks: [],
        personalCommitments: [],
        profileTakeaways: []
      })
    } finally {
      setLoading(false)
    }
  }

  const saveItems = (newItems) => {
    if (!user || !newItems) return false
    
    try {
      setItems(newItems)
      const success = saveUserData(user.username, newItems)
      if (success) {
        console.log('💾 Data saved successfully')
      } else {
        console.error('❌ Failed to save data')
      }
      return success
    } catch (error) {
      console.error('❌ Error saving data:', error)
      return false
    }
  }

  // Project Operations
  const addProject = (projectData) => {
    if (!items || !projectData) return false
    
    try {
      const newProject = {
        id: `proj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: projectData.title,
        description: projectData.description || '',
        createdDate: new Date().toISOString(),
        nextUpdateDeadline: getInitialUpdateDeadline().toISOString(),
        completionDeadline: projectData.completionDeadline,
        currentProgress: 0,
        subTasks: [],
        takeaways: [],
        streakCount: 0,
        moodHistory: [],
        progressHistory: [
          { date: new Date().toISOString(), progress: 0 }
        ]
      }

      const newItems = {
        ...items,
        projects: [...(items.projects || []), newProject]
      }
      
      return saveItems(newItems)
    } catch (error) {
      console.error('❌ Error adding project:', error)
      return false
    }
  }

  const updateProjectProgress = (projectId, newProgress, isUpdateProgress = false) => {
    if (!items || !projectId) return false

    const projectIndex = items.projects.findIndex(p => p.id === projectId)
    if (projectIndex === -1) return false

    const updatedProjects = [...items.projects]
    const project = updatedProjects[projectIndex]
    
    if (!project) return false

    // Update progress
    project.currentProgress = Math.min(100, Math.max(0, newProgress))
    
    // Ensure progressHistory exists
    if (!project.progressHistory) {
      project.progressHistory = []
    }
    
    project.progressHistory.push({
      date: new Date().toISOString(),
      progress: project.currentProgress
    })

    // If this is an "Update Progress" action (not just editing), move the deadline
    if (isUpdateProgress) {
      project.nextUpdateDeadline = addRandomDays(new Date()).toISOString()
      project.streakCount = (project.streakCount || 0) + 1
      
      // Ensure moodHistory exists
      if (!project.moodHistory) {
        project.moodHistory = []
      }
      
      // Add a mood entry (default to 'smooth')
      project.moodHistory.push({
        date: new Date().toISOString(),
        mood: 'smooth'
      })
    }

    const newItems = { ...items, projects: updatedProjects }
    return saveItems(newItems)
  }

  // Academic Task Operations
  const addAcademicTask = (taskData) => {
    if (!items || !taskData) return false
    
    try {
      const newTask = {
        id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: taskData.title,
        description: taskData.description || '',
        dateTime: taskData.dateTime,
        takeaways: [],
        completed: false
      }

      const newItems = {
        ...items,
        academicTasks: [...(items.academicTasks || []), newTask]
      }
      
      return saveItems(newItems)
    } catch (error) {
      console.error('❌ Error adding academic task:', error)
      return false
    }
  }

  const toggleTaskCompletion = (taskId) => {
    if (!items || !taskId) return false

    const updatedTasks = (items.academicTasks || []).map(task =>
      task.id === taskId 
        ? { ...task, completed: !task.completed }
        : task
    )

    const newItems = { ...items, academicTasks: updatedTasks }
    return saveItems(newItems)
  }

  // Personal Commitment Operations
  const addPersonalCommitment = (commitmentData) => {
    if (!items || !commitmentData) return false
    
    try {
      const newCommitment = {
        id: `commit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: commitmentData.title,
        notes: commitmentData.notes || '',
        frequency: commitmentData.frequency || 'daily',
        takeaways: [],
        completed: false
      }

      const newItems = {
        ...items,
        personalCommitments: [...(items.personalCommitments || []), newCommitment]
      }
      
      return saveItems(newItems)
    } catch (error) {
      console.error('❌ Error adding personal commitment:', error)
      return false
    }
  }

  const toggleCommitmentCompletion = (commitmentId) => {
    if (!items || !commitmentId) return false

    const updatedCommitments = (items.personalCommitments || []).map(commitment =>
      commitment.id === commitmentId 
        ? { ...commitment, completed: !commitment.completed }
        : commitment
    )

    const newItems = { ...items, personalCommitments: updatedCommitments }
    return saveItems(newItems)
  }

  // Delete Operations
  const deleteProject = (projectId) => {
    if (!items || !projectId) return false

    const updatedProjects = (items.projects || []).filter(project => project.id !== projectId)
    const newItems = { ...items, projects: updatedProjects }
    return saveItems(newItems)
  }

  const deleteAcademicTask = (taskId) => {
    if (!items || !taskId) return false

    const updatedTasks = (items.academicTasks || []).filter(task => task.id !== taskId)
    const newItems = { ...items, academicTasks: updatedTasks }
    return saveItems(newItems)
  }

  const deletePersonalCommitment = (commitmentId) => {
    if (!items || !commitmentId) return false

    const updatedCommitments = (items.personalCommitments || []).filter(commitment => commitment.id !== commitmentId)
    const newItems = { ...items, personalCommitments: updatedCommitments }
    return saveItems(newItems)
  }

  // Takeaways
  const addTakeaway = (itemType, itemId, takeawayText) => {
    if (!items || !itemType || !itemId || !takeawayText) return false

    const itemArray = items[itemType]
    if (!itemArray) return false

    const itemIndex = itemArray.findIndex(item => item.id === itemId)
    if (itemIndex === -1) return false

    const updatedArray = [...itemArray]
    const item = updatedArray[itemIndex]
    
    if (!item.takeaways) {
      item.takeaways = []
    }
    
    item.takeaways.push({
      date: new Date().toISOString(),
      text: takeawayText
    })

    // Also add to profile takeaways
    const newProfileTakeaways = [
      ...(items.profileTakeaways || []),
      takeawayText
    ]

    const newItems = {
      ...items,
      [itemType]: updatedArray,
      profileTakeaways: newProfileTakeaways
    }
    
    return saveItems(newItems)
  }

  // Update project details
  const updateProjectDetails = (projectId, updates) => {
    if (!items || !projectId) return false

    const projectIndex = items.projects.findIndex(p => p.id === projectId)
    if (projectIndex === -1) return false

    const updatedProjects = [...items.projects]
    updatedProjects[projectIndex] = {
      ...updatedProjects[projectIndex],
      ...updates
    }

    const newItems = { ...items, projects: updatedProjects }
    return saveItems(newItems)
  }

  // Add sub-task to project
    const addSubTask = (projectId, subTaskText) => {
        if (!items || !projectId || !subTaskText) return false

        const projectIndex = items.projects.findIndex(p => p.id === projectId)
        if (projectIndex === -1) return false

        const updatedProjects = [...items.projects]
        const project = updatedProjects[projectIndex]
        
        if (!project.subTasks) {
            project.subTasks = []
        }
        
        project.subTasks.push({
            id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            text: subTaskText,
            description: '',
            status: 'planned',
            createdDate: new Date().toISOString()
        })

        const newItems = { ...items, projects: updatedProjects }
        return saveItems(newItems)
        }

    const updateSubTask = (projectId, subTaskId, updates) => {
        if (!items || !projectId || !subTaskId) return false

        const projectIndex = items.projects.findIndex(p => p.id === projectId)
        if (projectIndex === -1) return false

        const updatedProjects = [...items.projects]
        const project = updatedProjects[projectIndex]
        
        if (!project.subTasks) return false

        const subTaskIndex = project.subTasks.findIndex(st => st.id === subTaskId)
        if (subTaskIndex === -1) return false

        project.subTasks[subTaskIndex] = {
            ...project.subTasks[subTaskIndex],
            ...updates,
            updatedDate: new Date().toISOString()
        }

        const newItems = { ...items, projects: updatedProjects }
        return saveItems(newItems)
        }

    const deleteSubTask = (projectId, subTaskId) => {
        if (!items || !projectId || !subTaskId) return false

        const projectIndex = items.projects.findIndex(p => p.id === projectId)
        if (projectIndex === -1) return false

        const updatedProjects = [...items.projects]
        const project = updatedProjects[projectIndex]
        
        if (!project.subTasks) return false

        project.subTasks = project.subTasks.filter(st => st.id !== subTaskId)

        const newItems = { ...items, projects: updatedProjects }
        return saveItems(newItems)
        }

  // Toggle sub-task completion
  const toggleSubTaskCompletion = (projectId, subTaskId) => {
    if (!items || !projectId || !subTaskId) return false

    const projectIndex = items.projects.findIndex(p => p.id === projectId)
    if (projectIndex === -1) return false

    const updatedProjects = [...items.projects]
    const project = updatedProjects[projectIndex]
    
    if (!project.subTasks) return false

    const subTaskIndex = project.subTasks.findIndex(st => st.id === subTaskId)
    if (subTaskIndex === -1) return false

    project.subTasks[subTaskIndex].completed = !project.subTasks[subTaskIndex].completed

    const newItems = { ...items, projects: updatedProjects }
    return saveItems(newItems)
  }

  // Update project mood
  const updateProjectMood = (projectId, mood) => {
    if (!items || !projectId || !mood) return false

    const projectIndex = items.projects.findIndex(p => p.id === projectId)
    if (projectIndex === -1) return false

    const updatedProjects = [...items.projects]
    const project = updatedProjects[projectIndex]
    
    if (!project.moodHistory) {
      project.moodHistory = []
    }
    
    // Update the latest mood entry if it's from today, otherwise add new
    const today = new Date().toISOString().split('T')[0]
    const latestMoodIndex = project.moodHistory.findIndex(m => 
      m.date.split('T')[0] === today
    )
    
    if (latestMoodIndex !== -1) {
      project.moodHistory[latestMoodIndex].mood = mood
    } else {
      project.moodHistory.push({
        date: new Date().toISOString(),
        mood: mood
      })
    }

    const newItems = { ...items, projects: updatedProjects }
    return saveItems(newItems)
  }

  return {
    items,
    loading,
    // Project operations
    addProject,
    updateProjectProgress,
    updateProjectDetails,
    deleteProject,
    // Sub-task operations
    addSubTask,
    toggleSubTaskCompletion,
    updateSubTask,
    deleteSubTask,

    // Academic task operations
    addAcademicTask,
    toggleTaskCompletion,
    deleteAcademicTask,
    // Personal commitment operations
    addPersonalCommitment,
    toggleCommitmentCompletion,
    deletePersonalCommitment,
    // Takeaways
    addTakeaway,
    // Mood
    updateProjectMood,
    // Data management
    refreshData: loadUserData
  }
}