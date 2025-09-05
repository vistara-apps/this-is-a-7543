import React, { createContext, useContext, useState, useEffect } from 'react'

const UserContext = createContext()

export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [subscriptionStatus, setSubscriptionStatus] = useState('free') // 'free', 'premium'
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate user authentication check
    const checkAuth = async () => {
      try {
        // In a real app, this would check with your backend/Supabase
        const storedUser = localStorage.getItem('knowyourrights_user')
        if (storedUser) {
          const userData = JSON.parse(storedUser)
          setUser(userData)
          setSubscriptionStatus(userData.subscriptionStatus || 'free')
        }
      } catch (error) {
        console.error('Auth check failed:', error)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = (userData) => {
    setUser(userData)
    localStorage.setItem('knowyourrights_user', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    setSubscriptionStatus('free')
    localStorage.removeItem('knowyourrights_user')
  }

  const updateSubscription = (status) => {
    setSubscriptionStatus(status)
    if (user) {
      const updatedUser = { ...user, subscriptionStatus: status }
      setUser(updatedUser)
      localStorage.setItem('knowyourrights_user', JSON.stringify(updatedUser))
    }
  }

  const value = {
    user,
    subscriptionStatus,
    isLoading,
    login,
    logout,
    updateSubscription,
    isPremium: subscriptionStatus === 'premium'
  }

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}