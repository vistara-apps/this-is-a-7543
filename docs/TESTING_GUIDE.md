# KnowYourRights AI - Testing Guide

This guide covers testing strategies, procedures, and tools for the KnowYourRights AI application.

## Table of Contents

1. [Testing Strategy](#testing-strategy)
2. [Development Testing](#development-testing)
3. [Integration Testing](#integration-testing)
4. [User Acceptance Testing](#user-acceptance-testing)
5. [Performance Testing](#performance-testing)
6. [Security Testing](#security-testing)
7. [Accessibility Testing](#accessibility-testing)
8. [Mobile Testing](#mobile-testing)
9. [API Testing](#api-testing)
10. [Automated Testing](#automated-testing)

## Testing Strategy

### Testing Pyramid

```
    /\
   /  \     E2E Tests (Few)
  /____\    
 /      \   Integration Tests (Some)
/________\  Unit Tests (Many)
```

### Test Types

1. **Unit Tests** - Individual components and functions
2. **Integration Tests** - Component interactions and API integrations
3. **End-to-End Tests** - Complete user workflows
4. **Performance Tests** - Load, stress, and performance metrics
5. **Security Tests** - Vulnerability and penetration testing
6. **Accessibility Tests** - WCAG compliance and usability

## Development Testing

### Local Testing Setup

#### Environment Configuration
```bash
# Copy test environment
cp .env.example .env.test

# Enable mock services for testing
VITE_MOCK_SERVICES=true
VITE_DEBUG_MODE=true
VITE_APP_ENVIRONMENT=test
```

#### Mock Service Testing
```javascript
// Test with mock services enabled
import { openaiService } from '../services/openai'

// This will use mock data when API key is not configured
const result = await openaiService.generateStateRights('CA', 'California', 'en')
console.log('Mock result:', result)
```

### Component Testing

#### Testing State Guide Component
```javascript
// Test state-specific content loading
1. Navigate to /state-guide
2. Verify location detection works
3. Check state-specific rights display
4. Test language switching (EN/ES)
5. Verify sharing functionality
```

#### Testing Recording Component
```javascript
// Test recording functionality
1. Navigate to /recording
2. Test premium subscription check
3. Verify camera/microphone permissions
4. Test recording start/stop
5. Check file upload to IPFS
6. Verify recording playback
```

#### Testing Emergency Alert Component
```javascript
// Test emergency alert system
1. Navigate to /emergency
2. Add emergency contacts
3. Test location detection
4. Send test alert
5. Verify delivery status
6. Test alert cancellation
```

### Manual Testing Checklist

#### Core Functionality
- [ ] User registration and login
- [ ] Location detection and state selection
- [ ] Rights guide display and navigation
- [ ] Recording functionality (with premium)
- [ ] Emergency alert system
- [ ] Subscription management

#### User Interface
- [ ] Responsive design on different screen sizes
- [ ] Dark/light theme switching
- [ ] Navigation and routing
- [ ] Form validation and error handling
- [ ] Loading states and feedback
- [ ] Accessibility features

#### Data Flow
- [ ] User data persistence
- [ ] Location history tracking
- [ ] Recording metadata storage
- [ ] Alert log creation
- [ ] Subscription status updates

## Integration Testing

### API Integration Tests

#### Supabase Integration
```javascript
// Test database operations
import { dbService } from '../services/supabase'

describe('Supabase Integration', () => {
  test('should create user profile', async () => {
    const userData = {
      user_id: 'test-user-id',
      email: 'test@example.com',
      subscription_status: 'free'
    }
    
    const result = await dbService.createUser(userData)
    expect(result.error).toBeNull()
    expect(result.data).toBeDefined()
  })
  
  test('should get state legal info', async () => {
    const result = await dbService.getStateLegalInfo('CA')
    expect(result.error).toBeNull()
    expect(result.data.state_abbreviation).toBe('CA')
  })
})
```

#### OpenAI Integration
```javascript
// Test AI content generation
import { openaiService } from '../services/openai'

describe('OpenAI Integration', () => {
  test('should generate state rights', async () => {
    const result = await openaiService.generateStateRights('CA', 'California', 'en')
    
    expect(result.rightsSummary).toBeDefined()
    expect(result.doSayScripts).toBeDefined()
    expect(result.doNotSayScripts).toBeDefined()
    expect(Array.isArray(result.rightsSummary)).toBe(true)
  })
  
  test('should handle API errors gracefully', async () => {
    // Test with invalid API key
    const result = await openaiService.generateStateRights('XX', 'Invalid', 'en')
    
    // Should fall back to mock data
    expect(result).toBeDefined()
    expect(result.rightsSummary).toBeDefined()
  })
})
```

#### Stripe Integration
```javascript
// Test payment processing
import { stripeService } from '../services/stripe'

describe('Stripe Integration', () => {
  test('should get pricing plans', () => {
    const plans = stripeService.getPricingPlans()
    
    expect(plans.free).toBeDefined()
    expect(plans.premium_monthly).toBeDefined()
    expect(plans.premium_monthly.price).toBe(5)
  })
  
  test('should handle subscription creation', async () => {
    const result = await stripeService.mockSubscriptionFlow('price_test', 'user-123')
    
    expect(result.id).toBeDefined()
    expect(result.status).toBe('active')
    expect(result.userId).toBe('user-123')
  })
})
```

#### Pinata Integration
```javascript
// Test IPFS storage
import { pinataService } from '../services/pinata'

describe('Pinata Integration', () => {
  test('should upload file to IPFS', async () => {
    const mockFile = new File(['test content'], 'test.txt', { type: 'text/plain' })
    const metadata = {
      name: 'test-file',
      userId: 'test-user',
      type: 'test'
    }
    
    const result = await pinataService.uploadFile(mockFile, metadata)
    
    expect(result.success).toBe(true)
    expect(result.ipfsHash).toBeDefined()
    expect(result.gatewayUrl).toBeDefined()
  })
  
  test('should create recording metadata', () => {
    const metadata = pinataService.createRecordingMetadata(
      'user-123',
      'San Francisco, CA',
      120,
      'interaction'
    )
    
    expect(metadata.name).toContain('recording-')
    expect(metadata.userId).toBe('user-123')
    expect(metadata.customData.duration).toBe('120')
  })
})
```

### Context Testing

#### User Context
```javascript
// Test user authentication state
import { UserProvider, useUser } from '../contexts/UserContext'

describe('User Context', () => {
  test('should manage user state', () => {
    const TestComponent = () => {
      const { user, login, logout, subscriptionStatus } = useUser()
      
      // Test login
      login({ id: 'test-user', email: 'test@example.com' })
      expect(user).toBeDefined()
      
      // Test logout
      logout()
      expect(user).toBeNull()
    }
    
    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    )
  })
})
```

#### Location Context
```javascript
// Test location detection
import { LocationProvider, useLocation } from '../contexts/LocationContext'

describe('Location Context', () => {
  test('should detect location', async () => {
    // Mock geolocation API
    global.navigator.geolocation = {
      getCurrentPosition: jest.fn((success) => {
        success({
          coords: {
            latitude: 37.7749,
            longitude: -122.4194
          }
        })
      })
    }
    
    const TestComponent = () => {
      const { currentState, detectLocation } = useLocation()
      
      useEffect(() => {
        detectLocation()
      }, [])
      
      return <div>{currentState?.name}</div>
    }
    
    render(
      <LocationProvider>
        <TestComponent />
      </LocationProvider>
    )
    
    await waitFor(() => {
      expect(screen.getByText('California')).toBeInTheDocument()
    })
  })
})
```

## User Acceptance Testing

### Test Scenarios

#### Scenario 1: New User Onboarding
```
Given: A new user visits the application
When: They allow location access
Then: They should see state-specific rights for their location
And: They should be able to navigate the interface
And: They should see subscription options
```

#### Scenario 2: Premium User Recording
```
Given: A premium user needs to record an interaction
When: They tap the record button
Then: The app should request camera/microphone permissions
And: Start recording audio and video
And: Show recording duration and controls
And: Allow them to stop and save the recording
And: Upload the recording to secure storage
```

#### Scenario 3: Emergency Alert
```
Given: A user is in a stressful situation
When: They tap the emergency alert button
Then: The app should send their location to emergency contacts
And: Show confirmation of alert sent
And: Allow them to cancel or update the alert
```

### UAT Test Cases

#### Test Case 1: Location-Based Rights Display
- **Objective**: Verify state-specific rights are displayed correctly
- **Steps**:
  1. Open application
  2. Allow location access
  3. Verify correct state is detected
  4. Check rights content is relevant to state
  5. Test language switching
- **Expected Result**: Accurate, localized rights information

#### Test Case 2: Recording Workflow
- **Objective**: Test complete recording process
- **Steps**:
  1. Subscribe to premium
  2. Navigate to recording page
  3. Grant camera/microphone permissions
  4. Start recording
  5. Record for 30 seconds
  6. Stop recording
  7. Verify recording is saved
  8. Test playback
- **Expected Result**: Successful recording and storage

#### Test Case 3: Emergency Contact Management
- **Objective**: Test emergency contact system
- **Steps**:
  1. Navigate to emergency alerts
  2. Add emergency contact
  3. Set contact preferences
  4. Send test alert
  5. Verify alert delivery
  6. Update contact information
- **Expected Result**: Reliable alert system

## Performance Testing

### Load Testing

#### User Simulation
```javascript
// Simulate concurrent users
const loadTest = async () => {
  const users = Array.from({ length: 100 }, (_, i) => i)
  
  const promises = users.map(async (userId) => {
    // Simulate user actions
    await simulateUserSession(userId)
  })
  
  const results = await Promise.all(promises)
  console.log('Load test results:', results)
}
```

#### API Performance
```javascript
// Test API response times
const performanceTest = async () => {
  const start = performance.now()
  
  await dbService.getStateLegalInfo('CA')
  
  const end = performance.now()
  const responseTime = end - start
  
  expect(responseTime).toBeLessThan(1000) // Should respond within 1 second
}
```

### Performance Metrics

#### Core Web Vitals
- **Largest Contentful Paint (LCP)**: < 2.5s
- **First Input Delay (FID)**: < 100ms
- **Cumulative Layout Shift (CLS)**: < 0.1

#### Custom Metrics
- **Time to Interactive**: < 3s
- **Bundle Size**: < 500KB gzipped
- **API Response Time**: < 500ms
- **Recording Start Time**: < 2s

### Performance Testing Tools

#### Lighthouse CI
```bash
# Install Lighthouse CI
npm install -g @lhci/cli

# Run performance audit
lhci autorun
```

#### WebPageTest
```bash
# Test with WebPageTest API
curl "https://www.webpagetest.org/runtest.php?url=https://your-app.com&k=YOUR_API_KEY"
```

## Security Testing

### Security Test Cases

#### Authentication Security
- [ ] Test password strength requirements
- [ ] Verify session management
- [ ] Test logout functionality
- [ ] Check for session fixation vulnerabilities
- [ ] Verify CSRF protection

#### Data Security
- [ ] Test data encryption at rest
- [ ] Verify secure data transmission (HTTPS)
- [ ] Check for data leakage in logs
- [ ] Test file upload security
- [ ] Verify access control (RLS)

#### API Security
- [ ] Test rate limiting
- [ ] Verify input validation
- [ ] Check for SQL injection vulnerabilities
- [ ] Test API authentication
- [ ] Verify CORS configuration

### Security Testing Tools

#### OWASP ZAP
```bash
# Run security scan
docker run -t owasp/zap2docker-stable zap-baseline.py -t https://your-app.com
```

#### Snyk
```bash
# Scan for vulnerabilities
npm install -g snyk
snyk test
snyk monitor
```

## Accessibility Testing

### WCAG 2.1 Compliance

#### Level A Requirements
- [ ] Images have alt text
- [ ] Form inputs have labels
- [ ] Headings are properly structured
- [ ] Color is not the only means of conveying information
- [ ] Content is keyboard accessible

#### Level AA Requirements
- [ ] Color contrast ratio is at least 4.5:1
- [ ] Text can be resized up to 200%
- [ ] Focus indicators are visible
- [ ] Page has a proper title
- [ ] Language is specified

### Accessibility Testing Tools

#### axe-core
```javascript
// Automated accessibility testing
import { axe, toHaveNoViolations } from 'jest-axe'

expect.extend(toHaveNoViolations)

test('should not have accessibility violations', async () => {
  const { container } = render(<App />)
  const results = await axe(container)
  expect(results).toHaveNoViolations()
})
```

#### Manual Testing
- [ ] Navigate using only keyboard
- [ ] Test with screen reader (NVDA, JAWS, VoiceOver)
- [ ] Verify high contrast mode
- [ ] Test with zoom up to 200%
- [ ] Check focus management

## Mobile Testing

### Device Testing Matrix

#### iOS Devices
- iPhone 12/13/14 (Safari)
- iPad (Safari)
- iPhone SE (Safari)

#### Android Devices
- Samsung Galaxy S21/S22 (Chrome)
- Google Pixel 6/7 (Chrome)
- OnePlus 9 (Chrome)

### Mobile-Specific Tests

#### Touch Interactions
- [ ] Tap targets are at least 44px
- [ ] Swipe gestures work correctly
- [ ] Pinch-to-zoom is disabled where appropriate
- [ ] Touch feedback is provided

#### Performance on Mobile
- [ ] App loads quickly on 3G
- [ ] Smooth scrolling and animations
- [ ] Battery usage is reasonable
- [ ] Memory usage is optimized

#### Mobile Features
- [ ] Camera access works
- [ ] Microphone access works
- [ ] Location services work
- [ ] Push notifications work
- [ ] Offline functionality

### Mobile Testing Tools

#### BrowserStack
```javascript
// Cross-browser mobile testing
const capabilities = {
  'browserName': 'iPhone',
  'device': 'iPhone 13',
  'realMobile': 'true',
  'os_version': '15'
}
```

#### Chrome DevTools
```javascript
// Mobile simulation
// 1. Open DevTools
// 2. Click device toolbar
// 3. Select device type
// 4. Test responsive design
```

## API Testing

### REST API Testing

#### Supabase API Tests
```javascript
// Test database operations
describe('Supabase API', () => {
  test('GET /rest/v1/state_legal_info', async () => {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/state_legal_info?state_abbreviation=eq.CA`,
      {
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      }
    )
    
    expect(response.status).toBe(200)
    const data = await response.json()
    expect(data[0].state_abbreviation).toBe('CA')
  })
})
```

#### External API Tests
```javascript
// Test OpenAI API
describe('OpenAI API', () => {
  test('should generate content', async () => {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [{ role: 'user', content: 'Test message' }],
        max_tokens: 100
      })
    })
    
    expect(response.status).toBe(200)
  })
})
```

### API Testing Tools

#### Postman
```json
{
  "info": {
    "name": "KnowYourRights API Tests"
  },
  "item": [
    {
      "name": "Get State Legal Info",
      "request": {
        "method": "GET",
        "url": "{{SUPABASE_URL}}/rest/v1/state_legal_info?state_abbreviation=eq.CA"
      }
    }
  ]
}
```

#### Newman (Postman CLI)
```bash
# Run Postman collection
newman run api-tests.json --environment production.json
```

## Automated Testing

### Test Setup

#### Jest Configuration
```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/main.jsx',
    '!src/vite-env.d.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
}
```

#### Test Scripts
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:e2e": "playwright test",
    "test:integration": "jest --testPathPattern=integration"
  }
}
```

### Continuous Integration

#### GitHub Actions
```yaml
# .github/workflows/test.yml
name: Test Suite

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    - uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - run: npm ci
    - run: npm run test:coverage
    - run: npm run test:e2e
    
    - name: Upload coverage
      uses: codecov/codecov-action@v3
```

### Test Coverage

#### Coverage Goals
- **Unit Tests**: 90% coverage
- **Integration Tests**: 80% coverage
- **E2E Tests**: Critical user paths

#### Coverage Reports
```bash
# Generate coverage report
npm run test:coverage

# View coverage report
open coverage/lcov-report/index.html
```

This comprehensive testing guide ensures the KnowYourRights AI application is thoroughly tested across all dimensions - functionality, performance, security, accessibility, and user experience.
