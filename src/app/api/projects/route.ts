import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Schema for project creation
const createProjectSchema = z.object({
  projectName: z.string().min(1),
  leadId: z.string(),
  projectType: z.enum(['AI_INTEGRATION', 'CUSTOM_DEVELOPMENT', 'AZURE_SETUP', 'CONSULTING', 'SUPPORT']),
  budget: z.number().positive(),
  budgetCurrency: z.string().default('EUR'),
  pricingModel: z.enum(['FIXED_PRICE', 'TIME_AND_MATERIAL', 'RETAINER']).default('FIXED_PRICE'),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  techStack: z.array(z.string()).optional(),
  requirements: z.string().optional(),
});

// GET /api/projects - List all projects
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const phase = searchParams.get('phase');

  try {
    const where: any = {};
    if (status) where.status = status;
    if (phase) where.phase = phase;

    const projects = await prisma.project.findMany({
      where,
      include: {
        lead: {
          select: {
            companyName: true,
            contactPerson: true,
            email: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
        },
        _count: {
          select: {
            sprints: true,
            tasks: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ projects });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST /api/projects - Create a new project
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const data = createProjectSchema.parse(body);

    // Generate project code
    const year = new Date().getFullYear();
    const count = await prisma.project.count();
    const projectCode = `PMO-${year}-${String(count + 1).padStart(3, '0')}`;

    const project = await prisma.project.create({
      data: {
        ...data,
        projectCode,
        creatorId: session.user.id,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
      include: {
        lead: true,
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Update lead status
    await prisma.lead.update({
      where: { id: data.leadId },
      data: { status: 'CONTRACTED' },
    });

    // Create activity log
    await prisma.activity.create({
      data: {
        type: 'CREATED',
        entityType: 'PROJECT',
        entityId: project.id,
        action: 'Project created',
        description: `New project: ${project.projectName}`,
        userId: session.user.id,
        projectId: project.id,
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.errors }, { status: 400 });
    }

    console.error('Error creating project:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
