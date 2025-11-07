# PMO Pro Setup Guide

Quick start guide to get PMO Pro running on your local machine.

## Prerequisites

Make sure you have these installed:

- ✅ **Node.js 18+** and npm 9+
- ✅ **Docker Desktop** (for PostgreSQL)
- ✅ **Git**
- ✅ **Azure AD Application** (for authentication)

## Quick Setup (5 minutes)

### 1. Clone and Install

```bash
# Clone the repository
git clone https://github.com/aiassist/pmo-pro.git
cd pmo-pro

# Install dependencies
npm install
```

### 2. Environment Configuration

```bash
# Copy example environment file
cp .env.example .env
```

Edit `.env` and set:

```env
# Database (for local development, this works out of the box)
DATABASE_URL="postgresql://pmo_user:pmo_password@localhost:5432/pmo_pro"

# Generate a secret (run: openssl rand -base64 32)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-generated-secret-here"

# Azure AD credentials (see Azure AD Setup section)
AZURE_AD_CLIENT_ID="your-client-id"
AZURE_AD_CLIENT_SECRET="your-client-secret"
AZURE_AD_TENANT_ID="your-tenant-id"
```

### 3. Start Database

```bash
# Start PostgreSQL with Docker Compose
docker-compose up -d postgres

# Wait a few seconds for PostgreSQL to be ready
```

### 4. Initialize Database

```bash
# Generate Prisma Client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed with sample data
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

**Open your browser:** http://localhost:3000

## Azure AD Setup

You need an Azure AD application for authentication. Follow these steps:

### Option 1: Quick Setup (Development)

For local development, you can use Azure AD test credentials:

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to **Azure Active Directory** → **App registrations**
3. Click **New registration**
   - Name: `PMO Pro Dev`
   - Redirect URI: `http://localhost:3000/api/auth/callback/azure-ad`
4. After creation, copy:
   - Application (client) ID → `AZURE_AD_CLIENT_ID`
   - Directory (tenant) ID → `AZURE_AD_TENANT_ID`
5. Go to **Certificates & secrets** → **New client secret**
   - Copy the value → `AZURE_AD_CLIENT_SECRET`

### Option 2: Detailed Setup

See [azure/setup-ad.md](./azure/setup-ad.md) for complete instructions.

## Using Docker Compose (Easiest)

Run everything with one command:

```bash
# Start all services (PostgreSQL + App)
docker-compose up

# App will be available at http://localhost:3000
```

This will:
- Start PostgreSQL
- Start the Next.js development server
- Auto-run migrations
- Hot-reload on code changes

## Verify Installation

### Check Health

```bash
curl http://localhost:3000/api/health
```

Should return:
```json
{
  "status": "healthy",
  "database": "connected"
}
```

### Access Prisma Studio

Visual database browser:

```bash
npm run db:studio
```

Opens at: http://localhost:5555

### Test Login

1. Go to http://localhost:3000
2. Click "Sign in with Microsoft"
3. Authenticate with your Azure AD account
4. You should see the dashboard

## Sample Data

The seed script creates:

- ✅ 3 demo users (admin, consultant, tech lead)
- ✅ 5 framework components
- ✅ 3 project patterns
- ✅ 1 sample lead

**Demo accounts:**
- admin@aiassist.com (Admin)
- consultant@aiassist.com (Consultant)
- techlead@aiassist.com (Tech Lead)

*Note: These are seeded in the database but you still need to authenticate via Azure AD*

## Development Tools

### Useful Commands

```bash
# Development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Type checking
npm run type-check

# Linting
npm run lint

# Run tests
npm run test

# Database commands
npm run db:studio      # Visual database browser
npm run db:generate    # Generate Prisma Client
npm run db:migrate     # Run migrations
npm run db:push        # Push schema changes (dev only)
npm run db:seed        # Seed database
```

### VS Code Extensions

Install these for the best experience:

1. **Prisma** - Syntax highlighting for schema files
2. **ESLint** - Code linting
3. **Prettier** - Code formatting
4. **Tailwind CSS IntelliSense** - Tailwind autocomplete
5. **GitLens** - Git integration

## Troubleshooting

### Port 3000 already in use

```bash
# Find and kill the process
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 npm run dev
```

### Database connection error

```bash
# Check PostgreSQL is running
docker-compose ps

# Restart PostgreSQL
docker-compose restart postgres

# View logs
docker-compose logs postgres
```

### Prisma Client not found

```bash
# Regenerate Prisma Client
npm run db:generate
```

### Module not found errors

```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
```

### Azure AD authentication fails

1. Check redirect URI matches exactly
2. Verify client ID, secret, and tenant ID
3. Check secret hasn't expired
4. Review application logs for specific errors

## Next Steps

After setup:

1. 📚 Read the [Development Guide](./docs/DEVELOPMENT.md)
2. 🏗️ Review the [Architecture](./docs/ARCHITECTURE.md)
3. 📖 Check the [API Documentation](./docs/API.md)
4. 🚀 Start building features!

## Production Deployment

For production deployment to Azure:

1. Follow [azure/deploy.sh](./azure/deploy.sh)
2. Set up Azure resources
3. Configure CI/CD with GitHub Actions
4. Set production environment variables

See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for details.

## Getting Help

- 📧 Email: support@aiassist.com
- 📚 Documentation: [docs/](./docs/)
- 🐛 Issues: [GitHub Issues](https://github.com/aiassist/pmo-pro/issues)

## Common Development Scenarios

### Adding a new database table

1. Edit `prisma/schema.prisma`
2. Run `npm run db:migrate`
3. Prisma Client auto-updates

### Creating a new API endpoint

1. Create file in `src/app/api/your-endpoint/route.ts`
2. Implement GET/POST/etc handlers
3. Test with curl or Postman

### Adding a new page

1. Create file in `src/app/your-page/page.tsx`
2. Add to navigation in `src/components/layout/main-nav.tsx`
3. Implement your UI

### Adding a new component

1. Create in `src/components/features/your-component.tsx`
2. Export and use in your pages
3. Follow existing component patterns

---

**Ready to build!** 🚀

Start with: `npm run dev`
