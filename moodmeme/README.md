# MoodMeme - AI-Powered Personalized Meme Generator

**"Describe your feelings in a few words, get the perfect personalized meme instantly."**

MoodMeme transforms your emotions into shareable, personalized memes using AI-powered emotion analysis and trending content from Reddit.

## 🚀 Features

- **Emotion-to-Meme AI**: Analyze natural language input to match emotions with perfect meme templates
- **Trending Content**: Fresh memes from popular Reddit communities with engagement data
- **Instant Generation**: Get 3-5 personalized meme options in under 3 seconds
- **Easy Sharing**: Direct sharing to social platforms or download for later use
- **Personalized Text**: AI-generated text that matches your specific situation and humor style

## 🛠 Tech Stack

### Frontend
- **Next.js 13** - React framework with App Router
- **React 18** - UI library with latest features
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **TypeScript** - Type safety

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **Prisma** - Database ORM
- **Redis** - Caching and sessions

### Database
- **PostgreSQL** - Primary database
- **Redis** - Cache and session store

### APIs & Services
- **OpenAI GPT-4** - Emotion analysis and text generation
- **Meme_Api** - Reddit meme content (trending)
- **Imgflip API** - Meme template library and generation
- **OAuth 2.0** - Authentication (Google, Facebook)

### Infrastructure
- **AWS ECS** - Container orchestration
- **AWS RDS** - Managed PostgreSQL
- **AWS ElastiCache** - Managed Redis
- **AWS S3** - File storage
- **CloudFront CDN** - Global content delivery

## 📁 Project Structure

```
moodmeme/
├── frontend/                 # Next.js frontend application
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   ├── components/      # Reusable UI components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/            # Utility functions
│   │   └── types/          # TypeScript type definitions
│   ├── public/             # Static assets
│   └── package.json
│
├── backend/                  # Node.js backend API
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── services/        # Business logic
│   │   ├── models/         # Database models
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   └── types/          # TypeScript types
│   ├── prisma/             # Database schema and migrations
│   └── package.json
│
├── shared/                   # Shared utilities and types
│   ├── types/              # Common TypeScript types
│   └── utils/              # Shared utility functions
│
├── docs/                    # Documentation
│   ├── API.md              # API documentation
│   ├── SETUP.md            # Development setup guide
│   └── DEPLOYMENT.md       # Production deployment guide
│
├── tests/                   # Test files
│   ├── unit/               # Unit tests
│   ├── integration/        # Integration tests
│   └── e2e/                # End-to-end tests
│
├── deployment/              # Infrastructure as Code
│   ├── docker/             # Docker configurations
│   ├── aws/                # AWS CloudFormation/CDK
│   └── scripts/            # Deployment scripts
│
├── docker-compose.yml       # Local development environment
├── docker-compose.prod.yml  # Production environment
└── package.json            # Root package.json for workspace
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Docker and Docker Compose
- PostgreSQL (or use Docker)
- Redis (or use Docker)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd moodmeme
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd frontend && npm install
   cd ../backend && npm install
   ```

3. **Set up environment variables**
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

4. **Start development environment**
   ```bash
   docker-compose up -d  # Start PostgreSQL and Redis
   npm run dev           # Start both frontend and backend
   ```

5. **Run database migrations**
   ```bash
   cd backend
   npx prisma migrate dev
   npx prisma generate
   ```

6. **Open the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

## 🔧 Development

### Environment Variables

#### Backend (.env)
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/moodmeme"
REDIS_URL="redis://localhost:6379"

# APIs
OPENAI_API_KEY="your-openai-api-key"
IMGFLIP_USERNAME="your-imgflip-username"
IMGFLIP_PASSWORD="your-imgflip-password"

# Authentication
JWT_SECRET="your-jwt-secret"
GOOGLE_CLIENT_ID="your-google-oauth-client-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"

# App Configuration
NODE_ENV="development"
PORT=8000
FRONTEND_URL="http://localhost:3000"
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL="http://localhost:8000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret"
```

### Available Scripts

```bash
# Root level
npm run dev          # Start both frontend and backend in development
npm run build        # Build both applications for production
npm run test         # Run all tests
npm run lint         # Lint all code
npm run format       # Format code with Prettier

# Frontend specific
cd frontend
npm run dev          # Start Next.js development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Lint frontend code
npm run test         # Run frontend tests

# Backend specific  
cd backend
npm run dev          # Start Express server with hot reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Start production server
npm run test         # Run backend tests
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Prisma Studio
```

## 🧪 Testing

### Running Tests
```bash
# All tests
npm run test

# Unit tests only
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# With coverage
npm run test:coverage
```

### Test Structure
- **Unit Tests**: Individual functions and components
- **Integration Tests**: API endpoints and database operations
- **E2E Tests**: Complete user flows with Playwright

## 📊 Performance Targets

- **Meme Generation**: < 3 seconds end-to-end
- **API Response Time**: < 500ms average
- **Page Load Time**: < 2 seconds initial load
- **Uptime**: 99.9% availability
- **Concurrent Users**: Support 1,000+ simultaneous generations

## 🔒 Security Features

- OAuth 2.0 authentication with Google/Facebook
- JWT token management with refresh rotation
- Rate limiting (50 requests/hour free, 500/hour premium)
- Input sanitization and validation
- Content Security Policy headers
- XSS and CSRF protection
- SQL injection prevention

## 🚀 Deployment

### Production Deployment
```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Deploy to AWS ECS
npm run deploy:production

# Run database migrations in production
npm run db:migrate:production
```

### Environment Setup
1. Set up AWS infrastructure (ECS, RDS, ElastiCache)
2. Configure environment variables in AWS Parameter Store
3. Set up CloudFront CDN for static assets
4. Configure monitoring with CloudWatch and Sentry

## 📈 Monitoring & Analytics

- **Error Tracking**: Sentry for error monitoring and alerting
- **Performance Monitoring**: CloudWatch for infrastructure metrics
- **User Analytics**: Mixpanel for user behavior tracking
- **Business Metrics**: Custom dashboard for KPIs (WAMS, retention, etc.)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write tests for new features
- Use conventional commit messages
- Update documentation as needed
- Ensure all tests pass before submitting PR

## 📝 API Documentation

API documentation is available at `/docs` when running the development server, or visit our [API Documentation](./docs/API.md) for detailed endpoint information.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋 Support

- **Documentation**: Check the [docs/](./docs/) directory
- **Issues**: Create an issue on GitHub
- **Email**: support@moodmeme.com (when available)

## 🎯 Roadmap

### Phase 1 (Current) - MVP
- [x] Core meme generation pipeline
- [x] Basic UI with emotion input
- [x] Reddit content integration
- [x] Imgflip meme generation
- [ ] User authentication
- [ ] Beta launch

### Phase 2 - Enhanced Features
- [ ] Voice input for emotions
- [ ] Custom template uploads
- [ ] Meme history and favorites
- [ ] Advanced customization options
- [ ] Mobile app (React Native)

### Phase 3 - Scale & Growth
- [ ] Social features and community
- [ ] Brand partnership integrations
- [ ] Video meme generation
- [ ] API licensing for third parties
- [ ] Advanced analytics dashboard

---

**Built with ❤️ for meme lovers everywhere**