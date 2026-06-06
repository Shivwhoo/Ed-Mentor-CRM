import { Organization, OrganizationContact, CorporateOpportunity, CorporateProgram } from '../models/index.js';

// --- ORGANIZATIONS ---
export const getOrganizations = async (req, res) => {
  try {
    const orgs = await Organization.find().sort({ createdAt: -1 });
    const formatted = orgs.map(o => {
      const obj = o.toObject();
      return { ...obj, id: obj._id };
    });
    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getOrganizations error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching B2B client organizations' });
  }
};

export const createOrganization = async (req, res) => {
  try {
    const { name, industry, website, size, gstNumber, address, city, state, country, contractValue, invoiceNumber, gstAmount, dueDate, paymentStatus } = req.body;

    const org = await Organization.create({
      name, industry, website, size, gstNumber, address, city, state, country,
      contractValue: contractValue || 0,
      invoiceNumber,
      gstAmount: gstAmount || 0,
      dueDate,
      paymentStatus: paymentStatus || 'Pending'
    });

    const formatted = org.toObject();
    formatted.id = formatted._id;

    res.status(201).json({ success: true, data: formatted });
  } catch (error) {
    console.error('createOrganization error:', error);
    res.status(500).json({ success: false, message: 'Server error creating organization' });
  }
};

export const updateOrganization = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const org = await Organization.findById(id);
    if (!org) {
      return res.status(404).json({ success: false, message: 'Organization not found' });
    }

    Object.assign(org, updates);
    await org.save();

    const formatted = org.toObject();
    formatted.id = formatted._id;

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('updateOrganization error:', error);
    res.status(500).json({ success: false, message: 'Server error updating organization' });
  }
};

// --- CONTACTS ---
export const getOrgContacts = async (req, res) => {
  try {
    const { orgId } = req.params;
    const contacts = await OrganizationContact.find({ organizationId: orgId });
    const formatted = contacts.map(c => {
      const obj = c.toObject();
      return { ...obj, id: obj._id };
    });
    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getOrgContacts error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving contacts' });
  }
};

export const createOrgContact = async (req, res) => {
  try {
    const { orgId } = req.params;
    const { name, designation, department, email, phone } = req.body;

    const contact = await OrganizationContact.create({
      organizationId: orgId,
      name, designation, department, email, phone
    });

    const formatted = contact.toObject();
    formatted.id = formatted._id;

    res.status(201).json({ success: true, data: formatted });
  } catch (error) {
    console.error('createOrgContact error:', error);
    res.status(500).json({ success: false, message: 'Server error adding corporate contact' });
  }
};

// --- OPPORTUNITIES ---
export const getOrgOpportunities = async (req, res) => {
  try {
    const { orgId } = req.params;
    const opps = await CorporateOpportunity.find({ organizationId: orgId });
    const formatted = opps.map(o => {
      const obj = o.toObject();
      return { ...obj, id: obj._id };
    });
    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getOrgOpportunities error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching corporate opportunities' });
  }
};

export const createOrgOpportunity = async (req, res) => {
  try {
    const { orgId } = req.params;
    const { trainingRequirement, employeeCount, expectedBudget, proposedRevenue, trainingType, duration, proposalStatus } = req.body;

    const opp = await CorporateOpportunity.create({
      organizationId: orgId,
      trainingRequirement, employeeCount, expectedBudget, proposedRevenue, trainingType, duration,
      proposalStatus: proposalStatus || 'Draft'
    });

    const formatted = opp.toObject();
    formatted.id = formatted._id;

    res.status(201).json({ success: true, data: formatted });
  } catch (error) {
    console.error('createOrgOpportunity error:', error);
    res.status(500).json({ success: false, message: 'Server error adding corporate opportunity' });
  }
};

// --- PROGRAMS ---
export const getOrgPrograms = async (req, res) => {
  try {
    const { orgId } = req.params;
    const programs = await CorporateProgram.find({ organizationId: orgId });
    const formatted = programs.map(p => {
      const obj = p.toObject();
      return { ...obj, id: obj._id };
    });
    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getOrgPrograms error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving corporate programs' });
  }
};

export const createOrgProgram = async (req, res) => {
  try {
    const { orgId } = req.params;
    const { programName, startDate, endDate, assignedTrainer, employeeCount, deliveryMode } = req.body;

    const program = await CorporateProgram.create({
      organizationId: orgId,
      programName, startDate, endDate, assignedTrainer, employeeCount,
      deliveryMode: deliveryMode || 'Online'
    });

    const formatted = program.toObject();
    formatted.id = formatted._id;

    res.status(201).json({ success: true, data: formatted });
  } catch (error) {
    console.error('createOrgProgram error:', error);
    res.status(500).json({ success: false, message: 'Server error adding corporate program' });
  }
};
