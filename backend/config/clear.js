import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from './db.js';
import {
  User, Lead, LeadTimeline, Customer, StudentPayment,
  Organization, OrganizationContact, CorporateOpportunity,
  CorporateProgram, Ticket, TicketTimeline, FollowUp,
  Communication, EmailTemplate, ActivityLog, Notification, Campaign
} from '../models/index.js';

dotenv.config();

const clearDatabase = async () => {
  try {
    console.log('🌱 Starting database connection to clear seeds...');
    await connectDB();
    console.log('📡 Connected to MongoDB Atlas.');

    console.log('🧹 Purging all CRM and mock data collections...');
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
    await Campaign.deleteMany({});
    await User.deleteMany({});
    console.log('✅ CRM data collections purged.');

    // Recreate clean default system users so the CRM is still functional and testable
    console.log('👤 Creating default clean workspace users...');
    const salt = await bcrypt.genSalt(10);
    const adminHash = await bcrypt.hash('AdminPassword123!', salt);
    const salesHash = await bcrypt.hash('SalesPassword123!', salt);
    const supportHash = await bcrypt.hash('SupportPassword123!', salt);

    await User.create({
      name: 'System Admin',
      email: 'admin@edmentor.com',
      passwordHash: adminHash,
      role: 'admin',
      phone: '9876543210',
      department: 'Operations',
      employeeId: 'EM-ADM-01',
      status: 'active'
    });

    await User.create({
      name: 'Alex Mercer (Sales)',
      email: 'sales@edmentor.com',
      passwordHash: salesHash,
      role: 'sales',
      phone: '9876543211',
      department: 'Sales',
      employeeId: 'EM-SAL-01',
      status: 'active'
    });

    await User.create({
      name: 'Sarah Connor (Support)',
      email: 'support@edmentor.com',
      passwordHash: supportHash,
      role: 'support',
      phone: '9876543212',
      department: 'Customer Success',
      employeeId: 'EM-SUP-01',
      status: 'active'
    });

    console.log('✅ Default clean users (admin, sales, support) created.');
    console.log('🧹 Database seeds successfully cleared!');

    await mongoose.connection.close();
    console.log('🔌 Mongoose connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Clearance failed:', error);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
};

clearDatabase();
