# API Documentation

PMO Pro REST API documentation.

## Base URL

```
Development: http://localhost:3000/api
Production:  https://pmo-pro-webapp.azurewebsites.net/api
```

## Authentication

All API endpoints (except `/api/health`) require authentication via NextAuth.js session.

**Authentication Header:**
```
Cookie: next-auth.session-token=<token>
```

## Common Response Codes

| Code | Description |
|------|-------------|
| 200  | Success |
| 201  | Created |
| 400  | Bad Request (validation error) |
| 401  | Unauthorized (not authenticated) |
| 403  | Forbidden (insufficient permissions) |
| 404  | Not Found |
| 500  | Internal Server Error |

## Endpoints

### Health Check

#### GET /api/health

Health check endpoint for monitoring.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-11-07T10:00:00.000Z",
  "database": "connected"
}
```

---

### Leads

#### GET /api/leads

List all leads with optional filtering.

**Query Parameters:**
- `status` (optional): Filter by status (BACKLOG, QUALIFYING, etc.)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "leads": [
    {
      "id": "lead_123",
      "companyName": "Acme Corporation",
      "contactPerson": "John Doe",
      "email": "john@acme.com",
      "phone": "+49 123 456789",
      "projectDescription": "AI integration project...",
      "estimatedBudget": 50000,
      "budgetCurrency": "EUR",
      "desiredTimeframe": "3 months",
      "status": "QUALIFYING",
      "qualificationStatus": "MORE_INFO",
      "assignedConsultant": {
        "id": "user_123",
        "name": "Jane Smith",
        "email": "jane@aiassist.com"
      },
      "createdAt": "2024-11-01T10:00:00.000Z",
      "updatedAt": "2024-11-05T15:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

#### POST /api/leads

Create a new lead.

**Request Body:**
```json
{
  "companyName": "Acme Corporation",
  "contactPerson": "John Doe",
  "email": "john@acme.com",
  "phone": "+49 123 456789",
  "projectDescription": "We need an AI-powered document processing system",
  "estimatedBudget": 50000,
  "desiredTimeframe": "3 months"
}
```

**Response:** (201 Created)
```json
{
  "id": "lead_123",
  "companyName": "Acme Corporation",
  "status": "BACKLOG",
  "createdAt": "2024-11-07T10:00:00.000Z"
  // ... full lead object
}
```

#### GET /api/leads/:id

Get a single lead by ID.

**Response:**
```json
{
  "id": "lead_123",
  "companyName": "Acme Corporation",
  // ... full lead details
  "activities": [
    {
      "id": "activity_123",
      "type": "CREATED",
      "action": "Lead created",
      "createdAt": "2024-11-01T10:00:00.000Z"
    }
  ]
}
```

#### PATCH /api/leads/:id

Update a lead.

**Request Body:**
```json
{
  "status": "DISCOVERY",
  "qualificationStatus": "GO",
  "qualificationNotes": "Budget confirmed, technical requirements clear"
}
```

#### DELETE /api/leads/:id

Delete (archive) a lead.

---

### Projects

#### GET /api/projects

List all projects.

**Query Parameters:**
- `status` (optional): Filter by status
- `phase` (optional): Filter by phase

**Response:**
```json
{
  "projects": [
    {
      "id": "proj_123",
      "projectName": "Acme AI Integration",
      "projectCode": "PMO-2024-001",
      "status": "ACTIVE",
      "phase": "DEVELOPMENT",
      "projectType": "AI_INTEGRATION",
      "budget": 50000,
      "actualCosts": 15000,
      "pricingModel": "FIXED_PRICE",
      "startDate": "2024-11-01",
      "endDate": "2025-02-01",
      "lead": {
        "companyName": "Acme Corporation",
        "contactPerson": "John Doe"
      },
      "members": [
        {
          "user": {
            "name": "Engineer 1",
            "role": "CLOUD_ENGINEER"
          },
          "allocation": 100
        }
      ],
      "_count": {
        "sprints": 5,
        "tasks": 42
      }
    }
  ]
}
```

#### POST /api/projects

Create a new project.

**Request Body:**
```json
{
  "projectName": "Acme AI Integration",
  "leadId": "lead_123",
  "projectType": "AI_INTEGRATION",
  "budget": 50000,
  "pricingModel": "FIXED_PRICE",
  "startDate": "2024-11-01",
  "endDate": "2025-02-01",
  "techStack": ["Azure", "OpenAI", "React"],
  "requirements": "Full requirements document..."
}
```

#### GET /api/projects/:id

Get project details including sprints, tasks, and team.

#### PATCH /api/projects/:id

Update project details.

#### DELETE /api/projects/:id

Delete (archive) a project.

---

### Sprints

#### GET /api/projects/:projectId/sprints

List all sprints for a project.

**Response:**
```json
{
  "sprints": [
    {
      "id": "sprint_123",
      "sprintNumber": 1,
      "startDate": "2024-11-01",
      "endDate": "2024-11-14",
      "plannedStoryPoints": 26,
      "completedStoryPoints": 24,
      "sprintGoal": "Set up infrastructure and authentication",
      "status": "COMPLETED",
      "tasks": [
        {
          "id": "task_123",
          "title": "Set up Azure infrastructure",
          "status": "DONE",
          "storyPoints": 8
        }
      ]
    }
  ]
}
```

#### POST /api/projects/:projectId/sprints

Create a new sprint.

**Request Body:**
```json
{
  "sprintNumber": 2,
  "startDate": "2024-11-15",
  "endDate": "2024-11-28",
  "plannedStoryPoints": 28,
  "sprintGoal": "Implement core features"
}
```

#### PATCH /api/sprints/:id

Update sprint (e.g., complete sprint, add notes).

---

### Tasks

#### GET /api/projects/:projectId/tasks

List all tasks for a project.

**Query Parameters:**
- `sprintId` (optional): Filter by sprint
- `status` (optional): Filter by status
- `assigneeId` (optional): Filter by assignee

**Response:**
```json
{
  "tasks": [
    {
      "id": "task_123",
      "title": "Implement user authentication",
      "description": "Set up Azure AD SSO with NextAuth.js",
      "status": "IN_PROGRESS",
      "priority": "HIGH",
      "storyPoints": 5,
      "assignee": {
        "id": "user_123",
        "name": "John Developer"
      },
      "sprint": {
        "id": "sprint_123",
        "sprintNumber": 1
      },
      "dueDate": "2024-11-10",
      "createdAt": "2024-11-01T10:00:00.000Z"
    }
  ]
}
```

#### POST /api/tasks

Create a new task.

**Request Body:**
```json
{
  "title": "Implement lead management",
  "description": "Create CRUD operations for leads",
  "projectId": "proj_123",
  "sprintId": "sprint_123",
  "assigneeId": "user_123",
  "priority": "HIGH",
  "storyPoints": 8,
  "dueDate": "2024-11-15"
}
```

#### PATCH /api/tasks/:id

Update task (status, assignee, etc.).

**Request Body:**
```json
{
  "status": "DONE",
  "completedAt": "2024-11-10T15:00:00.000Z"
}
```

---

### Estimations

#### POST /api/estimations

Create a project estimation.

**Request Body:**
```json
{
  "projectId": "proj_123",
  "frameworkComponents": {
    "auth": 0,
    "azureSetup": 2,
    "frontend": 0,
    "monitoring": 1
  },
  "customDevelopment": {
    "items": [
      {
        "name": "AI Integration",
        "personDays": 10,
        "complexity": "HIGH"
      },
      {
        "name": "Custom UI",
        "personDays": 5,
        "complexity": "MEDIUM"
      }
    ]
  },
  "riskFactors": {
    "newTechnology": 1.3,
    "legacyIntegration": 1.0,
    "tightTimeline": 1.2
  },
  "aiToolUsage": true,
  "notes": "Estimation based on similar past projects"
}
```

**Response:**
```json
{
  "id": "est_123",
  "version": 1,
  "totalPersonDays": 18,
  "totalCost": 27000,
  "confidenceLevel": 75,
  "createdAt": "2024-11-07T10:00:00.000Z"
}
```

#### GET /api/projects/:projectId/estimations

Get all estimations for a project.

---

### Analytics

#### GET /api/analytics/metrics

Get dashboard metrics.

**Response:**
```json
{
  "pipelineValue": 250000,
  "conversionRate": 38.5,
  "avgLeadTime": 4.2,
  "activeProjects": 5,
  "teamUtilization": 82.5,
  "sprintVelocity": 26.5
}
```

#### GET /api/analytics/pipeline

Get pipeline data for visualization.

**Response:**
```json
{
  "stages": [
    {
      "name": "QUALIFYING",
      "count": 5,
      "value": 75000
    },
    {
      "name": "DISCOVERY",
      "count": 3,
      "value": 45000
    }
    // ...
  ]
}
```

---

## Error Responses

### Validation Error (400)

```json
{
  "error": "Validation error",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Unauthorized (401)

```json
{
  "error": "Unauthorized",
  "message": "You must be signed in to access this resource"
}
```

### Forbidden (403)

```json
{
  "error": "Forbidden",
  "message": "You don't have permission to perform this action"
}
```

### Not Found (404)

```json
{
  "error": "Not found",
  "message": "The requested resource was not found"
}
```

### Internal Server Error (500)

```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred"
}
```

## Rate Limiting

Rate limiting is applied to prevent abuse:

- **Authenticated users**: 100 requests per minute
- **Anonymous users**: 10 requests per minute (only /api/health)

**Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1699358400
```

## Pagination

List endpoints support pagination:

**Query Parameters:**
- `page`: Page number (1-based)
- `limit`: Items per page (max: 100)

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 95,
    "totalPages": 10,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

## Filtering and Sorting

**Filtering:**
```
GET /api/leads?status=QUALIFYING&budget_gte=10000
```

**Sorting:**
```
GET /api/projects?sort=createdAt&order=desc
```

## Webhooks (Future)

Webhooks will be available for:
- Lead created
- Project status changed
- Sprint completed
- Task completed

## SDK / Client Libraries (Future)

Official client libraries planned for:
- TypeScript/JavaScript
- Python
- C#

## Versioning

API versioning via URL path:
```
/api/v1/leads
/api/v2/leads
```

Current version: v1 (implicit, no version in URL)

## Support

For API support:
- Email: api-support@aiassist.com
- Documentation: https://pmo-pro.aiassist.com/docs
