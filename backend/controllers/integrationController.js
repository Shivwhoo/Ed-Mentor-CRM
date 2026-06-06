import { Lead, Customer, Organization, OrganizationContact, CorporateOpportunity, LeadTimeline, ActivityLog } from '../models/index.js';

export const websiteLeadCapture = async (req, res) => {
  try {
    const { name, email, phone, source, interestedProgram, expectedBudget, notes, city, college } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and Email are required for lead capture' });
    }

    const lead = await Lead.create({
      name,
      email,
      phone,
      city,
      college,
      source: source || 'Website',
      interestedProgram,
      expectedBudget: expectedBudget || 0,
      notes: notes || 'Website lead submission',
      status: 'New',
      priority: 'Cold',
      opportunityId: `OPP-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      expectedRevenue: expectedBudget || 0,
      closingProbability: 10
    });

    await LeadTimeline.create({
      leadId: lead._id,
      stage: 'New',
      note: 'Captured automatically from landing page form.',
      actorId: null
    });

    res.status(201).json({
      success: true,
      message: 'Lead captured successfully in CRM',
      leadId: lead._id
    });
  } catch (error) {
    console.error('websiteLeadCapture error:', error);
    res.status(500).json({ success: false, message: 'Integration Error logging website lead' });
  }
};

export const studentRegister = async (req, res) => {
  try {
    const { email, programPurchased, totalFees, batch, duration, degree, graduationYear, college } = req.body;

    if (!email || !programPurchased) {
      return res.status(400).json({ success: false, message: 'Email and program details are required' });
    }

    // Check if there is an existing lead
    let lead = await Lead.findOne({ email: email.toLowerCase() });
    if (!lead) {
      // Create a dummy lead first
      lead = await Lead.create({
        name: email.split('@')[0],
        email: email.toLowerCase(),
        source: 'Website',
        interestedProgram: programPurchased,
        status: 'Converted',
        expectedBudget: totalFees || 0
      });
    } else {
      lead.status = 'Converted';
      await lead.save();
    }

    // Create Lead Timeline Log
    await LeadTimeline.create({
      leadId: lead._id,
      stage: 'Converted',
      note: 'Converted automatically via website check-out registration.',
      actorId: null
    });

    // Create Customer profile
    let customer = await Customer.findOne({ email: email.toLowerCase() });
    if (!customer) {
      customer = await Customer.create({
        leadId: lead._id,
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        college: college || lead.college || 'Unspecified',
        degree: degree || 'Unspecified',
        graduationYear: graduationYear || new Date().getFullYear(),
        company: lead.company || 'N/A',
        role: lead.designation || 'Student',
        programPurchased,
        batch: batch || 'Batch-A',
        duration: duration || '6 Months',
        totalFees: totalFees || lead.expectedBudget || 0,
        amountPaid: totalFees || 0,
        pendingAmount: 0,
        paymentStatus: 'Paid',
        courseProgress: 0,
        completionStatus: 'Not Started'
      });

      await ActivityLog.create({
        action: 'Website Registration Integration',
        details: `Auto-registered customer ${customer.name} for program ${programPurchased}`,
        ipAddress: req.ip
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student account created and synced in CRM',
      customerId: customer._id
    });
  } catch (error) {
    console.error('studentRegister error:', error);
    res.status(500).json({ success: false, message: 'Integration Error syncing student checkout' });
  }
};

export const corporateInquiry = async (req, res) => {
  try {
    const { organizationName, industry, website, gstNumber, contactName, contactEmail, contactPhone, designation, department, trainingRequirement, employeeCount, expectedBudget } = req.body;

    if (!organizationName || !contactName || !contactEmail) {
      return res.status(400).json({ success: false, message: 'Missing organizationName, contactName or contactEmail' });
    }

    // 1. Create Organization
    const org = await Organization.create({
      name: organizationName,
      industry,
      website,
      gstNumber,
      paymentStatus: 'Pending',
      contractValue: expectedBudget || 0
    });

    // 2. Create Organization Contact
    const contact = await OrganizationContact.create({
      organizationId: org._id,
      name: contactName,
      designation: designation || 'Corporate Representative',
      department: department || 'Learning & Development',
      email: contactEmail.toLowerCase(),
      phone: contactPhone
    });

    // 3. Create Corporate Opportunity
    const opp = await CorporateOpportunity.create({
      organizationId: org._id,
      trainingRequirement: trainingRequirement || 'Corporate upskilling program inquiry',
      employeeCount: employeeCount || 10,
      expectedBudget: expectedBudget || 0,
      proposedRevenue: expectedBudget || 0,
      proposalStatus: 'Draft'
    });

    res.status(201).json({
      success: true,
      message: 'B2B Corporate inquiry records mapped successfully',
      data: {
        organizationId: org._id,
        contactId: contact._id,
        opportunityId: opp._id
      }
    });
  } catch (error) {
    console.error('corporateInquiry error:', error);
    res.status(500).json({ success: false, message: 'Integration Error logging corporate inquiry' });
  }
};

export const lmsSyncWebhook = async (req, res) => {
  try {
    const { email, courseProgress, completionStatus } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Student Email is required' });
    }

    const customer = await Customer.findOne({ email: email.toLowerCase() });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'LMS Sync Warning: Converted Student profile not found for email' });
    }

    if (courseProgress !== undefined) customer.courseProgress = courseProgress;
    if (completionStatus) customer.completionStatus = completionStatus;

    await customer.save();

    res.status(200).json({
      success: true,
      message: `LMS progress metrics updated. Progress: ${customer.courseProgress}% - Status: ${customer.completionStatus}`
    });
  } catch (error) {
    console.error('lmsSyncWebhook error:', error);
    res.status(500).json({ success: false, message: 'Integration Error updating LMS status' });
  }
};
