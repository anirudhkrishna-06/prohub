import React, { createContext, useContext, useState, useCallback } from 'react'
import { getAICoach } from '../services/aiCoach' // This now returns the instance directly
import { useItems } from '../hooks/useItems'

const AICoachContext = createContext()

export function useAICoach() {
  const context = useContext(AICoachContext)
  if (!context) {
    throw new Error('useAICoach must be used within AICoachProvider')
  }
  return context
}

export function AICoachProvider({ children }) {
  const [insights, setInsights] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [conversation, setConversation] = useState([])
  
  const { items } = useItems()

  const analyzeProductivity = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Get AI coach instance - it's already initialized with hardcoded API key
      const coach = getAICoach()
      
      if (!coach) {
        throw new Error('AI Coach service not available')
      }

      // Add study stats to user data
      const enhancedData = {
        ...items,
        studyStats: {
          totalFocusTime: Math.floor((items?.totalFocusTime || 0) / 60),
          completedSessions: items?.completedSessions || 0,
          averageSessionLength: 25
        }
      }

      const result = await coach.analyzeProductivityData(enhancedData)
      
      if (result.success) {
        setInsights(result.data)
        
        // Add to conversation
        const newMessage = {
          role: 'assistant',
          content: `I've analyzed your productivity data. Here are my insights:\n\n${result.data.actionableAdvice.map((advice, i) => `${i + 1}. ${advice}`).join('\n')}`,
          timestamp: new Date().toISOString(),
          type: 'analysis'
        }
        
        setConversation(prev => [...prev, newMessage])
        return result.data
      } else {
        setInsights(result.data)
        return result.data
      }
    } catch (error) {
      console.error('AI Analysis Error:', error)
      setError('Failed to get AI insights. Please check if Gemini API key is correctly set in the code.')
      return null
    } finally {
      setIsLoading(false)
    }
  }, [items])

  const getMotivationalQuote = useCallback(async () => {
    try {
      const coach = getAICoach()
      if (!coach) {
        return "AI Coach not available. Check API key configuration."
      }
      
      const quote = await coach.getMotivationalQuote()
      
      const newMessage = {
        role: 'assistant',
        content: quote,
        timestamp: new Date().toISOString(),
        type: 'motivation'
      }
      
      setConversation(prev => [...prev, newMessage])
      return quote
    } catch (error) {
      console.error('Error getting motivational quote:', error)
      return "Progress, not perfection. Small consistent steps lead to big achievements."
    }
  }, [])

  const sendMessage = useCallback(async (message) => {
    // Add user message to conversation
    const userMessage = {
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    }
    
    setConversation(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      const coach = getAICoach()
      
      if (!coach) {
        throw new Error('AI Coach not available')
      }
      
      // Create context from recent conversation and user data
      const context = `User has ${items?.projects?.length || 0} projects, ${items?.academicTasks?.length || 0} tasks, and ${items?.personalCommitments?.length || 0} personal commitments.`
      
      const aiResponse = await coach.generateChatResponse(message, context)

      const assistantMessage = {
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString(),
        type: 'chat'
      }
      
      setConversation(prev => [...prev, assistantMessage])
      return aiResponse
    } catch (error) {
      console.error('Chat Error:', error)
      const errorMessage = {
        role: 'assistant',
        content: "I'm having trouble connecting right now. For quick productivity tips: 1) Start with your most urgent task, 2) Work in 25-minute focused sessions, 3) Take short breaks.",
        timestamp: new Date().toISOString(),
        type: 'error'
      }
      setConversation(prev => [...prev, errorMessage])
      return null
    } finally {
      setIsLoading(false)
    }
  }, [items])

  const clearConversation = useCallback(() => {
    setConversation([])
  }, [])

  const value = {
    // State
    insights,
    isLoading,
    error,
    conversation,
    
    // Actions
    analyzeProductivity,
    getMotivationalQuote,
    sendMessage,
    clearConversation
  }

  return (
    <AICoachContext.Provider value={value}>
      {children}
    </AICoachContext.Provider>
  )
}