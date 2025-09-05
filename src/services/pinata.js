// Pinata IPFS service for secure recording storage
const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY
const PINATA_JWT = import.meta.env.VITE_PINATA_JWT
const PINATA_API_URL = 'https://api.pinata.cloud'

class PinataService {
  constructor() {
    this.apiKey = PINATA_API_KEY
    this.secretKey = PINATA_SECRET_KEY
    this.jwt = PINATA_JWT
    this.baseURL = PINATA_API_URL
  }

  // Get authentication headers
  getAuthHeaders() {
    if (this.jwt) {
      return {
        'Authorization': `Bearer ${this.jwt}`
      }
    } else if (this.apiKey && this.secretKey) {
      return {
        'pinata_api_key': this.apiKey,
        'pinata_secret_api_key': this.secretKey
      }
    } else {
      console.warn('Pinata credentials not configured. Using mock storage.')
      return {}
    }
  }

  // Test authentication
  async testAuthentication() {
    try {
      const response = await fetch(`${this.baseURL}/data/testAuthentication`, {
        method: 'GET',
        headers: {
          ...this.getAuthHeaders()
        }
      })

      if (!response.ok) {
        throw new Error(`Authentication test failed: ${response.status}`)
      }

      const data = await response.json()
      return { success: true, data }
    } catch (error) {
      console.error('Pinata authentication test failed:', error)
      return { success: false, error: error.message }
    }
  }

  // Upload file to IPFS via Pinata
  async uploadFile(file, metadata = {}) {
    if (!this.apiKey && !this.jwt) {
      console.warn('Pinata not configured. Using mock upload.')
      return this.mockUpload(file, metadata)
    }

    try {
      const formData = new FormData()
      formData.append('file', file)

      // Add metadata
      const pinataMetadata = {
        name: metadata.name || file.name || 'recording',
        keyvalues: {
          userId: metadata.userId || 'anonymous',
          timestamp: metadata.timestamp || new Date().toISOString(),
          location: metadata.location || 'unknown',
          type: metadata.type || 'recording',
          ...metadata.customData
        }
      }

      formData.append('pinataMetadata', JSON.stringify(pinataMetadata))

      // Add pinning options
      const pinataOptions = {
        cidVersion: 1,
        wrapWithDirectory: false
      }

      formData.append('pinataOptions', JSON.stringify(pinataOptions))

      const response = await fetch(`${this.baseURL}/pinning/pinFileToIPFS`, {
        method: 'POST',
        headers: {
          ...this.getAuthHeaders()
        },
        body: formData
      })

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`)
      }

      const data = await response.json()
      
      return {
        success: true,
        ipfsHash: data.IpfsHash,
        pinSize: data.PinSize,
        timestamp: data.Timestamp,
        gatewayUrl: `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`,
        metadata: pinataMetadata
      }

    } catch (error) {
      console.error('Pinata upload failed:', error)
      return this.mockUpload(file, metadata)
    }
  }

  // Upload JSON data to IPFS
  async uploadJSON(jsonData, metadata = {}) {
    if (!this.apiKey && !this.jwt) {
      console.warn('Pinata not configured. Using mock upload.')
      return this.mockUploadJSON(jsonData, metadata)
    }

    try {
      const pinataMetadata = {
        name: metadata.name || 'json-data',
        keyvalues: {
          userId: metadata.userId || 'anonymous',
          timestamp: metadata.timestamp || new Date().toISOString(),
          type: metadata.type || 'json',
          ...metadata.customData
        }
      }

      const pinataOptions = {
        cidVersion: 1
      }

      const requestBody = {
        pinataContent: jsonData,
        pinataMetadata,
        pinataOptions
      }

      const response = await fetch(`${this.baseURL}/pinning/pinJSONToIPFS`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders()
        },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        throw new Error(`JSON upload failed: ${response.status}`)
      }

      const data = await response.json()
      
      return {
        success: true,
        ipfsHash: data.IpfsHash,
        pinSize: data.PinSize,
        timestamp: data.Timestamp,
        gatewayUrl: `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`,
        metadata: pinataMetadata
      }

    } catch (error) {
      console.error('Pinata JSON upload failed:', error)
      return this.mockUploadJSON(jsonData, metadata)
    }
  }

  // Get pinned files list
  async getPinnedFiles(filters = {}) {
    try {
      const queryParams = new URLSearchParams()
      
      if (filters.status) queryParams.append('status', filters.status)
      if (filters.pageLimit) queryParams.append('pageLimit', filters.pageLimit)
      if (filters.pageOffset) queryParams.append('pageOffset', filters.pageOffset)
      if (filters.metadata) {
        Object.entries(filters.metadata).forEach(([key, value]) => {
          queryParams.append(`metadata[keyvalues][${key}][value]`, value)
          queryParams.append(`metadata[keyvalues][${key}][op]`, 'eq')
        })
      }

      const response = await fetch(`${this.baseURL}/data/pinList?${queryParams}`, {
        method: 'GET',
        headers: {
          ...this.getAuthHeaders()
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to get pinned files: ${response.status}`)
      }

      const data = await response.json()
      return {
        success: true,
        files: data.rows,
        count: data.count
      }

    } catch (error) {
      console.error('Failed to get pinned files:', error)
      return {
        success: false,
        error: error.message,
        files: [],
        count: 0
      }
    }
  }

  // Unpin file from IPFS
  async unpinFile(ipfsHash) {
    try {
      const response = await fetch(`${this.baseURL}/pinning/unpin/${ipfsHash}`, {
        method: 'DELETE',
        headers: {
          ...this.getAuthHeaders()
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to unpin file: ${response.status}`)
      }

      return { success: true }

    } catch (error) {
      console.error('Failed to unpin file:', error)
      return { success: false, error: error.message }
    }
  }

  // Update file metadata
  async updateMetadata(ipfsHash, metadata) {
    try {
      const response = await fetch(`${this.baseURL}/pinning/hashMetadata`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders()
        },
        body: JSON.stringify({
          ipfsPinHash: ipfsHash,
          name: metadata.name,
          keyvalues: metadata.keyvalues
        })
      })

      if (!response.ok) {
        throw new Error(`Failed to update metadata: ${response.status}`)
      }

      return { success: true }

    } catch (error) {
      console.error('Failed to update metadata:', error)
      return { success: false, error: error.message }
    }
  }

  // Get file from IPFS
  async getFile(ipfsHash) {
    try {
      const response = await fetch(`https://gateway.pinata.cloud/ipfs/${ipfsHash}`)
      
      if (!response.ok) {
        throw new Error(`Failed to retrieve file: ${response.status}`)
      }

      return {
        success: true,
        data: response,
        url: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`
      }

    } catch (error) {
      console.error('Failed to get file from IPFS:', error)
      return { success: false, error: error.message }
    }
  }

  // Mock upload for demo purposes
  mockUpload(file, metadata) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockHash = `Qm${Math.random().toString(36).substring(2, 15)}`
        resolve({
          success: true,
          ipfsHash: mockHash,
          pinSize: file.size,
          timestamp: new Date().toISOString(),
          gatewayUrl: `https://gateway.pinata.cloud/ipfs/${mockHash}`,
          metadata: {
            name: metadata.name || file.name || 'recording',
            keyvalues: {
              userId: metadata.userId || 'anonymous',
              timestamp: metadata.timestamp || new Date().toISOString(),
              location: metadata.location || 'unknown',
              type: metadata.type || 'recording',
              ...metadata.customData
            }
          },
          mock: true
        })
      }, 1000)
    })
  }

  // Mock JSON upload for demo purposes
  mockUploadJSON(jsonData, metadata) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockHash = `Qm${Math.random().toString(36).substring(2, 15)}`
        resolve({
          success: true,
          ipfsHash: mockHash,
          pinSize: JSON.stringify(jsonData).length,
          timestamp: new Date().toISOString(),
          gatewayUrl: `https://gateway.pinata.cloud/ipfs/${mockHash}`,
          metadata: {
            name: metadata.name || 'json-data',
            keyvalues: {
              userId: metadata.userId || 'anonymous',
              timestamp: metadata.timestamp || new Date().toISOString(),
              type: metadata.type || 'json',
              ...metadata.customData
            }
          },
          mock: true
        })
      }, 1000)
    })
  }

  // Helper method to create shareable recording metadata
  createRecordingMetadata(userId, location, duration, recordingType = 'interaction') {
    return {
      name: `recording-${Date.now()}`,
      userId,
      timestamp: new Date().toISOString(),
      location,
      type: 'recording',
      customData: {
        duration: duration.toString(),
        recordingType,
        app: 'knowyourrights-ai',
        version: '1.0.0'
      }
    }
  }

  // Helper method to create shareable guide metadata
  createGuideMetadata(userId, stateAbbreviation, language = 'en') {
    return {
      name: `guide-${stateAbbreviation}-${language}-${Date.now()}`,
      userId,
      timestamp: new Date().toISOString(),
      type: 'guide',
      customData: {
        state: stateAbbreviation,
        language,
        app: 'knowyourrights-ai',
        version: '1.0.0'
      }
    }
  }
}

export const pinataService = new PinataService()
export default pinataService
