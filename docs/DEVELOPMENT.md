# Development Guide

This guide covers everything you need to know to develop PMO Pro.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Development Workflow](#development-workflow)
3. [Code Organization](#code-organization)
4. [Database Development](#database-development)
5. [API Development](#api-development)
6. [Frontend Development](#frontend-development)
7. [Testing](#testing)
8. [Best Practices](#best-practices)

## Getting Started

### Initial Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start PostgreSQL**
   ```bash
   docker-compose up -d postgres
   ```

3. **Set up database**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

### Development Tools

**Required:**
- VS Code (recommended) or your preferred IDE
- PostgreSQL client (TablePlus, pgAdmin, or Prisma Studio)
- Git

**Recommended Extensions (VS Code):**
- Prisma
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- TypeScript and JavaScript Language Features

## Development Workflow

### Feature Development

1. **Create feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Develop with hot reload**
   ```bash
   npm run dev
   ```

3. **Run type checks**
   ```bash
   npm run type-check
   ```

4. **Run linter**
   ```bash
   npm run lint
   ```

5. **Commit changes**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

6. **Push and create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

### Commit Message Convention

Follow conventional commits:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting)
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

## Code Organization

### Directory Structure

```
src/
├── app/                # Next.js App Router
│   ├── api/           # API routes
│   ├── (auth)/        # Auth route group
│   └── (dashboard)/   # Dashboard route group
├── components/        # React components
│   ├── ui/           # Base UI components
│   ├── features/     # Feature-specific components
│   └── layout/       # Layout components
├── lib/              # Utilities and configurations
│   ├── api/         # API utilities
│   ├── hooks/       # Custom React hooks
│   └── utils/       # Helper functions
└── types/            # TypeScript type definitions
```

### Component Guidelines

**Component Structure:**
```typescript
// components/features/example.tsx
'use client'; // If client component

import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface ExampleProps {
  title: string;
  onAction: () => void;
}

export function Example({ title, onAction }: ExampleProps) {
  const [state, setState] = useState(false);

  return (
    <div>
      <h2>{title}</h2>
      <Button onClick={onAction}>Action</Button>
    </div>
  );
}
```

**Server vs Client Components:**
- Use Server Components by default (faster, smaller bundle)
- Use Client Components when you need:
  - `useState`, `useEffect`, or other hooks
  - Event handlers
  - Browser-only APIs

## Database Development

### Schema Changes

1. **Edit schema**
   ```prisma
   // prisma/schema.prisma
   model NewModel {
     id        String   @id @default(cuid())
     name      String
     createdAt DateTime @default(now())
   }
   ```

2. **Create migration**
   ```bash
   npx prisma migrate dev --name add_new_model
   ```

3. **Generate client**
   ```bash
   npx prisma generate
   ```

### Using Prisma

**Query Examples:**
```typescript
import { prisma } from '@/lib/prisma';

// Find one
const user = await prisma.user.findUnique({
  where: { id: userId },
});

// Find many with relations
const projects = await prisma.project.findMany({
  where: { status: 'ACTIVE' },
  include: {
    lead: true,
    members: true,
  },
});

// Create
const lead = await prisma.lead.create({
  data: {
    companyName: 'Acme Inc',
    email: 'contact@acme.com',
    // ...
  },
});

// Update
await prisma.project.update({
  where: { id: projectId },
  data: { status: 'COMPLETED' },
});

// Delete
await prisma.task.delete({
  where: { id: taskId },
});
```

### Prisma Studio

Visual database browser:
```bash
npm run db:studio
```

## API Development

### Creating API Routes

**Example: GET /api/leads**
```typescript
// src/app/api/leads/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ leads });
}
```

### API Best Practices

1. **Always check authentication**
2. **Validate input with Zod**
3. **Use proper HTTP status codes**
4. **Handle errors gracefully**
5. **Log important events**
6. **Include pagination for list endpoints**

### Validation Example

```typescript
import { z } from 'zod';

const createLeadSchema = z.object({
  companyName: z.string().min(1),
  email: z.string().email(),
  budget: z.number().positive().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = createLeadSchema.parse(body);
    // ... create lead
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    throw error;
  }
}
```

## Frontend Development

### Page Structure

**Server Component (default):**
```typescript
// app/dashboard/page.tsx
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { DashboardView } from '@/components/dashboard/dashboard-view';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  return <DashboardView user={session.user} />;
}
```

**Client Component:**
```typescript
// components/dashboard/dashboard-view.tsx
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

export function DashboardView({ user }) {
  const { data, isLoading } = useQuery({
    queryKey: ['metrics'],
    queryFn: () => fetch('/api/metrics').then(r => r.json()),
  });

  if (isLoading) return <div>Loading...</div>;

  return <div>{/* Your UI */}</div>;
}
```

### Styling

**Tailwind CSS:**
```typescript
<div className="flex items-center gap-4 p-6 rounded-lg bg-card">
  <h2 className="text-2xl font-bold">Title</h2>
</div>
```

**Using cn utility:**
```typescript
import { cn } from '@/lib/utils';

<button
  className={cn(
    'px-4 py-2 rounded',
    isActive && 'bg-primary text-white',
    isDisabled && 'opacity-50'
  )}
/>
```

### State Management

**Local state:**
```typescript
const [value, setValue] = useState('');
```

**Server state (React Query):**
```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ['projects'],
  queryFn: fetchProjects,
});
```

**Global state (Zustand):**
```typescript
// store/ui-store.ts
import { create } from 'zustand';

interface UIStore {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
```

## Testing

### Unit Tests

```typescript
// __tests__/utils/format.test.ts
import { formatCurrency } from '@/lib/utils';

describe('formatCurrency', () => {
  it('formats EUR correctly', () => {
    expect(formatCurrency(1000, 'EUR')).toBe('1.000,00 €');
  });
});
```

### Integration Tests

```typescript
// __tests__/api/leads.test.ts
import { POST } from '@/app/api/leads/route';

describe('/api/leads', () => {
  it('creates a lead', async () => {
    const request = new Request('http://localhost:3000/api/leads', {
      method: 'POST',
      body: JSON.stringify({
        companyName: 'Test Corp',
        email: 'test@test.com',
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(201);
  });
});
```

## Best Practices

### TypeScript

1. **Enable strict mode**
2. **Define interfaces for props**
3. **Use type inference when possible**
4. **Avoid `any` type**

### Performance

1. **Use Server Components by default**
2. **Lazy load heavy components**
3. **Optimize images with next/image**
4. **Implement pagination for lists**
5. **Use React Query caching**

### Security

1. **Validate all user input**
2. **Use parameterized queries (Prisma)**
3. **Implement RBAC properly**
4. **Never expose secrets in client code**
5. **Use HTTPS in production**

### Code Quality

1. **Keep functions small and focused**
2. **Write descriptive variable names**
3. **Add comments for complex logic**
4. **Extract reusable logic**
5. **Follow DRY principle**

## Debugging

### Development Tools

**Server logs:**
```bash
# View in terminal where npm run dev is running
```

**Database queries:**
```typescript
// Enable query logging
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});
```

**React DevTools:**
- Install React DevTools browser extension
- Inspect component tree and props

**Network requests:**
- Use browser DevTools Network tab
- Check request/response headers and bodies

## Common Issues

**Port already in use:**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

**Database connection failed:**
```bash
# Check PostgreSQL is running
docker-compose ps

# Restart PostgreSQL
docker-compose restart postgres
```

**Prisma Client out of sync:**
```bash
npx prisma generate
```

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [React Query Documentation](https://tanstack.com/query)
