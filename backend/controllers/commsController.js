import { Communication, EmailTemplate, Campaign, Lead, Customer, OrganizationContact, User } from '../models/index.js';
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const interpolatePlaceholders = (text, data) => {
  if (!text) return '';
  return text
    .replace(/{{name}}/g, data.name || '')
    .replace(/{{student_name}}/g, data.name || '')
    .replace(/{{email}}/g, data.email || '')
    .replace(/{{student_email}}/g, data.email || '')
    .replace(/{{program}}/g, data.program || '')
    .replace(/{{batch}}/g, data.batch || '')
    .replace(/{{total_fees}}/g, data.totalFees !== undefined ? `₹${Number(data.totalFees).toLocaleString()}` : '')
    .replace(/{{amount_paid}}/g, data.amountPaid !== undefined ? `₹${Number(data.amountPaid).toLocaleString()}` : '')
    .replace(/{{pending_amount}}/g, data.pendingAmount !== undefined ? `₹${Number(data.pendingAmount).toLocaleString()}` : '')
    .replace(/{{sender_name}}/g, data.senderName || 'EdMentor Admin');
};

const wrapEmailInLayout = (subject, bodyText, layout = 'professional') => {
  const content = (bodyText.includes('<p>') || bodyText.includes('</div>') || bodyText.includes('<br'))
    ? bodyText
    : bodyText.split('\n').map(line => `<p style="margin:0 0 14px 0;line-height:1.7;">${line || '&nbsp;'}</p>`).join('');

  const year = new Date().getFullYear();

  // ── 1. PLAIN ──────────────────────────────────────────────────────────────
  if (layout === 'plain') {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;padding:40px 20px;background:#f9fafb;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <div style="max-width:580px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:4px;padding:40px;">
    <div style="border-bottom:2px solid #111827;padding-bottom:16px;margin-bottom:28px;">
      <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#6b7280;">EdMentor Career Programs</p>
      <h1 style="margin:8px 0 0;font-size:20px;font-weight:700;color:#111827;line-height:1.3;">${subject}</h1>
    </div>
    <div style="font-size:15px;color:#374151;line-height:1.7;">${content}</div>
    <div style="margin-top:36px;padding-top:20px;border-top:1px solid #e5e7eb;font-size:11px;color:#9ca3af;">
      <p style="margin:0;">© ${year} EdMentor Inc. &nbsp;·&nbsp; All rights reserved.</p>
    </div>
  </div>
</body></html>`;
  }

  // ── 2. PROFESSIONAL ───────────────────────────────────────────────────────
  if (layout === 'professional') {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#eef2f7;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f7;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <!-- Header -->
        <tr><td style="background:linear-gradient(135deg,#1d4ed8 0%,#2563eb 50%,#0ea5e9 100%);border-radius:12px 12px 0 0;padding:36px 40px 32px;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td>
                <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:rgba(255,255,255,0.65);">EdMentor</p>
                <h1 style="margin:6px 0 0;font-size:26px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">Career Hub</h1>
              </td>
              <td align="right">
                <div style="width:44px;height:44px;background:rgba(255,255,255,0.15);border-radius:10px;display:inline-block;line-height:44px;text-align:center;font-size:22px;">🎓</div>
              </td>
            </tr>
          </table>
        </td></tr>
        <!-- Subject band -->
        <tr><td style="background:#1e3a8a;padding:14px 40px;">
          <p style="margin:0;font-size:13px;font-weight:600;color:rgba(255,255,255,0.85);letter-spacing:0.2px;">Subject: ${subject}</p>
        </td></tr>
        <!-- Body -->
        <tr><td style="background:#ffffff;padding:40px;font-size:15px;color:#334155;line-height:1.7;border-left:1px solid #e2e8f0;border-right:1px solid #e2e8f0;">
          ${content}
        </td></tr>
        <!-- Footer -->
        <tr><td style="background:#f8fafc;border:1px solid #e2e8f0;border-top:3px solid #2563eb;border-radius:0 0 12px 12px;padding:24px 40px;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td><p style="margin:0;font-size:12px;color:#64748b;">You are receiving this as part of your enrollment at <strong>EdMentor Career Programs</strong>.</p></td>
              <td align="right"><p style="margin:0;font-size:11px;color:#94a3b8;">© ${year} EdMentor Inc.</p></td>
            </tr>
          </table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  }

  // ── 3. ACADEMIC ───────────────────────────────────────────────────────────
  if (layout === 'academic') {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&display=swap');</style>
</head>
<body style="margin:0;padding:0;background:#1c1917;font-family:Georgia,'Times New Roman',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#1c1917;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <!-- Top gold strip -->
        <tr><td style="height:6px;background:linear-gradient(90deg,#b45309,#f59e0b,#fcd34d,#f59e0b,#b45309);border-radius:8px 8px 0 0;"></td></tr>
        <!-- Header -->
        <tr><td style="background:#1c1917;padding:32px 40px 28px;text-align:center;border-left:1px solid #44403c;border-right:1px solid #44403c;">
          <p style="margin:0;font-size:10px;letter-spacing:4px;text-transform:uppercase;color:#a8a29e;font-family:sans-serif;font-weight:600;">Official Academic Communication</p>
          <h1 style="margin:10px 0 0;font-size:28px;font-weight:700;color:#fbbf24;letter-spacing:1px;font-family:Georgia,serif;">EDMENTOR ACADEMY</h1>
          <div style="width:60px;height:2px;background:#f59e0b;margin:14px auto 0;"></div>
        </td></tr>
        <!-- Subject area -->
        <tr><td style="background:#292524;padding:18px 40px;border-left:1px solid #44403c;border-right:1px solid #44403c;border-bottom:1px solid #44403c;">
          <p style="margin:0;font-size:13px;color:#d6d3d1;font-family:sans-serif;font-weight:500;">Re: <em style="color:#fcd34d;">${subject}</em></p>
        </td></tr>
        <!-- Body -->
        <tr><td style="background:#fafaf9;padding:40px;font-size:15px;color:#292524;line-height:1.8;border-left:1px solid #e7e5e4;border-right:1px solid #e7e5e4;">
          ${content}
        </td></tr>
        <!-- Bottom gold strip -->
        <tr><td style="height:4px;background:linear-gradient(90deg,#b45309,#f59e0b,#fcd34d,#f59e0b,#b45309);"></td></tr>
        <!-- Footer -->
        <tr><td style="background:#f5f5f4;padding:20px 40px;border:1px solid #e7e5e4;border-top:none;border-radius:0 0 8px 8px;text-align:center;">
          <p style="margin:0;font-size:11px;color:#78716c;font-style:italic;">This is a formal academic notification from EdMentor Academy. Please do not reply directly.</p>
          <p style="margin:6px 0 0;font-size:11px;color:#a8a29e;">© ${year} EdMentor Academy &nbsp;·&nbsp; All rights reserved.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  }

  // ── 4. MODERN ─────────────────────────────────────────────────────────────
  if (layout === 'modern') {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#f5f3ff;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ff;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <!-- Header gradient -->
        <tr><td style="background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 40%,#a855f7 80%,#ec4899 100%);border-radius:16px 16px 0 0;padding:40px 40px 0;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td>
                <span style="display:inline-block;background:rgba(255,255,255,0.2);border-radius:20px;padding:4px 14px;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,0.9);">EdMentor</span>
                <h1 style="margin:14px 0 0;font-size:30px;font-weight:800;color:#ffffff;letter-spacing:-1px;line-height:1.2;">${subject}</h1>
              </td>
            </tr>
          </table>
          <!-- Wave spacer -->
          <div style="height:24px;"></div>
        </td></tr>
        <!-- Swoosh divider -->
        <tr><td style="background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 40%,#a855f7 80%,#ec4899 100%);line-height:0;">
          <svg viewBox="0 0 600 40" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;">
            <path d="M0,0 Q300,40 600,0 L600,40 L0,40 Z" fill="#ffffff"/>
          </svg>
        </td></tr>
        <!-- Body -->
        <tr><td style="background:#ffffff;padding:36px 40px 40px;font-size:15px;color:#1e1b4b;line-height:1.8;">
          ${content}
        </td></tr>
        <!-- CTA Footer -->
        <tr><td style="background:#ffffff;padding:0 40px 40px;">
          <div style="height:1px;background:linear-gradient(90deg,transparent,#e0e7ff,transparent);margin-bottom:24px;"></div>
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td>
                <p style="margin:0;font-size:12px;color:#6d28d9;font-weight:600;">EdMentor Career Programs</p>
                <p style="margin:3px 0 0;font-size:11px;color:#a0aec0;">© ${year} EdMentor Inc. All rights reserved.</p>
              </td>
              <td align="right">
                <span style="display:inline-block;width:32px;height:32px;background:linear-gradient(135deg,#4f46e5,#a855f7);border-radius:50%;text-align:center;line-height:32px;font-size:16px;">🚀</span>
              </td>
            </tr>
          </table>
        </td></tr>
        <tr><td style="height:6px;background:linear-gradient(90deg,#4f46e5,#7c3aed,#a855f7,#ec4899);border-radius:0 0 16px 16px;"></td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  }

  // ── 5. DARK LUXURY ────────────────────────────────────────────────────────
  if (layout === 'dark') {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#09090b;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#09090b;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <!-- Top accent line -->
        <tr><td style="height:3px;background:linear-gradient(90deg,#06b6d4,#3b82f6,#06b6d4);border-radius:3px 3px 0 0;"></td></tr>
        <!-- Header -->
        <tr><td style="background:#18181b;padding:36px 40px;border-left:1px solid #27272a;border-right:1px solid #27272a;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td>
                <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#06b6d4;">EdMentor Career Programs</p>
                <h1 style="margin:8px 0 0;font-size:24px;font-weight:700;color:#f4f4f5;letter-spacing:-0.3px;line-height:1.3;">${subject}</h1>
              </td>
              <td align="right" style="vertical-align:top;">
                <div style="width:40px;height:40px;background:linear-gradient(135deg,#0e7490,#06b6d4);border-radius:10px;text-align:center;line-height:40px;font-size:20px;">✦</div>
              </td>
            </tr>
          </table>
        </td></tr>
        <!-- Separator -->
        <tr><td style="background:#27272a;height:1px;"></td></tr>
        <!-- Body -->
        <tr><td style="background:#1c1c1e;padding:40px;font-size:15px;color:#d4d4d8;line-height:1.8;border-left:1px solid #27272a;border-right:1px solid #27272a;">
          ${content}
        </td></tr>
        <!-- Footer -->
        <tr><td style="background:#18181b;padding:24px 40px;border:1px solid #27272a;border-top:none;border-radius:0 0 8px 8px;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td><p style="margin:0;font-size:11px;color:#52525b;">You are receiving this email as part of your EdMentor program enrollment.</p></td>
              <td align="right"><p style="margin:0;font-size:11px;color:#06b6d4;font-weight:600;">© ${year}</p></td>
            </tr>
          </table>
        </td></tr>
        <!-- Bottom accent -->
        <tr><td style="height:3px;background:linear-gradient(90deg,#06b6d4,#3b82f6,#06b6d4);border-radius:0 0 3px 3px;"></td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  }

  // ── 6. WARM CORPORATE ─────────────────────────────────────────────────────
  if (layout === 'warm') {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#fffbeb;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#fffbeb;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <!-- Header -->
        <tr><td style="background:linear-gradient(135deg,#d97706 0%,#f59e0b 60%,#fbbf24 100%);border-radius:16px 16px 0 0;padding:36px 40px;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td>
                <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:rgba(120,53,15,0.8);">EdMentor Career Programs</p>
                <h1 style="margin:8px 0 0;font-size:26px;font-weight:800;color:#451a03;letter-spacing:-0.5px;">Career Hub</h1>
              </td>
              <td align="right">
                <span style="font-size:36px;">🌟</span>
              </td>
            </tr>
          </table>
        </td></tr>
        <!-- Subject ribbon -->
        <tr><td style="background:#92400e;padding:12px 40px;">
          <p style="margin:0;font-size:13px;font-weight:600;color:#fef3c7;">Subject: ${subject}</p>
        </td></tr>
        <!-- Body -->
        <tr><td style="background:#ffffff;padding:40px;font-size:15px;color:#1c1917;line-height:1.8;border-left:1px solid #fed7aa;border-right:1px solid #fed7aa;">
          ${content}
        </td></tr>
        <!-- Footer -->
        <tr><td style="background:#fef3c7;border:1px solid #fde68a;border-top:3px solid #f59e0b;border-radius:0 0 16px 16px;padding:24px 40px;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td><p style="margin:0;font-size:12px;color:#92400e;">This email was sent as part of your <strong>EdMentor</strong> career program journey.</p></td>
              <td align="right"><p style="margin:0;font-size:11px;color:#b45309;">© ${year}</p></td>
            </tr>
          </table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  }

  // Fallback to professional
  return wrapEmailInLayout(subject, bodyText, 'professional');
};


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
    const { leadId, customerId, organizationId, opportunityId, channel, subject, notes, duration, recipientEmail, recipientPhone, status, sendActualEmail } = req.body;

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

    if (sendActualEmail && channel === 'Email') {
      if (resend) {
        try {
          const htmlContent = wrapEmailInLayout(subject, notes, 'professional');
          await resend.emails.send({
            from: 'EdMentor CRM <onboarding@resend.dev>',
            to: recipientEmail,
            subject,
            html: htmlContent
          });
          console.log(`✉️ Direct email sent via Resend to ${recipientEmail}`);
          log.status = 'Sent';
          await log.save();
        } catch (sendErr) {
          console.error(`Failed to send direct email via Resend: ${sendErr.message}`);
          log.status = 'Failed';
          await log.save();
        }
      } else {
        console.warn(`⚠️ Direct email logged, but Resend API key is not configured.`);
        log.status = 'Sent (Simulated)';
        await log.save();
      }
    }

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
    const { name, subject, body, layout } = req.body;

    const template = await EmailTemplate.create({
      name,
      subject,
      body,
      layout: layout || 'professional',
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
      recipients = customers.map(c => ({
        email: c.email,
        name: c.name,
        customerId: c._id,
        program: c.programPurchased,
        batch: c.batch,
        totalFees: c.totalFees,
        amountPaid: c.amountPaid,
        pendingAmount: c.pendingAmount
      }));
    } else if (filterType === 'program') {
      const customers = await Customer.find({ programPurchased: filterValue });
      recipients = customers.map(c => ({
        email: c.email,
        name: c.name,
        customerId: c._id,
        program: c.programPurchased,
        batch: c.batch,
        totalFees: c.totalFees,
        amountPaid: c.amountPaid,
        pendingAmount: c.pendingAmount
      }));
    } else if (filterType === 'leadStatus') {
      const leads = await Lead.find({ status: filterValue });
      recipients = leads.map(l => ({
        email: l.email,
        name: l.name,
        leadId: l._id,
        program: l.interestedProgram,
        totalFees: l.expectedRevenue || l.expectedBudget || 0,
        amountPaid: 0,
        pendingAmount: l.expectedRevenue || l.expectedBudget || 0
      }));
    } else if (filterType === 'organization') {
      const contacts = await OrganizationContact.find({ organizationId: filterValue });
      recipients = contacts.map(c => ({
        email: c.email,
        name: c.name,
        organizationId: c.organizationId
      }));
    } else {
      const leads = await Lead.find();
      recipients = leads.map(l => ({
        email: l.email,
        name: l.name,
        leadId: l._id,
        program: l.interestedProgram
      }));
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
      const interpolationData = {
        name: r.name,
        email: r.email,
        program: r.program || filterValue || 'EdMentor Career Course',
        batch: r.batch || 'Unassigned Batch',
        totalFees: r.totalFees !== undefined ? r.totalFees : 0,
        amountPaid: r.amountPaid !== undefined ? r.amountPaid : 0,
        pendingAmount: r.pendingAmount !== undefined ? r.pendingAmount : 0,
        senderName: req.user.name
      };

      const interpolatedSubject = interpolatePlaceholders(template.subject, interpolationData);
      const interpolatedBody = interpolatePlaceholders(template.body, interpolationData);
      const htmlContent = wrapEmailInLayout(interpolatedSubject, interpolatedBody, template.layout || 'professional');

      let status = 'Sent';

      if (resend) {
        try {
          await resend.emails.send({
            from: 'EdMentor CRM <onboarding@resend.dev>',
            to: r.email,
            subject: interpolatedSubject,
            html: htmlContent
          });
          console.log(`✉️ Resend Campaign [${campaignName}] -> Sent to ${r.email}`);
        } catch (sendErr) {
          console.error(`Failed to send campaign email to ${r.email} via Resend: ${sendErr.message}`);
          status = 'Failed';
        }
      } else {
        console.log(`✉️ MOCK EMAIL CAMPAIGN [${campaignName}] -> Sent to ${r.email}`);
        status = 'Sent (Simulated)';
      }

      await Communication.create({
        senderId: req.user._id,
        recipientEmail: r.email,
        channel: 'Email',
        subject: interpolatedSubject,
        notes: interpolatedBody,
        status,
        leadId: r.leadId || null,
        customerId: r.customerId || null,
        organizationId: r.organizationId || null
      });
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
