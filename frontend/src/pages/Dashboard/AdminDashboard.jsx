import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { 
  Users, Target, LifeBuoy, Building2, Mail, BarChart3, 
  Trash2, Edit, AlertCircle, CheckCircle2, TrendingUp, DollarSign,
  ChevronRight, Calendar, User, Eye, PlusCircle, LayoutGrid, ListFilter
} from 'lucide-react';

const AdminDashboard = ({ activeTab }) => {
  const { user } = useAuth();
  const { addToast } = useToast();

  // Unified data stores
  const [users, setUsers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [commsLogs, setCommsLogs] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [selectedUserStats, setSelectedUserStats] = useState(null);

  // Custom states for tickets and communications
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({ customerName: '', customerId: '', issueType: 'Technical', description: '', priority: 'Medium', assignedTo: '' });
  const [commsSubTab, setCommsSubTab] = useState('logs');
  const [commLogModalOpen, setCommLogModalOpen] = useState(false);
  const [newCommLog, setNewCommLog] = useState({ targetType: 'lead', leadId: '', customerId: '', channel: 'Call', subject: 'Admin Touchpoint', notes: '', duration: '', recipientEmail: '', recipientPhone: '', sendActualEmail: false });

  // Stats summaries
  const [salesReport, setSalesReport] = useState({ leadSources: [], conversionStages: [], revenue: {} });
  const [supportReport, setSupportReport] = useState({ ticketCategories: [], avgResolutionTime: 0, engineerPerformance: [] });
  const [businessReport, setBusinessReport] = useState({ revenueByProgram: [], monthlyRevenue: [], b2bContributions: [] });

  // Creation forms toggles
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'sales', phone: '', department: '', employeeId: '' });

  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [newLead, setNewLead] = useState({ name: '', email: '', phone: '', source: 'Manual Entry', interestedProgram: '', expectedBudget: '', notes: '', priority: 'Cold' });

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

  // Reports sub-tab state
  const [reportSubTab, setReportSubTab] = useState('overview');

  // Modals for editing details
  const [assignLeadId, setAssignLeadId] = useState(null);
  const [assignLeadUserId, setAssignLeadUserId] = useState('');
  
  const [assignTicketId, setAssignTicketId] = useState(null);
  const [assignTicketUserId, setAssignTicketUserId] = useState('');

  const [lostLeadId, setLostLeadId] = useState(null);
  const [lostReasonText, setLostReasonText] = useState('');

  // Bulk assignment selection
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [bulkAssignUserId, setBulkAssignUserId] = useState('');

  // Edit and payment states for Student Directory
  const [editCustomerModalOpen, setEditCustomerModalOpen] = useState(false);
  const [editCustomerObj, setEditCustomerObj] = useState(null);
  const [editCustomerFields, setEditCustomerFields] = useState({ programPurchased: '', batch: '', courseProgress: 0, completionStatus: 'Not Started' });
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentCustomerObj, setPaymentCustomerObj] = useState(null);
  const [paymentFields, setPaymentFields] = useState({ amountPaid: '', paymentMethod: 'UPI', notes: '' });

  // Add manually enrolled student states
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    college: '',
    degree: 'Unspecified',
    graduationYear: new Date().getFullYear(),
    company: 'N/A',
    role: 'Student',
    programPurchased: '',
    batch: '',
    totalFees: '',
    amountPaid: '',
    courseProgress: 0,
    completionStatus: 'Not Started'
  });


  // Fetch all administrative telemetry on activeTab change
  const loadAdminData = useCallback(async () => {
    if (!user) return;
    try {
      const headers = { 'Authorization': `Bearer ${user.token}` };
      
      if (activeTab === 'users' || activeTab === 'leads' || activeTab === 'tickets') {
        const res = await fetch('/api/users', { headers });
        const json = await res.json();
        if (json.success) setUsers(json.data);
      }

      if (activeTab === 'leads' || activeTab === 'pipeline') {
        const res = await fetch('/api/leads', { headers });
        const json = await res.json();
        if (json.success) setLeads(json.data);
      }

      if (activeTab === 'tickets' || activeTab === 'customers') {
        const res = await fetch('/api/tickets', { headers });
        const json = await res.json();
        if (json.success) setTickets(json.data);

        const resCust = await fetch('/api/customers', { headers });
        const jsonCust = await resCust.json();
        if (jsonCust.success) setCustomers(jsonCust.data);
      }

      if (activeTab === 'b2b') {
        const res = await fetch('/api/b2b', { headers });
        const json = await res.json();
        if (json.success) setOrgs(json.data);
      }

      if (activeTab === 'comms') {
        const resTemplates = await fetch('/api/comms/templates', { headers });
        const jsonT = await resTemplates.json();
        if (jsonT.success) setTemplates(jsonT.data);

        const resCampaigns = await fetch('/api/comms/campaigns', { headers });
        const jsonC = await resCampaigns.json();
        if (jsonC.success) setCampaigns(jsonC.data);

        const resLogs = await fetch('/api/comms/logs', { headers });
        const jsonL = await resLogs.json();
        if (jsonL.success) setCommsLogs(jsonL.data);

        const resLeads = await fetch('/api/leads', { headers });
        const jsonLeads = await resLeads.json();
        if (jsonLeads.success) setLeads(jsonLeads.data);

        const resCust = await fetch('/api/customers', { headers });
        const jsonCust = await resCust.json();
        if (jsonCust.success) setCustomers(jsonCust.data);
      }

      if (activeTab === 'reports' || activeTab === 'dashboard') {
        const rSales = await fetch('/api/reports/sales', { headers });
        const jSales = await rSales.json();
        if (jSales.success) setSalesReport(jSales.data);

        const rSupp = await fetch('/api/reports/support', { headers });
        const jSupp = await rSupp.json();
        if (jSupp.success) setSupportReport(jSupp.data);

        const rBiz = await fetch('/api/reports/business', { headers });
        const jBiz = await rBiz.json();
        if (jBiz.success) setBusinessReport(jBiz.data);
      }

      if (activeTab === 'activity') {
        // Fetch users for filters and real logs
        const res = await fetch('/api/users', { headers });
        const json = await res.json();
        if (json.success) {
          setUsers(json.data);
        }
        try {
          const resLogs = await fetch('/api/reports/activity-logs', { headers });
          const jsonLogs = await resLogs.json();
          if (jsonLogs.success) {
            setActivityLogs(jsonLogs.data);
          }
        } catch (logErr) {
          console.error('Error loading real activity logs, using mock:', logErr);
          setActivityLogs([
            { id: 1, action: 'User Login', details: 'System Admin logged in', createdAt: new Date().toISOString(), ipAddress: '127.0.0.1' },
            { id: 2, action: 'Lead Capture Integration', details: 'Auto captured lead: Pooja Hegde', createdAt: new Date(Date.now() - 3600000).toISOString(), ipAddress: 'Website Hook' },
            { id: 3, action: 'Lead Conversion', details: 'Converted lead Sneha Reddy to Customer Profile', createdAt: new Date(Date.now() - 7200000).toISOString(), ipAddress: '127.0.0.1' }
          ]);
        }
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
    }
  }, [user, activeTab]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  // Handle staff creation
  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(newUser)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Staff user created successfully!', 'success');
        setUserModalOpen(false);
        setNewUser({ name: '', email: '', password: '', role: 'sales', phone: '', department: '', employeeId: '' });
        loadAdminData();
      } else {
        addToast(json.message || 'Failed to create user', 'error');
      }
    } catch (err) {
      addToast('Network error creating user', 'error');
    }
  };

  // Toggle Staff status (active/suspended)
  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
      const res = await fetch(`/api/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      const json = await res.json();
      if (json.success) {
        addToast(`Staff status updated to ${nextStatus}`, 'success');
        loadAdminData();
      }
    } catch (err) {
      addToast('Status toggle failed', 'error');
    }
  };

  // Retrieve user performance dash
  const viewUserStats = async (userId) => {
    try {
      const res = await fetch(`/api/users/${userId}/dashboard`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const json = await res.json();
      if (json.success) {
        setSelectedUserStats(json.data);
      }
    } catch (err) {
      addToast('Failed to load user performance', 'error');
    }
  };

  // Lead CRUD & Operations
  const handleCreateLead = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(newLead)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Lead recorded successfully!', 'success');
        setLeadModalOpen(false);
        setNewLead({ name: '', email: '', phone: '', source: 'Manual Entry', interestedProgram: '', expectedBudget: '', notes: '', priority: 'Cold' });
        loadAdminData();
      }
    } catch (err) {
      addToast('Error creating lead', 'error');
    }
  };

  const handleAssignLead = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/leads/${assignLeadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ assignedTo: assignLeadUserId })
      });
      const json = await res.json();
      if (json.success) {
        addToast('Lead salesperson assigned successfully!', 'success');
        setAssignLeadId(null);
        setAssignLeadUserId('');
        loadAdminData();
      }
    } catch (err) {
      addToast('Error assigning lead', 'error');
    }
  };

  const handleBulkAssignLeads = async (e) => {
    e.preventDefault();
    if (selectedLeads.length === 0 || !bulkAssignUserId) return;
    try {
      const res = await fetch('/api/leads/bulk-assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ leadIds: selectedLeads, userId: bulkAssignUserId })
      });
      const json = await res.json();
      if (json.success) {
        addToast(`Reassigned ${selectedLeads.length} leads successfully`, 'success');
        setSelectedLeads([]);
        setBulkAssignUserId('');
        loadAdminData();
      }
    } catch (err) {
      addToast('Bulk assignment failed', 'error');
    }
  };

  // Drag and Drop pipelines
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
        addToast(`Lead pipeline stage shifted to ${nextStage}`, 'success');
        loadAdminData();
      }
    } catch (err) {
      addToast('Pipeline shift error', 'error');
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
        loadAdminData();
      }
    } catch (err) {
      addToast('Mark lost error', 'error');
    }
  };

  // Support Ticket assignment
  const handleAssignTicket = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/tickets/${assignTicketId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ assignedTo: assignTicketUserId, status: 'Assigned' })
      });
      const json = await res.json();
      if (json.success) {
        addToast('Support engineer assigned!', 'success');
        setAssignTicketId(null);
        setAssignTicketUserId('');
        loadAdminData();
      }
    } catch (err) {
      addToast('Ticket assignment failed', 'error');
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
        loadAdminData();
      }
    } catch (err) {
      addToast('B2B registration error', 'error');
    }
  };

  // Communication templates & Campaign dispatches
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
        addToast('Template template created!', 'success');
        setTemplateModalOpen(false);
        setNewTemplate({ name: '', subject: '', body: '', layout: 'professional' });
        loadAdminData();
      }
    } catch (err) {
      addToast('Template creation failed', 'error');
    }
  };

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
        loadAdminData();
      } else {
        addToast(json.message || 'Campaign failed', 'error');
      }
    } catch (err) {
      addToast('Outreach dispatcher error', 'error');
    }
  };

  const handleSelectLead = (leadId) => {
    if (selectedLeads.includes(leadId)) {
      setSelectedLeads(selectedLeads.filter(id => id !== leadId));
    } else {
      setSelectedLeads([...selectedLeads, leadId]);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(newTicket)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Support ticket created successfully!', 'success');
        setTicketModalOpen(false);
        setNewTicket({ customerName: '', customerId: '', issueType: 'Technical', description: '', priority: 'Medium', assignedTo: '' });
        loadAdminData();
      } else {
        addToast(json.message || 'Failed to create ticket', 'error');
      }
    } catch (err) {
      addToast('Error creating ticket', 'error');
    }
  };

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
        setNewCommLog({ targetType: 'lead', leadId: '', customerId: '', channel: 'Call', subject: 'Admin Touchpoint', notes: '', duration: '', recipientEmail: '', recipientPhone: '', sendActualEmail: false });
        loadAdminData();
      } else {
        addToast(json.message || 'Failed to log interaction', 'error');
      }
    } catch (err) {
      addToast('Error logging interaction', 'error');
    }
  };

  const handleUpdateCustomer = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/customers/${editCustomerObj.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(editCustomerFields)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Student profile updated successfully!', 'success');
        setEditCustomerModalOpen(false);
        setEditCustomerObj(null);
        loadAdminData();
      } else {
        addToast(json.message || 'Failed to update student profile', 'error');
      }
    } catch (err) {
      addToast('Error updating student profile', 'error');
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/customers/${paymentCustomerObj.id}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(paymentFields)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Payment logged successfully!', 'success');
        setPaymentModalOpen(false);
        setPaymentCustomerObj(null);
        setPaymentFields({ amountPaid: '', paymentMethod: 'UPI', notes: '' });
        loadAdminData();
      } else {
        addToast(json.message || 'Failed to log payment', 'error');
      }
    } catch (err) {
      addToast('Error logging payment', 'error');
    }
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newCustomer,
        graduationYear: newCustomer.graduationYear ? Number(newCustomer.graduationYear) : undefined,
        totalFees: newCustomer.totalFees ? Number(newCustomer.totalFees) : 0,
        amountPaid: newCustomer.amountPaid ? Number(newCustomer.amountPaid) : 0,
        courseProgress: newCustomer.courseProgress ? Number(newCustomer.courseProgress) : 0
      };

      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Student profile added successfully!', 'success');
        setCustomerModalOpen(false);
        setNewCustomer({
          name: '',
          email: '',
          phone: '',
          college: '',
          degree: 'Unspecified',
          graduationYear: new Date().getFullYear(),
          company: 'N/A',
          role: 'Student',
          programPurchased: '',
          batch: '',
          totalFees: '',
          amountPaid: '',
          courseProgress: 0,
          completionStatus: 'Not Started'
        });
        loadAdminData();
      } else {
        addToast(json.message || 'Failed to add student profile', 'error');
      }
    } catch (err) {
      addToast('Error adding student profile', 'error');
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
      senderName: user ? user.name : 'System Admin'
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

  // Render sub sections inside dashboard based on activeTab
  return (
    <div className="w-full flex flex-col gap-6">

      {/* ── 1. GLOBAL TELEMETRY OVERVIEW ── */}
      {activeTab === 'dashboard' && (
        <div className="flex flex-col gap-6 animate-fade-in">
          {/* Main Stat row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Revenue</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  ₹{(salesReport.revenue.totalPaid || 0).toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold mt-1">
                  Billed: ₹{(salesReport.revenue.totalBilled || 0).toLocaleString()}
                </span>
              </div>
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                <DollarSign size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Leads Pipeline</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {leads.length || 0}
                </span>
                <span className="text-[10px] text-emerald-600 font-bold mt-1">
                  Active opportunities
                </span>
              </div>
              <div className="w-12 h-12 bg-violet-100 text-violet-600 rounded-lg flex items-center justify-center">
                <Target size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Open Tickets</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {tickets.filter(t => ['Open', 'Assigned', 'In Progress'].includes(t.status)).length || 0}
                </span>
                <span className="text-[10px] text-rose-500 font-semibold mt-1">
                  Avg SLA: {supportReport.avgResolutionTime || 0} mins
                </span>
              </div>
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-lg flex items-center justify-center">
                <LifeBuoy size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">B2B Clients</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {businessReport.b2bContributions.length || 0}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold mt-1">
                  Contract values logged
                </span>
              </div>
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center">
                <Building2 size={22} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue chart mockup */}
            <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Revenue Contribution by Program</h3>
              <div className="flex flex-col gap-3 mt-2">
                {businessReport.revenueByProgram.map((prog, i) => (
                  <div key={i} className="flex flex-col gap-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{prog.programPurchased}</span>
                      <span>₹{(Number(prog.revenue) || 0).toLocaleString()} ({prog.enrollmentCount} students)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: `${Math.min(100, (Number(prog.revenue) / 500000) * 100)}%` }} />
                    </div>
                  </div>
                ))}
                {businessReport.revenueByProgram.length === 0 && (
                  <span className="text-xs text-slate-400">No student payments recorded yet.</span>
                )}
              </div>
            </div>

            {/* Support metrics */}
            <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Support Engineers SLA Performance</h3>
              <div className="flex flex-col gap-4 mt-2">
                {supportReport.engineerPerformance.map((eng, i) => (
                  <div key={i} className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-800">{eng.name}</span>
                      <span className="text-[10px] text-slate-500 mt-0.5">ID: Support Team</span>
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">{eng.resolvedCount} Resolved</span>
                        <span className="text-[10px] text-slate-400">{eng.assignedCount} Assigned</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold text-[10px]">
                        {eng.assignedCount > 0 ? Math.round((eng.resolvedCount / eng.assignedCount) * 100) : 0}% Rate
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 2. USER/STAFF MANAGEMENT ── */}
      {activeTab === 'users' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Employee Staff List</h3>
            <button
              onClick={() => setUserModalOpen(true)}
              className="btn-primary text-xs font-semibold flex items-center gap-2"
            >
              <PlusCircle size={14} /> Add Employee
            </button>
          </div>

          <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <th className="p-4">Name / ID</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">{u.name}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">{u.employeeId || 'EM-N/A'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 font-medium">{u.email}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                        u.role === 'sales' ? 'bg-blue-100 text-blue-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 font-medium">{u.department || 'General'}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded font-bold uppercase text-[9px] ${
                        u.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-4 text-right flex items-center justify-end gap-2">
                      <button
                        onClick={() => viewUserStats(u.id)}
                        className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 focus:outline-none cursor-pointer"
                        title="View Telemetry Dashboard"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        onClick={() => toggleUserStatus(u.id, u.status)}
                        className="px-2.5 py-1 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 text-[10px] font-bold focus:outline-none cursor-pointer"
                      >
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* User performance stats popup */}
          {selectedUserStats && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-md font-bold text-slate-800">Staff Performance Dashboard</h3>
                  <button onClick={() => setSelectedUserStats(null)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold uppercase">
                    {selectedUserStats.user.name.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-900">{selectedUserStats.user.name}</span>
                    <span className="text-xs text-slate-500">{selectedUserStats.user.email}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div className="bg-slate-50 p-4 rounded-lg flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Leads Handled</span>
                    <span className="text-xl font-extrabold text-slate-800">{selectedUserStats.stats.leadsHandled}</span>
                    <span className="text-[10px] text-slate-500 mt-1">Conv. Rate: {selectedUserStats.stats.conversionRate}%</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Tickets Handled</span>
                    <span className="text-xl font-extrabold text-slate-800">{selectedUserStats.stats.ticketsHandled}</span>
                    <span className="text-[10px] text-slate-500 mt-1">Resolution Rate: {selectedUserStats.stats.resolutionRate}%</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 mt-2">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Recent Logs</h4>
                  <div className="max-h-36 overflow-y-auto flex flex-col gap-1">
                    {selectedUserStats.activityLogs.map((log) => (
                      <div key={log.id} className="text-[11px] bg-slate-50 p-2 rounded text-slate-600">
                        <span className="font-bold text-slate-700">{log.action}:</span> {log.details}
                      </div>
                    ))}
                    {selectedUserStats.activityLogs.length === 0 && (
                      <span className="text-xs text-slate-400">No logs found for this user.</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* User registration modal */}
          {userModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateUser} className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Add Staff Member</h3>
                  <button type="button" onClick={() => setUserModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Full Name</label>
                  <input type="text" required value={newUser.name} onChange={(e) => setNewUser({...newUser, name: e.target.value})} className="form-input" placeholder="Jane Doe" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Email Address</label>
                  <input type="email" required value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} className="form-input" placeholder="jane@edmentor.com" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Password</label>
                  <input type="password" required value={newUser.password} onChange={(e) => setNewUser({...newUser, password: e.target.value})} className="form-input" placeholder="••••••••" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Department</label>
                    <input type="text" value={newUser.department} onChange={(e) => setNewUser({...newUser, department: e.target.value})} className="form-input" placeholder="Sales / Helpdesk" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Employee ID</label>
                    <input type="text" value={newUser.employeeId} onChange={(e) => setNewUser({...newUser, employeeId: e.target.value})} className="form-input" placeholder="EM-SAL-12" />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Phone</label>
                  <input type="text" value={newUser.phone} onChange={(e) => setNewUser({...newUser, phone: e.target.value})} className="form-input" placeholder="9876543210" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Role</label>
                  <select value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value})} className="form-select">
                    <option value="sales">Sales Executive</option>
                    <option value="support">Support Engineer</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary mt-2">Provision Account</button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ── 3. LEADS LIST & BULK ASSIGNMENTS ── */}
      {activeTab === 'leads' && (
        <div className="flex flex-col gap-4 animate-fade-in text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Leads Listing</h3>
            <button
              onClick={() => setLeadModalOpen(true)}
              className="btn-primary flex items-center gap-2 py-2 text-xs font-semibold"
            >
              <PlusCircle size={14} /> Add Lead
            </button>
          </div>

          {/* Bulk Assign Panel */}
          {selectedLeads.length > 0 && (
            <div className="glass-panel p-4 rounded-xl flex items-center justify-between bg-blue-50/10 border-blue-200">
              <span className="font-bold text-slate-800">{selectedLeads.length} leads selected for reallocation:</span>
              <form onSubmit={handleBulkAssignLeads} className="flex items-center gap-3">
                <select
                  required
                  value={bulkAssignUserId}
                  onChange={(e) => setBulkAssignUserId(e.target.value)}
                  className="form-select py-1.5 w-48 text-[11px]"
                >
                  <option value="">Select Salesperson...</option>
                  {users.filter(u => u.role === 'sales').map(u => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
                <button type="submit" className="btn-primary py-1.5 text-[11px] font-bold">Assign Selected</button>
              </form>
            </div>
          )}

          <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <th className="p-4 w-12 text-center">
                    <input 
                      type="checkbox" 
                      onChange={(e) => {
                        if (e.target.checked) setSelectedLeads(leads.map(l => l.id));
                        else setSelectedLeads([]);
                      }}
                      checked={selectedLeads.length === leads.length && leads.length > 0}
                    />
                  </th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Program / Budget</th>
                  <th className="p-4">Lead Source</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Pipeline Status</th>
                  <th className="p-4">Assigned Sales</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={selectedLeads.includes(l.id)}
                        onChange={() => handleSelectLead(l.id)}
                      />
                    </td>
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
                        l.priority === 'Hot' ? 'bg-red-100 text-red-700' :
                        l.priority === 'Warm' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {l.priority}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold uppercase text-[9px]">
                        {l.status}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600 font-medium">
                      {l.salesperson ? l.salesperson.name : 'Unassigned'}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => { setAssignLeadId(l.id); setAssignLeadUserId(l.assignedTo || ''); }}
                        className="px-2.5 py-1 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 text-[10px] font-bold focus:outline-none cursor-pointer"
                      >
                        Reassign
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Lead Creation dialog */}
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

          {/* Lead Reassignment Dialog */}
          {assignLeadId && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleAssignLead} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Reassign Sales Representative</h3>
                  <button type="button" onClick={() => setAssignLeadId(null)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Salesperson</label>
                  <select
                    required
                    value={assignLeadUserId}
                    onChange={(e) => setAssignLeadUserId(e.target.value)}
                    className="form-select"
                  >
                    <option value="">Select salesperson...</option>
                    {users.filter(u => u.role === 'sales').map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn-primary mt-2">Update Assignment</button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ── 4. SALES KANBAN PIPELINE BOARD ── */}
      {activeTab === 'pipeline' && (
        <div className="flex flex-col gap-4 animate-fade-in text-xs h-[calc(100vh-12rem)]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Kanban Stage Pipeline</h3>
            <span className="text-xs text-slate-400">Drag to move leads between stages</span>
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
                        <span className="font-bold text-slate-600">{l.salesperson ? l.salesperson.name.split(' ')[0] : 'Unassigned'}</span>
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

      {/* ── 5. SUPPORT TICKETS QUEUE ── */}
      {activeTab === 'tickets' && (
        <div className="flex flex-col gap-4 animate-fade-in text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Global Ticket Triage Queue</h3>
            <button
              onClick={() => setTicketModalOpen(true)}
              className="btn-primary flex items-center gap-2 py-2 text-xs font-semibold"
            >
              <PlusCircle size={14} /> Create Ticket
            </button>
          </div>

          <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <th className="p-4">Ticket ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Ticket Status</th>
                  <th className="p-4">Assigned Engineer</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4 font-bold text-blue-600">{t.ticketId}</td>
                    <td className="p-4 font-semibold text-slate-800">{t.customerName}</td>
                    <td className="p-4 text-slate-600">{t.issueType}</td>
                    <td className="p-4 text-slate-500 max-w-xs truncate">{t.description}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        t.priority === 'Critical' ? 'bg-red-200 text-red-800' :
                        t.priority === 'High' ? 'bg-red-100 text-red-700' :
                        t.priority === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold uppercase text-[9px]">
                        {t.status}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600 font-medium">
                      {t.supportEngineer ? t.supportEngineer.name : 'Unassigned'}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => { setAssignTicketId(t.id); setAssignTicketUserId(t.assignedTo || ''); }}
                        className="px-2.5 py-1 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 text-[10px] font-bold focus:outline-none cursor-pointer"
                      >
                        Assign
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Ticket Assignment Dialog */}
          {assignTicketId && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleAssignTicket} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Assign Support Engineer</h3>
                  <button type="button" onClick={() => setAssignTicketId(null)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Support Engineer</label>
                  <select
                    required
                    value={assignTicketUserId}
                    onChange={(e) => setAssignTicketUserId(e.target.value)}
                    className="form-select"
                  >
                    <option value="">Select engineer...</option>
                    {users.filter(u => u.role === 'support').map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn-primary mt-2">Update Assignment</button>
              </form>
            </div>
          )}

          {/* Ticket Creation dialog */}
          {ticketModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateTicket} className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Create Support Ticket</h3>
                  <button type="button" onClick={() => setTicketModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Associated Customer</label>
                  <select
                    value={newTicket.customerId}
                    onChange={(e) => {
                      const selected = customers.find(c => String(c.id) === e.target.value);
                      setNewTicket({
                        ...newTicket,
                        customerId: e.target.value,
                        customerName: selected ? selected.name : ''
                      });
                    }}
                    className="form-select"
                  >
                    <option value="">Select Customer (Optional)...</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.programPurchased})</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Customer Name (Fallback/New)</label>
                  <input
                    type="text"
                    required
                    value={newTicket.customerName}
                    onChange={(e) => setNewTicket({...newTicket, customerName: e.target.value})}
                    className="form-input"
                    placeholder="Enter customer name if not in list"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Issue Category</label>
                    <select
                      value={newTicket.issueType}
                      onChange={(e) => setNewTicket({...newTicket, issueType: e.target.value})}
                      className="form-select"
                    >
                      <option value="Technical">Technical</option>
                      <option value="Finance">Finance</option>
                      <option value="General">General</option>
                      <option value="LMS Access">LMS Access</option>
                      <option value="Syllabus/Content">Syllabus/Content</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Priority</label>
                    <select
                      value={newTicket.priority}
                      onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})}
                      className="form-select font-semibold"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Assign Support Engineer</label>
                  <select
                    value={newTicket.assignedTo}
                    onChange={(e) => setNewTicket({...newTicket, assignedTo: e.target.value})}
                    className="form-select"
                  >
                    <option value="">Leave Unassigned...</option>
                    {users.filter(u => u.role === 'support').map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Description of Issue</label>
                  <textarea
                    required
                    rows="3"
                    value={newTicket.description}
                    onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                    className="form-input"
                    placeholder="Provide details about the issue..."
                  />
                </div>
                <button type="submit" className="btn-primary mt-2">Publish Ticket</button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ── 6. B2B ORGANIZATION DIRECTORY ── */}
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

      {/* ── 7. COMMUNICATION & BULK CAMPAIGNS ── */}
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
              <table className="w-full text-left border-collapse">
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
                        {newTemplate.layout === 'professional' ? '🔵 Professional' :
                         newTemplate.layout === 'academic' ? '🟡 Academic' :
                         newTemplate.layout === 'modern' ? '🟣 Modern' :
                         newTemplate.layout === 'dark' ? '⚫ Dark Luxury' :
                         newTemplate.layout === 'warm' ? '🟠 Warm Corporate' :
                         '⬜ Plain Text'}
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

          {/* Invoice Modal dialog */}
          {invoiceModalOpen && invoiceData && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-100 my-8">
                {/* Modal toolbar */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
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
                        const printContent = document.getElementById('invoice-print-area').innerHTML;
                        const w = window.open('', '_blank');
                        w.document.write(`<html><head><title>${invoiceData.invoiceNumber}</title><style>body{font-family:sans-serif;color:#111;padding:20px}table{width:100%;border-collapse:collapse}td,th{padding:8px;border:1px solid #e5e7eb}th{background:#f8fafc;font-weight:600}@media print{.no-print{display:none}}</style></head><body>${printContent}</body></html>`);
                        w.document.close();
                        w.print();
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
                                  <td className="p-2 text-slate-400">{p.notes || '—'}</td>
                                  <td className="p-2 text-right font-bold text-emerald-600">₹{Number(p.amountPaid).toLocaleString('en-IN')}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ) : (
                    <table className="w-full border-collapse mb-4">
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

          {/* Manual Log Touchpoint Modal */}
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
                      id="adminSendActualEmail"
                      checked={newCommLog.sendActualEmail || false}
                      onChange={(e) => setNewCommLog({...newCommLog, sendActualEmail: e.target.checked})}
                      className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 border-slate-300 cursor-pointer"
                    />
                    <label htmlFor="adminSendActualEmail" className="font-semibold text-slate-700 cursor-pointer select-none">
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

      {/* ── 8. REPORTING & ANALYTICS PANELS ── */}
      {activeTab === 'reports' && (
        <div className="flex flex-col gap-6 animate-fade-in text-xs">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-md font-bold text-slate-800">Analytics & Reports</h3>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
              {[['overview','Overview'],['sales','Sales'],['support','Support'],['financial','Financial'],['export','Export']].map(([k,l]) => (
                <button key={k} onClick={() => setReportSubTab(k)}
                  className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                    reportSubTab === k ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}>{l}</button>
              ))}
            </div>
          </div>

          {/* ── OVERVIEW ── */}
          {reportSubTab === 'overview' && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue Collected', value: `₹${(businessReport.totalCollected || 0).toLocaleString('en-IN')}`, color: 'from-blue-500 to-blue-600', icon: '💰' },
                  { label: 'Pending Fees', value: `₹${(businessReport.totalPending || 0).toLocaleString('en-IN')}`, color: 'from-amber-500 to-orange-500', icon: '⏳' },
                  { label: 'Active Students', value: businessReport.activeStudents || 0, color: 'from-emerald-500 to-teal-500', icon: '🎓' },
                  { label: 'Total Leads', value: salesReport.totalLeads || 0, color: 'from-violet-500 to-purple-600', icon: '🎯' },
                  { label: 'Leads Converted', value: salesReport.convertedLeads || 0, color: 'from-green-500 to-emerald-600', icon: '✅' },
                  { label: 'Conversion Rate', value: `${salesReport.conversionRate || 0}%`, color: 'from-cyan-500 to-blue-500', icon: '📈' },
                  { label: 'Open Tickets', value: supportReport.openTickets || 0, color: 'from-rose-500 to-red-600', icon: '🎫' },
                  { label: 'B2B Contract Value', value: `₹${(businessReport.b2bTotal || 0).toLocaleString('en-IN')}`, color: 'from-indigo-500 to-violet-600', icon: '🏢' },
                ].map((kpi, i) => (
                  <div key={i} className="rounded-xl overflow-hidden shadow-sm border border-slate-100">
                    <div className={`bg-gradient-to-br ${kpi.color} p-4 flex items-center justify-between`}>
                      <span className="text-2xl">{kpi.icon}</span>
                      <span className="text-white font-black text-xl leading-none">{kpi.value}</span>
                    </div>
                    <div className="bg-white px-3 py-2">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{kpi.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Revenue by program bars */}
              <div className="glass-panel p-5 rounded-xl">
                <h4 className="font-bold text-slate-800 mb-4 uppercase tracking-wider text-[11px]">Revenue by Program</h4>
                <div className="flex flex-col gap-3">
                  {(businessReport.revenueByProgram || []).map((prog, i) => {
                    const maxRev = Math.max(...(businessReport.revenueByProgram || []).map(p => p.revenue), 1);
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <span className="w-44 text-[10px] font-semibold text-slate-600 truncate shrink-0">{prog.programPurchased}</span>
                        <div className="flex-1 bg-slate-100 h-5 rounded-md overflow-hidden relative">
                          <div className="h-full rounded-md bg-gradient-to-r from-blue-500 to-indigo-600 transition-all"
                            style={{ width: `${Math.round((prog.revenue / maxRev) * 100)}%` }} />
                          <span className="absolute inset-0 flex items-center px-2 text-[9px] font-bold text-white drop-shadow">
                            ₹{prog.revenue.toLocaleString('en-IN')} ({prog.enrollmentCount} students)
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── SALES ── */}
          {reportSubTab === 'sales' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-panel p-5 rounded-xl flex flex-col gap-4">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Lead Source Performance</h4>
                <div className="flex flex-col gap-2.5">
                  {(salesReport.leadSources || []).map((ls, i) => {
                    const maxC = Math.max(...(salesReport.leadSources || []).map(s => s.count), 1);
                    const colors = ['from-violet-500 to-purple-600','from-blue-500 to-indigo-600','from-cyan-500 to-blue-500','from-emerald-500 to-teal-600','from-amber-500 to-orange-500','from-rose-500 to-red-600'];
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <span className="w-24 text-[10px] font-semibold text-slate-600 truncate shrink-0">{ls.source}</span>
                        <div className="flex-1 bg-slate-100 h-5 rounded-md overflow-hidden relative">
                          <div className={`h-full rounded-md bg-gradient-to-r ${colors[i % colors.length]}`} style={{ width: `${Math.round((ls.count / maxC) * 100)}%` }} />
                          <span className="absolute inset-0 flex items-center px-2 text-[9px] font-bold text-white drop-shadow">{ls.count} leads</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="glass-panel p-5 rounded-xl flex flex-col gap-4">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Pipeline Funnel</h4>
                <div className="flex flex-col gap-2">
                  {(salesReport.conversionStages || []).map((cs, i) => {
                    const total = (salesReport.totalLeads || 1);
                    const pct = Math.round((cs.count / total) * 100);
                    const stageColors = { 'New': 'bg-slate-400', 'Contacted': 'bg-blue-500', 'Interested': 'bg-indigo-500', 'Negotiation': 'bg-violet-500', 'Converted': 'bg-emerald-500', 'Lost': 'bg-red-400' };
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <span className="w-24 text-[10px] font-semibold text-slate-600 shrink-0">{cs.status}</span>
                        <div className="flex-1 bg-slate-100 h-4 rounded-sm overflow-hidden">
                          <div className={`h-full ${stageColors[cs.status] || 'bg-slate-500'} transition-all`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 w-16 text-right">{cs.count} ({pct}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="glass-panel p-5 rounded-xl flex flex-col gap-4 lg:col-span-2">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Monthly Lead Intake (Last 6 Months)</h4>
                <div className="flex items-end gap-3 h-24">
                  {(salesReport.monthlyLeads || []).map((ml, i) => {
                    const maxC = Math.max(...(salesReport.monthlyLeads || []).map(m => m.count), 1);
                    const h = Math.round((ml.count / maxC) * 100);
                    return (
                      <div key={i} className="flex flex-col items-center gap-1 flex-1">
                        <span className="text-[9px] font-bold text-blue-700">{ml.count}</span>
                        <div className="w-full bg-gradient-to-t from-blue-600 to-indigo-500 rounded-t-sm" style={{ height: `${h}%`, minHeight: '4px' }} />
                        <span className="text-[8px] text-slate-500 text-center leading-tight">{ml.month}</span>
                      </div>
                    );
                  })}
                  {(salesReport.monthlyLeads || []).length === 0 && <p className="text-slate-400 text-xs">No recent lead data.</p>}
                </div>
              </div>
            </div>
          )}

          {/* ── SUPPORT ── */}
          {reportSubTab === 'support' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="glass-panel p-5 rounded-xl flex flex-col gap-4">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Ticket Categories</h4>
                <div className="flex flex-col gap-2.5">
                  {(supportReport.ticketCategories || []).map((cat, i) => {
                    const maxC = Math.max(...(supportReport.ticketCategories || []).map(c => c.count), 1);
                    return (
                      <div key={i} className="flex items-center gap-2">
                        <span className="w-20 text-[10px] font-semibold text-slate-600 truncate shrink-0">{cat.issueType}</span>
                        <div className="flex-1 bg-slate-100 h-4 rounded overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-rose-500 to-red-600 rounded" style={{ width: `${Math.round((cat.count / maxC) * 100)}%` }} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 w-8 text-right">{cat.count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="glass-panel p-5 rounded-xl flex flex-col gap-3">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Resolution Metrics</h4>
                <div className="flex flex-col gap-3 mt-1">
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-center">
                    <p className="text-3xl font-black text-blue-700">{supportReport.avgResolutionTime || 0}<span className="text-sm font-normal text-blue-500"> min</span></p>
                    <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider mt-1">Avg Resolution Time</p>
                  </div>
                  <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 text-center">
                    <p className="text-3xl font-black text-amber-700">{supportReport.openTickets || 0}</p>
                    <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider mt-1">Open Tickets</p>
                  </div>
                </div>
              </div>

              <div className="glass-panel p-5 rounded-xl flex flex-col gap-3">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Engineer Leaderboard</h4>
                <div className="flex flex-col gap-2">
                  {(supportReport.engineerPerformance || []).sort((a,b) => b.resolvedCount - a.resolvedCount).map((eng, i) => (
                    <div key={i} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0">
                      <div className="flex items-center gap-2">
                        <span className={`w-5 h-5 rounded-full text-center leading-5 text-[9px] font-black ${
                          i === 0 ? 'bg-amber-400 text-white' : i === 1 ? 'bg-slate-300 text-slate-700' : 'bg-slate-100 text-slate-600'
                        }`}>{i + 1}</span>
                        <span className="font-semibold text-slate-700">{eng.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-black text-emerald-600">{eng.resolvedCount}</span>
                        <span className="text-slate-400"> / {eng.assignedCount}</span>
                      </div>
                    </div>
                  ))}
                  {(supportReport.engineerPerformance || []).length === 0 && <p className="text-slate-400">No support engineers found.</p>}
                </div>
              </div>
            </div>
          )}

          {/* ── FINANCIAL ── */}
          {reportSubTab === 'financial' && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: 'Total Billed', value: businessReport.totalBilled || 0, color: 'bg-slate-700', icon: '📋' },
                  { label: 'Total Collected', value: businessReport.totalCollected || 0, color: 'bg-emerald-600', icon: '✅' },
                  { label: 'Total Pending', value: businessReport.totalPending || 0, color: 'bg-amber-600', icon: '⚠️' },
                ].map((s, i) => (
                  <div key={i} className={`${s.color} text-white rounded-xl p-5 flex items-center justify-between`}>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider opacity-75">{s.label}</p>
                      <p className="text-2xl font-black mt-1">₹{Number(s.value).toLocaleString('en-IN')}</p>
                    </div>
                    <span className="text-3xl opacity-50">{s.icon}</span>
                  </div>
                ))}
              </div>

              <div className="glass-panel p-5 rounded-xl">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-4">Monthly Revenue Trend</h4>
                <div className="flex items-end gap-2 h-28 border-b border-slate-200">
                  {(businessReport.monthlyRevenue || []).map((m, i) => {
                    const maxRev = Math.max(...(businessReport.monthlyRevenue || []).map(r => r.revenue), 1);
                    const h = Math.round((m.revenue / maxRev) * 100);
                    return (
                      <div key={i} className="flex flex-col items-center gap-1 flex-1">
                        <span className="text-[9px] font-bold text-emerald-700">₹{(m.revenue/1000).toFixed(0)}k</span>
                        <div className="w-full bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t" style={{ height: `${h}%`, minHeight: '4px' }} />
                      </div>
                    );
                  })}
                  {(businessReport.monthlyRevenue || []).length === 0 && <p className="text-slate-400 text-xs">No recent revenue data.</p>}
                </div>
                <div className="flex gap-2 mt-1">
                  {(businessReport.monthlyRevenue || []).map((m, i) => (
                    <span key={i} className="flex-1 text-center text-[8px] text-slate-400">{m.month}</span>
                  ))}
                </div>
              </div>

              <div className="glass-panel p-5 rounded-xl">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-4">Fee Collection Status Breakdown</h4>
                <div className="flex flex-col gap-2.5">
                  {(businessReport.paymentStatusBreakdown || []).map((ps, i) => {
                    const maxC = Math.max(...(businessReport.paymentStatusBreakdown || []).map(p => p.count), 1);
                    const colors = { 'Paid': 'from-emerald-500 to-green-600', 'Partially Paid': 'from-amber-400 to-orange-500', 'Pending': 'from-slate-400 to-slate-500', 'Refunded': 'from-blue-400 to-indigo-500' };
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <span className="w-24 text-[10px] font-semibold text-slate-600 shrink-0">{ps.status}</span>
                        <div className="flex-1 bg-slate-100 h-5 rounded-md overflow-hidden relative">
                          <div className={`h-full rounded-md bg-gradient-to-r ${colors[ps.status] || 'from-slate-400 to-slate-500'}`} style={{ width: `${Math.round((ps.count / maxC) * 100)}%` }} />
                          <span className="absolute inset-0 flex items-center px-2 text-[9px] font-bold text-white drop-shadow">{ps.count} students · ₹{ps.totalAmount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="glass-panel p-5 rounded-xl">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-4">B2B Contract Ledger</h4>
                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                  {(businessReport.b2bContributions || []).map((c, i) => (
                    <div key={i} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0">
                      <div>
                        <p className="font-bold text-slate-800">{c.name}</p>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">{c.paymentStatus}</p>
                      </div>
                      <span className="font-black text-slate-700">₹{(Number(c.contractValue) || 0).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── EXPORT ── */}
          {reportSubTab === 'export' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Students Directory', desc: 'All enrolled students with fee details, progress, and enrollment info.', endpoint: '/api/reports/export/students', filename: 'students', icon: '🎓', color: 'bg-blue-600 hover:bg-blue-700' },
                { label: 'Leads Database', desc: 'All leads with source, status, priority, and assigned sales rep.', endpoint: '/api/reports/export/leads', filename: 'leads', icon: '🎯', color: 'bg-violet-600 hover:bg-violet-700' },
                { label: 'Payment Ledger', desc: 'Full payment history with student name, amount, date, and method.', endpoint: '/api/reports/export/payments', filename: 'payments', icon: '💳', color: 'bg-emerald-600 hover:bg-emerald-700' },
              ].map((exp, i) => (
                <div key={i} className="glass-panel rounded-xl p-6 flex flex-col gap-4">
                  <div className="text-4xl">{exp.icon}</div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{exp.label}</h4>
                    <p className="text-slate-500 mt-1 leading-relaxed">{exp.desc}</p>
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        const r = await fetch(exp.endpoint, { headers: { Authorization: `Bearer ${user.token}` } });
                        if (!r.ok) { addToast('Export failed', 'error'); return; }
                        const blob = await r.blob();
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `edmentor_${exp.filename}_${Date.now()}.csv`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                        addToast(`${exp.label} exported successfully`, 'success');
                      } catch(e) { addToast('Export failed', 'error'); }
                    }}
                    className={`${exp.color} text-white font-bold py-2.5 rounded-lg cursor-pointer transition-colors text-center`}
                  >
                    ⬇ Download CSV
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Student Directory Tab ── */}
      {activeTab === 'customers' && (
        <div className="flex flex-col gap-4 animate-fade-in text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Student Customer Directory</h3>
            <button
              onClick={() => setCustomerModalOpen(true)}
              className="btn-primary flex items-center gap-2 py-2 text-xs font-semibold cursor-pointer"
            >
              <PlusCircle size={16} />
              <span>Add Student Manually</span>
            </button>
          </div>


          <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <th className="p-4">Name</th>
                  <th className="p-4">Program / Batch</th>
                  <th className="p-4">Enrollment Date</th>
                  <th className="p-4">Fees Details</th>
                  <th className="p-4">Progress / Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">{c.name}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">{c.email} | {c.phone || 'No phone'}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-700">{c.programPurchased}</span>
                        <span className="text-[10px] text-slate-450 mt-0.5 font-bold uppercase">{c.batch}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-500 font-medium">
                      {new Date(c.enrollmentDate).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">Paid: ₹{(Number(c.amountPaid) || 0).toLocaleString()}</span>
                        <span className="text-[10px] text-slate-450 mt-0.5">Total: ₹{(Number(c.totalFees) || 0).toLocaleString()} | Pending: ₹{(Number(c.pendingAmount) || 0).toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1 w-36">
                        <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                          <span>{c.courseProgress}% progress</span>
                          <span>{c.completionStatus}</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${c.courseProgress}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right flex items-center justify-end gap-2">
                      <button
                        onClick={async () => {
                          setInvoiceLoading(true);
                          try {
                            const r = await fetch(`/api/reports/invoice/student/${c.id}`, { headers: { Authorization: `Bearer ${user.token}` } });
                            const j = await r.json();
                            if (j.success) { setInvoiceData({ type: 'student', ...j.data }); setInvoiceModalOpen(true); }
                          } catch(e) { addToast('Failed to load invoice', 'error'); }
                          setInvoiceLoading(false);
                        }}
                        className="px-2.5 py-1 rounded bg-slate-600 hover:bg-slate-700 text-white text-[10px] font-bold cursor-pointer"
                      >
                        Invoice
                      </button>
                      <button
                        onClick={() => {
                          setEditCustomerObj(c);
                          setEditCustomerFields({
                            programPurchased: c.programPurchased,
                            batch: c.batch,
                            courseProgress: c.courseProgress,
                            completionStatus: c.completionStatus
                          });
                          setEditCustomerModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded border border-slate-200 text-slate-650 hover:bg-slate-50 text-[10px] font-bold focus:outline-none cursor-pointer"
                      >
                        Edit Profile
                      </button>
                      <button
                        onClick={() => {
                          setPaymentCustomerObj(c);
                          setPaymentFields({ amountPaid: '', paymentMethod: 'UPI', notes: 'Fee installment payment.' });
                          setPaymentModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold focus:outline-none cursor-pointer"
                      >
                        Record Payment
                      </button>
                    </td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-slate-400 font-medium">No customer profiles found. Enrolled customers will appear once a lead status is updated to "Converted".</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── 9. SYSTEM ACTIVITY AUDIT LOG ── */}
      {activeTab === 'activity' && (
        <div className="flex flex-col gap-4 animate-fade-in text-xs">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Traceable Action Logs</h3>

          <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Details</th>
                  <th className="p-4">IP Location</th>
                </tr>
              </thead>
              <tbody>
                {activityLogs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4 text-slate-400 font-semibold">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 font-bold text-[9px] uppercase">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 text-slate-700 font-medium leading-relaxed">{log.details}</td>
                    <td className="p-4 text-slate-400 font-mono font-semibold">{log.ipAddress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {editCustomerModalOpen && editCustomerObj && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleUpdateCustomer} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800">Edit Student: {editCustomerObj.name}</h3>
              <button type="button" onClick={() => { setEditCustomerModalOpen(false); setEditCustomerObj(null); }} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-700">Program Purchased</label>
              <input
                type="text"
                required
                value={editCustomerFields.programPurchased}
                onChange={(e) => setEditCustomerFields({ ...editCustomerFields, programPurchased: e.target.value })}
                className="form-input"
                placeholder="Full Stack Web Development"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-700">Class Batch</label>
              <input
                type="text"
                required
                value={editCustomerFields.batch}
                onChange={(e) => setEditCustomerFields({ ...editCustomerFields, batch: e.target.value })}
                className="form-input"
                placeholder="Batch-A-FSWD"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Course Progress (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={editCustomerFields.courseProgress}
                  onChange={(e) => setEditCustomerFields({ ...editCustomerFields, courseProgress: Number(e.target.value) })}
                  className="form-input"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Completion Status</label>
                <select
                  value={editCustomerFields.completionStatus}
                  onChange={(e) => setEditCustomerFields({ ...editCustomerFields, completionStatus: e.target.value })}
                  className="form-select"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn-primary mt-2">Update Student</button>
          </form>
        </div>
      )}

      {/* Record Student Payment Modal */}
      {paymentModalOpen && paymentCustomerObj && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleRecordPayment} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800">Record Payment: {paymentCustomerObj.name}</h3>
              <button type="button" onClick={() => { setPaymentModalOpen(false); setPaymentCustomerObj(null); }} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
            </div>
            <div className="bg-slate-50 p-3 rounded border border-slate-100 flex flex-col gap-1">
              <div className="flex justify-between font-semibold text-slate-600">
                <span>Total Fees:</span>
                <span>₹{(Number(paymentCustomerObj.totalFees) || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-semibold text-slate-650">
                <span>Amount Paid:</span>
                <span>₹{(Number(paymentCustomerObj.amountPaid) || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-800 border-t border-slate-200 pt-1 mt-1">
                <span>Pending Balance:</span>
                <span>₹{(Number(paymentCustomerObj.pendingAmount) || 0).toLocaleString()}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Amount Paid (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  max={paymentCustomerObj.pendingAmount}
                  value={paymentFields.amountPaid}
                  onChange={(e) => setPaymentFields({ ...paymentFields, amountPaid: e.target.value })}
                  className="form-input"
                  placeholder="10000"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Payment Method</label>
                <select
                  value={paymentFields.paymentMethod}
                  onChange={(e) => setPaymentFields({ ...paymentFields, paymentMethod: e.target.value })}
                  className="form-select"
                >
                  <option value="UPI">UPI</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Card">Credit/Debit Card</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-700">Payment Notes</label>
              <input
                type="text"
                value={paymentFields.notes}
                onChange={(e) => setPaymentFields({ ...paymentFields, notes: e.target.value })}
                className="form-input"
                placeholder="Installment reference details..."
              />
            </div>
            <button type="submit" className="btn-primary mt-2" disabled={Number(paymentFields.amountPaid) <= 0 || Number(paymentFields.amountPaid) > paymentCustomerObj.pendingAmount}>Submit Payment</button>
          </form>
        </div>
      )}

      {/* Add Student Manually Modal */}
      {customerModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateCustomer} className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800">Add Student Manually</h3>
              <button type="button" onClick={() => setCustomerModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                  className="form-input"
                  placeholder="John Doe"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Email Address *</label>
                <input
                  type="email"
                  required
                  value={newCustomer.email}
                  onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                  className="form-input"
                  placeholder="john.doe@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Phone Number</label>
                <input
                  type="text"
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  className="form-input"
                  placeholder="9876543210"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">College / Institution</label>
                <input
                  type="text"
                  value={newCustomer.college}
                  onChange={(e) => setNewCustomer({ ...newCustomer, college: e.target.value })}
                  className="form-input"
                  placeholder="ABC Institute of Tech"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Degree</label>
                <input
                  type="text"
                  value={newCustomer.degree}
                  onChange={(e) => setNewCustomer({ ...newCustomer, degree: e.target.value })}
                  className="form-input"
                  placeholder="B.Tech"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Graduation Year</label>
                <input
                  type="number"
                  value={newCustomer.graduationYear}
                  onChange={(e) => setNewCustomer({ ...newCustomer, graduationYear: e.target.value })}
                  className="form-input"
                  placeholder="2026"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Company</label>
                <input
                  type="text"
                  value={newCustomer.company}
                  onChange={(e) => setNewCustomer({ ...newCustomer, company: e.target.value })}
                  className="form-input"
                  placeholder="N/A"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Designation / Role</label>
                <input
                  type="text"
                  value={newCustomer.role}
                  onChange={(e) => setNewCustomer({ ...newCustomer, role: e.target.value })}
                  className="form-input"
                  placeholder="Student"
                />
              </div>
              <div className="flex flex-col gap-1 col-span-2">
                <label className="font-semibold text-slate-700">Program Purchased *</label>
                <input
                  type="text"
                  required
                  value={newCustomer.programPurchased}
                  onChange={(e) => setNewCustomer({ ...newCustomer, programPurchased: e.target.value })}
                  className="form-input"
                  placeholder="Full Stack Web Development"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Class Batch *</label>
                <input
                  type="text"
                  required
                  value={newCustomer.batch}
                  onChange={(e) => setNewCustomer({ ...newCustomer, batch: e.target.value })}
                  className="form-input"
                  placeholder="Batch-A-FSWD"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Completion Status</label>
                <select
                  value={newCustomer.completionStatus}
                  onChange={(e) => setNewCustomer({ ...newCustomer, completionStatus: e.target.value })}
                  className="form-select"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Total Fees (₹)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newCustomer.totalFees}
                  onChange={(e) => setNewCustomer({ ...newCustomer, totalFees: e.target.value })}
                  className="form-input"
                  placeholder="45000"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Amount Paid (₹)</label>
                <input
                  type="number"
                  min="0"
                  max={newCustomer.totalFees || undefined}
                  value={newCustomer.amountPaid}
                  onChange={(e) => setNewCustomer({ ...newCustomer, amountPaid: e.target.value })}
                  className="form-input"
                  placeholder="15000"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700">Course Progress (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={newCustomer.courseProgress}
                  onChange={(e) => setNewCustomer({ ...newCustomer, courseProgress: Number(e.target.value) })}
                  className="form-input"
                  placeholder="0"
                />
              </div>
            </div>

            <button type="submit" className="btn-primary mt-2">Register Student Profile</button>
          </form>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;

