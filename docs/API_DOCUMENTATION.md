# KnowYourRights AI - API Documentation

## Overview

This document provides comprehensive API documentation for the KnowYourRights AI application, including all backend services, external API integrations, and data models.

## Table of Contents

1. [Authentication](#authentication)
2. [Supabase Database API](#supabase-database-api)
3. [OpenAI Integration](#openai-integration)
4. [Stripe Payment API](#stripe-payment-api)
5. [Pinata IPFS Storage](#pinata-ipfs-storage)
6. [Data Models](#data-models)
7. [Error Handling](#error-handling)
8. [Rate Limiting](#rate-limiting)

## Authentication

### Supabase Authentication

The application uses Supabase Auth for user management.

#### Sign Up
```javascript
import { authService } from '../services/supabase'

const { data, error } = await authService.signUp(
  'user@example.com',
  'password123',
  { 
    firstName: 'John',
    lastName: 'Doe'
  }
)
```

#### Sign In
```javascript
const { data, error } = await authService.signIn(
  'user@example.com',
  'password123'
)
```

#### Sign Out
```javascript
const { error } = await authService.signOut()
```

#### Get Current User
```javascript
const { user, error } = await authService.getCurrentUser()
```

## Supabase Database API

### Users

#### Get User Profile
```javascript
import { dbService } from '../services/supabase'

const { data, error } = await dbService.getUser(userId)
```

#### Update User Profile
```javascript
const { data, error } = await authService.updateProfile(userId, {
  subscription_status: 'premium'
})
```

### State Legal Information

#### Get State Legal Info
```javascript
const { data, error } = await dbService.getStateLegalInfo('CA')
```

Response:
```json
{
  "state_abbreviation": "CA",
  "state_name": "California",
  "rights_summary": [
    "You have the right to remain silent",
    "You have the right to refuse searches without a warrant"
  ],
  "do_say_scripts": [
    "Am I free to leave?",
    "I am exercising my right to remain silent"
  ],
  "do_not_say_scripts": [
    "Do not admit guilt or wrongdoing",
    "Do not argue or become confrontational"
  ],
  "contact_info": {
    "police": "911",
    "legal_aid": "1-800-520-2356",
    "aclu": "1-415-621-2493"
  }
}
```

#### Get All States Legal Info
```javascript
const { data, error } = await dbService.getAllStatesLegalInfo()
```

### Location History

#### Save Location History
```javascript
const { data, error } = await dbService.saveLocationHistory({
  user_id: userId,
  latitude: 37.7749,
  longitude: -122.4194,
  state_abbreviation: 'CA',
  city: 'San Francisco'
})
```

#### Get User Location History
```javascript
const { data, error } = await dbService.getUserLocationHistory(userId, 10)
```

### Recordings

#### Save Recording
```javascript
const { data, error } = await dbService.saveRecording({
  user_id: userId,
  audio_url: 'https://example.com/audio.mp3',
  video_url: 'https://example.com/video.mp4',
  ipfs_hash: 'QmXxXxXx...',
  location_data: {
    latitude: 37.7749,
    longitude: -122.4194,
    address: '123 Main St, San Francisco, CA'
  },
  duration_seconds: 120,
  recording_type: 'interaction'
})
```

#### Get User Recordings
```javascript
const { data, error } = await dbService.getUserRecordings(userId)
```

#### Delete Recording
```javascript
const { data, error } = await dbService.deleteRecording(recordingId)
```

### Alert Logs

#### Save Alert Log
```javascript
const { data, error } = await dbService.saveAlertLog({
  user_id: userId,
  alert_type: 'emergency',
  recipients: [
    { name: 'John Doe', phone: '+1234567890', method: 'sms' }
  ],
  location_sent: {
    latitude: 37.7749,
    longitude: -122.4194
  },
  message_sent: 'Emergency alert: I need help at this location'
})
```

#### Get User Alert Logs
```javascript
const { data, error } = await dbService.getUserAlertLogs(userId)
```

## OpenAI Integration

### Generate State-Specific Rights
```javascript
import { openaiService } from '../services/openai'

const stateRights = await openaiService.generateStateRights(
  'CA',
  'California',
  'en'
)
```

Response:
```json
{
  "rightsSummary": [
    "You have the right to remain silent",
    "You have the right to refuse searches without a warrant"
  ],
  "doSayScripts": [
    "Am I free to leave?",
    "I'm exercising my right to remain silent"
  ],
  "doNotSayScripts": [
    "Don't admit guilt or wrongdoing",
    "Don't argue or become confrontational"
  ],
  "stateSpecific": [
    "California Penal Code Section 148 prohibits resisting arrest"
  ],
  "emergencyContacts": {
    "police": "911",
    "legal_aid": "1-800-520-2356",
    "aclu": "1-415-621-2493"
  }
}
```

### Generate Custom Scripts
```javascript
const customScripts = await openaiService.generateCustomScripts(
  'Traffic stop for speeding',
  'CA',
  'en'
)
```

### Generate Location Guide
```javascript
const locationGuide = await openaiService.generateLocationGuide(
  'San Francisco',
  'CA'
)
```

## Stripe Payment API

### Create Subscription Checkout
```javascript
import { stripeService } from '../services/stripe'

await stripeService.createSubscriptionCheckout(
  'price_premium_monthly',
  userId,
  'user@example.com'
)
```

### Get Subscription Status
```javascript
const status = await stripeService.getSubscriptionStatus(userId)
```

Response:
```json
{
  "status": "active",
  "currentPeriodEnd": "2024-02-01T00:00:00Z",
  "cancelAtPeriodEnd": false,
  "priceId": "price_premium_monthly"
}
```

### Cancel Subscription
```javascript
const result = await stripeService.cancelSubscription(subscriptionId)
```

### Get Pricing Plans
```javascript
const plans = stripeService.getPricingPlans()
```

Response:
```json
{
  "free": {
    "id": "free",
    "name": "Free",
    "price": 0,
    "features": [
      "State-specific rights guides",
      "Basic scripts in English and Spanish"
    ]
  },
  "premium_monthly": {
    "id": "price_premium_monthly",
    "name": "Premium Monthly",
    "price": 5,
    "interval": "month",
    "features": [
      "Everything in Free",
      "Real-time audio/video recording",
      "Emergency alert network"
    ]
  }
}
```

## Pinata IPFS Storage

### Upload File
```javascript
import { pinataService } from '../services/pinata'

const result = await pinataService.uploadFile(
  file,
  {
    name: 'recording-123',
    userId: 'user-456',
    location: 'San Francisco, CA',
    type: 'recording'
  }
)
```

Response:
```json
{
  "success": true,
  "ipfsHash": "QmXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXx",
  "pinSize": 1024000,
  "timestamp": "2024-01-01T00:00:00Z",
  "gatewayUrl": "https://gateway.pinata.cloud/ipfs/QmXxXxXx...",
  "metadata": {
    "name": "recording-123",
    "keyvalues": {
      "userId": "user-456",
      "location": "San Francisco, CA",
      "type": "recording"
    }
  }
}
```

### Upload JSON Data
```javascript
const result = await pinataService.uploadJSON(
  { guide: 'California Rights Guide', content: '...' },
  { name: 'ca-guide', userId: 'user-456' }
)
```

### Get Pinned Files
```javascript
const files = await pinataService.getPinnedFiles({
  metadata: { userId: 'user-456' },
  pageLimit: 10
})
```

### Unpin File
```javascript
const result = await pinataService.unpinFile(ipfsHash)
```

## Data Models

### User
```typescript
interface User {
  user_id: string
  email: string
  subscription_status: 'free' | 'premium'
  created_at: string
  updated_at: string
}
```

### StateLegalInfo
```typescript
interface StateLegalInfo {
  state_abbreviation: string
  state_name: string
  rights_summary: string[]
  do_not_say_scripts: string[]
  do_say_scripts: string[]
  contact_info: {
    police: string
    legal_aid: string
    aclu: string
  }
  state_specific_laws?: string[]
  last_updated: string
  created_at: string
}
```

### UserLocationHistory
```typescript
interface UserLocationHistory {
  location_history_id: string
  user_id: string
  latitude: number
  longitude: number
  timestamp: string
  state_abbreviation: string
  city?: string
  address?: string
  accuracy_meters?: number
}
```

### Recording
```typescript
interface Recording {
  recording_id: string
  user_id: string
  timestamp: string
  audio_url?: string
  video_url?: string
  ipfs_hash?: string
  location_data: {
    latitude: number
    longitude: number
    address?: string
  }
  shared_with: Array<{
    contact_id: string
    shared_at: string
  }>
  duration_seconds: number
  file_size_bytes: number
  recording_type: 'interaction' | 'evidence' | 'practice'
  is_encrypted: boolean
  metadata: Record<string, any>
}
```

### AlertLog
```typescript
interface AlertLog {
  alert_log_id: string
  user_id: string
  timestamp: string
  alert_type: 'emergency' | 'check_in' | 'panic'
  recipients: Array<{
    name: string
    phone: string
    email?: string
    method: 'sms' | 'call' | 'email'
  }>
  location_sent: {
    latitude: number
    longitude: number
    address?: string
  }
  message_sent: string
  delivery_status: Record<string, 'sent' | 'delivered' | 'failed'>
  resolved_at?: string
  metadata: Record<string, any>
}
```

## Error Handling

### Standard Error Response
```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "The request is invalid",
    "details": {
      "field": "email",
      "reason": "Email format is invalid"
    }
  }
}
```

### Common Error Codes

- `AUTHENTICATION_REQUIRED`: User must be authenticated
- `INSUFFICIENT_PERMISSIONS`: User lacks required permissions
- `RESOURCE_NOT_FOUND`: Requested resource doesn't exist
- `INVALID_REQUEST`: Request format or data is invalid
- `RATE_LIMIT_EXCEEDED`: Too many requests in time window
- `SERVICE_UNAVAILABLE`: External service is temporarily unavailable
- `SUBSCRIPTION_REQUIRED`: Premium subscription required for this feature

### Error Handling Example
```javascript
try {
  const result = await dbService.getUser(userId)
  if (result.error) {
    console.error('Database error:', result.error)
    // Handle specific error types
    switch (result.error.code) {
      case 'RESOURCE_NOT_FOUND':
        // User doesn't exist
        break
      case 'AUTHENTICATION_REQUIRED':
        // Redirect to login
        break
      default:
        // Generic error handling
    }
  }
} catch (error) {
  console.error('Unexpected error:', error)
}
```

## Rate Limiting

### Limits by Service

#### OpenAI API
- 60 requests per minute per user
- 1000 requests per day per user

#### Pinata IPFS
- 100 uploads per day for free users
- 1000 uploads per day for premium users

#### Supabase Database
- 500 requests per minute per user
- No daily limit

### Rate Limit Headers
```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 59
X-RateLimit-Reset: 1640995200
```

### Rate Limit Exceeded Response
```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Rate limit exceeded. Try again in 60 seconds.",
    "retryAfter": 60
  }
}
```

## Security Considerations

### API Keys
- All API keys should be stored as environment variables
- Never commit API keys to version control
- Use different keys for development and production

### Data Encryption
- All recordings are encrypted before storage
- IPFS hashes are stored in database for reference
- Personal data is encrypted at rest in Supabase

### Row Level Security
- Supabase RLS policies ensure users can only access their own data
- All database operations are filtered by authenticated user ID

### CORS Configuration
```javascript
// Allowed origins for production
const allowedOrigins = [
  'https://knowyourrights-ai.com',
  'https://app.knowyourrights-ai.com'
]
```

## Testing

### Mock Services
When API keys are not configured, the application automatically falls back to mock services for development and testing.

### Test Data
Sample test data is provided in the database schema for initial development.

### Environment Variables for Testing
```bash
VITE_MOCK_SERVICES=true
VITE_DEBUG_MODE=true
```

This enables mock responses and detailed logging for development purposes.
