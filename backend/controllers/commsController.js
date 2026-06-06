import { Communication, EmailTemplate, Campaign, Lead, Customer, OrganizationContact, User } from '../models/index.js';

export const getCommsLogs = async (req, res) => {
  try {
    const logs = await Communication.find()
      .populate('senderId', 'name role')
      .populate('leadId', 'name email')
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 });

    const formatted = logs.map(l => {
      const obj = l.toObject();
      return {
        ...obj,
        id: obj._id,
        sender: obj.senderId,
        lead: obj.leadId,
        customer: obj.customerId
      };
    });

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getCommsLogs error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving logs' });
  }
};

export const createCommLog = async (req, res) => {
  try {
    const { leadId, customerId, organizationId, opportunityId, channel, subject, notes, duration, recipientEmail, recipientPhone, status } = req.body;

    const log = await Communication.create({
      senderId: req.user._id,
      recipientEmail,
      recipientPhone,
      channel,
      subject,
      notes,
      duration,
      status: status || 'Completed',
      leadId: leadId || null,
      customerId: customerId || null,
      organizationId: organizationId || null,
      opportunityId: opportunityId || null
    });

    const formatted = log.toObject();
    formatted.id = formatted._id;

    res.status(201).json({ success: true, data: formatted });
  } catch (error) {
    console.error('createCommLog error:', error);
    res.status(500).json({ success: false, message: 'Server error logging communication' });
  }
};

// --- EMAIL TEMPLATES ---
export const getTemplates = async (req, res) => {
  try {
    const templates = await EmailTemplate.find().sort({ createdAt: -1 });
    const formatted = templates.map(t => {
      const obj = t.toObject();
      return { ...obj, id: obj._id };
    });
    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getTemplates error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching templates' });
  }
};

export const createTemplate = async (req, res) => {
  try {
    const { name, subject, body } = req.body;

    const template = await EmailTemplate.create({
      name,
      subject,
      body,
      createdById: req.user._id
    });

    const formatted = template.toObject();
    formatted.id = formatted._id;

    res.status(201).json({ success: true, data: formatted });
  } catch (error) {
    console.error('createTemplate error:', error);
    res.status(500).json({ success: false, message: 'Server error creating email template' });
  }
};

// --- CAMPAIGNS ---
export const getCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find().sort({ createdAt: -1 });
    const formatted = campaigns.map(c => {
      const obj = c.toObject();
      return { ...obj, id: obj._id };
    });
    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getCampaigns error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching campaigns' });
  }
};

export const dispatchCampaign = async (req, res) => {
  try {
    const { campaignName, templateId, filterType, filterValue } = req.body;

    const template = await EmailTemplate.findById(templateId);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Email Template not found' });
    }

    let recipients = [];

    if (filterType === 'batch') {
      const customers = await Customer.find({ batch: filterValue });
      recipients = customers.map(c => ({ email: c.email, name: c.name, customerId: c._id }));
    } else if (filterType === 'program') {
      const customers = await Customer.find({ programPurchased: filterValue });
      recipients = customers.map(c => ({ email: c.email, name: c.name, customerId: c._id }));
    } else if (filterType === 'leadStatus') {
      const leads = await Lead.find({ status: filterValue });
      recipients = leads.map(l => ({ email: l.email, name: l.name, leadId: l._id }));
    } else if (filterType === 'organization') {
      const contacts = await OrganizationContact.find({ organizationId: filterValue });
      recipients = contacts.map(c => ({ email: c.email, name: c.name, organizationId: c.organizationId }));
    } else {
      const leads = await Lead.find();
      recipients = leads.map(l => ({ email: l.email, name: l.name, leadId: l._id }));
    }

    const recipientCount = recipients.length;
    if (recipientCount === 0) {
      return res.status(400).json({ success: false, message: 'No recipients match the specified filters' });
    }

    // Simulate campaign statistics
    const sentCount = recipientCount;
    const deliveredCount = Math.round(sentCount * 0.98);
    const openedCount = Math.round(deliveredCount * 0.45);
    const clickedCount = Math.round(openedCount * 0.28);
    const bouncedCount = Math.round(sentCount * 0.01);
    const failedCount = sentCount - deliveredCount - bouncedCount;

    const campaign = await Campaign.create({
      name: campaignName,
      subject: template.subject,
      sentBy: req.user._id,
      templateId,
      filterCriteria: JSON.stringify({ filterType, filterValue }),
      sentCount,
      deliveredCount,
      openedCount,
      clickedCount,
      failedCount,
      bouncedCount
    });

    for (const r of recipients) {
      let notes = template.body
        .replace(/{{name}}/g, r.name)
        .replace(/{{program}}/g, filterValue || 'EdMentor Career Course');

      await Communication.create({
        senderId: req.user._id,
        recipientEmail: r.email,
        channel: 'Email',
        subject: template.subject,
        notes,
        status: 'Sent',
        leadId: r.leadId || null,
        customerId: r.customerId || null,
        organizationId: r.organizationId || null
      });

      console.log(`✉️ MOCK EMAIL CAMPAIGN [${campaignName}] -> Sent to ${r.email}`);
    }

    const formatted = campaign.toObject();
    formatted.id = formatted._id;

    res.status(201).json({
      success: true,
      message: `Campaign dispatched to ${recipientCount} recipients.`,
      data: formatted
    });
  } catch (error) {
    console.error('dispatchCampaign error:', error);
    res.status(500).json({ success: false, message: 'Server error sending campaign' });
  }
};
