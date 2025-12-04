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

export function getCurrentUserData() {
  try {
    const currentUser = localStorage.getItem('currentUser');
    console.log('Raw currentUser from localStorage:', currentUser);
    
    if (!currentUser) {
      console.log('No currentUser found in localStorage');
      return createDefaultUserData();
    }
    
    const parsedUser = JSON.parse(currentUser);
    console.log('Parsed currentUser:', parsedUser);
    
    if (!parsedUser || !parsedUser.username) {
      console.log('currentUser missing username');
      return createDefaultUserData();
    }
    
    const userData = getUserData(parsedUser.username);
    console.log('User data for', parsedUser.username, ':', userData);
    return userData;
    
  } catch (error) {
    console.error('Error loading current user data:', error);
    return createDefaultUserData();
  }
}

export function saveCurrentUserData(data) {
  try {
    console.log('Saving current user data:', data);
    const currentUser = localStorage.getItem('currentUser');
    
    if (!currentUser) {
      console.error('No current user found when trying to save');
      return false;
    }
    
    const parsedUser = JSON.parse(currentUser);
    if (!parsedUser || !parsedUser.username) {
      console.error('Invalid current user object');
      return false;
    }
    
    return saveUserData(parsedUser.username, data);
  } catch (error) {
    console.error('Error saving current user data:', error);
    return false;
  }
}

function createDefaultUserData() {
  return {
    projects: [],
    academicTasks: [],
    personalCommitments: [],
    profileTakeaways: [],
    subjects: [],
    subjectNotes: {}
  };
}