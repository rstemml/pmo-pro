import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create framework components (Section 3.3.1)
  console.log('Creating framework components...');

  const authComponent = await prisma.frameworkComponent.upsert({
    where: { name: 'Authentication' },
    update: {},
    create: {
      name: 'Authentication',
      description: 'Azure AD SSO integration with NextAuth.js',
      category: 'Security',
      personDays: 0, // Using framework template
      complexity: 'LOW',
      reusable: true,
      technologies: ['NextAuth.js', 'Azure AD', 'JWT'],
    },
  });

  const azureSetupComponent = await prisma.frameworkComponent.upsert({
    where: { name: 'Azure Setup' },
    update: {},
    create: {
      name: 'Azure Setup',
      description: 'Complete Azure infrastructure setup including App Service, PostgreSQL, and monitoring',
      category: 'Infrastructure',
      personDays: 2,
      complexity: 'MEDIUM',
      reusable: true,
      technologies: ['Azure App Service', 'Azure PostgreSQL', 'Application Insights'],
    },
  });

  const frontendComponent = await prisma.frameworkComponent.upsert({
    where: { name: 'Frontend Framework' },
    update: {},
    create: {
      name: 'Frontend Framework',
      description: 'Next.js application with responsive UI components',
      category: 'Frontend',
      personDays: 0, // Using framework template
      complexity: 'LOW',
      reusable: true,
      technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    },
  });

  const monitoringComponent = await prisma.frameworkComponent.upsert({
    where: { name: 'Monitoring & Logging' },
    update: {},
    create: {
      name: 'Monitoring & Logging',
      description: 'Application insights, error tracking, and structured logging',
      category: 'DevOps',
      personDays: 1,
      complexity: 'MEDIUM',
      reusable: true,
      technologies: ['Azure Application Insights', 'Sentry', 'Winston'],
    },
  });

  const pdfExtractionComponent = await prisma.frameworkComponent.upsert({
    where: { name: 'PDF Data Extraction' },
    update: {},
    create: {
      name: 'PDF Data Extraction',
      description: 'AI-powered PDF parsing and data extraction',
      category: 'AI',
      personDays: 8,
      complexity: 'HIGH',
      reusable: true,
      technologies: ['Azure Document Intelligence', 'OpenAI', 'Python'],
    },
  });

  // Create project patterns (Section 3.3.2)
  console.log('Creating project patterns...');

  await prisma.projectPattern.upsert({
    where: { name: 'Standard AI Integration' },
    update: {},
    create: {
      name: 'Standard AI Integration',
      description: 'Basic AI integration with existing system',
      minPersonDays: 5,
      maxPersonDays: 10,
      components: ['Authentication', 'Azure Setup', 'Monitoring & Logging'],
      customWork: {
        items: ['AI model integration', 'API development', 'Testing'],
      },
      usageCount: 0,
    },
  });

  await prisma.projectPattern.upsert({
    where: { name: 'PDF Processing Pipeline' },
    update: {},
    create: {
      name: 'PDF Processing Pipeline',
      description: 'Complete PDF data extraction and processing solution',
      minPersonDays: 10,
      maxPersonDays: 15,
      components: ['Authentication', 'Azure Setup', 'PDF Data Extraction', 'Monitoring & Logging'],
      customWork: {
        items: ['Data validation', 'Business logic', 'UI development', 'Integration testing'],
      },
      usageCount: 0,
    },
  });

  await prisma.projectPattern.upsert({
    where: { name: 'Custom Enterprise Solution' },
    update: {},
    create: {
      name: 'Custom Enterprise Solution',
      description: 'Full-stack custom development with AI capabilities',
      minPersonDays: 20,
      maxPersonDays: 40,
      components: ['Authentication', 'Azure Setup', 'Frontend Framework', 'Monitoring & Logging'],
      customWork: {
        items: [
          'Requirements analysis',
          'Architecture design',
          'Backend development',
          'Frontend development',
          'AI model training',
          'Integration',
          'Testing',
          'Deployment',
        ],
      },
      usageCount: 0,
    },
  });

  // Create demo user (for development)
  console.log('Creating demo users...');

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@aiassist.com' },
    update: {},
    create: {
      email: 'admin@aiassist.com',
      name: 'Admin User',
      role: 'ADMIN',
      department: 'Management',
      jobTitle: 'Product Manager',
    },
  });

  const consultantUser = await prisma.user.upsert({
    where: { email: 'consultant@aiassist.com' },
    update: {},
    create: {
      email: 'consultant@aiassist.com',
      name: 'Sales Consultant',
      role: 'CONSULTANT',
      department: 'Sales',
      jobTitle: 'Senior Consultant',
    },
  });

  const techLeadUser = await prisma.user.upsert({
    where: { email: 'techlead@aiassist.com' },
    update: {},
    create: {
      email: 'techlead@aiassist.com',
      name: 'Tech Lead',
      role: 'TECH_LEAD',
      department: 'Engineering',
      jobTitle: 'Technical Lead',
    },
  });

  // Create sample lead
  console.log('Creating sample data...');

  const sampleLead = await prisma.lead.create({
    data: {
      companyName: 'Acme Corporation',
      contactPerson: 'John Doe',
      email: 'john.doe@acme.com',
      phone: '+49 123 456789',
      projectDescription: 'We need an AI-powered document processing system for our invoice management.',
      estimatedBudget: 50000,
      budgetCurrency: 'EUR',
      desiredTimeframe: '3 months',
      status: 'QUALIFYING',
      qualificationStatus: 'MORE_INFO',
      assignedConsultantId: consultantUser.id,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('\nCreated:');
  console.log(`- ${5} framework components`);
  console.log(`- ${3} project patterns`);
  console.log(`- ${3} demo users`);
  console.log(`- ${1} sample lead`);
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
