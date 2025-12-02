import { NOTIFICATION_TYPES, NOTIFICATION_PRIORITY } from './notificationTypes'

export class SmartReminderEngine {
  constructor(userData = {}, preferences = {}) {
    this.userData = {
    academicTasks: userData?.academicTasks ?? [],
    projects: userData?.projects ?? [],
    personalTasks: userData?.personalTasks ?? [],
    ...userData
    }
    this.preferences = preferences
    this.lastNotificationTime = null
  }

  // Analyze user patterns to generate intelligent alerts
  generatePatternAlerts() {
    const alerts = []
    const academicTasks = this.userData?.academicTasks ?? []

    // Detect time patterns (simplified - would use more sophisticated analysis IRL)
    const morningTasks = academicTasks.filter(task => 
      new Date(task.dateTime).getHours() < 12
    )
    
    if (morningTasks.length > academicTasks.length / 2) {
      alerts.push({
        type: NOTIFICATION_TYPES.PATTERN_ALERT,
        priority: NOTIFICATION_PRIORITY.LOW,
        title: "Morning Productivity Pattern Detected",
        message: "You usually work on academic tasks in the morning. Time to start?",
        action: "view_tasks",
        timestamp: new Date().toISOString()
      })
    }

    return alerts
  }

  // Check for projects/tasks that need updates
  generateProgressNudges() {
    const nudges = []
    const projects = this.userData?.projects ?? []
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)

    projects.forEach(project => {
      const lastUpdate = new Date(project.nextUpdateDeadline)
      if (lastUpdate < twoDaysAgo && project.currentProgress < 100) {
        nudges.push({
          type: NOTIFICATION_TYPES.PROGRESS_NUDGE,
          priority: NOTIFICATION_PRIORITY.MEDIUM,
          title: "Progress Check-in Needed",
          message: `Haven't updated "${project.title}" in 2 days. Want to check in?`,
          projectId: project.id,
          action: "update_progress",
          timestamp: new Date().toISOString()
        })
      }
    })

    return nudges
  }

  // Protect user streaks
  generateStreakProtection() {
    const protections = []
    const projects = this.userData?.projects ?? []
    const today = new Date().toDateString()

    projects.forEach(project => {
      if (project.streakCount >= 3) {
        // Check if updated today
        const lastUpdate = project.progressHistory?.[project.progressHistory.length - 1]
        if (lastUpdate && new Date(lastUpdate.date).toDateString() !== today) {
          protections.push({
            type: NOTIFICATION_TYPES.STREAK_PROTECTION,
            priority: NOTIFICATION_PRIORITY.HIGH,
            title: "Streak Protection Alert!",
            message: `Don't break your ${project.streakCount}-day streak! Update "${project.title}" today.`,
            projectId: project.id,
            streakCount: project.streakCount,
            action: "update_progress",
            timestamp: new Date().toISOString()
          })
        }
      }
    })

    return protections
  }

  // Time-based deadline reminders
  generateTimeReminders() {
    const reminders = []
    const academicTasks = this.userData?.academicTasks ?? []
    const now = new Date()
    const threeHoursFromNow = new Date(now.getTime() + 3 * 60 * 60 * 1000)

    academicTasks.forEach(task => {
      if (!task.completed) {
        const dueDate = new Date(task.dateTime)
        const hoursUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60))

        if (hoursUntilDue <= 3 && hoursUntilDue > 0) {
          reminders.push({
            type: NOTIFICATION_TYPES.TIME_REMINDER,
            priority: hoursUntilDue <= 1 ? NOTIFICATION_PRIORITY.URGENT : NOTIFICATION_PRIORITY.HIGH,
            title: "Deadline Approaching",
            message: `"${task.title}" is due in ${hoursUntilDue} hour${hoursUntilDue !== 1 ? 's' : ''}. Need more time?`,
            taskId: task.id,
            hoursUntilDue,
            action: "view_task",
            timestamp: new Date().toISOString()
          })
        }
      }
    })

    return reminders
  }

  // Generate all notifications
  generateAllNotifications() {
    return [
      ...this.generatePatternAlerts(),
      ...this.generateProgressNudges(), 
      ...this.generateStreakProtection(),
      ...this.generateTimeReminders()
    ].sort((a, b) => {
      // Sort by priority (urgent first) then timestamp
      const priorityOrder = { [NOTIFICATION_PRIORITY.URGENT]: 4, [NOTIFICATION_PRIORITY.HIGH]: 3, [NOTIFICATION_PRIORITY.MEDIUM]: 2, [NOTIFICATION_PRIORITY.LOW]: 1 }
      return priorityOrder[b.priority] - priorityOrder[a.priority] || new Date(b.timestamp) - new Date(a.timestamp)
    })
  }

  // Check if we should send notifications (avoid spam)
  shouldSendNotification(notification) {
    if (!this.lastNotificationTime) return true
    
    const timeSinceLast = Date.now() - new Date(this.lastNotificationTime).getTime()
    const minInterval = 30 * 60 * 1000 // 30 minutes minimum between notifications
    
    return timeSinceLast >= minInterval
  }
  shouldSendAtThisTime(notification, preferences) {
    if (!preferences.quietHours || preferences.quietHours.length === 0) {
        return true
    }

    const now = new Date()
    const currentHour = now.getHours()
    
    // Urgent notifications always go through
    if (notification.priority === NOTIFICATION_PRIORITY.URGENT) {
        return true
    }

    // Check if current time matches any quiet hour period
    const isQuietTime = preferences.quietHours.some(timingLabel => {
        // Parse timing from label like "Morning (9 AM - 12 PM)"
        const match = timingLabel.match(/(\d+)\s*[APM]+\s*-\s*(\d+)/)
        if (match) {
        let startHour = parseInt(match[1])
        let endHour = parseInt(match[2])
        
        // Convert to 24-hour format
        if (timingLabel.includes('PM') && startHour < 12) startHour += 12
        if (timingLabel.includes('PM') && endHour < 12) endHour += 12
        if (timingLabel.includes('AM') && startHour === 12) startHour = 0
        if (timingLabel.includes('AM') && endHour === 12) endHour = 0
        
        return currentHour >= startHour && currentHour < endHour
        }
        return false
    })

    return isQuietTime
    }

// Snooze functionality
    snoozeNotification(notificationId, minutes = 60) {
    const snoozedUntil = new Date(Date.now() + minutes * 60 * 1000)
    const snoozedNotifications = JSON.parse(localStorage.getItem('snoozedNotifications') || '{}')
    
    snoozedNotifications[notificationId] = snoozedUntil.toISOString()
    localStorage.setItem('snoozedNotifications', JSON.stringify(snoozedNotifications))
    
    return snoozedUntil
    }

    // Check if notification is snoozed
    isNotificationSnoozed(notificationId) {
    const snoozedNotifications = JSON.parse(localStorage.getItem('snoozedNotifications') || '{}')
    const snoozedUntil = snoozedNotifications[notificationId]
    
    if (!snoozedUntil) return false
    
    return new Date(snoozedUntil) > new Date()
    }

    // Clear snooze
    clearSnooze(notificationId) {
    const snoozedNotifications = JSON.parse(localStorage.getItem('snoozedNotifications') || '{}')
    delete snoozedNotifications[notificationId]
    localStorage.setItem('snoozedNotifications', JSON.stringify(snoozedNotifications))
    }

    // Enhanced notification generation with preferences
    generateFilteredNotifications(preferences = {}) {
    if (!preferences.globalEnabled) {
        return []
    }

    const allNotifications = this.generateAllNotifications()
    
    return allNotifications.filter(notification => {
        // Filter by enabled types
        if (!preferences.enabledTypes?.includes(notification.type)) {
        return false
        }
        
        // Filter by timing preferences
        if (!this.shouldSendAtThisTime(notification, preferences)) {
        return false
        }
        
        // Filter snoozed notifications
        if (this.isNotificationSnoozed(notification.timestamp)) {
        return false
        }
        
        return true
    })
    }
}