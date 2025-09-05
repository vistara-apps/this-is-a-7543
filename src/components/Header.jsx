import React from 'react'
import { Menu, Bell, User, Shield } from 'lucide-react'
import { useUser } from '../contexts/UserContext'

const Header = ({ onMenuClick, isMobile }) => {
  const { user, subscriptionStatus } = useUser()

  return (
    <header className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            {isMobile && (
              <button
                onClick={onMenuClick}
                className="p-2 rounded-md text-white hover:bg-white/10 transition-colors"
              >
                <Menu size={20} />
              </button>
            )}
            
            <div className="flex items-center space-x-2">
              <Shield className="text-accent" size={32} />
              <div>
                <h1 className="text-xl font-bold text-white">KnowYourRights AI</h1>
                <p className="text-xs text-white/70 hidden sm:block">
                  Instant legal guidance and incident recording
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2">
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                subscriptionStatus === 'premium' 
                  ? 'bg-accent text-white' 
                  : 'bg-white/20 text-white'
              }`}>
                {subscriptionStatus === 'premium' ? 'Premium' : 'Free'}
              </span>
            </div>
            
            <button className="p-2 rounded-md text-white hover:bg-white/10 transition-colors">
              <Bell size={20} />
            </button>
            
            <button className="p-2 rounded-md text-white hover:bg-white/10 transition-colors">
              <User size={20} />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header