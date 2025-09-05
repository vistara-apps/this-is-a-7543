# KnowYourRights AI - Deployment Guide

This guide covers the complete deployment process for the KnowYourRights AI application, from development to production.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Database Setup](#database-setup)
4. [Service Configuration](#service-configuration)
5. [Frontend Deployment](#frontend-deployment)
6. [Backend Services](#backend-services)
7. [Domain & SSL](#domain--ssl)
8. [Monitoring & Analytics](#monitoring--analytics)
9. [Security Checklist](#security-checklist)
10. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Accounts
- [Supabase](https://supabase.com) - Database and authentication
- [Vercel](https://vercel.com) or [Netlify](https://netlify.com) - Frontend hosting
- [OpenAI](https://openai.com) - AI content generation (optional)
- [Stripe](https://stripe.com) - Payment processing (optional)
- [Pinata](https://pinata.cloud) - IPFS storage (optional)

### Development Tools
- Node.js 18+
- Git
- Code editor (VS Code recommended)

## Environment Setup

### 1. Clone and Install

```bash
git clone https://github.com/vistara-apps/this-is-a-7543.git
cd this-is-a-7543
npm install
```

### 2. Environment Variables

Create production environment files:

```bash
# Production environment
cp .env.example .env.production
```

### 3. Configure Environment Variables

#### Required Variables (Supabase)
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

#### Optional Variables
```env
# OpenAI (for dynamic content generation)
VITE_OPENAI_API_KEY=sk-your-openai-api-key

# Stripe (for payments)
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your-stripe-key

# Pinata (for IPFS storage)
VITE_PINATA_API_KEY=your-pinata-api-key
VITE_PINATA_SECRET_KEY=your-pinata-secret-key
VITE_PINATA_JWT=your-pinata-jwt

# Production settings
VITE_APP_ENVIRONMENT=production
VITE_DEBUG_MODE=false
VITE_MOCK_SERVICES=false
```

## Database Setup

### 1. Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Click "New Project"
3. Choose organization and fill project details
4. Wait for project to be ready

### 2. Run Database Schema

1. Go to SQL Editor in Supabase dashboard
2. Copy contents of `database/schema.sql`
3. Run the SQL script
4. Verify all tables are created

### 3. Configure Authentication

1. Go to Authentication > Settings
2. Configure allowed domains:
   ```
   https://your-domain.com
   https://www.your-domain.com
   ```
3. Set up email templates (optional)
4. Configure OAuth providers (optional)

### 4. Set Row Level Security

Ensure RLS is enabled for all tables:
```sql
-- Verify RLS is enabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

## Service Configuration

### Supabase Configuration

#### API Settings
1. Go to Settings > API
2. Copy Project URL and anon key
3. Add to environment variables

#### Database Settings
1. Go to Settings > Database
2. Note connection details for backups
3. Configure connection pooling if needed

### OpenAI Configuration (Optional)

1. Get API key from [OpenAI Platform](https://platform.openai.com)
2. Set usage limits and billing alerts
3. Test API access:
   ```bash
   curl https://api.openai.com/v1/models \
     -H "Authorization: Bearer $OPENAI_API_KEY"
   ```

### Stripe Configuration (Optional)

#### Development Setup
1. Get test keys from Stripe Dashboard
2. Configure webhooks for local testing
3. Test payment flow

#### Production Setup
1. Activate Stripe account
2. Get live API keys
3. Configure production webhooks:
   ```
   Endpoint: https://your-domain.com/api/stripe/webhook
   Events: customer.subscription.*, invoice.payment_*
   ```

### Pinata Configuration (Optional)

1. Create Pinata account
2. Generate API keys
3. Test upload functionality:
   ```bash
   curl -X POST "https://api.pinata.cloud/data/testAuthentication" \
     -H "pinata_api_key: YOUR_API_KEY" \
     -H "pinata_secret_api_key: YOUR_SECRET_KEY"
   ```

## Frontend Deployment

### Option 1: Vercel Deployment

#### Automatic Deployment
1. Connect GitHub repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

#### Manual Deployment
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod

# Set environment variables
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY
# ... add all other variables
```

#### Vercel Configuration (`vercel.json`)
```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "devCommand": "npm run dev",
  "env": {
    "VITE_SUPABASE_URL": "@supabase-url",
    "VITE_SUPABASE_ANON_KEY": "@supabase-anon-key"
  },
  "functions": {
    "app/api/**/*.js": {
      "runtime": "nodejs18.x"
    }
  },
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "/api/$1"
    }
  ]
}
```

### Option 2: Netlify Deployment

#### Automatic Deployment
1. Connect GitHub repository to Netlify
2. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. Add environment variables in Netlify dashboard

#### Manual Deployment
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login to Netlify
netlify login

# Build and deploy
npm run build
netlify deploy --prod --dir=dist
```

#### Netlify Configuration (`netlify.toml`)
```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Option 3: Custom Server Deployment

#### Using Docker
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "preview"]
```

#### Build and Deploy
```bash
# Build Docker image
docker build -t knowyourrights-ai .

# Run container
docker run -p 3000:3000 \
  -e VITE_SUPABASE_URL=your-url \
  -e VITE_SUPABASE_ANON_KEY=your-key \
  knowyourrights-ai
```

## Backend Services

### Supabase Edge Functions (Optional)

For custom server-side logic:

```bash
# Install Supabase CLI
npm i -g supabase

# Initialize functions
supabase functions new stripe-webhook
supabase functions new openai-proxy
```

### Stripe Webhook Handler

Create webhook handler for subscription events:

```javascript
// supabase/functions/stripe-webhook/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const signature = req.headers.get('stripe-signature')
  const body = await req.text()
  
  // Verify webhook signature
  // Process subscription events
  // Update user subscription status
  
  return new Response('OK', { status: 200 })
})
```

## Domain & SSL

### Custom Domain Setup

#### Vercel
1. Go to Project Settings > Domains
2. Add your custom domain
3. Configure DNS records as instructed
4. SSL is automatic

#### Netlify
1. Go to Site Settings > Domain Management
2. Add custom domain
3. Configure DNS records
4. SSL is automatic

### DNS Configuration

```
# A Record
@ -> 76.76.19.61 (Vercel) or 104.198.14.52 (Netlify)

# CNAME Record
www -> your-app.vercel.app or your-app.netlify.app
```

### SSL Certificate

Both Vercel and Netlify provide automatic SSL certificates via Let's Encrypt.

## Monitoring & Analytics

### Error Monitoring

#### Sentry Integration
```bash
npm install @sentry/react @sentry/tracing
```

```javascript
// src/main.jsx
import * as Sentry from "@sentry/react"

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: import.meta.env.VITE_APP_ENVIRONMENT,
})
```

### Performance Monitoring

#### Web Vitals
```javascript
// src/utils/analytics.js
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals'

function sendToAnalytics(metric) {
  // Send to your analytics service
  console.log(metric)
}

getCLS(sendToAnalytics)
getFID(sendToAnalytics)
getFCP(sendToAnalytics)
getLCP(sendToAnalytics)
getTTFB(sendToAnalytics)
```

### Uptime Monitoring

Set up monitoring with services like:
- [UptimeRobot](https://uptimerobot.com)
- [Pingdom](https://pingdom.com)
- [StatusCake](https://statuscake.com)

## Security Checklist

### Frontend Security
- [ ] Environment variables properly configured
- [ ] No sensitive data in client-side code
- [ ] HTTPS enforced
- [ ] Content Security Policy configured
- [ ] XSS protection enabled

### Backend Security
- [ ] Supabase RLS policies enabled
- [ ] API keys secured
- [ ] Webhook signatures verified
- [ ] Rate limiting implemented
- [ ] CORS properly configured

### Data Security
- [ ] User data encrypted at rest
- [ ] Recordings encrypted before storage
- [ ] Personal data anonymized in analytics
- [ ] GDPR compliance measures
- [ ] Data retention policies

### Content Security Policy
```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline' https://js.stripe.com;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  connect-src 'self' https://api.openai.com https://*.supabase.co https://api.stripe.com;
  media-src 'self' blob:;
">
```

## Troubleshooting

### Common Issues

#### Build Failures
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Check for TypeScript errors
npm run build
```

#### Environment Variable Issues
```bash
# Verify variables are loaded
console.log(import.meta.env.VITE_SUPABASE_URL)

# Check variable names (must start with VITE_)
```

#### Database Connection Issues
```bash
# Test Supabase connection
curl -X GET 'https://your-project.supabase.co/rest/v1/users' \
  -H "apikey: your-anon-key" \
  -H "Authorization: Bearer your-anon-key"
```

#### CORS Issues
```javascript
// Check allowed origins in Supabase
// Authentication > Settings > Site URL
```

### Performance Issues

#### Bundle Size Optimization
```bash
# Analyze bundle size
npm run build
npx vite-bundle-analyzer dist

# Optimize imports
import { specific } from 'library' // Good
import * as library from 'library' // Avoid
```

#### Image Optimization
```javascript
// Use WebP format when possible
// Implement lazy loading
// Optimize image sizes
```

### Debugging Production Issues

#### Enable Debug Mode
```env
VITE_DEBUG_MODE=true
```

#### Check Browser Console
- Network tab for API errors
- Console tab for JavaScript errors
- Application tab for storage issues

#### Monitor Logs
- Vercel: Function logs in dashboard
- Netlify: Function logs in dashboard
- Supabase: Database logs in dashboard

## Maintenance

### Regular Tasks
- [ ] Update dependencies monthly
- [ ] Monitor error rates
- [ ] Review security alerts
- [ ] Backup database regularly
- [ ] Update legal content

### Scaling Considerations
- Monitor Supabase usage limits
- Consider CDN for static assets
- Implement caching strategies
- Monitor API rate limits

### Backup Strategy
```bash
# Backup Supabase database
supabase db dump --db-url "postgresql://..." > backup.sql

# Backup environment variables
# Store securely in password manager
```

This deployment guide should cover all aspects of getting KnowYourRights AI into production. Remember to test thoroughly in a staging environment before deploying to production.
