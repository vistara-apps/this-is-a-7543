import React, { useState, useEffect } from 'react'
import { useLocation } from '../contexts/LocationContext'
import { MapPin, Download, Share2, AlertTriangle } from 'lucide-react'

const StateGuide = () => {
  const { currentState, isLoading } = useLocation()
  const [stateData, setStateData] = useState(null)
  const [selectedLanguage, setSelectedLanguage] = useState('en')

  // Mock state-specific data - in real app, this would come from OpenAI API
  const getStateData = (state) => {
    return {
      name: state?.name || 'Unknown',
      abbreviation: state?.abbreviation || 'XX',
      rightsSummary: {
        en: [
          "You have the right to remain silent",
          "You have the right to refuse searches without a warrant",
          "You have the right to ask if you're free to leave",
          "You have the right to record police interactions in public",
          "You have the right to an attorney"
        ],
        es: [
          "Tienes derecho a permanecer en silencio",
          "Tienes derecho a rechazar registros sin una orden",
          "Tienes derecho a preguntar si eres libre de irte",
          "Tienes derecho a grabar interacciones policiales en público",
          "Tienes derecho a un abogado"
        ]
      },
      doSayScripts: {
        en: [
          "Am I free to leave?",
          "I'm exercising my right to remain silent",
          "I do not consent to any searches",
          "I want to speak to an attorney",
          "I'm recording this interaction for my safety"
        ],
        es: [
          "¿Soy libre de irme?",
          "Estoy ejerciendo mi derecho a permanecer en silencio",
          "No consiento ningún registro",
          "Quiero hablar con un abogado",
          "Estoy grabando esta interacción por mi seguridad"
        ]
      },
      doNotSayScripts: {
        en: [
          "Don't admit guilt or wrongdoing",
          "Don't argue or become confrontational",
          "Don't reach for items without permission",
          "Don't provide false information",
          "Don't resist physically, even if you believe the stop is unlawful"
        ],
        es: [
          "No admitas culpabilidad o delito",
          "No discutas o te vuelvas confrontativo",
          "No busques artículos sin permiso",
          "No proporciones información falsa",
          "No resistas físicamente, incluso si crees que la parada es ilegal"
        ]
      },
      contactInfo: {
        emergencyNumber: '911',
        legalAid: '1-800-LEGAL-AID',
        civilRights: '1-800-CIVIL-RIGHTS'
      }
    }
  }

  useEffect(() => {
    if (currentState) {
      setStateData(getStateData(currentState))
    }
  }, [currentState])

  const handleShare = () => {
    if (navigator.share && stateData) {
      navigator.share({
        title: `Know Your Rights - ${stateData.name}`,
        text: `Legal guidance for police interactions in ${stateData.name}`,
        url: window.location.href
      })
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    }
  }

  const handleDownload = () => {
    if (!stateData) return
    
    const content = `
Know Your Rights - ${stateData.name}

YOUR RIGHTS:
${stateData.rightsSummary[selectedLanguage].map(right => `• ${right}`).join('\n')}

WHAT TO SAY:
${stateData.doSayScripts[selectedLanguage].map(script => `• "${script}"`).join('\n')}

WHAT NOT TO DO:
${stateData.doNotSayScripts[selectedLanguage].map(script => `• ${script}`).join('\n')}

EMERGENCY CONTACTS:
• Emergency: ${stateData.contactInfo.emergencyNumber}
• Legal Aid: ${stateData.contactInfo.legalAid}
• Civil Rights: ${stateData.contactInfo.civilRights}
    `

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `know-your-rights-${stateData.abbreviation}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white text-center">
          <div className="animate-spin w-8 h-8 border-2 border-white/30 border-t-white rounded-full mx-auto mb-4"></div>
          <p>Loading state-specific guidance...</p>
        </div>
      </div>
    )
  }

  if (!stateData) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <div className="text-center text-white">
          <AlertTriangle size={48} className="text-yellow-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Location Required</h2>
          <p className="text-white/80">
            Please enable location access to get state-specific legal guidance.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">
              Know Your Rights - {stateData.name}
            </h1>
            <div className="flex items-center space-x-2 text-white/80">
              <MapPin size={16} />
              <span>State-specific guidance for {stateData.name}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="bg-white/20 text-white rounded-lg px-3 py-2 border border-white/30 focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
            
            <button
              onClick={handleShare}
              className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
              title="Share"
            >
              <Share2 size={20} />
            </button>
            
            <button
              onClick={handleDownload}
              className="p-2 bg-accent text-white rounded-lg hover:bg-accent/80 transition-colors"
              title="Download"
            >
              <Download size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Rights Summary */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h2 className="text-xl font-semibold text-white mb-4">Your Constitutional Rights</h2>
        <div className="space-y-3">
          {stateData.rightsSummary[selectedLanguage].map((right, index) => (
            <div
              key={index}
              className="flex items-start space-x-3 p-3 bg-white/5 rounded-lg"
            >
              <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                {index + 1}
              </div>
              <p className="text-white">{right}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Scripts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* What to Say */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <h2 className="text-xl font-semibold text-white mb-4 text-green-400">
            ✓ What to Say
          </h2>
          <div className="space-y-3">
            {stateData.doSayScripts[selectedLanguage].map((script, index) => (
              <div
                key={index}
                className="p-3 bg-green-500/20 border border-green-500/30 rounded-lg"
              >
                <p className="text-white font-medium">"{script}"</p>
              </div>
            ))}
          </div>
        </div>

        {/* What Not to Do */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <h2 className="text-xl font-semibold text-white mb-4 text-red-400">
            ✗ What Not to Do
          </h2>
          <div className="space-y-3">
            {stateData.doNotSayScripts[selectedLanguage].map((script, index) => (
              <div
                key={index}
                className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg"
              >
                <p className="text-white">{script}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Emergency Contacts */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h2 className="text-xl font-semibold text-white mb-4">Emergency Contacts</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-center">
            <h3 className="font-semibold text-white mb-2">Emergency</h3>
            <a 
              href={`tel:${stateData.contactInfo.emergencyNumber}`}
              className="text-2xl font-bold text-red-400 hover:text-red-300"
            >
              {stateData.contactInfo.emergencyNumber}
            </a>
          </div>
          
          <div className="p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg text-center">
            <h3 className="font-semibold text-white mb-2">Legal Aid</h3>
            <a 
              href={`tel:${stateData.contactInfo.legalAid}`}
              className="text-lg font-bold text-blue-400 hover:text-blue-300"
            >
              {stateData.contactInfo.legalAid}
            </a>
          </div>
          
          <div className="p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-lg text-center">
            <h3 className="font-semibold text-white mb-2">Civil Rights</h3>
            <a 
              href={`tel:${stateData.contactInfo.civilRights}`}
              className="text-lg font-bold text-yellow-400 hover:text-yellow-300"
            >
              {stateData.contactInfo.civilRights}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StateGuide