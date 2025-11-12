import { PrismaClient, UserRole, DealStage, DealStatus, ActivityType, ActivityStatus, AppointmentStatus, AppointmentSource } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@nevatascrm.com' },
    update: {},
    create: {
      email: 'admin@nevatascrm.com',
      name: 'Admin User',
      role: UserRole.ADMIN,
    },
  });

  // Create agent users
  const agent1 = await prisma.user.upsert({
    where: { email: 'agent1@nevatascrm.com' },
    update: {},
    create: {
      email: 'agent1@nevatascrm.com',
      name: 'Sarah Johnson',
      role: UserRole.AGENT,
    },
  });

  const agent2 = await prisma.user.upsert({
    where: { email: 'agent2@nevatascrm.com' },
    update: {},
    create: {
      email: 'agent2@nevatascrm.com',
      name: 'Mike Chen',
      role: UserRole.AGENT,
    },
  });

  // Create companies
  const companies = await Promise.all([
    prisma.company.create({
      data: {
        name: 'Acme Corporation',
        domain: 'acmecorp.com',
        website: 'https://acmecorp.com',
        industry: 'Technology',
        size: '50-100',
        description: 'Leading provider of innovative software solutions',
        createdById: adminUser.id,
      },
    }),
    prisma.company.create({
      data: {
        name: 'TechStart Inc',
        domain: 'techstart.io',
        website: 'https://techstart.io',
        industry: 'Software',
        size: '10-50',
        description: 'Fast-growing startup in the AI space',
        createdById: adminUser.id,
      },
    }),
    prisma.company.create({
      data: {
        name: 'Global Solutions Ltd',
        domain: 'globalsolutions.com',
        website: 'https://globalsolutions.com',
        industry: 'Consulting',
        size: '500+',
        description: 'International consulting firm',
        createdById: adminUser.id,
      },
    }),
  ]);

  // Create contacts
  const contacts = await Promise.all([
    prisma.contact.create({
      data: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@acmecorp.com',
        phone: '+1-555-0101',
        jobTitle: 'CEO',
        leadScore: 85,
        leadScoreReasons: ['High engagement', 'Large company', 'Decision maker'],
        tags: ['hot-lead', 'enterprise'],
        source: 'WEBSITE',
        companyId: companies[0].id,
        ownerId: agent1.id,
        notes: 'Very interested in our enterprise solution. Has budget approved.',
      },
    }),
    prisma.contact.create({
      data: {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@techstart.io',
        phone: '+1-555-0102',
        jobTitle: 'CTO',
        leadScore: 72,
        leadScoreReasons: ['Technical decision maker', 'Growing company', 'Active engagement'],
        tags: ['technical', 'startup'],
        source: 'REFERRAL',
        companyId: companies[1].id,
        ownerId: agent2.id,
        notes: 'Looking for scalable AI infrastructure solutions.',
      },
    }),
    prisma.contact.create({
      data: {
        firstName: 'Robert',
        lastName: 'Wilson',
        email: 'robert.wilson@globalsolutions.com',
        phone: '+1-555-0103',
        jobTitle: 'VP of Operations',
        leadScore: 65,
        leadScoreReasons: ['Large organization', 'Budget available', 'Multiple stakeholders'],
        tags: ['enterprise', 'consulting'],
        source: 'LINKEDIN',
        companyId: companies[2].id,
        ownerId: agent1.id,
        notes: 'Needs solution for multiple offices globally.',
      },
    }),
  ]);

  // Create deals
  const deals = await Promise.all([
    prisma.deal.create({
      data: {
        title: 'Acme Enterprise License',
        description: 'Annual enterprise license for 100+ users',
        amount: 50000,
        stage: DealStage.PROPOSAL,
        status: DealStatus.ACTIVE,
        probability: 75,
        closeDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        companyId: companies[0].id,
        contactId: contacts[0].id,
        ownerId: agent1.id,
      },
    }),
    prisma.deal.create({
      data: {
        title: 'TechStart Startup Package',
        description: 'Startup package with 6 months free support',
        amount: 15000,
        stage: DealStage.NEGOTIATION,
        status: DealStatus.ACTIVE,
        probability: 60,
        closeDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        companyId: companies[1].id,
        contactId: contacts[1].id,
        ownerId: agent2.id,
      },
    }),
    prisma.deal.create({
      data: {
        title: 'Global Solutions Consulting',
        description: 'Multi-year consulting engagement',
        amount: 120000,
        stage: DealStage.QUALIFIED,
        status: DealStatus.ACTIVE,
        probability: 40,
        closeDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
        companyId: companies[2].id,
        contactId: contacts[2].id,
        ownerId: agent1.id,
      },
    }),
  ]);

  // Create activities
  await Promise.all([
    // Notes
    prisma.activity.create({
      data: {
        type: ActivityType.NOTE,
        title: 'Initial Discovery Call',
        body: 'Had a great initial call with John. He\'s very interested in our enterprise features and has budget approved for Q1. Next step is to schedule a demo with his technical team.',
        status: ActivityStatus.COMPLETED,
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        userId: agent1.id,
        contactId: contacts[0].id,
        dealId: deals[0].id,
      },
    }),
    // Tasks
    prisma.activity.create({
      data: {
        type: ActivityType.TASK,
        title: 'Send proposal to Acme Corp',
        body: 'Prepare and send detailed proposal including pricing, implementation timeline, and support options.',
        status: ActivityStatus.PENDING,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        priority: 'HIGH',
        userId: agent1.id,
        contactId: contacts[0].id,
        dealId: deals[0].id,
      },
    }),
    prisma.activity.create({
      data: {
        type: ActivityType.CALL,
        title: 'Follow-up call with Jane',
        body: 'Schedule technical deep-dive call to discuss API integration and scalability requirements.',
        status: ActivityStatus.PENDING,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        priority: 'NORMAL',
        userId: agent2.id,
        contactId: contacts[1].id,
        dealId: deals[1].id,
      },
    }),
    // Chat transcript from Voiceflow
    prisma.activity.create({
      data: {
        type: ActivityType.CHAT_TRANSCRIPT,
        title: 'Website chat - interested in demo',
        body: 'Visitor expressed interest in scheduling a demo. Provided contact information and preferred time slots.',
        status: ActivityStatus.COMPLETED,
        completedAt: new Date(),
        metadata: {
          source: 'voiceflow',
          chatId: 'chat_12345',
          transcript: 'User: Hi, I\'m interested in learning more about your CRM solution...',
        },
        userId: agent1.id,
        contactId: contacts[0].id,
      },
    }),
  ]);

  // Create appointments
  await Promise.all([
    prisma.appointment.create({
      data: {
        title: 'Demo with Acme Corp',
        description: 'Product demonstration for enterprise features',
        startsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        endsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000), // 1 hour later
        status: AppointmentStatus.CONFIRMED,
        source: AppointmentSource.MANUAL,
        location: 'Zoom Meeting',
        contactId: contacts[0].id,
        ownerId: agent1.id,
      },
    }),
    prisma.appointment.create({
      data: {
        title: 'Technical Discussion with TechStart',
        description: 'Deep dive into API capabilities and integration options',
        startsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        endsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000), // 30 minutes later
        status: AppointmentStatus.SCHEDULED,
        source: AppointmentSource.CHATBOT,
        meetingLink: 'https://meet.google.com/abc-defg-hij',
        contactId: contacts[1].id,
        ownerId: agent2.id,
      },
    }),
  ]);

  // Create API keys
  await prisma.apiKey.create({
    data: {
      name: 'Voiceflow Webhook Key',
      keyHash: 'vf_webhook_key_hash_example', // In real app, this would be a proper hash
      scopes: ['booking', 'contacts'],
      createdById: adminUser.id,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('👤 Users created: Admin, Sarah Johnson, Mike Chen');
  console.log('🏢 Companies created: Acme Corporation, TechStart Inc, Global Solutions Ltd');
  console.log('👥 Contacts created: 3 contacts with various lead scores');
  console.log('💰 Deals created: 3 deals in different stages');
  console.log('📋 Activities created: Notes, tasks, calls, and chat transcripts');
  console.log('📅 Appointments created: 2 upcoming appointments');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });