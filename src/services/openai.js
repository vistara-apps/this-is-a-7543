// OpenAI API service for generating dynamic legal content
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'

class OpenAIService {
  constructor() {
    this.apiKey = OPENAI_API_KEY
    this.baseURL = OPENAI_API_URL
  }

  async makeRequest(messages, options = {}) {
    if (!this.apiKey) {
      console.warn('OpenAI API key not configured. Using mock data.')
      return this.getMockResponse(messages)
    }

    try {
      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages,
          max_tokens: options.maxTokens || 1000,
          temperature: options.temperature || 0.3,
          ...options
        })
      })

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`)
      }

      const data = await response.json()
      return data.choices[0].message.content
    } catch (error) {
      console.error('OpenAI API request failed:', error)
      return this.getMockResponse(messages)
    }
  }

  getMockResponse(messages) {
    // Return mock data when API is not available
    const lastMessage = messages[messages.length - 1]?.content || ''
    
    if (lastMessage.includes('rights') || lastMessage.includes('police')) {
      return JSON.stringify({
        rightsSummary: [
          "You have the right to remain silent",
          "You have the right to refuse searches without a warrant",
          "You have the right to ask if you're free to leave",
          "You have the right to record police interactions in public",
          "You have the right to an attorney"
        ],
        doSayScripts: [
          "Am I free to leave?",
          "I'm exercising my right to remain silent",
          "I do not consent to any searches",
          "I want to speak to an attorney"
        ],
        doNotSayScripts: [
          "Don't admit guilt or wrongdoing",
          "Don't argue or become confrontational",
          "Don't resist physically",
          "Don't lie or provide false information"
        ]
      })
    }

    return 'Mock response from OpenAI service'
  }

  // Generate state-specific rights information
  async generateStateRights(stateAbbreviation, stateName, language = 'en') {
    const prompt = `Generate comprehensive "know your rights" information for ${stateName} (${stateAbbreviation}) during police interactions. 

Please provide:
1. A summary of key rights (5-7 points)
2. Recommended phrases to say (4-5 phrases)
3. Things to avoid saying (4-5 points)
4. State-specific laws or considerations
5. Emergency contact information format

Language: ${language === 'es' ? 'Spanish' : 'English'}

Format the response as JSON with the following structure:
{
  "rightsSummary": ["right1", "right2", ...],
  "doSayScripts": ["phrase1", "phrase2", ...],
  "doNotSayScripts": ["avoid1", "avoid2", ...],
  "stateSpecific": ["law1", "law2", ...],
  "emergencyContacts": {
    "police": "911",
    "legal_aid": "phone_number",
    "aclu": "phone_number"
  }
}`

    const messages = [
      {
        role: 'system',
        content: 'You are a legal expert specializing in civil rights and police interaction laws. Provide accurate, helpful, and legally sound advice. Always emphasize de-escalation and safety.'
      },
      {
        role: 'user',
        content: prompt
      }
    ]

    const response = await this.makeRequest(messages, { temperature: 0.2 })
    
    try {
      return JSON.parse(response)
    } catch (error) {
      console.error('Failed to parse OpenAI response:', error)
      return this.getDefaultStateRights(stateAbbreviation, language)
    }
  }

  // Generate custom scripts based on user scenario
  async generateCustomScripts(scenario, stateAbbreviation, language = 'en') {
    const prompt = `Generate specific scripts and advice for this police interaction scenario in ${stateAbbreviation}:

Scenario: ${scenario}

Provide:
1. Specific phrases to use in this situation
2. Actions to take
3. Things to avoid
4. De-escalation strategies
5. Legal considerations specific to this scenario

Language: ${language === 'es' ? 'Spanish' : 'English'}

Format as JSON:
{
  "recommendedPhrases": ["phrase1", "phrase2", ...],
  "actions": ["action1", "action2", ...],
  "avoidances": ["avoid1", "avoid2", ...],
  "deescalation": ["strategy1", "strategy2", ...],
  "legalNotes": ["note1", "note2", ...]
}`

    const messages = [
      {
        role: 'system',
        content: 'You are a civil rights attorney providing practical advice for police interactions. Focus on safety, legal compliance, and de-escalation.'
      },
      {
        role: 'user',
        content: prompt
      }
    ]

    const response = await this.makeRequest(messages, { temperature: 0.3 })
    
    try {
      return JSON.parse(response)
    } catch (error) {
      console.error('Failed to parse custom scripts response:', error)
      return this.getDefaultCustomScripts(language)
    }
  }

  // Generate shareable location-based guide
  async generateLocationGuide(location, stateAbbreviation) {
    const prompt = `Create a shareable emergency guide card for someone in ${location}, ${stateAbbreviation}.

Include:
1. Key rights summary (3-4 most important)
2. Emergency contacts
3. Quick reference phrases
4. Local legal resources

Format as JSON:
{
  "title": "Emergency Rights Guide - ${location}, ${stateAbbreviation}",
  "keyRights": ["right1", "right2", "right3"],
  "emergencyContacts": {
    "police": "911",
    "local_legal_aid": "phone_number",
    "aclu_local": "phone_number"
  },
  "quickPhrases": ["phrase1", "phrase2", "phrase3"],
  "localResources": ["resource1", "resource2"]
}`

    const messages = [
      {
        role: 'system',
        content: 'You are creating emergency reference cards for civil rights during police interactions. Be concise and practical.'
      },
      {
        role: 'user',
        content: prompt
      }
    ]

    const response = await this.makeRequest(messages, { temperature: 0.2 })
    
    try {
      return JSON.parse(response)
    } catch (error) {
      console.error('Failed to parse location guide response:', error)
      return this.getDefaultLocationGuide(location, stateAbbreviation)
    }
  }

  // Fallback methods for when API is unavailable
  getDefaultStateRights(stateAbbreviation, language = 'en') {
    const rights = {
      en: {
        rightsSummary: [
          "You have the right to remain silent",
          "You have the right to refuse searches without a warrant",
          "You have the right to ask if you're free to leave",
          "You have the right to record police interactions in public",
          "You have the right to an attorney"
        ],
        doSayScripts: [
          "Am I free to leave?",
          "I'm exercising my right to remain silent",
          "I do not consent to any searches",
          "I want to speak to an attorney"
        ],
        doNotSayScripts: [
          "Don't admit guilt or wrongdoing",
          "Don't argue or become confrontational",
          "Don't resist physically",
          "Don't lie or provide false information"
        ]
      },
      es: {
        rightsSummary: [
          "Tienes derecho a permanecer en silencio",
          "Tienes derecho a rechazar registros sin una orden",
          "Tienes derecho a preguntar si eres libre de irte",
          "Tienes derecho a grabar interacciones policiales en público",
          "Tienes derecho a un abogado"
        ],
        doSayScripts: [
          "¿Soy libre de irme?",
          "Estoy ejerciendo mi derecho a permanecer en silencio",
          "No consiento ningún registro",
          "Quiero hablar con un abogado"
        ],
        doNotSayScripts: [
          "No admitas culpa o delito",
          "No discutas o te vuelvas confrontativo",
          "No resistas físicamente",
          "No mientas o proporciones información falsa"
        ]
      }
    }

    return {
      ...rights[language],
      stateSpecific: [`Laws specific to ${stateAbbreviation} apply`],
      emergencyContacts: {
        police: "911",
        legal_aid: "1-800-LEGAL-AID",
        aclu: "1-800-775-ACLU"
      }
    }
  }

  getDefaultCustomScripts(language = 'en') {
    const scripts = {
      en: {
        recommendedPhrases: [
          "I understand you're doing your job",
          "I want to comply with the law",
          "Can you explain what's happening?",
          "I'm not resisting"
        ],
        actions: [
          "Keep your hands visible",
          "Stay calm and speak clearly",
          "Follow lawful orders",
          "Remember details for later"
        ],
        avoidances: [
          "Don't make sudden movements",
          "Don't argue about the law",
          "Don't admit to anything",
          "Don't resist physically"
        ],
        deescalation: [
          "Use respectful language",
          "Acknowledge the officer",
          "Ask permission before moving",
          "Stay focused on safety"
        ]
      },
      es: {
        recommendedPhrases: [
          "Entiendo que está haciendo su trabajo",
          "Quiero cumplir con la ley",
          "¿Puede explicar qué está pasando?",
          "No estoy resistiendo"
        ],
        actions: [
          "Mantén las manos visibles",
          "Mantén la calma y habla claramente",
          "Sigue órdenes legales",
          "Recuerda detalles para después"
        ],
        avoidances: [
          "No hagas movimientos bruscos",
          "No discutas sobre la ley",
          "No admitas nada",
          "No resistas físicamente"
        ],
        deescalation: [
          "Usa lenguaje respetuoso",
          "Reconoce al oficial",
          "Pide permiso antes de moverte",
          "Enfócate en la seguridad"
        ]
      }
    }

    return scripts[language] || scripts.en
  }

  getDefaultLocationGuide(location, stateAbbreviation) {
    return {
      title: `Emergency Rights Guide - ${location}, ${stateAbbreviation}`,
      keyRights: [
        "Right to remain silent",
        "Right to refuse searches",
        "Right to record interactions",
        "Right to an attorney"
      ],
      emergencyContacts: {
        police: "911",
        local_legal_aid: "Call 211 for local resources",
        aclu_local: "1-800-775-ACLU"
      },
      quickPhrases: [
        "Am I free to leave?",
        "I do not consent to searches",
        "I want to speak to an attorney"
      ],
      localResources: [
        "Local Legal Aid Society",
        "Public Defender's Office",
        "ACLU Local Chapter"
      ]
    }
  }
}

export const openaiService = new OpenAIService()
export default openaiService
