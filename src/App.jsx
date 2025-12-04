import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import AppRouter from './utils/AppRouter'
import { TimerProvider } from './contexts/TimerContext'
import ProjectDetailPage from './pages/ProjectDetailPage'
import AcademicTaskDetailPage from './pages/AcademicTaskDetailPage'
import PersonalCommitmentDetailPage from './pages/PersonalCommitmentDetailPage'
import { NotificationProvider } from './contexts/NotificationContext'
import StudyDashboard from './components/study/StudyDashboard'
import { AICoachProvider } from './contexts/AICoachContext'
import AIChatScreen from './components/ai/AIChatScreen'
import AddTaskScreen from './components/items/AddTaskScreen'
import SubjectVersePage from './pages/SubjectVersePage'


import './App.css'

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <TimerProvider>
          <AICoachProvider>
            <Router>
              <div className="min-h-screen bg-gray-50">
                <Routes>
                  <Route path="/" element={<AppRouter />} />
                  <Route path="/project/:projectId" element={<ProjectDetailPage />} />
                  <Route path="/academic-task/:taskId" element={<AcademicTaskDetailPage />} />
                  <Route path="/personal-commitment/:commitmentId" element={<PersonalCommitmentDetailPage />} />
                  <Route path="/study" element={<StudyDashboard />} />
                  <Route path="/ai-chat" element={<AIChatScreen />} />
                  <Route path="/add-item" element={<AddTaskScreen/>}/>
                  <Route path="/subject-verse" element={<SubjectVersePage/>}/>

                </Routes>
              </div>
            </Router>
          </AICoachProvider>
          
        </TimerProvider>
      </NotificationProvider>
    </AuthProvider>
  )
}

export default App