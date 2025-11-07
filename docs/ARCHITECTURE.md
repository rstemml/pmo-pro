# Architecture Overview

This document describes the technical architecture of PMO Pro.

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Users                                │
│              (Product Manager, Consultants, etc.)           │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ HTTPS
                         │
┌────────────────────────▼────────────────────────────────────┐
│                   Azure Front Door                           │
│                  (Load Balancer + CDN)                       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │
┌────────────────────────▼────────────────────────────────────┐
│              Azure App Service (Linux)                       │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │           Next.js Application                         │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │  │
│  │  │   Server    │  │   API       │  │   Client    │ │  │
│  │  │  Components │  │   Routes    │  │ Components  │ │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘ │  │
│  │          │               │                │          │  │
│  │          └───────────────┴────────────────┘          │  │
│  │                         │                            │  │
│  │                   ┌─────▼─────┐                     │  │
│  │                   │  Prisma   │                     │  │
│  │                   │   Client  │                     │  │
│  │                   └─────┬─────┘                     │  │
│  └─────────────────────────┼───────────────────────────┘  │
└────────────────────────────┼───────────────────────────────┘
                             │
                             │ Connection Pool
                             │
┌────────────────────────────▼────────────────────────────────┐
│          Azure Database for PostgreSQL                       │
│                    (Flexible Server)                         │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Database: pmo_pro                                    │  │
│  │  - Users, Leads, Projects, Sprints, Tasks            │  │
│  │  - Automated backups (7 days retention)              │  │
│  └──────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘

         ┌───────────────────────────────────────┐
         │   Azure Active Directory              │
         │   (Authentication & Authorization)     │
         └───────────────────────────────────────┘

         ┌───────────────────────────────────────┐
         │   Azure Application Insights          │
         │   (Monitoring, Logging, Analytics)     │
         └───────────────────────────────────────┘
```

## Application Architecture

### Layers

#### 1. Presentation Layer (Frontend)

**Next.js App Router with React Server Components**

- **Server Components**: Data fetching, authentication checks
- **Client Components**: Interactive UI, forms, real-time updates
- **Streaming**: Progressive rendering for better UX

**Key Technologies:**
- React 18 (Server Components)
- TypeScript
- Tailwind CSS
- Radix UI
- React Query (data fetching)
- Zustand (client state)

#### 2. API Layer

**Next.js API Routes**

- RESTful endpoints
- Authentication middleware
- Request validation (Zod)
- Error handling
- Rate limiting

**Structure:**
```
/api/
  /auth/[...nextauth]    # Authentication
  /leads                 # Lead management
  /projects              # Project management
  /sprints               # Sprint management
  /tasks                 # Task management
  /estimations           # Estimation engine
  /health                # Health checks
```

#### 3. Business Logic Layer

**Service Layer Pattern**

```typescript
// lib/services/lead-service.ts
export class LeadService {
  async createLead(data: CreateLeadInput) {
    // Validation
    // Business rules
    // Database operations
    // Activity logging
    // Notifications
  }

  async qualifyLead(leadId: string) {
    // Qualification logic
    // SLA tracking
    // Status updates
  }
}
```

#### 4. Data Access Layer

**Prisma ORM**

- Type-safe database queries
- Automatic migrations
- Connection pooling
- Query optimization

#### 5. Infrastructure Layer

**Azure Services**

- App Service (hosting)
- PostgreSQL (database)
- Application Insights (monitoring)
- Key Vault (secrets)
- Blob Storage (file storage)

## Data Flow

### Request Flow

```
1. User Action (Browser)
   ↓
2. Next.js Middleware (Auth check)
   ↓
3. Page/API Route Handler
   ↓
4. Service Layer (Business Logic)
   ↓
5. Prisma Client
   ↓
6. PostgreSQL Database
   ↓
7. Response back through layers
```

### Authentication Flow

```
1. User clicks "Sign in with Microsoft"
   ↓
2. NextAuth.js initiates OAuth flow
   ↓
3. Redirect to Azure AD login
   ↓
4. User authenticates with Azure AD
   ↓
5. Azure AD returns authorization code
   ↓
6. NextAuth.js exchanges code for tokens
   ↓
7. Create/update user session
   ↓
8. JWT stored in secure cookie
   ↓
9. Redirect to dashboard
```

## Database Design

### Entity Relationship Diagram

```
┌─────────────┐       ┌──────────────┐       ┌──────────────┐
│    User     │──────▶│     Lead     │──────▶│   Project    │
└─────────────┘       └──────────────┘       └──────────────┘
      │                                              │
      │                                              │
      │                                              ▼
      │                                       ┌──────────────┐
      │                                       │    Sprint    │
      │                                       └──────────────┘
      │                                              │
      │                                              │
      │                                              ▼
      │                                       ┌──────────────┐
      └──────────────────────────────────────▶│     Task     │
                                              └──────────────┘
```

### Key Design Decisions

1. **CUID for IDs**: Collision-resistant unique identifiers
2. **Soft deletes**: Keep audit trail
3. **Timestamps**: Track created/updated times
4. **Enums**: Type-safe status values
5. **Relations**: Proper foreign keys and cascading

## Security Architecture

### Authentication & Authorization

**Multi-Layer Security:**

1. **Azure AD SSO** - Primary authentication
2. **NextAuth.js** - Session management
3. **JWT Tokens** - Stateless auth
4. **RBAC** - Role-based access control
5. **Middleware** - Route protection

### Data Security

1. **Encryption at rest** - Azure-managed keys
2. **Encryption in transit** - TLS 1.2+
3. **Connection pooling** - Secure connections
4. **Input validation** - Prevent injection
5. **CORS policy** - Restrict origins

### Security Headers

```typescript
// next.config.js
{
  headers: [
    'X-Content-Type-Options: nosniff',
    'X-Frame-Options: DENY',
    'X-XSS-Protection: 1; mode=block',
    'Referrer-Policy: strict-origin-when-cross-origin'
  ]
}
```

## Performance Optimizations

### Frontend

1. **Server Components** - Reduce client bundle
2. **Code Splitting** - Lazy load routes
3. **Image Optimization** - Next.js Image component
4. **Static Generation** - Pre-render when possible
5. **Caching** - React Query cache

### Backend

1. **Connection Pooling** - Reuse database connections
2. **Query Optimization** - Prisma select/include
3. **Indexing** - Database indexes on common queries
4. **Pagination** - Limit data transfer
5. **Caching** - Redis for frequently accessed data

### Database

1. **Indexes** - On foreign keys and search fields
2. **Query optimization** - Use explain analyze
3. **Connection limits** - Appropriate pool size
4. **Read replicas** - Scale read operations

## Scalability

### Horizontal Scaling

- **Stateless Design** - No server affinity required
- **Load Balancing** - Azure Front Door
- **Database Scaling** - Read replicas, connection pooling
- **Caching Layer** - Redis for session/data cache

### Vertical Scaling

- **App Service Plan** - Scale up as needed
- **Database Tier** - Increase compute/storage
- **Connection Pool** - Adjust pool size

## Monitoring & Observability

### Application Insights

**Automatically tracked:**
- Request/response metrics
- Dependency calls
- Exceptions
- Performance counters

**Custom tracking:**
- Business metrics (leads created, projects completed)
- User actions
- API usage patterns

### Logging Strategy

```typescript
// Structured logging
logger.info('Lead created', {
  leadId: lead.id,
  companyName: lead.companyName,
  userId: session.user.id,
  timestamp: new Date().toISOString(),
});
```

### Alerts

1. **Response time** > 2s
2. **Error rate** > 5%
3. **Database connection** failures
4. **API failures** > threshold
5. **Disk space** < 10%

## Deployment Architecture

### CI/CD Pipeline

```
1. Developer pushes code
   ↓
2. GitHub Actions triggered
   ↓
3. Run tests & linting
   ↓
4. Build Docker image
   ↓
5. Push to GitHub Container Registry
   ↓
6. Deploy to Azure App Service
   ↓
7. Run database migrations
   ↓
8. Health check
   ↓
9. Notify team
```

### Environments

1. **Development** - Local dev with Docker
2. **Staging** - Azure test environment
3. **Production** - Azure production environment

### Zero-Downtime Deployment

- Blue-green deployment slots
- Health checks before traffic switch
- Automatic rollback on failure

## Disaster Recovery

### Backup Strategy

1. **Database backups** - Daily automated backups (7 days retention)
2. **Point-in-time restore** - Up to 7 days
3. **Geo-redundant** - Optional for critical data
4. **Application state** - Stateless design

### Recovery Procedures

**RTO**: < 4 hours (Recovery Time Objective)
**RPO**: < 24 hours (Recovery Point Objective)

## Technology Decisions

### Why Next.js 14?

- Server Components for better performance
- Built-in API routes
- File-based routing
- Excellent TypeScript support
- Great developer experience

### Why Prisma?

- Type-safe queries
- Auto-generated types
- Easy migrations
- Great tooling (Studio)
- Active community

### Why Azure?

- Client requirement
- Enterprise features
- Active Directory integration
- Compliance certifications
- Excellent PostgreSQL offering

### Why PostgreSQL?

- ACID compliance
- Advanced features (JSON, full-text search)
- Excellent performance
- Azure native support
- Open source

## Future Considerations

### Potential Enhancements

1. **Microservices** - Split into smaller services if needed
2. **Event-Driven** - Azure Service Bus for async operations
3. **Real-time** - WebSockets for live updates
4. **Mobile App** - React Native companion app
5. **AI Features** - Enhanced estimation, recommendations

### Scaling Roadmap

**Phase 1** (Current): Monolithic Next.js app
**Phase 2** (50+ users): Add Redis cache, read replicas
**Phase 3** (100+ users): Microservices, event-driven architecture
**Phase 4** (500+ users): Multi-region deployment

## References

- [Next.js Architecture](https://nextjs.org/docs)
- [Azure Well-Architected Framework](https://docs.microsoft.com/en-us/azure/architecture/framework/)
- [Prisma Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization)
