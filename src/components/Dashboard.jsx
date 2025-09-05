import React from 'react'
import { useLocation } from '../contexts/LocationContext'
import { useUser } from '../contexts/UserContext'
import { Link } from 'react-router-dom'
import { 
  MapPin, 
  Video, 
  AlertTriangle, 
  FileText, 
  TrendingUp,
  Users,
  Clock,
  Award
} from 'lucide-react'

const Dashboard = () => {
  const { currentState, isLoading: locationLoading } = useLocation()
  const { subscriptionStatus } = useUser()

  const quickActions = [
    {
      title: 'Know Your Rights',
      description: 'State-specific guidance for police interactions',
      icon: FileText,
      link: '/state-guide',
      color: 'bg-blue-500'
    },
    {
      title: 'Start Recording',
      description: 'Discreet audio/video recording',
      icon: Video,
      link: '/recording',
      color: 'bg-red-500',
      premium: true
    },
    {
      title: 'Emergency Alert',
      description: 'Send alert to emergency contacts',
      icon: AlertTriangle,
      link: '/emergency',
      color: 'bg-yellow-500',
      premium: true
    }
  ]

  const stats = [
    { label: 'Active Users', value: '12.5K', icon: Users },
    { label: 'States Covered', value: '50', icon: MapPin },
    { label: 'Recordings Stored', value: '3.2K', icon: Video },
    { label: 'Lives Protected', value: '25K+', icon: Award }
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Section */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
              Welcome to KnowYourRights AI
            </h1>
            <p className="text-white/80 mb-4">
              Your personal legal guidance companion for interactions with law enforcement.
            </p>
            {locationLoading ? (
              <div className="flex items-center space-x-2 text-white/60">
                <MapPin size={16} className="animate-pulse" />
                <span>Detecting your location...</span>
              </div>
            ) : currentState ? (
              <div className="flex items-center space-x-2 text-accent">
                <MapPin size={16} />
                <span>Currently in {currentState.name} ({currentState.abbreviation})</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-yellow-400">
                <AlertTriangle size={16} />
                <span>Location access needed for state-specific guidance</span>
              </div>
            )}
          </div>
          
          <div className="mt-4 md:mt-0">
            <div className="bg-white/20 rounded-lg p-4 text-center">
              <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                subscriptionStatus === 'premium' 
                  ? 'bg-accent text-white' 
                  : 'bg-white/20 text-white'
              }`}>
                {subscriptionStatus === 'premium' ? 'Premium Member' : 'Free Account'}
              </div>
              {subscriptionStatus === 'free' && (
                <p className="text-xs text-white/60 mt-2">
                  Upgrade for full access
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.link}
              className="group bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-lg ${action.color} group-hover:scale-110 transition-transform`}>
                  <action.icon size={24} className="text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white mb-1 flex items-center">
                    {action.title}
                    {action.premium && subscriptionStatus === 'free' && (
                      <span className="ml-2 px-2 py-0.5 text-xs bg-yellow-500 text-black rounded-full">
                        Premium
                      </span>
                    )}
                  </h3>
                  <p className="text-white/70 text-sm">{action.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Platform Stats</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 text-center animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <stat.icon size={24} className="text-accent mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-white/70 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {[
            { action: 'Viewed California state guide', time: '2 hours ago', icon: FileText },
            { action: 'Emergency contact updated', time: '1 day ago', icon: AlertTriangle },
            { action: 'Location sharing enabled', time: '3 days ago', icon: MapPin },
          ].map((activity, index) => (
            <div key={index} className="flex items-center space-x-3 text-white/80">
              <activity.icon size={16} className="text-accent" />
              <span className="flex-1">{activity.action}</span>
              <span className="text-white/60 text-sm">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard