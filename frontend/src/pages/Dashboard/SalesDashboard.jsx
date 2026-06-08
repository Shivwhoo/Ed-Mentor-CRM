import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Target, Calendar, Mail, BarChart3, Building2, PlusCircle, CheckCircle2,
  AlertCircle, DollarSign, TrendingUp, HelpCircle
} from 'lucide-react';

const SalesDashboard = ({ activeTab, realtimeTrigger }) => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [leads, setLeads] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [commsLogs, setCommsLogs] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [commsSubTab, setCommsSubTab] = useState('logs');
  
  // Sales reports states
  const [salesReport, setSalesReport] = useState({ leadSources: [], conversionStages: [], revenue: {} });

  // Dialog toggles
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [newLead, setNewLead] = useState({ name: '', email: '', phone: '', source: 'Manual Entry', interestedProgram: '', expectedBudget: '', notes: '', priority: 'Cold' });

  const [followUpModalOpen, setFollowUpModalOpen] = useState(false);
  const [newFollowUp, setNewFollowUp] = useState({ leadId: '', followUpDate: '', type: 'Call', notes: '' });

  const [commLogModalOpen, setCommLogModalOpen] = useState(false);
  const [newCommLog, setNewCommLog] = useState({ targetType: 'lead', leadId: '', customerId: '', channel: 'Call', subject: 'Sales Touchpoint', notes: '', duration: '', recipientEmail: '', recipientPhone: '', sendActualEmail: false });

  const [lostLeadId, setLostLeadId] = useState(null);
  const [lostReasonText, setLostReasonText] = useState('');

  // Creation forms toggles
  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [newOrg, setNewOrg] = useState({ name: '', industry: '', website: '', size: '', gstNumber: '', address: '', city: '', state: '', country: '', contractValue: '', invoiceNumber: '', gstAmount: '', dueDate: '', paymentStatus: 'Pending' });

  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({ name: '', subject: '', body: '', layout: 'professional' });

  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [newCampaign, setNewCampaign] = useState({ campaignName: '', templateId: '', filterType: 'leadStatus', filterValue: 'Interested' });

  // Invoice modal state
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  const loadSalesData = useCallback(async () => {
    if (!user) return;
    try {
      const headers = { 'Authorization': `Bearer ${user.token}` };

      // Retrieve leads
      const resLeads = await fetch('/api/leads', { headers });
      const jsonLeads = await resLeads.json();
      if (jsonLeads.success) setLeads(jsonLeads.data);

      // Retrieve followups
      const resFollowUps = await fetch('/api/leads/follow-ups/all', { headers });
      const jsonFollow = await resFollowUps.json();
      if (jsonFollow.success) setFollowUps(jsonFollow.data);

      // Retrieve templates
      const resTemplates = await fetch('/api/comms/templates', { headers });
      const jsonT = await resTemplates.json();
      if (jsonT.success) setTemplates(jsonT.data);

      // Retrieve comm logs
      const resComms = await fetch('/api/comms/logs', { headers });
      const jsonC = await resComms.json();
      if (jsonC.success) setCommsLogs(jsonC.data);

      // Retrieve B2B Orgs
      const resOrgs = await fetch('/api/b2b', { headers });
      const jsonOrgs = await resOrgs.json();
      if (jsonOrgs.success) setOrgs(jsonOrgs.data);

      // Retrieve sales analytics
      const resReports = await fetch('/api/reports/sales', { headers });
      const jsonReports = await resReports.json();
      if (jsonReports.success) setSalesReport(jsonReports.data);

      // Retrieve campaigns
      const resCampaigns = await fetch('/api/comms/campaigns', { headers });
      const jsonCampaigns = await resCampaigns.json();
      if (jsonCampaigns.success) setCampaigns(jsonCampaigns.data);

      // Retrieve customers
      const resCustomers = await fetch('/api/customers', { headers });
      const jsonCustomers = await resCustomers.json();
      if (jsonCustomers.success) setCustomers(jsonCustomers.data);

    } catch (err) {
      console.error('Error loading sales data:', err);
    }
  }, [user, realtimeTrigger]);

  useEffect(() => {
    loadSalesData();
  }, [loadSalesData]);

  // Create lead
  const handleCreateLead = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ ...newLead, assignedTo: user.id })
      });
      const json = await res.json();
      if (json.success) {
        addToast('Lead recorded successfully!', 'success');
        setLeadModalOpen(false);
        setNewLead({ name: '', email: '', phone: '', source: 'Manual Entry', interestedProgram: '', expectedBudget: '', notes: '', priority: 'Cold' });
        loadSalesData();
      }
    } catch (err) {
      addToast('Error logging lead', 'error');
    }
  };

  // Schedule follow up
  const handleCreateFollowUp = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/leads/follow-ups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(newFollowUp)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Follow-up scheduled successfully', 'success');
        setFollowUpModalOpen(false);
        setNewFollowUp({ leadId: '', followUpDate: '', type: 'Call', notes: '' });
        loadSalesData();
      }
    } catch (err) {
      addToast('Error scheduling follow-up', 'error');
    }
  };

  // B2B Organization Create
  const handleCreateOrg = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/b2b', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(newOrg)
      });
      const json = await res.json();
      if (json.success) {
        addToast('B2B Organization profile registered!', 'success');
        setOrgModalOpen(false);
        setNewOrg({ name: '', industry: '', website: '', size: '', gstNumber: '', address: '', city: '', state: '', country: '', contractValue: '', invoiceNumber: '', gstAmount: '', dueDate: '', paymentStatus: 'Pending' });
        loadSalesData();
      }
    } catch (err) {
      addToast('B2B registration error', 'error');
    }
  };

  // Create template
  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/comms/templates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(newTemplate)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Template created successfully!', 'success');
        setTemplateModalOpen(false);
        setNewTemplate({ name: '', subject: '', body: '', layout: 'professional' });
        loadSalesData();
      }
    } catch (err) {
      addToast('Template creation failed', 'error');
    }
  };

  // Launch bulk campaign
  const handleLaunchCampaign = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/comms/campaigns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(newCampaign)
      });
      const json = await res.json();
      if (json.success) {
        addToast(json.message || 'Campaign outreach dispatched!', 'success');
        setCampaignModalOpen(false);
        setNewCampaign({ campaignName: '', templateId: '', filterType: 'leadStatus', filterValue: 'Interested' });
        loadSalesData();
      } else {
        addToast(json.message || 'Campaign failed', 'error');
      }
    } catch (err) {
      addToast('Outreach dispatcher error', 'error');
    }
  };

  // Log interaction manually
  const handleCreateCommLog = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        channel: newCommLog.channel,
        subject: newCommLog.subject,
        notes: newCommLog.notes,
        duration: newCommLog.duration ? Number(newCommLog.duration) : undefined,
        recipientEmail: newCommLog.recipientEmail,
        recipientPhone: newCommLog.recipientPhone,
        leadId: newCommLog.targetType === 'lead' ? newCommLog.leadId || null : null,
        customerId: newCommLog.targetType === 'customer' ? newCommLog.customerId || null : null,
        sendActualEmail: newCommLog.sendActualEmail
      };

      const res = await fetch('/api/comms/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Interaction logged successfully!', 'success');
        setCommLogModalOpen(false);
        setNewCommLog({ targetType: 'lead', leadId: '', customerId: '', channel: 'Call', subject: 'Sales Touchpoint', notes: '', duration: '', recipientEmail: '', recipientPhone: '', sendActualEmail: false });
        loadSalesData();
      } else {
        addToast(json.message || 'Failed to log interaction', 'error');
      }
    } catch (err) {
      addToast('Error logging interaction', 'error');
    }
  };

  const getTemplatePreviewHtml = () => {
    const year = new Date().getFullYear();
    const mockData = {
      name: 'John Doe',
      email: 'john.doe@example.com',
      program: 'Full Stack Web Development',
      batch: 'Batch-A-FSWD',
      totalFees: 45000,
      amountPaid: 20000,
      pendingAmount: 25000,
      senderName: user ? user.name : 'Sales Representative'
    };

    const interpolate = (text) => {
      if (!text) return '';
      return text
        .replace(/{{name}}/g, mockData.name)
        .replace(/{{student_name}}/g, mockData.name)
        .replace(/{{email}}/g, mockData.email)
        .replace(/{{student_email}}/g, mockData.email)
        .replace(/{{program}}/g, mockData.program)
        .replace(/{{batch}}/g, mockData.batch)
        .replace(/{{total_fees}}/g, `₹${mockData.totalFees.toLocaleString()}`)
        .replace(/{{amount_paid}}/g, `₹${mockData.amountPaid.toLocaleString()}`)
        .replace(/{{pending_amount}}/g, `₹${mockData.pendingAmount.toLocaleString()}`)
        .replace(/{{sender_name}}/g, mockData.senderName);
    };

    const subject = interpolate(newTemplate.subject) || '(No Subject Line)';
    const body = interpolate(newTemplate.body) || '(Start typing your body to see preview...)';

    const content = (body.includes('<p>') || body.includes('</div>') || body.includes('<br'))
      ? body
      : body.split('\n').map((line) => `<p style="margin:0 0 14px 0;line-height:1.7;">${line || '&nbsp;'}</p>`).join('');

    // ── 1. PLAIN ────────────────────────────────────────────────────────────
    if (newTemplate.layout === 'plain') {
      return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin:0;padding:30px 20px;background:#f9fafb;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <div style="max-width:580px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:4px;padding:36px;">
    <div style="border-bottom:2px solid #111827;padding-bottom:14px;margin-bottom:24px;">
      <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#6b7280;">EdMentor Career Programs</p>
      <h1 style="margin:6px 0 0;font-size:18px;font-weight:700;color:#111827;line-height:1.3;">${subject}</h1>
    </div>
    <div style="font-size:14px;color:#374151;line-height:1.7;">${content}</div>
    <div style="margin-top:28px;padding-top:16px;border-top:1px solid #e5e7eb;font-size:10px;color:#9ca3af;">
      <p style="margin:0;">&copy; ${year} EdMentor Inc. &nbsp;&middot;&nbsp; All rights reserved.</p>
    </div>
  </div>
</body></html>`;
    }

    // ── 2. PROFESSIONAL ─────────────────────────────────────────────────────
    if (newTemplate.layout === 'professional') {
      return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#eef2f7;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f7;padding:28px 16px;"><tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
  <tr><td style="background:linear-gradient(135deg,#1d4ed8 0%,#2563eb 50%,#0ea5e9 100%);border-radius:12px 12px 0 0;padding:28px 32px 24px;">
    <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:rgba(255,255,255,0.6);">EdMentor</p>
    <h1 style="margin:5px 0 0;font-size:24px;font-weight:800;color:#fff;letter-spacing:-0.5px;">Career Hub &nbsp;🎓</h1>
  </td></tr>
  <tr><td style="background:#1e3a8a;padding:11px 32px;">
    <p style="margin:0;font-size:12px;font-weight:600;color:rgba(255,255,255,0.85);">Subject: ${subject}</p>
  </td></tr>
  <tr><td style="background:#fff;padding:32px;font-size:14px;color:#334155;line-height:1.7;border-left:1px solid #e2e8f0;border-right:1px solid #e2e8f0;">${content}</td></tr>
  <tr><td style="background:#f8fafc;border:1px solid #e2e8f0;border-top:3px solid #2563eb;border-radius:0 0 12px 12px;padding:18px 32px;">
    <table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td><p style="margin:0;font-size:11px;color:#64748b;">Sent via <strong>EdMentor Career Programs</strong></p></td>
      <td align="right"><p style="margin:0;font-size:10px;color:#94a3b8;">&copy; ${year} EdMentor Inc.</p></td>
    </tr></table>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
    }

    // ── 3. ACADEMIC ─────────────────────────────────────────────────────────
    if (newTemplate.layout === 'academic') {
      return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#1c1917;font-family:Georgia,'Times New Roman',serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#1c1917;padding:28px 16px;"><tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
  <tr><td style="height:5px;background:linear-gradient(90deg,#b45309,#f59e0b,#fcd34d,#f59e0b,#b45309);border-radius:8px 8px 0 0;"></td></tr>
  <tr><td style="background:#1c1917;padding:26px 32px 22px;text-align:center;border-left:1px solid #44403c;border-right:1px solid #44403c;">
    <p style="margin:0;font-size:9px;letter-spacing:4px;text-transform:uppercase;color:#a8a29e;font-family:sans-serif;font-weight:600;">Official Academic Communication</p>
    <h1 style="margin:8px 0 0;font-size:26px;font-weight:700;color:#fbbf24;letter-spacing:1px;font-family:Georgia,serif;">EDMENTOR ACADEMY</h1>
    <div style="width:50px;height:2px;background:#f59e0b;margin:12px auto 0;"></div>
  </td></tr>
  <tr><td style="background:#292524;padding:14px 32px;border-left:1px solid #44403c;border-right:1px solid #44403c;border-bottom:1px solid #44403c;">
    <p style="margin:0;font-size:12px;color:#d6d3d1;font-family:sans-serif;">Re: <em style="color:#fcd34d;">${subject}</em></p>
  </td></tr>
  <tr><td style="background:#fafaf9;padding:32px;font-size:14px;color:#292524;line-height:1.8;border-left:1px solid #e7e5e4;border-right:1px solid #e7e5e4;">${content}</td></tr>
  <tr><td style="height:3px;background:linear-gradient(90deg,#b45309,#f59e0b,#fcd34d,#f59e0b,#b45309);"></td></tr>
  <tr><td style="background:#f5f5f4;padding:16px 32px;border:1px solid #e7e5e4;border-top:none;border-radius:0 0 8px 8px;text-align:center;">
    <p style="margin:0;font-size:10px;color:#78716c;font-style:italic;">Formal academic notification &mdash; please do not reply directly.</p>
    <p style="margin:5px 0 0;font-size:10px;color:#a8a29e;">&copy; ${year} EdMentor Academy &nbsp;&middot;&nbsp; All rights reserved.</p>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
    }

    // ── 4. MODERN ───────────────────────────────────────────────────────────
    if (newTemplate.layout === 'modern') {
      return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#f5f3ff;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ff;padding:28px 16px;"><tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
  <tr><td style="background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 40%,#a855f7 80%,#ec4899 100%);border-radius:16px 16px 0 0;padding:32px 32px 0;">
    <span style="display:inline-block;background:rgba(255,255,255,0.2);border-radius:20px;padding:3px 12px;font-size:9px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,0.9);">EdMentor</span>
    <h1 style="margin:12px 0 0;font-size:26px;font-weight:800;color:#fff;letter-spacing:-1px;line-height:1.2;padding-bottom:20px;">${subject}</h1>
  </td></tr>
  <tr><td style="background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 40%,#a855f7 80%,#ec4899 100%);line-height:0;padding:0;">
    <svg viewBox="0 0 560 36" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;"><path d="M0,0 Q280,36 560,0 L560,36 L0,36 Z" fill="#ffffff"/></svg>
  </td></tr>
  <tr><td style="background:#fff;padding:28px 32px 32px;font-size:14px;color:#1e1b4b;line-height:1.8;">${content}</td></tr>
  <tr><td style="background:#fff;padding:0 32px 28px;">
    <div style="height:1px;background:linear-gradient(90deg,transparent,#e0e7ff,transparent);margin-bottom:18px;"></div>
    <table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td><p style="margin:0;font-size:11px;color:#6d28d9;font-weight:600;">EdMentor Career Programs</p><p style="margin:2px 0 0;font-size:10px;color:#a0aec0;">&copy; ${year} EdMentor Inc.</p></td>
      <td align="right"><span style="display:inline-block;width:28px;height:28px;background:linear-gradient(135deg,#4f46e5,#a855f7);border-radius:50%;text-align:center;line-height:28px;font-size:14px;">🚀</span></td>
    </tr></table>
  </td></tr>
  <tr><td style="height:5px;background:linear-gradient(90deg,#4f46e5,#7c3aed,#a855f7,#ec4899);border-radius:0 0 16px 16px;"></td></tr>
</table>
</td></tr></table>
</body></html>`;
    }

    // ── 5. DARK LUXURY ──────────────────────────────────────────────────────
    if (newTemplate.layout === 'dark') {
      return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#09090b;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#09090b;padding:28px 16px;"><tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
  <tr><td style="height:3px;background:linear-gradient(90deg,#06b6d4,#3b82f6,#06b6d4);border-radius:3px 3px 0 0;"></td></tr>
  <tr><td style="background:#18181b;padding:28px 32px;border-left:1px solid #27272a;border-right:1px solid #27272a;">
    <table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td>
        <p style="margin:0;font-size:9px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#06b6d4;">EdMentor Career Programs</p>
        <h1 style="margin:7px 0 0;font-size:22px;font-weight:700;color:#f4f4f5;letter-spacing:-0.3px;line-height:1.3;">${subject}</h1>
      </td>
      <td align="right" style="vertical-align:top;">
        <div style="width:36px;height:36px;background:linear-gradient(135deg,#0e7490,#06b6d4);border-radius:8px;text-align:center;line-height:36px;font-size:18px;">✦</div>
      </td>
    </tr></table>
  </td></tr>
  <tr><td style="background:#27272a;height:1px;"></td></tr>
  <tr><td style="background:#1c1c1e;padding:32px;font-size:14px;color:#d4d4d8;line-height:1.8;border-left:1px solid #27272a;border-right:1px solid #27272a;">${content}</td></tr>
  <tr><td style="background:#18181b;padding:18px 32px;border:1px solid #27272a;border-top:none;border-radius:0 0 8px 8px;">
    <table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td><p style="margin:0;font-size:10px;color:#52525b;">EdMentor program enrollment notification.</p></td>
      <td align="right"><p style="margin:0;font-size:10px;color:#06b6d4;font-weight:600;">&copy; ${year}</p></td>
    </tr></table>
  </td></tr>
  <tr><td style="height:3px;background:linear-gradient(90deg,#06b6d4,#3b82f6,#06b6d4);border-radius:0 0 3px 3px;"></td></tr>
</table>
</td></tr></table>
</body></html>`;
    }

    // ── 6. WARM CORPORATE ───────────────────────────────────────────────────
    if (newTemplate.layout === 'warm') {
      return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#fffbeb;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#fffbeb;padding:28px 16px;"><tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
  <tr><td style="background:linear-gradient(135deg,#d97706 0%,#f59e0b 60%,#fbbf24 100%);border-radius:16px 16px 0 0;padding:28px 32px;">
    <table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td>
        <p style="margin:0;font-size:9px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:rgba(120,53,15,0.8);">EdMentor Career Programs</p>
        <h1 style="margin:7px 0 0;font-size:24px;font-weight:800;color:#451a03;letter-spacing:-0.5px;">Career Hub</h1>
      </td>
      <td align="right"><span style="font-size:32px;">🌟</span></td>
    </tr></table>
  </td></tr>
  <tr><td style="background:#92400e;padding:11px 32px;">
    <p style="margin:0;font-size:12px;font-weight:600;color:#fef3c7;">Subject: ${subject}</p>
  </td></tr>
  <tr><td style="background:#fff;padding:32px;font-size:14px;color:#1c1917;line-height:1.8;border-left:1px solid #fed7aa;border-right:1px solid #fed7aa;">${content}</td></tr>
  <tr><td style="background:#fef3c7;border:1px solid #fde68a;border-top:3px solid #f59e0b;border-radius:0 0 16px 16px;padding:18px 32px;">
    <table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td><p style="margin:0;font-size:11px;color:#92400e;">Sent via <strong>EdMentor</strong> career journey platform.</p></td>
      <td align="right"><p style="margin:0;font-size:10px;color:#b45309;">&copy; ${year}</p></td>
    </tr></table>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
    }

    // Fallback
    return '';
  };

  // Complete a scheduled follow up
  const completeFollowUp = async (id) => {
    try {
      const res = await fetch(`/api/leads/follow-ups/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status: 'Completed' })
      });
      const json = await res.json();
      if (json.success) {
        addToast('Follow-up task marked Completed', 'success');
        loadSalesData();
      }
    } catch (err) {
      addToast('Error completing follow-up', 'error');
    }
  };

  // Drag-and-drop pipeline
  const moveLeadPipeline = async (leadId, nextStage) => {
    if (nextStage === 'Lost') {
      setLostLeadId(leadId);
      return;
    }

    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status: nextStage })
      });
      const json = await res.json();
      if (json.success) {
        addToast(`Lead stage shifted to ${nextStage}`, 'success');
        loadSalesData();
      }
    } catch (err) {
      addToast('Shift pipeline error', 'error');
    }
  };

  const handleMarkLeadLost = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/leads/${lostLeadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status: 'Lost', lostReason: lostReasonText })
      });
      const json = await res.json();
      if (json.success) {
        addToast('Lead marked Lost, reason logged.', 'success');
        setLostLeadId(null);
        setLostReasonText('');
        loadSalesData();
      }
    } catch (err) {
      addToast('Mark lost error', 'error');
    }
  };

  // Computations for Alarm Banner and Stats
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todaysFollowUps = followUps.filter(f => {
    const fDate = new Date(f.followUpDate);
    fDate.setHours(0,0,0,0);
    return fDate.getTime() === today.getTime() && f.status === 'Pending';
  });

  const overdueFollowUps = followUps.filter(f => {
    const fDate = new Date(f.followUpDate);
    return fDate < new Date() && f.status === 'Pending';
  });

  const totalLeads = leads.length;
  const convertedLeads = leads.filter(l => l.status === 'Converted').length;
  const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

  return (
    <div className="w-full flex flex-col gap-6 text-xs">
      
      {/* ── ALARM BANNER Segment (Module 3 Overdue Follow-ups) ── */}
      {overdueFollowUps.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-center justify-between shadow-sm animate-pulse">
          <div className="flex items-center gap-3">
            <AlertCircle size={18} className="text-rose-600" />
            <span className="font-bold">Overdue Alert: You have {overdueFollowUps.length} follow-ups past their scheduled time!</span>
          </div>
          <button 
            onClick={() => addToast('Review scheduled followups list to clear overdue alarms.', 'warning')}
            className="px-3 py-1 rounded bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer"
          >
            Review Now
          </button>
        </div>
      )}

      {/* ── 1. SALES EXECUTIVE METRICS ── */}
      {activeTab === 'dashboard' && (
        <div className="flex flex-col gap-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Leads</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {leads.length || 0}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold mt-1">
                  Active opportunities
                </span>
              </div>
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                <Target size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Conversions</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {convertedLeads}
                </span>
                <span className="text-[10px] text-emerald-600 font-bold mt-1">
                  Conversion: {conversionRate}%
                </span>
              </div>
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                <TrendingUp size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Today's Follow-ups</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {todaysFollowUps.length}
                </span>
                <span className="text-[10px] text-amber-600 font-bold mt-1">
                  Scheduled for today
                </span>
              </div>
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center">
                <Calendar size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Estimated pipeline</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  ₹{(leads.reduce((sum, l) => sum + (Number(l.expectedRevenue) || 0), 0)).toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold mt-1">
                  Sum of projected values
                </span>
              </div>
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                <DollarSign size={22} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Today's Follow-Up tasks list */}
            <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Action Items: Today's Follow-ups</h3>
              <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
                {todaysFollowUps.map(f => (
                  <div key={f.id || f._id} className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-slate-800">{f.lead ? f.lead.name : 'Unknown Candidate'}</span>
                      <span className="text-[10px] text-slate-500">Method: {f.type} | Notes: {f.notes}</span>
                    </div>
                    <button 
                      onClick={() => completeFollowUp(f.id || f._id)}
                      className="px-2.5 py-1 rounded bg-blue-600 text-white font-bold hover:bg-blue-700 cursor-pointer"
                    >
                      Complete
                    </button>
                  </div>
                ))}
                {todaysFollowUps.length === 0 && (
                  <span className="text-slate-400 text-center py-6">All caught up! No follow-ups remaining for today.</span>
                )}
              </div>
            </div>

            {/* Overdue list */}
            <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider text-rose-700">Action Items: Overdue Alerts</h3>
              <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
                {overdueFollowUps.map(f => (
                  <div key={f.id || f._id} className="bg-rose-50/50 p-3 rounded-lg border border-rose-200 flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-slate-800">{f.lead ? f.lead.name : 'Unknown Candidate'}</span>
                      <span className="text-[10px] text-rose-700">Scheduled: {new Date(f.followUpDate).toLocaleDateString()} | Notes: {f.notes}</span>
                    </div>
                    <button 
                      onClick={() => completeFollowUp(f.id || f._id)}
                      className="px-2.5 py-1 rounded bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer"
                    >
                      Complete
                    </button>
                  </div>
                ))}
                {overdueFollowUps.length === 0 && (
                  <span className="text-slate-400 text-center py-6">No overdue alarms. Great job!</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 2. MY LEADS ── */}
      {activeTab === 'leads' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">My Assigned Leads</h3>
            <div className="flex gap-2">
              <button
                onClick={() => setFollowUpModalOpen(true)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold bg-white focus:outline-none"
              >
                Schedule Follow-up
              </button>
              <button
                onClick={() => setCommLogModalOpen(true)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold bg-white focus:outline-none"
              >
                Log Interaction
              </button>
              <button
                onClick={() => setLeadModalOpen(true)}
                className="btn-primary flex items-center gap-2 py-2 text-xs font-semibold"
              >
                <PlusCircle size={14} /> Log New Lead
              </button>
            </div>
          </div>

          <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <th className="p-4">Name</th>
                  <th className="p-4">Program / Budget</th>
                  <th className="p-4">Lead Source</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Pipeline Status</th>
                  <th className="p-4">Notes</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">{l.name}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">{l.email} | {l.phone || 'No phone'}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-700">{l.interestedProgram || 'Unspecified'}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">Budget: ₹{(Number(l.expectedBudget) || 0).toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 font-medium">{l.source}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        l.priority === 'Hot' ? 'bg-red-50 text-red-700' :
                        l.priority === 'Warm' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {l.priority}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold uppercase text-[9px]">
                        {l.status}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 truncate max-w-xs">{l.notes || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Create Lead */}
          {leadModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateLead} className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Add Lead Record</h3>
                  <button type="button" onClick={() => setLeadModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Name</label>
                    <input type="text" required value={newLead.name} onChange={(e) => setNewLead({...newLead, name: e.target.value})} className="form-input" placeholder="Rohan Sharma" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Email</label>
                    <input type="email" required value={newLead.email} onChange={(e) => setNewLead({...newLead, email: e.target.value})} className="form-input" placeholder="name@domain.com" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Phone</label>
                    <input type="text" value={newLead.phone} onChange={(e) => setNewLead({...newLead, phone: e.target.value})} className="form-input" placeholder="9876543210" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Lead Source</label>
                    <select value={newLead.source} onChange={(e) => setNewLead({...newLead, source: e.target.value})} className="form-select">
                      <option value="Manual Entry">Manual Entry</option>
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Google Ads">Google Ads</option>
                      <option value="Website">Website</option>
                      <option value="Referral">Referral</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Interested Program</label>
                  <input type="text" value={newLead.interestedProgram} onChange={(e) => setNewLead({...newLead, interestedProgram: e.target.value})} className="form-input" placeholder="Data Science" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Expected Budget (₹)</label>
                    <input type="number" value={newLead.expectedBudget} onChange={(e) => setNewLead({...newLead, expectedBudget: e.target.value})} className="form-input" placeholder="75000" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Priority</label>
                    <select value={newLead.priority} onChange={(e) => setNewLead({...newLead, priority: e.target.value})} className="form-select">
                      <option value="Hot">Hot</option>
                      <option value="Warm">Warm</option>
                      <option value="Cold">Cold</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Notes</label>
                  <textarea value={newLead.notes} onChange={(e) => setNewLead({...newLead, notes: e.target.value})} className="form-input" rows="3" placeholder="Additional comments..." />
                </div>
                <button type="submit" className="btn-primary mt-2">Log Lead</button>
              </form>
            </div>
          )}

          {/* Schedule Followup */}
          {followUpModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateFollowUp} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Schedule Follow-up Action</h3>
                  <button type="button" onClick={() => setFollowUpModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Select Lead</label>
                  <select
                    required
                    value={newFollowUp.leadId}
                    onChange={(e) => setNewFollowUp({...newFollowUp, leadId: e.target.value})}
                    className="form-select"
                  >
                    <option value="">Choose lead...</option>
                    {leads.map(l => (
                      <option key={l.id} value={l.id}>{l.name} ({l.status})</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Next Follow-up Date/Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={newFollowUp.followUpDate}
                    onChange={(e) => setNewFollowUp({...newFollowUp, followUpDate: e.target.value})}
                    className="form-input"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Interaction Type</label>
                  <select
                    value={newFollowUp.type}
                    onChange={(e) => setNewFollowUp({...newFollowUp, type: e.target.value})}
                    className="form-select"
                  >
                    <option value="Call">Call</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Email">Email</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Demo">Demo</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Notes / Objective</label>
                  <textarea
                    value={newFollowUp.notes}
                    onChange={(e) => setNewFollowUp({...newFollowUp, notes: e.target.value})}
                    className="form-input"
                    rows="3"
                    placeholder="Provide context..."
                  />
                </div>
                <button type="submit" className="btn-primary mt-2">Schedule Task</button>
              </form>
            </div>
          )}

          {/* Log interaction manually */}
          {commLogModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateCommLog} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Log Interaction Touchpoint</h3>
                  <button type="button" onClick={() => setCommLogModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Target Pipeline Group</label>
                  <select
                    value={newCommLog.targetType}
                    onChange={(e) => setNewCommLog({...newCommLog, targetType: e.target.value, leadId: '', customerId: '', recipientEmail: '', recipientPhone: ''})}
                    className="form-select"
                  >
                    <option value="lead">Sales Lead</option>
                    <option value="customer">Enrolled Customer</option>
                  </select>
                </div>
                {newCommLog.targetType === 'lead' ? (
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Select Lead</label>
                    <select
                      required
                      value={newCommLog.leadId}
                      onChange={(e) => {
                        const selectedLead = leads.find(l => String(l.id) === e.target.value);
                        setNewCommLog({
                          ...newCommLog,
                          leadId: e.target.value,
                          recipientEmail: selectedLead ? selectedLead.email : '',
                          recipientPhone: selectedLead ? selectedLead.phone : ''
                        });
                      }}
                      className="form-select"
                    >
                      <option value="">Choose lead...</option>
                      {leads.map(l => (
                        <option key={l.id} value={l.id}>{l.name} ({l.status})</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Select Customer</label>
                    <select
                      required
                      value={newCommLog.customerId}
                      onChange={(e) => {
                        const selectedCust = customers.find(c => String(c.id) === e.target.value);
                        setNewCommLog({
                          ...newCommLog,
                          customerId: e.target.value,
                          recipientEmail: selectedCust ? selectedCust.email : '',
                          recipientPhone: selectedCust ? selectedCust.phone : ''
                        });
                      }}
                      className="form-select"
                    >
                      <option value="">Choose customer...</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.programPurchased})</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Channel</label>
                    <select
                      value={newCommLog.channel}
                      onChange={(e) => setNewCommLog({...newCommLog, channel: e.target.value})}
                      className="form-select"
                    >
                      <option value="Call">Phone Call</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Email">Email</option>
                      <option value="Meeting">Meeting</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Duration (seconds)</label>
                    <input
                      type="number"
                      value={newCommLog.duration}
                      onChange={(e) => setNewCommLog({...newCommLog, duration: e.target.value})}
                      className="form-input"
                      placeholder="60"
                    />
                  </div>
                </div>
                {newCommLog.channel === 'Email' && (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="checkbox"
                      id="salesSendActualEmailLeadsTab"
                      checked={newCommLog.sendActualEmail || false}
                      onChange={(e) => setNewCommLog({...newCommLog, sendActualEmail: e.target.checked})}
                      className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 border-slate-300 cursor-pointer"
                    />
                    <label htmlFor="salesSendActualEmailLeadsTab" className="font-semibold text-slate-700 cursor-pointer select-none">
                      Send actual email via Resend
                    </label>
                  </div>
                )}
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Subject / Purpose</label>
                  <input
                    type="text"
                    required
                    value={newCommLog.subject}
                    onChange={(e) => setNewCommLog({...newCommLog, subject: e.target.value})}
                    className="form-input"
                    placeholder="Brief objective summary..."
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Detailed Notes</label>
                  <textarea
                    required
                    value={newCommLog.notes}
                    onChange={(e) => setNewCommLog({...newCommLog, notes: e.target.value})}
                    className="form-input"
                    rows="3"
                    placeholder="Provide details about the conversation..."
                  />
                </div>
                <button type="submit" className="btn-primary mt-2">Log Touchpoint</button>
              </form>
            </div>
          )}

        </div>
      )}

      {/* ── 3. SALES KANBAN PIPELINE BOARD ── */}
      {activeTab === 'pipeline' && (
        <div className="flex flex-col gap-4 animate-fade-in h-[calc(100vh-12rem)]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">My Sales Pipeline</h3>
            <span className="text-xs text-slate-400 font-medium">Drag to move leads between stages</span>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 h-full items-start">
            {['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost'].map((stage) => {
              const stageLeads = leads.filter(l => l.status === stage);
              return (
                <div 
                  key={stage} 
                  className="w-72 bg-slate-100 border border-slate-250 p-4 rounded-xl flex flex-col gap-3 max-h-full shrink-0 overflow-y-auto"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    const leadId = window.draggedLeadId;
                    if (leadId) moveLeadPipeline(leadId, stage);
                  }}
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-1">
                    <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">{stage}</span>
                    <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-bold text-[10px]">{stageLeads.length}</span>
                  </div>
                  
                  {stageLeads.map((l) => (
                    <div 
                      key={l.id}
                      draggable
                      onDragStart={() => { window.draggedLeadId = l.id; }}
                      className="bg-white border border-slate-200 p-3 rounded-lg shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing flex flex-col gap-2 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 leading-tight">{l.name}</span>
                        <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-bold uppercase ${
                          l.priority === 'Hot' ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-600'
                        }`}>{l.priority}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold">{l.interestedProgram || 'Unspecified'}</span>
                      <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] text-slate-400">
                        <span>Budget: ₹{(Number(l.expectedBudget) || 0).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}

                  {stageLeads.length === 0 && (
                    <div className="text-center py-6 text-slate-400 text-[10px] font-medium border border-dashed border-slate-200 rounded-lg">
                      Empty column
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Lost Opportunity Reason Popup */}
          {lostLeadId && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleMarkLeadLost} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Lost Reason</h3>
                  <button type="button" onClick={() => setLostLeadId(null)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Lost Reason Description</label>
                  <textarea
                    required
                    rows="3"
                    value={lostReasonText}
                    onChange={(e) => setLostReasonText(e.target.value)}
                    className="form-input"
                    placeholder="Candidate dropped out because of budget, selected another provider, etc..."
                  />
                </div>
                <button type="submit" className="btn-primary mt-2">Log Rejection Reason</button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ── 4. B2B CLIENT DESK ── */}
      {activeTab === 'b2b' && (
        <div className="flex flex-col gap-4 animate-fade-in text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">B2B Institutional Accounts</h3>
            <button
              onClick={() => setOrgModalOpen(true)}
              className="btn-primary flex items-center gap-2 py-2 text-xs font-semibold"
            >
              <PlusCircle size={14} /> Register Organization
            </button>
          </div>

          <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <th className="p-4">Organization Name</th>
                  <th className="p-4">Industry / Size</th>
                  <th className="p-4">GST Number</th>
                  <th className="p-4">Website</th>
                  <th className="p-4">Contract Billed</th>
                  <th className="p-4">Invoice Status</th>
                  <th className="p-4 text-right font-normal">Location</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orgs.map((org) => (
                  <tr key={org.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4 font-bold text-slate-800">{org.name}</td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span>{org.industry || 'Unspecified'}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">{org.size || 'Size N/A'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 font-medium">{org.gstNumber || 'GST Missing'}</td>
                    <td className="p-4 text-blue-600 font-medium">{org.website || 'N/A'}</td>
                    <td className="p-4 font-bold text-slate-800">
                      ₹{(Number(org.contractValue) || 0).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded font-bold uppercase text-[9px] ${
                        org.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                        org.paymentStatus === 'Overdue' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {org.paymentStatus}
                      </span>
                    </td>
                    <td className="p-4 text-right text-slate-500">{org.city}, {org.country}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={async () => {
                          setInvoiceLoading(true);
                          try {
                            const r = await fetch(`/api/reports/invoice/org/${org.id}`, { headers: { Authorization: `Bearer ${user.token}` } });
                            const j = await r.json();
                            if (j.success) { setInvoiceData({ type: 'org', ...j.data }); setInvoiceModalOpen(true); }
                          } catch(e) { addToast('Failed to load invoice', 'error'); }
                          setInvoiceLoading(false);
                        }}
                        className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold cursor-pointer"
                      >
                        View Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Org Modal dialog */}
          {orgModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateOrg} className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Register Organization</h3>
                  <button type="button" onClick={() => setOrgModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Name</label>
                    <input type="text" required value={newOrg.name} onChange={(e) => setNewOrg({...newOrg, name: e.target.value})} className="form-input" placeholder="TCS Academy" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Industry</label>
                    <input type="text" value={newOrg.industry} onChange={(e) => setNewOrg({...newOrg, industry: e.target.value})} className="form-input" placeholder="IT Services" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Website</label>
                    <input type="text" value={newOrg.website} onChange={(e) => setNewOrg({...newOrg, website: e.target.value})} className="form-input" placeholder="www.domain.com" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">GST Number</label>
                    <input type="text" value={newOrg.gstNumber} onChange={(e) => setNewOrg({...newOrg, gstNumber: e.target.value})} className="form-input" placeholder="29AAACT1234F1Z5" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Contract Value (₹)</label>
                    <input type="number" value={newOrg.contractValue} onChange={(e) => setNewOrg({...newOrg, contractValue: e.target.value})} className="form-input" placeholder="450000" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Invoice Number</label>
                    <input type="text" value={newOrg.invoiceNumber} onChange={(e) => setNewOrg({...newOrg, invoiceNumber: e.target.value})} className="form-input" placeholder="INV-TCS-01" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">City</label>
                    <input type="text" value={newOrg.city} onChange={(e) => setNewOrg({...newOrg, city: e.target.value})} className="form-input" placeholder="Bangalore" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Country</label>
                    <input type="text" value={newOrg.country} onChange={(e) => setNewOrg({...newOrg, country: e.target.value})} className="form-input" placeholder="India" />
                  </div>
                </div>
                <button type="submit" className="btn-primary mt-2">Log Organization Account</button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ── 5. OUTREACH CENTER (COMMUNICATIONS LOGS) ── */}
      {activeTab === 'comms' && (
        <div className="flex flex-col gap-6 animate-fade-in text-xs">
          {/* Header Actions */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Communication Outreach Hub</h3>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCommLogModalOpen(true)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold bg-white focus:outline-none cursor-pointer"
              >
                Log Touchpoint
              </button>
              <button
                onClick={() => setTemplateModalOpen(true)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold bg-white focus:outline-none cursor-pointer"
              >
                Create Template
              </button>
              <button
                onClick={() => setCampaignModalOpen(true)}
                className="btn-primary flex items-center gap-2 py-2 text-xs font-semibold cursor-pointer"
              >
                Launch Campaign
              </button>
            </div>
          </div>

          {/* Sub-tab navigation */}
          <div className="flex gap-4 border-b border-slate-200 pb-2">
            <button
              onClick={() => setCommsSubTab('logs')}
              className={`pb-1 text-xs font-bold transition-colors cursor-pointer focus:outline-none ${
                commsSubTab === 'logs' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Direct Touchpoint Logs
            </button>
            <button
              onClick={() => setCommsSubTab('templates')}
              className={`pb-1 text-xs font-bold transition-colors cursor-pointer focus:outline-none ${
                commsSubTab === 'templates' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Email Templates
            </button>
            <button
              onClick={() => setCommsSubTab('campaigns')}
              className={`pb-1 text-xs font-bold transition-colors cursor-pointer focus:outline-none ${
                commsSubTab === 'campaigns' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Bulk Campaigns
            </button>
          </div>

          {/* View rendering based on Comms Subtab */}
          {commsSubTab === 'logs' && (
            <div className="glass-panel rounded-xl overflow-hidden animate-fade-in">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                    <th className="p-4">Timestamp</th>
                    <th className="p-4">Sender</th>
                    <th className="p-4">Recipient</th>
                    <th className="p-4">Channel</th>
                    <th className="p-4">Subject</th>
                    <th className="p-4">Summary Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {commsLogs.map((log) => (
                    <tr key={log.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="p-4 text-slate-400 font-semibold">{new Date(log.createdAt).toLocaleString()}</td>
                      <td className="p-4 font-bold text-slate-800">{log.sender ? log.sender.name : 'System/API'}</td>
                      <td className="p-4 font-semibold text-slate-700">{log.recipientEmail || log.recipientPhone || 'N/A'}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          log.channel === 'Call' ? 'bg-blue-100 text-blue-700' :
                          log.channel === 'WhatsApp' ? 'bg-emerald-100 text-emerald-700' :
                          log.channel === 'Email' ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {log.channel}
                        </span>
                      </td>
                      <td className="p-4 text-slate-850 font-bold">{log.subject}</td>
                      <td className="p-4 text-slate-500 max-w-md truncate">{log.notes}</td>
                    </tr>
                  ))}
                  {commsLogs.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center py-8 text-slate-400 font-medium">No direct touchpoint logs recorded.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {commsSubTab === 'templates' && (
            <div className="glass-panel p-6 rounded-xl flex flex-col gap-4 animate-fade-in">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">Available Email Templates</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {templates.map((temp) => (
                  <div key={temp.id} className="bg-slate-50 p-4 border border-slate-200 rounded-lg flex flex-col gap-1 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 text-xs">{temp.name}</span>
                      <span className="px-2 py-0.5 rounded text-[8px] font-bold uppercase bg-blue-100 text-blue-700">
                        {temp.layout || 'professional'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold mb-1">Subject: {temp.subject}</span>
                    <p className="text-[11px] text-slate-600 bg-white p-2 rounded border border-slate-100 font-medium leading-relaxed whitespace-pre-wrap">{temp.body}</p>
                  </div>
                ))}
                {templates.length === 0 && (
                  <span className="text-xs text-slate-400 text-center py-6 col-span-2">No templates created yet.</span>
                )}
              </div>
            </div>
          )}

          {commsSubTab === 'campaigns' && (
            <div className="glass-panel p-6 rounded-xl flex flex-col gap-4 animate-fade-in">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">Outreach Campaign Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {campaigns.map((c) => (
                  <div key={c.id} className="bg-slate-50 p-4 border border-slate-200 rounded-lg flex flex-col gap-3 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 text-xs">{c.name}</span>
                      <span className="text-[10px] text-slate-400 font-semibold">{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    {/* Performance bars */}
                    <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
                      <div className="bg-blue-50 text-blue-700 p-2 rounded">
                        <span>{c.sentCount} Sent</span>
                      </div>
                      <div className="bg-emerald-50 text-emerald-700 p-2 rounded">
                        <span>{c.openedCount} Opened</span>
                      </div>
                      <div className="bg-violet-50 text-violet-700 p-2 rounded">
                        <span>{c.clickedCount} Clicked</span>
                      </div>
                    </div>
                    <div className="flex justify-between text-[9px] text-slate-400 font-semibold border-t border-slate-150 pt-2 -mt-1">
                      <span>Bounces: {c.bouncedCount}</span>
                      <span>Failed: {c.failedCount}</span>
                    </div>
                  </div>
                ))}
                {campaigns.length === 0 && (
                  <span className="text-xs text-slate-400 text-center py-6 col-span-2">No campaigns dispatched yet.</span>
                )}
              </div>
            </div>
          )}

          {/* Template Modal */}
          {templateModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateTemplate} className="bg-white rounded-xl max-w-4xl w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Add Email Template</h3>
                  <button type="button" onClick={() => setTemplateModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[500px]">
                  {/* Left Column: Form Editor */}
                  <div className="flex flex-col gap-3 overflow-y-auto pr-2 text-xs">
                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-slate-700">Template Name *</label>
                      <input type="text" required value={newTemplate.name} onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})} className="form-input" placeholder="Welcome Email" />
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-slate-700">Layout Theme</label>
                      <select value={newTemplate.layout} onChange={(e) => setNewTemplate({...newTemplate, layout: e.target.value})} className="form-select">
                        <option value="professional">🔵 Professional Newsletter</option>
                        <option value="academic">🟡 Academic Announcement</option>
                        <option value="modern">🟣 Modern Gradient</option>
                        <option value="dark">⚫ Dark Luxury</option>
                        <option value="warm">🟠 Warm Corporate</option>
                        <option value="plain">⬜ Plain Text</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-slate-700">Email Subject Line *</label>
                      <input id="template-subject" type="text" required value={newTemplate.subject} onChange={(e) => setNewTemplate({...newTemplate, subject: e.target.value})} className="form-input" placeholder="Welcome to EdMentor Career Programs!" />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-slate-700">Template Body (HTML/Text) *</label>
                      <textarea id="template-body" required value={newTemplate.body} onChange={(e) => setNewTemplate({...newTemplate, body: e.target.value})} className="form-input font-mono" rows="8" placeholder="Hi {{name}},\n\nWelcome to EdMentor..." />
                    </div>

                    {/* Placeholder panel */}
                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-slate-600 text-[10px] uppercase tracking-wider">Clickable Dynamic Tags</label>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {[
                          { tag: '{{name}}', label: 'Student Name' },
                          { tag: '{{email}}', label: 'Student Email' },
                          { tag: '{{program}}', label: 'Program' },
                          { tag: '{{batch}}', label: 'Batch' },
                          { tag: '{{total_fees}}', label: 'Total Fees' },
                          { tag: '{{amount_paid}}', label: 'Amount Paid' },
                          { tag: '{{pending_amount}}', label: 'Pending Amount' },
                          { tag: '{{sender_name}}', label: 'Sender Name' }
                        ].map(item => (
                          <button
                            type="button"
                            key={item.tag}
                            onClick={() => {
                              const textarea = document.getElementById('template-body');
                              if (textarea) {
                                const start = textarea.selectionStart;
                                const end = textarea.selectionEnd;
                                const text = textarea.value;
                                const before = text.substring(0, start);
                                const after = text.substring(end, text.length);
                                const newBody = before + item.tag + after;
                                setNewTemplate({ ...newTemplate, body: newBody });
                                setTimeout(() => {
                                  textarea.focus();
                                  textarea.setSelectionRange(start + item.tag.length, start + item.tag.length);
                                }, 50);
                              } else {
                                setNewTemplate({ ...newTemplate, body: newTemplate.body + item.tag });
                              }
                            }}
                            className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded text-[10px] font-bold text-slate-700 cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Live Responsive Layout Preview */}
                  <div className="border border-slate-250 rounded-xl overflow-hidden bg-slate-50 flex flex-col h-full shadow-inner">
                    <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <span>Live Layout Preview (Sandbox Mode)</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold capitalize ${
                        newTemplate.layout === 'professional' ? 'bg-blue-100 text-blue-700' :
                        newTemplate.layout === 'academic' ? 'bg-amber-100 text-amber-700' :
                        newTemplate.layout === 'modern' ? 'bg-purple-100 text-purple-700' :
                        newTemplate.layout === 'dark' ? 'bg-zinc-800 text-cyan-400' :
                        newTemplate.layout === 'warm' ? 'bg-orange-100 text-orange-700' :
                        'bg-slate-200 text-slate-600'
                      }`}>
                        {newTemplate.layout}
                      </span>
                    </div>
                    <iframe
                      title="Template Live Preview"
                      srcDoc={getTemplatePreviewHtml()}
                      className="w-full flex-1 border-0 bg-slate-50"
                      sandbox="allow-same-origin"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-3 mt-1 text-xs">
                  <button type="button" onClick={() => setTemplateModalOpen(false)} className="px-4 py-2 border border-slate-250 hover:bg-slate-50 rounded-lg font-bold text-slate-700 cursor-pointer">Cancel</button>
                  <button type="submit" className="btn-primary">Publish Template</button>
                </div>
              </form>
            </div>
          )}

          {/* Campaign Modal */}
          {campaignModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleLaunchCampaign} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Launch Bulk Emailer</h3>
                  <button type="button" onClick={() => setCampaignModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Campaign Name</label>
                  <input type="text" required value={newCampaign.campaignName} onChange={(e) => setNewCampaign({...newCampaign, campaignName: e.target.value})} className="form-input" placeholder="June Cohort Announcement" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Outreach Email Template</label>
                  <select required value={newCampaign.templateId} onChange={(e) => setNewCampaign({...newCampaign, templateId: e.target.value})} className="form-select">
                    <option value="">Select template...</option>
                    {templates.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Filter Group</label>
                    <select 
                      value={newCampaign.filterType} 
                      onChange={(e) => {
                        const type = e.target.value;
                        let defaultVal = 'Interested';
                        if (type === 'program') {
                          const uniqueProgs = Array.from(new Set(customers.map(c => c.programPurchased).filter(Boolean)));
                          defaultVal = uniqueProgs[0] || 'Full Stack Web Development';
                        } else if (type === 'batch') {
                          const uniqueBatches = Array.from(new Set(customers.map(c => c.batch).filter(Boolean)));
                          defaultVal = uniqueBatches[0] || 'Batch-A';
                        }
                        setNewCampaign({...newCampaign, filterType: type, filterValue: defaultVal});
                      }} 
                      className="form-select"
                    >
                      <option value="leadStatus">Lead status</option>
                      <option value="program">Student Program</option>
                      <option value="batch">Student Batch</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Filter Match Value</label>
                    {newCampaign.filterType === 'leadStatus' ? (
                      <select 
                        value={newCampaign.filterValue} 
                        onChange={(e) => setNewCampaign({...newCampaign, filterValue: e.target.value})} 
                        className="form-select"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Interested">Interested</option>
                        <option value="Negotiation">Negotiation</option>
                        <option value="Converted">Converted</option>
                        <option value="Lost">Lost</option>
                      </select>
                    ) : newCampaign.filterType === 'program' ? (
                      <select 
                        value={newCampaign.filterValue} 
                        onChange={(e) => setNewCampaign({...newCampaign, filterValue: e.target.value})} 
                        className="form-select"
                      >
                        {Array.from(new Set(customers.map(c => c.programPurchased).filter(Boolean))).length > 0 ? (
                          Array.from(new Set(customers.map(c => c.programPurchased).filter(Boolean))).map(prog => (
                            <option key={prog} value={prog}>{prog}</option>
                          ))
                        ) : (
                          <>
                            <option value="Full Stack Web Development">Full Stack Web Development</option>
                            <option value="Artificial Intelligence & ML">Artificial Intelligence & ML</option>
                            <option value="Data Analytics">Data Analytics</option>
                          </>
                        )}
                      </select>
                    ) : (
                      <select 
                        value={newCampaign.filterValue} 
                        onChange={(e) => setNewCampaign({...newCampaign, filterValue: e.target.value})} 
                        className="form-select"
                      >
                        {Array.from(new Set(customers.map(c => c.batch).filter(Boolean))).length > 0 ? (
                          Array.from(new Set(customers.map(c => c.batch).filter(Boolean))).map(b => (
                            <option key={b} value={b}>{b}</option>
                          ))
                        ) : (
                          <>
                            <option value="Batch-A-FSWD">Batch-A-FSWD</option>
                            <option value="Batch-A">Batch-A</option>
                            <option value="Batch-B">Batch-B</option>
                            <option value="Batch-C">Batch-C</option>
                          </>
                        )}
                      </select>
                    )}
                  </div>
                </div>
                <button type="submit" className="btn-primary mt-2">Dispatch Campaign</button>
              </form>
            </div>
          )}

          {/* Manual Log Touchpoint Modal inside Comms Tab */}
          {commLogModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateCommLog} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Log Interaction Touchpoint</h3>
                  <button type="button" onClick={() => setCommLogModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Target Pipeline Group</label>
                  <select
                    value={newCommLog.targetType}
                    onChange={(e) => setNewCommLog({...newCommLog, targetType: e.target.value, leadId: '', customerId: '', recipientEmail: '', recipientPhone: ''})}
                    className="form-select"
                  >
                    <option value="lead">Sales Lead</option>
                    <option value="customer">Enrolled Customer</option>
                  </select>
                </div>
                {newCommLog.targetType === 'lead' ? (
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Select Lead</label>
                    <select
                      required
                      value={newCommLog.leadId}
                      onChange={(e) => {
                        const selectedLead = leads.find(l => String(l.id) === e.target.value);
                        setNewCommLog({
                          ...newCommLog,
                          leadId: e.target.value,
                          recipientEmail: selectedLead ? selectedLead.email : '',
                          recipientPhone: selectedLead ? selectedLead.phone : ''
                        });
                      }}
                      className="form-select"
                    >
                      <option value="">Choose lead...</option>
                      {leads.map(l => (
                        <option key={l.id} value={l.id}>{l.name} ({l.status})</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Select Customer</label>
                    <select
                      required
                      value={newCommLog.customerId}
                      onChange={(e) => {
                        const selectedCust = customers.find(c => String(c.id) === e.target.value);
                        setNewCommLog({
                          ...newCommLog,
                          customerId: e.target.value,
                          recipientEmail: selectedCust ? selectedCust.email : '',
                          recipientPhone: selectedCust ? selectedCust.phone : ''
                        });
                      }}
                      className="form-select"
                    >
                      <option value="">Choose customer...</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.programPurchased})</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Channel</label>
                    <select
                      value={newCommLog.channel}
                      onChange={(e) => setNewCommLog({...newCommLog, channel: e.target.value})}
                      className="form-select"
                    >
                      <option value="Call">Phone Call</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Email">Email</option>
                      <option value="Meeting">Meeting</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Duration (seconds)</label>
                    <input
                      type="number"
                      value={newCommLog.duration}
                      onChange={(e) => setNewCommLog({...newCommLog, duration: e.target.value})}
                      className="form-input"
                      placeholder="60"
                    />
                  </div>
                </div>
                {newCommLog.channel === 'Email' && (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="checkbox"
                      id="salesSendActualEmailCommsTab"
                      checked={newCommLog.sendActualEmail || false}
                      onChange={(e) => setNewCommLog({...newCommLog, sendActualEmail: e.target.checked})}
                      className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 border-slate-300 cursor-pointer"
                    />
                    <label htmlFor="salesSendActualEmailCommsTab" className="font-semibold text-slate-700 cursor-pointer select-none">
                      Send actual email via Resend
                    </label>
                  </div>
                )}
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Subject / Purpose</label>
                  <input
                    type="text"
                    required
                    value={newCommLog.subject}
                    onChange={(e) => setNewCommLog({...newCommLog, subject: e.target.value})}
                    className="form-input"
                    placeholder="Brief objective summary..."
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Detailed Notes</label>
                  <textarea
                    required
                    value={newCommLog.notes}
                    onChange={(e) => setNewCommLog({...newCommLog, notes: e.target.value})}
                    className="form-input"
                    rows="3"
                    placeholder="Provide details about the conversation..."
                  />
                </div>
                <button type="submit" className="btn-primary mt-2">Log Touchpoint</button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ── 6. SALES REPORT PANEL ── */}
      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
          {/* Sources breakdown */}
          <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider">My Lead Sources Distribution</h4>
            <div className="flex flex-col gap-3 mt-2">
              {salesReport.leadSources.map((ls, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-650">
                    <span>{ls.source}</span>
                    <span>{ls.count} leads</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-violet-600 h-full rounded-full" style={{ width: `${Math.min(100, (ls.count / 10) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status stages */}
          <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider">Sales Funnel Conversion Rate</h4>
            <div className="flex flex-col gap-3 mt-2">
              {salesReport.conversionStages.map((cs, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-650">
                    <span>{cs.status}</span>
                    <span>{cs.count} leads</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${Math.min(100, (cs.count / 10) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Invoice Modal dialog */}
      {invoiceModalOpen && invoiceData && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto text-xs">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-100 my-8">
            {/* Modal toolbar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 no-print">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{invoiceData.type === 'student' ? '🎓' : '🏢'}</span>
                <div>
                  <p className="font-black text-slate-800 text-sm">{invoiceData.invoiceNumber}</p>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{invoiceData.type === 'student' ? 'Student Fee Receipt' : 'B2B Contract Invoice'}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >🖨 Print / PDF</button>
                <button onClick={() => { setInvoiceModalOpen(false); setInvoiceData(null); }} className="text-slate-400 hover:text-slate-600 font-bold text-lg leading-none cursor-pointer">✕</button>
              </div>
            </div>

            {/* Invoice Body */}
            <div id="invoice-print-area" className="p-8 text-xs text-slate-700">
              {/* Header */}
              <div className="flex items-start justify-between mb-8">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white text-sm font-black">E</div>
                    <span className="font-black text-slate-900 text-lg">EdMentor</span>
                  </div>
                  <p className="text-slate-400">Career Programs & Institutional Training</p>
                  <p className="text-slate-400 mt-0.5">support@edmentor.in · edmentor.in</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-slate-300 uppercase tracking-wider">INVOICE</p>
                  <p className="font-bold text-slate-800 mt-1">{invoiceData.invoiceNumber}</p>
                  <p className="text-slate-400 mt-0.5">Date: {invoiceData.invoiceDate}</p>
                  {invoiceData.dueDate && invoiceData.dueDate !== 'N/A' && (
                    <p className="text-amber-600 font-bold mt-0.5">Due: {invoiceData.dueDate}</p>
                  )}
                </div>
              </div>

              {/* Bill To */}
              <div className="bg-slate-50 rounded-xl p-4 mb-6">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">BILL TO</p>
                {invoiceData.type === 'student' ? (
                  <div>
                    <p className="font-black text-slate-900 text-sm">{invoiceData.student?.name}</p>
                    <p className="text-slate-500 mt-0.5">{invoiceData.student?.email} · {invoiceData.student?.phone || 'No phone'}</p>
                    <p className="text-slate-500 mt-0.5">Program: <strong>{invoiceData.student?.programPurchased}</strong> · Batch: <strong>{invoiceData.student?.batch}</strong></p>
                    <p className="text-slate-500 mt-0.5">Enrolled: {invoiceData.student?.enrollmentDate ? new Date(invoiceData.student.enrollmentDate).toLocaleDateString('en-IN') : '—'}</p>
                  </div>
                ) : (
                  <div>
                    <p className="font-black text-slate-900 text-sm">{invoiceData.org?.name}</p>
                    <p className="text-slate-500 mt-0.5">{invoiceData.org?.industry} · {invoiceData.org?.city}, {invoiceData.org?.country}</p>
                    <p className="text-slate-500 mt-0.5">GST: <strong>{invoiceData.org?.gstNumber || 'Not Provided'}</strong></p>
                    {invoiceData.org?.website && <p className="text-blue-600 mt-0.5">{invoiceData.org.website}</p>}
                  </div>
                )}
              </div>

              {/* Items Table */}
              {invoiceData.type === 'student' ? (
                <div>
                  <table className="w-full border-collapse mb-4">
                    <thead>
                      <tr className="bg-slate-800 text-white">
                        <th className="p-2.5 text-left font-semibold">Description</th>
                        <th className="p-2.5 text-right font-semibold">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-100">
                        <td className="p-2.5">
                          <p className="font-semibold text-slate-800">{invoiceData.student?.programPurchased} – Course Fees</p>
                          <p className="text-slate-400 text-[10px] mt-0.5">Batch: {invoiceData.student?.batch}</p>
                        </td>
                        <td className="p-2.5 text-right font-bold text-slate-800">₹{(invoiceData.summary?.totalFees || 0).toLocaleString('en-IN')}</td>
                      </tr>
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-50">
                        <td className="p-2.5 font-semibold">Amount Paid</td>
                        <td className="p-2.5 text-right font-bold text-emerald-600">₹{(invoiceData.summary?.amountPaid || 0).toLocaleString('en-IN')}</td>
                      </tr>
                      <tr className="bg-amber-50">
                        <td className="p-2.5 font-bold text-amber-800">Balance Due</td>
                        <td className="p-2.5 text-right font-black text-amber-700 text-base">₹{(invoiceData.summary?.pendingAmount || 0).toLocaleString('en-IN')}</td>
                      </tr>
                    </tfoot>
                  </table>

                  {/* Payment History */}
                  {(invoiceData.payments || []).length > 0 && (
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2 mt-4">PAYMENT HISTORY</p>
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="bg-slate-100 text-slate-600">
                            <th className="p-2 text-left font-semibold text-[10px]">Date</th>
                            <th className="p-2 text-left font-semibold text-[10px]">Method</th>
                            <th className="p-2 text-left font-semibold text-[10px]">Notes</th>
                            <th className="p-2 text-right font-semibold text-[10px]">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {invoiceData.payments.map((p, i) => (
                            <tr key={i} className="border-b border-slate-50">
                              <td className="p-2">{new Date(p.paymentDate).toLocaleDateString('en-IN')}</td>
                              <td className="p-2">{p.paymentMethod || '—'}</td>
                              <td className="p-2 text-slate-450">{p.notes || '—'}</td>
                              <td className="p-2 text-right font-bold text-emerald-600">₹{Number(p.amountPaid).toLocaleString('en-IN')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
                <table className="w-full border-collapse mb-4 text-xs">
                  <thead>
                    <tr className="bg-slate-800 text-white">
                      <th className="p-2.5 text-left font-semibold">Description</th>
                      <th className="p-2.5 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="p-2.5 font-semibold text-slate-800">Corporate Training Contract</td>
                      <td className="p-2.5 text-right font-bold">₹{(invoiceData.summary?.contractValue || 0).toLocaleString('en-IN')}</td>
                    </tr>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      <td className="p-2.5 text-slate-500">GST Amount</td>
                      <td className="p-2.5 text-right text-slate-500">₹{(invoiceData.summary?.gstAmount || 0).toLocaleString('en-IN')}</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="bg-indigo-50">
                      <td className="p-2.5 font-black text-indigo-800">Total Payable (incl. GST)</td>
                      <td className="p-2.5 text-right font-black text-indigo-700 text-base">₹{(invoiceData.summary?.totalWithGst || 0).toLocaleString('en-IN')}</td>
                    </tr>
                  </tfoot>
                </table>
              )}

              {/* Status Badge */}
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
                <p className="text-[9px] text-slate-300 uppercase tracking-wider">Thank you for choosing EdMentor Career Programs</p>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  invoiceData.summary?.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                  invoiceData.summary?.paymentStatus === 'Partially Paid' ? 'bg-amber-100 text-amber-700' :
                  'bg-red-100 text-red-700'
                }`}>{invoiceData.summary?.paymentStatus}</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SalesDashboard;
