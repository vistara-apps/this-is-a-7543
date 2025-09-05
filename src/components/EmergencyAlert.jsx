import React, { useState, useEffect } from 'react'
import { useUser } from '../contexts/UserContext'
import { useLocation } from '../contexts/LocationContext'
import { 
  AlertTriangle, 
  Phone, 
  Plus, 
  Edit, 
  Trash2,
  Send,
  MapPin,
  Clock,
  Crown,
  Users
} from 'lucide-react'

const EmergencyAlert = () => {
  const { isPremium } = useUser()
  const { location, currentState } = useLocation()
  const [contacts, setContacts] = useState([])
  const [showAddContact, setShowAddContact] = useState(false)
  const [alertHistory, setAlertHistory] = useState([])
  const [isSending, setIsSending] = useState(false)
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    email: '',
    relationship: ''
  })

  useEffect(() => {
    // Load emergency contacts from localStorage
    const savedContacts = localStorage.getItem('emergency_contacts')
    if (savedContacts) {
      setContacts(JSON.parse(savedContacts))
    }

    // Load alert history
    const savedHistory = localStorage.getItem('alert_history')
    if (savedHistory) {
      setAlertHistory(JSON.parse(savedHistory))
    }
  }, [])

  const saveContacts = (updatedContacts) => {
    setContacts(updatedContacts)
    localStorage.setItem('emergency_contacts', JSON.stringify(updatedContacts))
  }

  const addContact = () => {
    if (!newContact.name || !newContact.phone) return

    const contact = {
      id: Date.now(),
      ...newContact
    }

    saveContacts([...contacts, contact])
    setNewContact({ name: '', phone: '', email: '', relationship: '' })
    setShowAddContact(false)
  }

  const removeContact = (id) => {
    const updatedContacts = contacts.filter(contact => contact.id !== id)
    saveContacts(updatedContacts)
  }

  const sendEmergencyAlert = async () => {
    if (!isPremium) {
      alert('Emergency Alert feature requires Premium subscription')
      return
    }

    if (contacts.length === 0) {
      alert('Please add emergency contacts first')
      return
    }

    setIsSending(true)

    try {
      // Create alert message
      const locationText = location 
        ? `Lat: ${location.latitude.toFixed(6)}, Lng: ${location.longitude.toFixed(6)}`
        : 'Location unavailable'
      
      const message = `🚨 EMERGENCY ALERT 🚨
I may need assistance. Current location: ${locationText}
State: ${currentState?.name || 'Unknown'}
Time: ${new Date().toLocaleString()}
This is an automated message from KnowYourRights AI.`

      // Simulate sending alerts (in real app, would use SMS API or backend)
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Log the alert
      const alertLog = {
        id: Date.now(),
        timestamp: new Date(),
        recipients: contacts.length,
        location: locationText,
        state: currentState?.name || 'Unknown'
      }

      const updatedHistory = [alertLog, ...alertHistory.slice(0, 9)] // Keep last 10
      setAlertHistory(updatedHistory)
      localStorage.setItem('alert_history', JSON.stringify(updatedHistory))

      alert(`Emergency alert sent to ${contacts.length} contacts!`)

    } catch (error) {
      console.error('Failed to send alert:', error)
      alert('Failed to send alert. Please try again.')
    } finally {
      setIsSending(false)
    }
  }

  if (!isPremium) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20 text-center">
          <Crown size={64} className="text-yellow-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-4">
            Premium Feature Required
          </h1>
          <p className="text-white/80 mb-6">
            Emergency Alert system is available for Premium subscribers only. 
            Upgrade to access instant location sharing with your emergency contacts.
          </p>
          <button className="bg-accent text-white px-6 py-3 rounded-lg font-semibold hover:bg-accent/80 transition-colors">
            Upgrade to Premium
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h1 className="text-2xl font-bold text-white mb-2">
          Emergency Alert System
        </h1>
        <p className="text-white/80">
          Instantly notify your trusted contacts with your location during critical situations.
        </p>
      </div>

      {/* Emergency Button */}
      <div className="bg-gradient-to-r from-red-500/20 to-red-600/20 backdrop-blur-md rounded-xl p-8 border border-red-500/30">
        <div className="text-center">
          <AlertTriangle size={64} className="text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-4">
            Emergency Situation?
          </h2>
          <p className="text-white/80 mb-6">
            Press the button below to immediately send your location and status to all emergency contacts.
          </p>
          
          <button
            onClick={sendEmergencyAlert}
            disabled={isSending || contacts.length === 0}
            className={`w-40 h-40 rounded-full text-white font-bold text-xl transition-all ${
              isSending 
                ? 'bg-gray-500 cursor-not-allowed' 
                : contacts.length === 0
                ? 'bg-gray-500 cursor-not-allowed'
                : 'bg-red-500 hover:bg-red-600 hover:scale-105 active:scale-95'
            }`}
          >
            {isSending ? (
              <div className="flex flex-col items-center">
                <div className="animate-spin w-8 h-8 border-2 border-white/30 border-t-white rounded-full mb-2"></div>
                <span className="text-sm">Sending...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <Send size={32} className="mb-2" />
                <span>SEND ALERT</span>
              </div>
            )}
          </button>

          {contacts.length === 0 && (
            <p className="text-yellow-400 mt-4 text-sm">
              Add emergency contacts below to enable alerts
            </p>
          )}
        </div>
      </div>

      {/* Emergency Contacts */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            Emergency Contacts ({contacts.length})
          </h2>
          <button
            onClick={() => setShowAddContact(true)}
            className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-accent/80 transition-colors flex items-center space-x-2"
          >
            <Plus size={16} />
            <span>Add Contact</span>
          </button>
        </div>

        {/* Add Contact Form */}
        {showAddContact && (
          <div className="bg-white/5 rounded-lg p-4 mb-4">
            <h3 className="text-white font-medium mb-3">Add Emergency Contact</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Full Name *"
                value={newContact.name}
                onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                className="bg-white/10 text-white placeholder-white/60 rounded-lg px-3 py-2 border border-white/30 focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <input
                type="tel"
                placeholder="Phone Number *"
                value={newContact.phone}
                onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                className="bg-white/10 text-white placeholder-white/60 rounded-lg px-3 py-2 border border-white/30 focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <input
                type="email"
                placeholder="Email (optional)"
                value={newContact.email}
                onChange={(e) => setNewContact({...newContact, email: e.target.value})}
                className="bg-white/10 text-white placeholder-white/60 rounded-lg px-3 py-2 border border-white/30 focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <input
                type="text"
                placeholder="Relationship (e.g., Family, Friend)"
                value={newContact.relationship}
                onChange={(e) => setNewContact({...newContact, relationship: e.target.value})}
                className="bg-white/10 text-white placeholder-white/60 rounded-lg px-3 py-2 border border-white/30 focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div className="flex items-center space-x-3 mt-3">
              <button
                onClick={addContact}
                className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-accent/80 transition-colors"
              >
                Add Contact
              </button>
              <button
                onClick={() => setShowAddContact(false)}
                className="bg-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/30 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Contacts List */}
        {contacts.length === 0 ? (
          <div className="text-center text-white/60 py-8">
            <Users size={48} className="mx-auto mb-4 opacity-50" />
            <p>No emergency contacts added yet.</p>
            <p className="text-sm">Add trusted contacts who should be notified during emergencies.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="bg-white/5 rounded-lg p-4 flex items-center justify-between"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-2 text-white mb-1">
                    <span className="font-medium">{contact.name}</span>
                    {contact.relationship && (
                      <span className="text-white/60 text-sm">({contact.relationship})</span>
                    )}
                  </div>
                  <div className="text-white/80 text-sm space-y-1">
                    <div className="flex items-center space-x-2">
                      <Phone size={14} />
                      <span>{contact.phone}</span>
                    </div>
                    {contact.email && (
                      <div className="text-white/60">{contact.email}</div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => removeContact(contact.id)}
                    className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                    title="Remove Contact"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Alert History */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h2 className="text-lg font-semibold text-white mb-4">
          Recent Alerts ({alertHistory.length})
        </h2>
        
        {alertHistory.length === 0 ? (
          <div className="text-center text-white/60 py-8">
            <Clock size={48} className="mx-auto mb-4 opacity-50" />
            <p>No alerts sent yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alertHistory.map((alert) => (
              <div
                key={alert.id}
                className="bg-white/5 rounded-lg p-4"
              >
                <div className="flex items-center justify-between text-white mb-2">
                  <span className="font-medium">
                    Alert sent to {alert.recipients} contacts
                  </span>
                  <span className="text-white/60 text-sm">
                    {alert.timestamp.toLocaleString()}
                  </span>
                </div>
                <div className="text-white/80 text-sm space-y-1">
                  <div className="flex items-center space-x-2">
                    <MapPin size={14} />
                    <span>{alert.location}</span>
                  </div>
                  <div>State: {alert.state}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default EmergencyAlert