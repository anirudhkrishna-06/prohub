import Papa from 'papaparse'

const USER_CSV_PATH = '/data/users.csv'

export async function loginUser(username, password) {
  console.log('🔍 Starting login process for:', username)
  
  try {
    console.log('📁 Fetching CSV from:', USER_CSV_PATH)
    const response = await fetch(USER_CSV_PATH)
    
    if (!response.ok) {
      console.error('❌ CSV fetch failed:', response.status, response.statusText)
      throw new Error('Failed to load user database')
    }
    
    const csvText = await response.text()
    console.log('✅ CSV loaded successfully, content length:', csvText.length)
    console.log('📄 CSV content:', csvText)
    
    return new Promise((resolve, reject) => {
      Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          console.log('📊 CSV parsed successfully, rows found:', results.data.length)
          console.log('👥 Users in CSV:', results.data)
          
          const users = results.data.filter(user => user.username && user.password)
          console.log('🔍 Filtered users:', users)
          
          const user = users.find(u => 
            u.username.toLowerCase().trim() === username.toLowerCase().trim() && 
            u.password === password
          )
          
          if (user) {
            console.log('✅ User found and authenticated:', user.username)
            // Store session
            const userData = {
              username: user.username.trim(),
              email: user.email?.trim() || '',
              loginTime: new Date().toISOString()
            }
            localStorage.setItem('currentUser', JSON.stringify(userData))
            console.log('💾 User session saved to localStorage')
            resolve(userData)
          } else {
            console.log('❌ User not found or password mismatch')
            console.log('🔍 Looking for:', { username, password })
            console.log('📋 Available users:', users.map(u => ({ username: u.username, password: u.password })))
            reject(new Error('Invalid username or password. Use demo accounts below.'))
          }
        },
        error: (error) => {
          console.error('❌ CSV parsing error:', error)
          reject(new Error('Failed to read user database. Please refresh the page.'))
        }
      })
    })
  } catch (error) {
    console.error('💥 Login process error:', error)
    if (error.message.includes('Failed to load')) {
      throw new Error('Authentication service unavailable. Check your connection.')
    }
    throw error
  }
}

export function validateSession() {
  console.log('🔍 Checking for existing session...')
  const userData = localStorage.getItem('currentUser')
  console.log('📦 localStorage currentUser:', userData)
  
  if (!userData) {
    console.log('❌ No session found in localStorage')
    return null
  }
  
  try {
    const parsed = JSON.parse(userData)
    console.log('✅ Valid session found:', parsed.username)
    return parsed
  } catch (error) {
    console.error('❌ Error parsing session data:', error)
    return null
  }
}