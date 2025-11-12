# NevatasCRM - AI-Enhanced CRM + Voiceflow Booking Chatbot# NevatasCRM - AI-Enhanced CRM with Smart Booking



A production-ready web application combining an AI-powered Customer Relationship Management (CRM) system with an integrated Voiceflow chatbot for automated appointment booking.A modern, AI-powered CRM system with built-in Voiceflow chatbot for automated appointment booking and intelligent lead management.



## 🎯 Mission## ✨ Features



Create a comprehensive CRM solution that provides:### 🤖 AI-Powered CRM

1. **AI-Assisted CRM** - Contact management, deal pipelines, task automation with Claude AI integration- **Smart Lead Management**: Automatic lead scoring and intelligent contact management

2. **Voiceflow Booking Chatbot** - Embedded chatbot that books appointments directly into Google Calendar- **AI Assistant**: Claude-powered features for email drafting, meeting summaries, and next-action suggestions

3. **Seamless Integration** - Handoff of structured lead records from chatbot to CRM with real-time confirmations- **Automated Workflows**: Task creation, reminders, and follow-ups via email/SMS



## ✨ Key Features### 📅 Intelligent Booking System

- **Voiceflow Chatbot**: Embedded widget for automatic appointment booking

### CRM Capabilities- **Google Calendar Integration**: Seamless calendar sync with conflict detection

- **Contact & Company Management** - Comprehensive relationship tracking- **Multi-Channel Notifications**: Email and SMS confirmations via Resend + Twilio

- **Deal Pipeline** - Visual Kanban board with customizable stages

- **Activities Management** - Calls, notes, emails, meetings with timeline view### 📊 Complete CRM Suite

- **Task Management** - Automated reminders with email/SMS notifications- **Contact & Company Management**: Organize leads, contacts, and accounts

- **Universal Search** - Full-text search with AI-powered semantic matching- **Deal Pipeline**: Visual Kanban board with drag-drop functionality

- **Smart Deduplication** - Automatic contact merging and enrichment- **Activity Tracking**: Notes, calls, emails, tasks, and meeting logs

- **Role-Based Access Control** - Admin, Agent, and Viewer permissions- **Role-Based Access**: Admin, Agent, and Viewer permissions with audit logging

- **Audit Logging** - Complete change tracking and soft delete

## 🚀 Quick Start

### AI-Powered Features

- **Deal Coach** - AI suggests next steps and drafts emails based on context### Prerequisites

- **Content Summarizer** - Converts meeting notes and emails to actionable summaries- Node.js 18+ and npm

- **Lead Scorer** - Automated lead qualification with reasoning- PostgreSQL database

- **Reply Drafter** - Context-aware email responses with tone matching- Google OAuth app and Calendar API access

- **Smart Insights** - Pattern recognition and opportunity identification- Anthropic API key for Claude

- Resend account for email

### Voiceflow Integration- Twilio account for SMS (optional)

- **Embedded Chat Widget** - Seamless website integration- Voiceflow project for chatbot

- **Appointment Booking** - Direct calendar integration with conflict checking

- **Lead Capture** - Automatic contact creation and qualification### Installation

- **Real-time Confirmations** - Email/SMS notifications with calendar invites

- **Fallback Handling** - Manual booking options when automation fails1. **Clone and install dependencies**

   ```bash

## 🚀 Tech Stack   git clone <your-repo>

   cd nevatascrm

### Frontend & Backend   npm install

- **Framework**: Next.js 16 (App Router) with TypeScript   ```

- **Styling**: TailwindCSS + shadcn/ui components

- **Icons**: Lucide React2. **Set up environment variables**

- **Authentication**: NextAuth v5 (Google OAuth + Email Magic Links)   ```bash

- **Database**: PostgreSQL with Prisma ORM   cp .env.example .env.local

- **AI**: Claude via Anthropic API   # Edit .env.local with your actual credentials

- **Deployment**: Vercel (optimized for Edge Functions)   ```



### Integrations3. **Set up database**

- **Calendar**: Google Calendar API with OAuth2   ```bash

- **Email**: Resend for transactional emails   # Push schema to database

- **SMS**: Twilio for notifications   npm run db:push

- **Chatbot**: Voiceflow Web Chat widget   

- **Storage**: Neon PostgreSQL (production) / Docker (development)   # Or run migrations (for production)

   npm run db:migrate

### Developer Experience   

- **Testing**: Playwright (E2E) + Vitest (Unit)   # Seed with sample data

- **Linting**: ESLint + Prettier   npm run db:seed

- **Type Safety**: TypeScript strict mode   ```

- **API Validation**: Zod schemas

- **Telemetry**: OpenTelemetry for monitoring4. **Start development server**

   ```bash

## 📦 Installation   npm run dev

   ```

### Prerequisites

- Node.js 18+ and npm   Open [http://localhost:3000](http://localhost:3000) to see the application.

- PostgreSQL database (Docker or cloud)

- Google Cloud Console project (for Calendar API)### Environment Variables

- Anthropic API key

- Resend API keyRequired environment variables (see `.env.example`):

- Twilio account (optional for SMS)

- Voiceflow project (optional for chatbot)```bash

# Database

### Environment SetupDATABASE_URL="postgresql://user:pass@localhost:5432/nevatascrm"



1. **Clone the repository**# Authentication

   ```bashNEXTAUTH_SECRET="your-secret-key"

   git clone <your-repo-url>GOOGLE_CLIENT_ID="your-google-oauth-client-id"

   cd nevatascrmGOOGLE_CLIENT_SECRET="your-google-oauth-secret"

   ```

# AI & Services

2. **Install dependencies**ANTHROPIC_API_KEY="sk-ant-your-claude-api-key"

   ```bashRESEND_API_KEY="re_your-resend-key"

   npm installVOICEFLOW_PROJECT_ID="your-voiceflow-project-id"

   ```

# Optional

3. **Environment Configuration**TWILIO_SID="your-twilio-sid"

   TWILIO_AUTH_TOKEN="your-twilio-token"

   Copy the environment template:GOOGLE_SERVICE_ACCOUNT_EMAIL="service@project.iam.gserviceaccount.com"

   ```bashGOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."

   cp .env.example .env.local```

   ```

   ## 🏗️ Architecture

   Configure the following variables in `.env.local`:

### Tech Stack

   ```env- **Frontend**: Next.js 16 + TypeScript + TailwindCSS + shadcn/ui

   # Database- **Backend**: Next.js API Routes + Prisma ORM

   DATABASE_URL="postgresql://user:password@localhost:5432/nevatascrm"- **Database**: PostgreSQL with proper indexing and relations

   - **Authentication**: NextAuth with Google OAuth + email magic links

   # Authentication- **AI**: Anthropic Claude for intelligent features

   NEXTAUTH_URL="http://localhost:3000"- **Integrations**: Google Calendar, Voiceflow, Resend, Twilio

   NEXTAUTH_SECRET="your-secret-key-generate-with-openssl-rand-base64-32"

   ### Key Components

   # Google OAuth & Calendar

   GOOGLE_CLIENT_ID="your-google-client-id"```

   GOOGLE_CLIENT_SECRET="your-google-client-secret"├── app/                    # Next.js 16 App Router

   GOOGLE_CALENDAR_CALENDAR_ID="primary" # or specific calendar ID│   ├── (auth)/            # Authentication pages  

   │   ├── dashboard/         # Protected CRM interface

   # AI Integration│   ├── api/               # API routes

   ANTHROPIC_API_KEY="your-anthropic-api-key"│   │   ├── booking/       # Appointment booking endpoint

   │   │   ├── ai/            # Claude AI endpoints

   # Email & SMS│   │   └── webhooks/      # External service webhooks

   RESEND_API_KEY="your-resend-api-key"├── components/            # Reusable UI components

   TWILIO_ACCOUNT_SID="your-twilio-sid"├── lib/                   # Utilities and configurations

   TWILIO_AUTH_TOKEN="your-twilio-auth-token"├── prisma/               # Database schema and migrations

   TWILIO_PHONE_FROM="+1234567890"└── public/               # Static assets

   ```

   # Voiceflow (Optional)

   VOICEFLOW_API_KEY="your-voiceflow-api-key"## 📝 API Documentation

   VOICEFLOW_VERSION_ID="your-voiceflow-version-id"

   ### Booking API

   # Application**POST** `/api/booking`

   APP_BASE_URL="http://localhost:3000"```json

   TZ="America/New_York"{

   ```  "name": "John Doe",

  "email": "john@example.com", 

4. **Database Setup**  "phone": "+1234567890",

     "company": "Acme Corp",

   Generate Prisma client and run migrations:  "preferredDateTime": "2024-12-01T14:00:00Z",

   ```bash  "timeZone": "America/New_York",

   npm run db:migrate  "message": "Interested in enterprise features"

   ```}

   ```

   Seed the database with sample data:

   ```bash### AI Endpoints

   npm run db:seed- **POST** `/api/ai/summarize` - Generate meeting/contact summaries

   ```- **POST** `/api/ai/next-action` - Suggest next steps for deals

- **POST** `/api/ai/draft-reply` - Draft email responses

5. **Start Development Server**- **POST** `/api/ai/score-lead` - Calculate lead scores with reasoning

   ```bash

   npm run dev## 🤖 Voiceflow Integration

   ```

   ### Setup Instructions

   Visit [http://localhost:3000](http://localhost:3000) to see the application.

1. **Create Voiceflow Project**

## 🗂️ Project Structure   - Sign up at [Voiceflow.com](https://voiceflow.com)

   - Create a new assistant project

```   - Note your Project ID

nevatascrm/

├── app/                    # Next.js 16 App Router2. **Configure Webhook**

│   ├── api/               # API routes   - In Voiceflow, add an API step that calls:

│   │   ├── ai/           # AI endpoints (summarize, next-action, etc.)   - **URL**: `https://yourdomain.com/api/booking`

│   │   ├── booking/      # Voiceflow booking integration   - **Method**: POST

│   │   ├── contacts/     # Contact management   - **Headers**: `Content-Type: application/json`

│   │   ├── deals/        # Deal pipeline

│   │   └── calendar/     # Google Calendar integration3. **Example Flow Structure**

│   ├── (auth)/           # Authentication pages   ```

│   ├── dashboard/        # Main CRM interface   Welcome → Collect Name → Collect Email → Collect Phone → 

│   ├── contacts/         # Contact management pages   Collect Company → Select Time Slot → Call Booking API → 

│   ├── deals/            # Deal pipeline pages   Confirmation Message

│   ├── calendar/         # Calendar management   ```

│   ├── settings/         # Application settings

│   └── globals.css       # Global styles4. **Add to Website**

├── components/            # Reusable UI components   - The Voiceflow widget is already embedded in the app layout

│   ├── ui/              # shadcn/ui base components   - Update `NEXT_PUBLIC_VOICEFLOW_PROJECT_ID` in your environment

│   ├── crm/             # CRM-specific components

│   ├── booking/         # Booking system components## 📊 Database Schema

│   ├── ai/              # AI integration components

│   └── auth/            # Authentication componentsKey models and relationships:

├── lib/                  # Utilities and configurations

│   ├── auth/            # NextAuth configuration```typescript

│   ├── ai/              # AI integration utilitiesUser (Admin/Agent/Viewer)

│   ├── calendar/        # Google Calendar integration├── Contact (leads & customers)

│   ├── validation/      # Zod validation schemas│   ├── Company (organizations)

│   ├── utils/           # General utilities│   ├── Deal (sales opportunities)

│   └── db/              # Database utilities│   ├── Activity (notes, calls, tasks)

├── prisma/              # Database schema and migrations│   └── Appointment (scheduled meetings)

│   ├── schema.prisma    # Main database schema├── AuditLog (change tracking)

│   ├── migrations/      # Database migrations└── ApiKey (webhook authentication)

│   └── seed.ts          # Sample data seeder```

├── tests/               # Test suites

│   ├── e2e/            # Playwright end-to-end tests## 🔒 Security Features

│   └── unit/           # Vitest unit tests

├── public/              # Static assets- **Authentication**: NextAuth with session-based auth

└── docs/                # Additional documentation- **Authorization**: Role-based access control (RBAC)

```- **API Security**: Rate limiting and webhook signature verification

- **Audit Logging**: Complete change tracking for compliance

## 📊 Database Schema- **Data Privacy**: Soft deletes and PII handling



### Core Entities## 🚀 Deployment



The system uses PostgreSQL with Prisma ORM. Key entities include:### Vercel Deployment (Recommended)



- **User** - Authentication and role management (Admin, Agent, Viewer)1. **Deploy to Vercel**

- **Company** - Organization details with domain-based enrichment   ```bash

- **Contact** - Individual contacts with AI-powered lead scoring   npx vercel --prod

- **Deal** - Sales opportunities with customizable pipeline stages   ```

- **Activity** - All interactions (calls, notes, emails, meetings, tasks)

- **Appointment** - Scheduled meetings with Google Calendar integration2. **Set up Database**

- **AuditLog** - Comprehensive change tracking for compliance   - Use [Neon](https://neon.tech) or [Railway](https://railway.app) for PostgreSQL

   - Update `DATABASE_URL` in Vercel environment variables

### Key Relationships

3. **Configure Environment Variables**

```   - Add all required environment variables in Vercel dashboard

User (1) -----> (n) Contact [Owner]   - Ensure `NEXTAUTH_URL` matches your production domain

Company (1) --> (n) Contact [Company]

Contact (1) --> (n) Deal [Primary Contact]### Docker Deployment

Deal (1) -----> (n) Activity [Related Deal]

Contact (1) --> (n) Appointment [Attendee]```bash

User (1) -----> (n) Activity [Creator]# Build and run with Docker

```docker build -t nevatascrm .

docker run -p 3000:3000 --env-file .env nevatascrm

## 🤖 AI Integration```



### Available AI Features## 🧪 Development



1. **Content Summarization** - `POST /api/ai/summarize`### Available Scripts

   - Summarizes contact records, deal histories, or meeting notes

   - Extracts key points and actionable next steps```bash

   - Sentiment analysis for customer interactionsnpm run dev          # Start development server

npm run build        # Build for production

2. **Next Action Suggestions** - `POST /api/ai/next-action`npm run start        # Start production server

   - AI-powered recommendations for next stepsnpm run lint         # Run ESLint

   - Prioritized action items with time estimatesnpm run db:push      # Push schema changes to database

   - Context-aware suggestions based on deal stage and historynpm run db:migrate   # Run database migrations

npm run db:studio    # Open Prisma Studio

3. **Email Draft Assistant** - `POST /api/ai/draft-reply`npm run db:seed      # Seed database with sample data

   - Generates contextual email responses```

   - Multiple tone options (professional, friendly, urgent, casual)

   - Template suggestions for common scenarios### Development Workflow



4. **Lead Scoring** - `POST /api/ai/score-lead`1. **Make changes** to code or schema

   - Automated lead qualification (0-100 score + letter grade)2. **Push schema changes** with `npm run db:push`  

   - Detailed reasoning for each score factor3. **Test changes** with sample data

   - Actionable recommendations for lead nurturing4. **Run migrations** in production with `npm run db:migrate`



### AI Configuration## 📈 Monitoring & Analytics



- **Rate Limits**: 100 requests/hour per user for AI endpoints- **Audit Logging**: All CRM actions are logged with user, timestamp, and changes

- **Concurrent Requests**: Automatic queuing system- **AI Usage Tracking**: Token usage and response times for Claude API calls

- **Fallback**: Graceful degradation when AI services unavailable- **Webhook Monitoring**: Booking success rates and error tracking

- **Caching**: Intelligent result caching to improve performance- **Performance**: Built-in Next.js analytics and Core Web Vitals



## 📅 Booking System## 🤝 Contributing



### Voiceflow Integration1. Fork the repository

2. Create a feature branch: `git checkout -b feature-name`

#### 1. Widget Setup3. Make your changes and test thoroughly

Add Voiceflow chat widget to your website:4. Commit with descriptive messages

```html5. Push and create a Pull Request

<script type="text/javascript">

  (function(d, t) {## 📄 License

      var v = d.createElement(t), s = d.getElementsByTagName(t)[0];

      v.onload = function() {This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

        window.voiceflow.chat.load({

          verify: { projectID: 'your-project-id' },## 🆘 Support

          url: 'https://general-runtime.voiceflow.com',

          versionID: 'production'- **Documentation**: Check this README and inline code comments

        });- **Issues**: Create a GitHub issue for bugs or feature requests  

      }- **Discussions**: Use GitHub Discussions for questions and ideas

      v.src = "https://cdn.voiceflow.com/widget/bundle.mjs"; 

      v.type = "text/javascript"; ---

      s.parentNode.insertBefore(v, s);

  })(document, 'script');**Built with ❤️ using Next.js, Prisma, Claude AI, and modern web technologies.**

</script>
```

#### 2. Webhook Configuration
Configure your Voiceflow flow to call the booking API:
```
POST https://your-domain.com/api/booking
```

With payload:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1-555-123-4567",
  "company": "Acme Corp",
  "interest": "Product demo",
  "preferredStart": "2024-01-16T14:00:00-05:00",
  "duration": 60,
  "timeZone": "America/New_York",
  "source": "chatbot"
}
```

### Business Rules

- **Operating Hours**: Monday-Friday, 9:00 AM - 5:00 PM ET
- **Slot Durations**: 30, 45, 60, 90, or 120 minutes
- **Buffer Time**: 15-minute buffer between appointments
- **Advance Booking**: 2-hour minimum notice, 90-day maximum
- **Conflict Detection**: Real-time Google Calendar checking
- **Time Zone Support**: Automatic conversion and handling

### Google Calendar Integration

1. **OAuth2 Setup**
   - Create Google Cloud Console project
   - Enable Calendar API
   - Configure OAuth2 credentials
   - Set authorized redirect URIs

2. **Features**
   - Automatic event creation with meeting details
   - Conflict detection and prevention
   - Time zone conversion and handling
   - Attendee management and invitations
   - Google Meet integration (optional)

## 🧪 Testing

### Test Configuration

The project includes comprehensive testing with:

- **Playwright** for end-to-end testing across browsers
- **Vitest** for fast unit testing with TypeScript support
- **React Testing Library** for component testing
- **JSDOM** for DOM simulation in unit tests

### Running Tests

```bash
# Run all unit tests
npm run test:unit

# Run end-to-end tests
npm run test:e2e

# Run E2E tests with browser UI
npm run test:e2e:headed

# Generate test coverage report
npm run test:coverage
```

### Test Coverage Areas

- **Unit Tests**: Validation schemas, utility functions, business logic
- **E2E Tests**: Complete user journeys, booking flow, authentication
- **API Tests**: All endpoints with various input scenarios
- **Performance Tests**: Load testing for booking and AI endpoints

### Sample Test Data

The seed script creates:
- 5 sample companies with realistic data
- 20 contacts with varied profiles and lead scores
- 10 deals across different pipeline stages
- 30 activities (calls, emails, notes, meetings)
- 5 upcoming appointments
- Admin user account for testing: `admin@nevatascrm.com`

## 🚀 Deployment

### Vercel Deployment (Recommended)

1. **Initial Setup**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy to production
   vercel --prod
   ```

2. **Environment Variables**
   Configure in Vercel dashboard or via CLI:
   ```bash
   vercel env add DATABASE_URL production
   vercel env add NEXTAUTH_SECRET production
   vercel env add GOOGLE_CLIENT_ID production
   # ... add all required environment variables
   ```

3. **Database Migration**
   ```bash
   # Run migrations in production
   npx prisma migrate deploy
   
   # Optional: Seed with sample data
   npx prisma db seed
   ```

### Database Hosting Options

#### Option 1: Neon (Recommended for Vercel)
- Serverless PostgreSQL with generous free tier
- Automatic scaling and branching
- Built-in connection pooling

#### Option 2: Vercel Postgres
- Integrated with Vercel platform
- Automatic environment variable setup
- Managed backups and scaling

#### Option 3: Supabase
- Full-featured PostgreSQL hosting
- Built-in auth and real-time features
- Generous free tier with good scaling

### Performance Optimizations

- **Edge Functions**: API routes optimized for Vercel Edge Runtime
- **Connection Pooling**: PgBouncer integration for database connections
- **Caching**: Redis caching for AI responses and frequent queries
- **Image Optimization**: Next.js Image component with automatic WebP
- **Static Generation**: Pre-rendered pages where applicable

## 🔒 Security & Compliance

### Authentication & Authorization

- **NextAuth v5**: Secure authentication with multiple providers
- **Database Sessions**: Persistent sessions with automatic rotation
- **Role-Based Access**: Granular permissions (Admin, Agent, Viewer)
- **API Security**: Rate limiting and request validation on all endpoints

### Data Protection

- **Encryption**: All sensitive data encrypted at rest and in transit
- **Input Validation**: Zod schemas validate all API inputs
- **SQL Injection Prevention**: Prisma ORM with parameterized queries
- **XSS Protection**: Content Security Policy headers
- **HTTPS Enforcement**: SSL/TLS required in production

### Compliance Features

- **GDPR**: Data export and deletion capabilities
- **Audit Logging**: Complete change tracking with user attribution
- **Privacy Controls**: Opt-out mechanisms for all communications
- **Data Retention**: Configurable retention policies
- **Access Logging**: Security event monitoring and alerting

## 📈 Monitoring & Analytics

### Application Monitoring

- **Error Tracking**: Automatic error reporting and alerting
- **Performance Monitoring**: Core Web Vitals and API response times
- **Usage Analytics**: Feature adoption and user engagement
- **Uptime Monitoring**: 24/7 availability checking

### Business Intelligence

- **Deal Pipeline Analytics**: Conversion rates and stage velocity
- **Lead Scoring Effectiveness**: AI prediction accuracy tracking
- **Booking Analytics**: Conversion rates and popular time slots
- **ROI Tracking**: Customer lifecycle value and acquisition costs

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Database
npm run db:push      # Push schema changes (development)
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed database with sample data

# Testing
npm run test         # Run all tests in watch mode
npm run test:unit    # Run unit tests
npm run test:e2e     # Run end-to-end tests

# Code Quality
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript compiler checks
```

### Development Workflow

1. **Feature Development**
   ```bash
   git checkout -b feature/new-feature
   npm run dev
   # Make changes, add tests
   npm test
   git commit -m "feat: add new feature"
   ```

2. **Database Changes**
   ```bash
   # Modify schema in prisma/schema.prisma
   npm run db:push
   # Create migration when ready
   npm run db:migrate
   ```

3. **Testing**
   ```bash
   # Run specific test file
   npx vitest tests/unit/specific-test.test.ts
   
   # Run E2E test with UI
   npm run test:e2e:headed
   ```

## 🤝 Contributing

### Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally
3. **Create a feature branch** from main
4. **Make your changes** with tests
5. **Submit a pull request** with detailed description

### Code Standards

- **TypeScript**: Strict mode enabled, proper typing required
- **ESLint + Prettier**: Consistent code formatting and linting
- **Conventional Commits**: Structured commit messages
- **Test Coverage**: Minimum 80% coverage for new features
- **Documentation**: Update docs for new features or API changes

### Pull Request Guidelines

- **Clear Description**: What problem does this solve?
- **Breaking Changes**: Clearly document any breaking changes
- **Testing**: Include unit and E2E tests where appropriate
- **Screenshots**: For UI changes, include before/after screenshots
- **Performance**: Consider performance impact of changes

## 🆘 Troubleshooting

### Common Issues

#### Database Connection Problems
```bash
# Test database connection
npx prisma db pull

# Reset database (development only)
npm run db:reset

# Check connection string format
echo $DATABASE_URL
```

#### Authentication Issues
```bash
# Verify NextAuth configuration
curl -I http://localhost:3000/api/auth/session

# Clear browser cookies and try again
# Check NEXTAUTH_URL and NEXTAUTH_SECRET
```

#### AI Integration Problems
```bash
# Test Anthropic API connection
curl -H "x-api-key: $ANTHROPIC_API_KEY" \
  https://api.anthropic.com/v1/messages

# Check rate limits and quotas
# Verify API key permissions
```

#### Booking System Issues
```bash
# Test Google Calendar API access
curl -H "Authorization: Bearer $GOOGLE_ACCESS_TOKEN" \
  https://www.googleapis.com/calendar/v3/calendars/primary/events

# Check OAuth2 configuration
# Verify calendar permissions
```

### Debug Mode

Enable comprehensive logging:
```env
NODE_ENV=development
DEBUG=true
LOG_LEVEL=debug
PRISMA_LOG_QUERIES=true
```

### Getting Help

- **GitHub Issues**: Bug reports and feature requests
- **Discussions**: Community questions and support
- **Documentation**: Comprehensive guides and API references
- **Email**: Direct technical support for critical issues

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js Team** - Incredible framework and developer experience
- **Vercel** - Best-in-class deployment and hosting platform
- **Prisma** - Excellent database toolkit and ORM
- **Anthropic** - Powerful Claude AI capabilities
- **Voiceflow** - Leading conversational AI platform
- **shadcn/ui** - Beautiful and accessible UI components
- **OpenAI** - Inspiration for AI-powered features

## 🚀 Roadmap

### Upcoming Features

- **Mobile App**: React Native application for iOS/Android
- **Advanced Analytics**: Machine learning insights and predictions  
- **Multi-language Support**: Internationalization and localization
- **Workflow Automation**: Visual workflow builder with triggers
- **Advanced Integrations**: Slack, Teams, HubSpot, Salesforce
- **White-label Solution**: Customizable branding and deployment

### Long-term Vision

NevatasCRM aims to become the most intelligent and user-friendly CRM solution by:
- Continuously improving AI capabilities
- Expanding integration ecosystem
- Enhancing automation features
- Building strong developer community
- Maintaining security and compliance leadership

---

**Ready to transform your customer relationships with AI-powered automation?**

[Get Started →](http://localhost:3000) | [View Demo →](https://demo.nevatascrm.com) | [Documentation →](https://docs.nevatascrm.com)

*Built with ❤️ for modern sales teams who value efficiency and intelligence.*#   n e v a t a s c r m  
 