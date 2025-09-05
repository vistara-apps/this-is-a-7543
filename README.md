# KnowYourRights AI

**Instant legal guidance and incident recording in your pocket.**

A mobile-first web application that provides state-specific 'know your rights' information and discreet recording capabilities for interactions with law enforcement.

## 🚀 Features

### Core Features

- **🏛️ State-Specific Rights & Scripts**: Provides concise, one-page guides tailored to the user's current location, outlining rights during police stops and offering pre-written scripts for common scenarios in both English and Spanish.

- **📹 Real-time Interaction Recording**: A discrete, one-tap button to initiate audio and video recording of interactions. Recordings are securely stored on IPFS and can be easily shared.

- **🚨 Emergency Alert Network**: Allows users to quickly send an alert with their location to pre-selected trusted contacts or community members during a high-stress interaction.

- **📍 Shareable Location-Based Guides**: Automatically generates a shareable card with relevant rights and contact information based on the user's detected location.

### Technical Features

- **🔐 Secure Authentication**: Powered by Supabase Auth
- **🌐 Real-time Location Detection**: Automatic state detection with fallback options
- **💾 IPFS Storage**: Decentralized storage for recordings via Pinata
- **💳 Subscription Management**: Stripe-powered premium subscriptions
- **🤖 AI-Generated Content**: Dynamic legal content via OpenAI
- **📱 Mobile-First Design**: Responsive design optimized for mobile devices

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icons
- **React Router** - Client-side routing

### Backend Services
- **Supabase** - Backend-as-a-Service (Auth, Database, Real-time)
- **OpenAI GPT-4** - AI-powered content generation
- **Stripe** - Payment processing and subscriptions
- **Pinata** - IPFS storage for recordings

### APIs & Integrations
- **Geolocation API** - Browser-native location detection
- **MediaRecorder API** - Audio/video recording
- **BigDataCloud** - Reverse geocoding

## 📋 Prerequisites

- Node.js 18+ and npm
- Supabase account and project
- OpenAI API key (optional, falls back to mock data)
- Stripe account for payments (optional, has mock mode)
- Pinata account for IPFS storage (optional, has mock mode)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/vistara-apps/this-is-a-7543.git
cd this-is-a-7543
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the environment template and fill in your API keys:

```bash
cp .env.example .env
```

Edit `.env` with your actual API keys:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# OpenAI Configuration (optional)
VITE_OPENAI_API_KEY=sk-your-openai-api-key

# Stripe Configuration (optional)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-key

# Pinata Configuration (optional)
VITE_PINATA_API_KEY=your-pinata-api-key
VITE_PINATA_SECRET_KEY=your-pinata-secret-key
```

### 4. Database Setup

1. Create a new Supabase project
2. Run the database schema from `database/schema.sql` in your Supabase SQL editor
3. Enable Row Level Security (RLS) policies

### 5. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 📖 Documentation

### API Documentation
Comprehensive API documentation is available in [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md)

### Database Schema
Complete database schema with all tables, relationships, and policies is in [`database/schema.sql`](database/schema.sql)

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── Dashboard.jsx    # Main dashboard
│   ├── StateGuide.jsx   # State-specific rights guide
│   ├── Recording.jsx    # Recording functionality
│   ├── EmergencyAlert.jsx # Emergency alert system
│   └── Subscription.jsx # Subscription management
├── contexts/           # React contexts
│   ├── UserContext.jsx # User authentication state
│   └── LocationContext.jsx # Location detection
├── services/           # API services
│   ├── supabase.js     # Supabase integration
│   ├── openai.js       # OpenAI integration
│   ├── stripe.js       # Stripe integration
│   └── pinata.js       # IPFS storage
└── App.jsx            # Main application component

database/
└── schema.sql         # Complete database schema

docs/
└── API_DOCUMENTATION.md # Comprehensive API docs
```

## 🔧 Configuration

### Feature Flags

Control features via environment variables:

```env
VITE_ENABLE_RECORDING=true
VITE_ENABLE_EMERGENCY_ALERTS=true
VITE_ENABLE_ANALYTICS=false
```

### Mock Services

For development without API keys:

```env
VITE_MOCK_SERVICES=true
VITE_DEBUG_MODE=true
```

## 💰 Business Model

### Freemium Subscription Model

- **Free Tier**: Basic state guides and text scripts
- **Premium ($5/month)**: 
  - Real-time recording
  - Emergency alerts
  - Cloud storage
  - Priority support

### Alternative Models
- One-time purchase for lifetime access
- Per-use fee for recording feature
- Community token-based access

## 🔒 Security & Privacy

### Data Protection
- End-to-end encryption for recordings
- Row Level Security (RLS) in database
- IPFS for decentralized storage
- No tracking or analytics by default

### Privacy Features
- Anonymous usage options
- Local data storage preferences
- Granular sharing controls
- Automatic data expiration

## 🌍 Localization

Currently supports:
- **English** - Full feature set
- **Spanish** - Rights guides and scripts

Additional languages can be added by:
1. Adding translations to state legal info
2. Updating OpenAI prompts for new languages
3. Adding language options to UI

## 📱 Mobile Features

### Progressive Web App (PWA)
- Offline functionality
- Install to home screen
- Push notifications for alerts
- Background sync

### Mobile Optimizations
- Touch-friendly interface
- Optimized for one-handed use
- Quick access emergency buttons
- Minimal data usage

## 🧪 Testing

### Development Testing
```bash
# Run with mock services
VITE_MOCK_SERVICES=true npm run dev

# Enable debug logging
VITE_DEBUG_MODE=true npm run dev
```

### Production Testing
```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Deploy to Netlify
```bash
# Build
npm run build

# Deploy dist/ folder to Netlify
```

### Environment Variables for Production
Ensure all production environment variables are set:
- Supabase production URL and keys
- Production Stripe keys
- Production API keys for all services

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Code Standards
- Use ESLint and Prettier
- Follow React best practices
- Write meaningful commit messages
- Add tests for new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Getting Help
- Check the [API Documentation](docs/API_DOCUMENTATION.md)
- Review existing GitHub issues
- Create a new issue with detailed information

### Community
- Join our Discord community
- Follow updates on Twitter
- Subscribe to our newsletter

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Core rights guides
- ✅ Basic recording functionality
- ✅ Emergency alerts
- ✅ Subscription system

### Phase 2 (Next)
- [ ] Advanced AI features
- [ ] Community sharing
- [ ] Legal consultation integration
- [ ] Multi-language expansion

### Phase 3 (Future)
- [ ] Mobile native apps
- [ ] Wearable device integration
- [ ] Legal case management
- [ ] Community advocacy tools

## 📊 Analytics & Metrics

### Key Metrics
- User engagement with rights guides
- Recording usage patterns
- Emergency alert effectiveness
- Subscription conversion rates

### Privacy-First Analytics
- Anonymized usage data only
- No personal information tracking
- User consent required
- Data retention limits

## 🔗 Related Projects

- [ACLU Mobile Justice](https://www.aclu.org/issues/criminal-law-reform/reforming-police/aclu-apps-record-police-conduct) - Police accountability apps
- [Know Your Rights Camp](https://www.knowyourrightscamp.com/) - Educational resources
- [EFF Surveillance Self-Defense](https://ssd.eff.org/) - Digital privacy guides

---

**Built with ❤️ for civil rights and community safety**

For questions, support, or contributions, please reach out through our GitHub issues or community channels.
