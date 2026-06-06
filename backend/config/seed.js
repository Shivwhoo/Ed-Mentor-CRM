import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from './db.js';
import {
  User, Lead, LeadTimeline, Customer, StudentPayment,
  Organization, OrganizationContact, CorporateOpportunity,
  CorporateProgram, Ticket, TicketTimeline, FollowUp,
  Communication, EmailTemplate, ActivityLog, Notification
} from '../models/index.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database connection and seeding...');
    await connectDB();
    console.log('📡 Connected to MongoDB Atlas.');
    
    // Purge previous collections
    console.log('🧹 Purging existing collections...');
    await User.deleteMany({});
    await Lead.deleteMany({});
    await LeadTimeline.deleteMany({});
    await Customer.deleteMany({});
    await StudentPayment.deleteMany({});
    await Organization.deleteMany({});
    await OrganizationContact.deleteMany({});
    await CorporateOpportunity.deleteMany({});
    await CorporateProgram.deleteMany({});
    await Ticket.deleteMany({});
    await TicketTimeline.deleteMany({});
    await FollowUp.deleteMany({});
    await Communication.deleteMany({});
    await EmailTemplate.deleteMany({});
    await ActivityLog.deleteMany({});
    await Notification.deleteMany({});
    console.log('✅ Collections purged.');

    // --- 1. Create Users ---
    const salt = await bcrypt.genSalt(10);
    const adminHash = await bcrypt.hash('AdminPassword123!', salt);
    const salesHash = await bcrypt.hash('SalesPassword123!', salt);
    const supportHash = await bcrypt.hash('SupportPassword123!', salt);

    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@edmentor.com',
      passwordHash: adminHash,
      role: 'admin',
      phone: '9876543210',
      department: 'Operations',
      employeeId: 'EM-ADM-01',
      status: 'active'
    });

    const salesUser = await User.create({
      name: 'Alex Mercer (Sales)',
      email: 'sales@edmentor.com',
      passwordHash: salesHash,
      role: 'sales',
      phone: '9876543211',
      department: 'Sales',
      employeeId: 'EM-SAL-01',
      status: 'active'
    });

    const supportUser = await User.create({
      name: 'Sarah Connor (Support)',
      email: 'support@edmentor.com',
      passwordHash: supportHash,
      role: 'support',
      phone: '9876543212',
      department: 'Customer Success',
      employeeId: 'EM-SUP-01',
      status: 'active'
    });

    console.log('✅ Users seeded: admin, sales, support.');

    // --- 2. Create Email Templates ---
    await EmailTemplate.create({
      name: 'Welcome Email',
      subject: 'Welcome to EdMentor Career Programs!',
      body: 'Hi {{name}},\n\nWelcome to EdMentor! We are thrilled to have you onboard for the {{program}} program. Your batch will start on {{startDate}}.\n\nBest regards,\nEdMentor Team',
      createdById: admin._id
    });

    await EmailTemplate.create({
      name: 'Course Information',
      subject: 'Course Details: Upskilling Program',
      body: 'Hello {{name}},\n\nHere are the details for the {{program}} program you inquired about. Expect a budget of {{budget}} for this comprehensive career course.\n\nBest,\nSales Team',
      createdById: salesUser._id
    });

    await EmailTemplate.create({
      name: 'Payment Reminder',
      subject: 'Invoice Alert: Pending Course Fee',
      body: 'Hello {{name}},\n\nThis is a friendly reminder that you have a pending fee of {{pendingAmount}} for the {{program}} program.\n\nSincerely,\nFinance Team',
      createdById: admin._id
    });

    console.log('✅ Email templates seeded.');

    // --- 3. Create Leads & Timelines ---
    const lead1 = await Lead.create({
      name: 'Rohan Sharma',
      email: 'rohan.sharma@gmail.com',
      phone: '9988776655',
      city: 'Delhi',
      college: 'Delhi Technological University',
      source: 'LinkedIn',
      interestedProgram: 'Full Stack Web Development',
      expectedBudget: 75000.00,
      notes: 'Final year college student. Very interested in Placement assistance.',
      status: 'Negotiation',
      priority: 'Hot',
      assignedTo: salesUser._id,
      opportunityId: 'OPP-RSH-101',
      expectedRevenue: 75000.00,
      expectedClosingDate: new Date('2026-06-15'),
      closingProbability: 80
    });

    await LeadTimeline.create({
      leadId: lead1._id,
      stage: 'New',
      note: 'Lead generated via LinkedIn campaign.',
      actorId: admin._id
    });
    await LeadTimeline.create({
      leadId: lead1._id,
      stage: 'Contacted',
      note: 'Called candidate. Candidate requested course curriculum and package details.',
      actorId: salesUser._id
    });
    await LeadTimeline.create({
      leadId: lead1._id,
      stage: 'Negotiation',
      note: 'Offered 10% early bird discount. Expecting confirmation by next week.',
      actorId: salesUser._id
    });

    const lead2 = await Lead.create({
      name: 'Pooja Hegde',
      email: 'pooja.hegde@yahoo.com',
      phone: '8877665544',
      city: 'Mumbai',
      college: 'VJTI Mumbai',
      source: 'Google Ads',
      interestedProgram: 'Artificial Intelligence & ML',
      expectedBudget: 120000.00,
      notes: 'Working professional (Associate Data Engineer). Looking to switch to AI role.',
      status: 'Interested',
      priority: 'Hot',
      assignedTo: salesUser._id,
      opportunityId: 'OPP-PHE-102',
      expectedRevenue: 120000.00,
      expectedClosingDate: new Date('2026-06-20'),
      closingProbability: 60
    });

    await LeadTimeline.create({
      leadId: lead2._id,
      stage: 'New',
      note: 'Lead captured through Contact Form submission.',
      actorId: admin._id
    });
    await LeadTimeline.create({
      leadId: lead2._id,
      stage: 'Interested',
      note: 'Scheduled demo session for June 10th.',
      actorId: salesUser._id
    });

    const lead3 = await Lead.create({
      name: 'Amit Patel',
      email: 'amit.patel@outlook.com',
      phone: '7766554433',
      city: 'Ahmedabad',
      college: 'Nirma University',
      source: 'Referral',
      interestedProgram: 'Data Analytics',
      expectedBudget: 50000.00,
      notes: 'Referred by alumni Rahul Patel. Moderate budget.',
      status: 'Contacted',
      priority: 'Warm',
      assignedTo: salesUser._id,
      opportunityId: 'OPP-APA-103',
      expectedRevenue: 50000.00,
      expectedClosingDate: new Date('2026-07-05'),
      closingProbability: 40
    });

    await LeadTimeline.create({
      leadId: lead3._id,
      stage: 'New',
      note: 'Lead created manually by admin.',
      actorId: admin._id
    });
    await LeadTimeline.create({
      leadId: lead3._id,
      stage: 'Contacted',
      note: 'Left a voicemail as candidate did not pick up call.',
      actorId: salesUser._id
    });

    console.log('✅ Leads and LeadTimelines seeded.');

    // --- 4. Create Follow-Ups ---
    // Overdue Follow-up
    await FollowUp.create({
      leadId: lead1._id,
      followUpDate: new Date(Date.now() - 24 * 60 * 60 * 1000 * 2), // 2 days ago
      type: 'Demo',
      notes: 'Review early bird price proposal.',
      status: 'Pending'
    });

    // Today's Follow-up
    await FollowUp.create({
      leadId: lead2._id,
      followUpDate: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
      type: 'Call',
      notes: 'Send video webinar credentials and verify callback.',
      status: 'Pending'
    });

    // Completed Follow-up
    await FollowUp.create({
      leadId: lead3._id,
      followUpDate: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
      type: 'WhatsApp',
      notes: 'WhatsApp syllabus link.',
      status: 'Completed'
    });

    console.log('✅ Lead follow-ups seeded.');

    // --- 5. Create Converted Customer & Payment Details ---
    const lead4 = await Lead.create({
      name: 'Sneha Reddy',
      email: 'sneha.reddy@gmail.com',
      phone: '9900112233',
      city: 'Bangalore',
      college: 'PES University',
      source: 'Website',
      interestedProgram: 'Full Stack Web Development',
      expectedBudget: 80000.00,
      status: 'Converted',
      priority: 'Hot',
      assignedTo: salesUser._id
    });

    const customer = await Customer.create({
      leadId: lead4._id,
      name: 'Sneha Reddy',
      email: 'sneha.reddy@gmail.com',
      phone: '9900112233',
      college: 'PES University',
      degree: 'B.Tech CSE',
      graduationYear: 2026,
      company: 'N/A',
      role: 'Student',
      programPurchased: 'Full Stack Web Development',
      enrollmentDate: new Date('2026-06-01'),
      batch: 'Batch-A-FSWD',
      duration: '6 Months',
      totalFees: 80000.00,
      amountPaid: 50000.00,
      pendingAmount: 30000.00,
      paymentStatus: 'Partially Paid',
      courseProgress: 15,
      completionStatus: 'In Progress'
    });

    await StudentPayment.create({
      customerId: customer._id,
      amountPaid: 50000.00,
      paymentDate: new Date(Date.now() - 24 * 60 * 60 * 1000 * 5),
      paymentMethod: 'UPI',
      notes: 'Initial registration payment.'
    });

    console.log('✅ Converted customer profiles and student ledger seeded.');

    // --- 6. Create Support Tickets & Timelines ---
    const ticket1 = await Ticket.create({
      ticketId: 'TKT-1001',
      customerId: customer._id,
      customerName: 'Sneha Reddy',
      issueType: 'Technical',
      description: 'LMS credentials are not working on the mobile app. Getting "User Not Configured" error.',
      priority: 'High',
      status: 'Assigned',
      assignedTo: supportUser._id
    });

    await TicketTimeline.create({
      ticketId: ticket1._id,
      status: 'Open',
      note: 'Ticket created by customer query.',
      actorId: supportUser._id
    });
    await TicketTimeline.create({
      ticketId: ticket1._id,
      status: 'Assigned',
      note: 'Assigned ticket to support engineer Sarah.',
      actorId: admin._id
    });

    const ticket2 = await Ticket.create({
      ticketId: 'TKT-1002',
      customerId: customer._id,
      customerName: 'Sneha Reddy',
      issueType: 'Finance',
      description: 'Request for fee receipt of amount 50000 INR paid via UPI transaction.',
      priority: 'Low',
      status: 'Resolved',
      assignedTo: supportUser._id,
      resolutionTime: 120, // 2 hours
      resolvedAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    });

    await TicketTimeline.create({
      ticketId: ticket2._id,
      status: 'Open',
      note: 'Ticket submitted.',
      actorId: admin._id
    });
    await TicketTimeline.create({
      ticketId: ticket2._id,
      status: 'Resolved',
      note: 'Receipt generated and emailed to candidate.',
      actorId: supportUser._id
    });

    console.log('✅ Tickets and TicketTimelines seeded.');

    // --- 7. Create B2B Organizations, Contacts, Opportunities & Programs ---
    const org = await Organization.create({
      name: 'TCS Academy',
      industry: 'IT Services',
      website: 'www.tcs.com',
      size: '10000+ employees',
      gstNumber: '29AAACT1234F1Z5',
      address: 'Whitefield Main Road',
      city: 'Bangalore',
      state: 'Karnataka',
      country: 'India',
      contractValue: 450000.00,
      invoiceNumber: 'INV-TCS-2026-01',
      gstAmount: 81000.00, // 18% GST
      dueDate: new Date('2026-07-01'),
      paymentStatus: 'Pending'
    });

    await OrganizationContact.create({
      organizationId: org._id,
      name: 'Anjali Menon',
      designation: 'L&D Director',
      department: 'Human Resources',
      email: 'anjali.menon@tcs.com',
      phone: '9880112233'
    });

    await OrganizationContact.create({
      organizationId: org._id,
      name: 'Vikas Roy',
      designation: 'VP Engineering',
      department: 'AI Delivery',
      email: 'vikas.roy@tcs.com',
      phone: '9880112234'
    });

    await CorporateOpportunity.create({
      organizationId: org._id,
      trainingRequirement: 'Generative AI upskilling for 50 Associate Software Engineers.',
      employeeCount: 50,
      expectedBudget: 500000.00,
      proposedRevenue: 450000.00,
      trainingType: 'Generative AI and LLMs',
      duration: '4 Weeks',
      proposalStatus: 'Approved'
    });

    await CorporateProgram.create({
      organizationId: org._id,
      programName: 'GenAI and Prompt Engineering Masterclass',
      startDate: new Date('2026-07-15'),
      endDate: new Date('2026-08-15'),
      assignedTrainer: 'Dr. John Doe',
      employeeCount: 50,
      deliveryMode: 'Hybrid'
    });

    console.log('✅ B2B Organizations and programs seeded.');

    // --- 8. Create Communications & Action Logs ---
    await Communication.create({
      senderId: salesUser._id,
      recipientEmail: 'rohan.sharma@gmail.com',
      recipientPhone: '9988776655',
      channel: 'Call',
      subject: 'Follow-up Call',
      notes: 'Candidate discussed placements. Wants to know course syllabus details and alumni contacts.',
      duration: 180,
      status: 'Answered',
      leadId: lead1._id
    });

    await Communication.create({
      senderId: salesUser._id,
      recipientEmail: 'pooja.hegde@yahoo.com',
      recipientPhone: '8877665544',
      channel: 'WhatsApp',
      subject: 'Syllabus Sharing',
      notes: 'Shared ML course catalog and video links.',
      status: 'Sent',
      leadId: lead2._id
    });

    await ActivityLog.create({
      userId: admin._id,
      action: 'System Seed',
      details: 'Database seeded successfully with operational mocks.',
      ipAddress: '127.0.0.1'
    });

    console.log('🌱 Database seeded successfully!');
    await mongoose.connection.close();
    console.log('🔌 Mongoose connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
};

seedDatabase();
