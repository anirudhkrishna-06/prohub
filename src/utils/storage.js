export function getUserData(username) {
  try {
    const data = localStorage.getItem(`userData_${username}`)
    if (data) {
      return JSON.parse(data)
    }
    // Return empty structure if no data exists
    return {
      projects: [],
      academicTasks: [],
      personalCommitments: [],
      profileTakeaways: []
    }
  } catch (error) {
    console.error('Error loading user data:', error)
    return {
      projects: [],
      academicTasks: [],
      personalCommitments: [],
      profileTakeaways: []
    }
  }
}

export function saveUserData(username, data) {
  try {
    localStorage.setItem(`userData_${username}`, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('Error saving user data:', error)
    return false
  }
}

export function exportToCSV(data, filename) {
  // Implementation for CSV export
  console.log('Exporting data to CSV:', data, filename)
}