import { Lead, LeadTimeline, FollowUp, Customer, User, ActivityLog, Notification } from '../models/index.js';
import { crmEmitter } from '../utils/emitter.js';

// Get leads based on user role
export const getLeads = async (req, res) => {
  try {
    let leads;
    if (req.user.role === 'sales') {
      leads = await Lead.find({ assignedTo: req.user._id })
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 });
    } else {
      leads = await Lead.find()
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 });
    }

    // Format response to include salesperson for frontend compatibility
    const formatted = leads.map(l => {
      const obj = l.toObject();
      return {
        ...obj,
        id: obj._id,
        salesperson: obj.assignedTo
      };
    });

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getLeads error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving leads' });
  }
};

export const createLead = async (req, res) => {
  try {
    const {
      name, email, phone, city, college, company, designation,
      source, interestedProgram, expectedBudget, notes, status, priority,
      assignedTo, expectedRevenue, expectedClosingDate, closingProbability
    } = req.body;

    const lead = await Lead.create({
      name,
      email,
      phone,
      city,
      college,
      company,
      designation,
      source: source || 'Manual Entry',
      interestedProgram,
      expectedBudget: expectedBudget || 0,
      notes,
      status: status || 'New',
      priority: priority || 'Cold',
      assignedTo: assignedTo || req.user._id,
      opportunityId: `OPP-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      expectedRevenue: expectedRevenue || expectedBudget || 0,
      expectedClosingDate,
      closingProbability: closingProbability || 10
    });

    // Create Initial Timeline Entry
    await LeadTimeline.create({
      leadId: lead._id,
      stage: 'New',
      note: 'Lead captured/created.',
      actorId: req.user._id
    });

    // Send notification to assignee
    if (assignedTo && String(assignedTo) !== String(req.user._id)) {
      await Notification.create({
        userId: assignedTo,
        title: 'New Lead Assigned',
        message: `You have been assigned a new lead: ${lead.name}`,
        type: 'Success'
      });
    }

    res.status(201).json({ success: true, data: lead });
  } catch (error) {
    console.error('createLead error:', error);
    res.status(500).json({ success: false, message: 'Server error creating lead' });
  }
};

export const updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const previousStatus = lead.status;
    const previousAssignee = lead.assignedTo;

    // Apply updates
    Object.assign(lead, updates);
    await lead.save();

    // If status changed, create timeline entry
    if (updates.status && updates.status !== previousStatus) {
      await LeadTimeline.create({
        leadId: lead._id,
        stage: updates.status,
        note: updates.lostReason ? `Lost Reason: ${updates.lostReason}` : `Stage updated from ${previousStatus} to ${updates.status}`,
        actorId: req.user._id
      });

      // Handle Customer Conversion
      if (updates.status === 'Converted') {
        const customerExists = await Customer.findOne({ email: lead.email });
        if (!customerExists) {
          const totalFees = lead.expectedRevenue || lead.expectedBudget || 0;
          await Customer.create({
            leadId: lead._id,
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            college: lead.college,
            degree: 'Unspecified',
            graduationYear: new Date().getFullYear(),
            company: lead.company || 'N/A',
            role: lead.designation || 'Student',
            programPurchased: lead.interestedProgram || 'Unspecified Program',
            batch: 'Unassigned Batch',
            totalFees,
            amountPaid: 0,
            pendingAmount: totalFees,
            paymentStatus: 'Pending',
            courseProgress: 0,
            completionStatus: 'Not Started'
          });

          await ActivityLog.create({
            userId: req.user._id,
            action: 'Lead Conversion',
            details: `Converted lead ${lead.name} to Student Customer`,
            ipAddress: req.ip
          });
        }
      }
    }

    // Assignee changed
    if (updates.assignedTo && String(updates.assignedTo) !== String(previousAssignee)) {
      await Notification.create({
        userId: updates.assignedTo,
        title: 'Lead Reassigned',
        message: `Lead ${lead.name} has been assigned to you.`,
        type: 'Info'
      });

      await LeadTimeline.create({
        leadId: lead._id,
        stage: lead.status,
        note: `Lead reassigned to user ID ${updates.assignedTo}`,
        actorId: req.user._id
      });
    }

    res.status(200).json({ success: true, data: lead });
  } catch (error) {
    console.error('updateLead error:', error);
    res.status(500).json({ success: false, message: 'Server error updating lead' });
  }
};

export const bulkAssignLeads = async (req, res) => {
  try {
    const { leadIds, userId } = req.body;

    if (!leadIds || !Array.isArray(leadIds) || !userId) {
      return res.status(400).json({ success: false, message: 'Missing leadIds array or userId' });
    }

    await Lead.updateMany(
      { _id: { $in: leadIds } },
      { assignedTo: userId }
    );

    // Notify assignee
    await Notification.create({
      userId,
      title: 'Bulk Leads Assigned',
      message: `You have been bulk-assigned ${leadIds.length} leads.`,
      type: 'Info'
    });

    crmEmitter.emit('update', { type: 'LEADS' });

    res.status(200).json({ success: true, message: `Successfully reassigned ${leadIds.length} leads` });
  } catch (error) {
    console.error('bulkAssignLeads error:', error);
    res.status(500).json({ success: false, message: 'Server error in bulk lead assignment' });
  }
};

export const getLeadTimeline = async (req, res) => {
  try {
    const { id } = req.params;
    const timeline = await LeadTimeline.find({ leadId: id })
      .populate('actorId', 'name role')
      .sort({ createdAt: -1 });

    // Format for frontend
    const formatted = timeline.map(t => {
      const obj = t.toObject();
      return {
        ...obj,
        actor: obj.actorId
      };
    });

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getLeadTimeline error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving lead timeline' });
  }
};

// --- FOLLOW-UPS ---
export const getFollowUps = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'sales') {
      const assignedLeads = await Lead.find({ assignedTo: req.user._id }).select('_id');
      const leadIds = assignedLeads.map(l => l._id);
      query.leadId = { $in: leadIds };
    }

    const followUps = await FollowUp.find(query)
      .populate('leadId', 'name email phone')
      .sort({ followUpDate: 1 });

    const formatted = followUps.map(f => {
      const obj = f.toObject({ virtuals: true });
      return {
        ...obj,
        id: obj._id,
        lead: obj.leadId
      };
    });

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getFollowUps error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching follow-ups' });
  }
};

export const createFollowUp = async (req, res) => {
  try {
    const { leadId, followUpDate, type, notes } = req.body;

    const followUp = await FollowUp.create({
      leadId,
      followUpDate,
      type,
      notes,
      status: 'Pending'
    });

    res.status(201).json({ success: true, data: followUp });
  } catch (error) {
    console.error('createFollowUp error:', error);
    res.status(500).json({ success: false, message: 'Server error scheduling follow-up' });
  }
};

export const updateFollowUpStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const followUp = await FollowUp.findById(id);
    if (!followUp) {
      return res.status(404).json({ success: false, message: 'Follow-up not found' });
    }

    followUp.status = status;
    await followUp.save();

    res.status(200).json({ success: true, data: followUp });
  } catch (error) {
    console.error('updateFollowUpStatus error:', error);
    res.status(500).json({ success: false, message: 'Server error updating follow-up' });
  }
};
