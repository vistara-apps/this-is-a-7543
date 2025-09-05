import React, { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import StateGuide from './components/StateGuide'
import Recording from './components/Recording'
import EmergencyAlert from './components/EmergencyAlert'
import Subscription from './components/Subscription'
import { LocationProvider } from './contexts/LocationContext'
import { UserProvider } from './contexts/UserContext'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
      if (window.innerWidth >= 768) {
        setSidebarOpen(false)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <UserProvider>
      <LocationProvider>
        <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900">
          <Header 
            onMenuClick={() => setSidebarOpen(!sidebarOpen)} 
            isMobile={isMobile}
          />
          
          <div className="flex">
            <Sidebar 
              isOpen={sidebarOpen} 
              onClose={() => setSidebarOpen(false)}
              isMobile={isMobile}
            />
            
            <main className={`flex-1 p-4 md:p-6 transition-all duration-300 ${
              !isMobile && sidebarOpen ? 'ml-64' : ''
            }`}>
              <div className="max-w-7xl mx-auto">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/state-guide" element={<StateGuide />} />
                  <Route path="/recording" element={<Recording />} />
                  <Route path="/emergency" element={<EmergencyAlert />} />
                  <Route path="/subscription" element={<Subscription />} />
                </Routes>
              </div>
            </main>
          </div>
        </div>
      </LocationProvider>
    </UserProvider>
  )
}

export default App