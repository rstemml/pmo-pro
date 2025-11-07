# PMO Pro - Project Management Office System

**Version:** 1.0
**Status:** Development

> AI Assist's comprehensive PMO system for managing AI development projects from lead to completion.

## 🎯 Overview

PMO Pro is a specialized Project Management Office system designed for managing AI development projects. It streamlines the entire project lifecycle from initial lead qualification through delivery and completion.

### Key Features

- 📊 **Lead Management** - Track and qualify incoming project leads
- 🎯 **Project Pipeline** - Visual Kanban board for pipeline management
- 📈 **Sprint Management** - Agile/Scrum sprint planning and tracking
- 💰 **Estimation Engine** - AI-powered project estimation with historical patterns
- 📝 **Document Generation** - Automated proposal and contract generation
- 📊 **Analytics & Reporting** - Real-time dashboards and KPI tracking
- 🔐 **Azure AD SSO** - Enterprise-grade authentication
- ☁️ **Azure Native** - Optimized for Azure deployment

## 🏗️ Architecture

### Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Radix UI Components

**Backend:**
- Next.js API Routes
- Prisma ORM
- PostgreSQL 15
- NextAuth.js

**Infrastructure:**
- Docker
- Azure App Service
- Azure PostgreSQL
- Azure Application Insights
- GitHub Actions CI/CD

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm 9+
- PostgreSQL 15+ (or Docker)
- Azure AD tenant (for authentication)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/aiassist/pmo-pro.git
   cd pmo-pro
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start PostgreSQL (using Docker)**
   ```bash
   docker-compose up -d postgres
   ```

5. **Run database migrations**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

6. **Start development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   ```
   http://localhost:3000
   ```

### Using Docker Compose (Recommended)

```bash
# Start all services
docker-compose up

# The app will be available at http://localhost:3000
```

## 📚 Documentation

- [Azure AD Setup Guide](./azure/setup-ad.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [API Documentation](./docs/API.md)
- [Development Guide](./docs/DEVELOPMENT.md)
- [Architecture Overview](./docs/ARCHITECTURE.md)

## 🗂️ Project Structure

```
pmo-pro/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── dashboard/         # Dashboard pages
│   │   └── layout.tsx         # Root layout
│   ├── components/            # React components
│   │   ├── ui/               # Base UI components
│   │   ├── layout/           # Layout components
│   │   └── dashboard/        # Dashboard components
│   ├── lib/                   # Utility libraries
│   │   ├── auth.ts           # NextAuth configuration
│   │   ├── prisma.ts         # Prisma client
│   │   ├── logger.ts         # Logging utility
│   │   └── monitoring.ts     # Monitoring utilities
│   └── types/                 # TypeScript types
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Database seeding
├── azure/                     # Azure deployment files
├── .github/
│   └── workflows/            # GitHub Actions
├── docker-compose.yml        # Docker Compose config
├── Dockerfile                # Production Dockerfile
└── package.json              # Dependencies

```

## 🔧 Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:generate      # Generate Prisma Client
npm run db:push          # Push schema changes
npm run db:migrate       # Run migrations
npm run db:studio        # Open Prisma Studio
npm run db:seed          # Seed database

# Quality
npm run lint             # Run ESLint
npm run type-check       # Run TypeScript checks
npm run test             # Run tests
npm run test:watch       # Run tests in watch mode
```

## 🔐 Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="..."

# Azure AD
AZURE_AD_CLIENT_ID="..."
AZURE_AD_CLIENT_SECRET="..."
AZURE_AD_TENANT_ID="..."

# Application Insights (Optional)
APPINSIGHTS_INSTRUMENTATIONKEY="..."
```

## 📊 Database Schema

The system uses PostgreSQL with Prisma ORM. Key entities:

- **Users** - System users with Azure AD integration
- **Leads** - Incoming project inquiries
- **Projects** - Active and completed projects
- **Sprints** - Agile sprint management
- **Tasks** - Project tasks and stories
- **Estimations** - Project effort estimations
- **Activities** - Audit log

See [prisma/schema.prisma](./prisma/schema.prisma) for complete schema.

## 🚢 Deployment

### Azure Deployment

1. **Prerequisites**
   - Azure subscription
   - Azure CLI installed
   - Azure AD application configured

2. **Deploy infrastructure**
   ```bash
   cd azure
   chmod +x deploy.sh
   ./deploy.sh
   ```

3. **Configure environment**
   - Set up Azure AD OAuth (see [setup-ad.md](./azure/setup-ad.md))
   - Configure App Service environment variables

4. **Deploy application**
   - Push to `main` branch triggers automatic deployment via GitHub Actions
   - Or manually deploy using Azure CLI

See [DEPLOYMENT.md](./docs/DEPLOYMENT.md) for detailed instructions.

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 📈 Monitoring

The application includes comprehensive monitoring:

- **Application Insights** - Performance and error tracking
- **Structured Logging** - JSON-formatted logs for analysis
- **Health Checks** - `/api/health` endpoint
- **Custom Metrics** - Business KPI tracking

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/amazing-feature`
2. Commit your changes: `git commit -m 'Add amazing feature'`
3. Push to the branch: `git push origin feature/amazing-feature`
4. Open a Pull Request

### Coding Standards

- Follow TypeScript best practices
- Use ESLint and Prettier
- Write meaningful commit messages
- Add tests for new features
- Update documentation

## 📝 License

© 2024 AI Assist. All rights reserved.

## 🆘 Support

For support and questions:

- 📧 Email: support@aiassist.com
- 📚 Documentation: [docs/](./docs/)
- 🐛 Issues: [GitHub Issues](https://github.com/aiassist/pmo-pro/issues)

## 🙏 Acknowledgments

Built with:
- [Next.js](https://nextjs.org/)
- [Prisma](https://www.prisma.io/)
- [NextAuth.js](https://next-auth.js.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Radix UI](https://www.radix-ui.com/)

---

**PMO Pro** - Building Intelligence, Delivering Value
