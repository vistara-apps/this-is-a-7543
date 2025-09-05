import React from 'react'
import { NavLink } from 'react-router-dom'
import { 
  Home, 
  FileText, 
  Video, 
  AlertTriangle, 
  CreditCard, 
  X,
  Shield,
  Map,
  Phone
} from 'lucide-react'

const Sidebar = ({ isOpen, onClose, isMobile }) => {
  const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/state-guide', icon: FileText, label: 'State Guide' },
    { path: '/recording', icon: Video, label: 'Recording' },
    { path: '/emergency', icon: AlertTriangle, label: 'Emergency Alert' },
    { path: '/subscription', icon: CreditCard, label: 'Subscription' },
  ]

  const sidebarClasses = `fixed inset-y-0 left-0 z-50 w-64 bg-white/10 backdrop-blur-md border-r border-white/20 transform transition-transform duration-300 ease-in-out ${
    isOpen ? 'translate-x-0' : '-translate-x-full'
  } ${!isMobile ? 'lg:translate-x-0 lg:static lg:inset-0' : ''}`

  return (
    <>
      {/* Overlay for mobile */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onClose}
        />
      )}
      
      <aside className={sidebarClasses}>
        <div className="flex items-center justify-between p-4 border-b border-white/20">
          <div className="flex items-center space-x-2">
            <Shield className="text-accent" size={24} />
            <span className="font-semibold text-white">Menu</span>
          </div>
          {isMobile && (
            <button
              onClick={onClose}
              className="p-1 rounded-md text-white hover:bg-white/10"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={isMobile ? onClose : undefined}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-accent text-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-white/10 rounded-lg p-4 space-y-2">
            <div className="flex items-center space-x-2 text-white/80">
              <Map size={16} />
              <span className="text-sm">Quick Actions</span>
            </div>
            <button className="w-full text-left text-sm text-white/60 hover:text-white transition-colors">
              Share Location Guide
            </button>
            <button className="w-full text-left text-sm text-white/60 hover:text-white transition-colors">
              Emergency Contacts
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar