import { Lead, Customer, StudentPayment, Ticket, User, Organization, OrganizationContact, ActivityLog } from '../models/index.js';

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: format INR
// ─────────────────────────────────────────────────────────────────────────────
const inr = (val) => `₹${(Number(val) || 0).toLocaleString('en-IN')}`;

// ─────────────────────────────────────────────────────────────────────────────
// REPORTS
// ─────────────────────────────────────────────────────────────────────────────

export const getSalesReports = async (req, res) => {
  try {
    const totalLeads = await Lead.countDocuments();
    const convertedLeads = await Lead.countDocuments({ status: 'Converted' });

    const sourceAgg = await Lead.aggregate([
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    const leadSources = sourceAgg.map(ls => ({ source: ls._id || 'Unknown', count: ls.count }));

    const stageAgg = await Lead.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const conversionStages = stageAgg.map(cs => ({ status: cs._id, count: cs.count }));

    // Priority breakdown
    const priorityAgg = await Lead.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    const leadsByPriority = priorityAgg.map(p => ({ priority: p._id || 'Unknown', count: p.count }));

    // Monthly leads trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyLeadsAgg = await Lead.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monthlyLeads = monthlyLeadsAgg.map(m => ({
      month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
      count: m.count
    }));

    const sumResult = await Customer.aggregate([
      { $group: { _id: null, totalPaid: { $sum: '$amountPaid' }, totalBilled: { $sum: '$totalFees' }, totalPending: { $sum: '$pendingAmount' } } }
    ]);
    const totals = sumResult[0] || { totalPaid: 0, totalBilled: 0, totalPending: 0 };

    res.status(200).json({
      success: true,
      data: {
        totalLeads,
        convertedLeads,
        conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
        leadSources,
        conversionStages,
        leadsByPriority,
        monthlyLeads,
        revenue: {
          totalPaid: Number(totals.totalPaid),
          totalBilled: Number(totals.totalBilled),
          totalPending: Number(totals.totalPending)
        }
      }
    });
  } catch (error) {
    console.error('getSalesReports error:', error);
    res.status(500).json({ success: false, message: 'Server error generating sales reports' });
  }
};

export const getSupportReports = async (req, res) => {
  try {
    const totalTickets = await Ticket.countDocuments();
    const openTickets = await Ticket.countDocuments({ status: { $nin: ['Resolved', 'Closed'] } });

    const catAgg = await Ticket.aggregate([
      { $group: { _id: '$issueType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    const ticketCategories = catAgg.map(cat => ({ issueType: cat._id, count: cat.count }));

    const statusAgg = await Ticket.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const ticketsByStatus = statusAgg.map(s => ({ status: s._id, count: s.count }));

    const avgTimeResult = await Ticket.aggregate([
      { $match: { status: { $in: ['Resolved', 'Closed'] } } },
      { $group: { _id: null, avgTime: { $avg: '$resolutionTime' } } }
    ]);
    const avgResolutionTime = avgTimeResult.length > 0 ? Math.round(Number(avgTimeResult[0].avgTime)) || 0 : 0;

    const engineers = await User.find({ role: 'support' });
    const engineerPerformance = await Promise.all(engineers.map(async (eng) => {
      const assignedCount = await Ticket.countDocuments({ assignedTo: eng._id });
      const resolvedCount = await Ticket.countDocuments({ assignedTo: eng._id, status: { $in: ['Resolved', 'Closed'] } });
      return { id: eng._id, name: eng.name, assignedCount, resolvedCount };
    }));

    res.status(200).json({
      success: true,
      data: { totalTickets, openTickets, ticketCategories, ticketsByStatus, avgResolutionTime, engineerPerformance }
    });
  } catch (error) {
    console.error('getSupportReports error:', error);
    res.status(500).json({ success: false, message: 'Server error generating support reports' });
  }
};

export const getBusinessReports = async (req, res) => {
  try {
    const totalStudents = await Customer.countDocuments();
    const activeStudents = await Customer.countDocuments({ completionStatus: 'In Progress' });
    const completedStudents = await Customer.countDocuments({ completionStatus: 'Completed' });

    const revenueByProgramAgg = await Customer.aggregate([
      { $group: { _id: '$programPurchased', revenue: { $sum: '$amountPaid' }, pending: { $sum: '$pendingAmount' }, enrollmentCount: { $sum: 1 } } },
      { $sort: { revenue: -1 } }
    ]);
    const revenueByProgram = revenueByProgramAgg.map(r => ({
      programPurchased: r._id || 'Unknown',
      revenue: Number(r.revenue),
      pending: Number(r.pending),
      enrollmentCount: r.enrollmentCount
    }));

    // Monthly revenue trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const customers = await Customer.find({ createdAt: { $gte: sixMonthsAgo } }).select('amountPaid createdAt');
    const monthlyRevenueMap = {};
    customers.forEach(c => {
      const date = new Date(c.createdAt);
      const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const key = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
      monthlyRevenueMap[key] = (monthlyRevenueMap[key] || 0) + Number(c.amountPaid);
    });
    const monthlyRevenue = Object.entries(monthlyRevenueMap).map(([month, revenue]) => ({ month, revenue }));

    // Payment status breakdown
    const paymentStatusAgg = await Customer.aggregate([
      { $group: { _id: '$paymentStatus', count: { $sum: 1 }, totalAmount: { $sum: '$amountPaid' } } }
    ]);
    const paymentStatusBreakdown = paymentStatusAgg.map(p => ({
      status: p._id, count: p.count, totalAmount: Number(p.totalAmount)
    }));

    const sumResult = await Customer.aggregate([
      { $group: { _id: null, totalCollected: { $sum: '$amountPaid' }, totalPending: { $sum: '$pendingAmount' }, totalBilled: { $sum: '$totalFees' } } }
    ]);
    const summary = sumResult[0] || { totalCollected: 0, totalPending: 0, totalBilled: 0 };

    const b2bOrgs = await Organization.find({}).select('name contractValue paymentStatus');
    const b2bTotal = b2bOrgs.reduce((sum, o) => sum + Number(o.contractValue || 0), 0);
    const b2bContributions = b2bOrgs.map(c => { const obj = c.toObject(); return { ...obj, id: obj._id }; });

    res.status(200).json({
      success: true,
      data: {
        totalStudents, activeStudents, completedStudents,
        totalCollected: Number(summary.totalCollected),
        totalPending: Number(summary.totalPending),
        totalBilled: Number(summary.totalBilled),
        b2bTotal,
        revenueByProgram, monthlyRevenue, paymentStatusBreakdown, b2bContributions
      }
    });
  } catch (error) {
    console.error('getBusinessReports error:', error);
    res.status(500).json({ success: false, message: 'Server error generating business reports' });
  }
};

export const getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find().populate('userId', 'name role').sort({ createdAt: -1 }).limit(100);
    const formatted = logs.map(l => {
      const obj = l.toObject();
      return { ...obj, id: obj._id, actor: obj.userId ? obj.userId.name : 'System/API' };
    });
    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getActivityLogs error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving activity logs' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// INVOICE ENDPOINTS
// ─────────────────────────────────────────────────────────────────────────────

export const getStudentInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await Customer.findById(id);
    if (!customer) return res.status(404).json({ success: false, message: 'Student not found' });

    const payments = await StudentPayment.find({ customerId: id }).sort({ paymentDate: 1 });

    const year = new Date().getFullYear();
    const shortId = id.toString().slice(-6).toUpperCase();
    const invoiceNumber = `INV-STU-${year}-${shortId}`;

    const obj = customer.toObject();
    res.status(200).json({
      success: true,
      data: {
        invoiceNumber,
        invoiceDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }),
        student: { ...obj, id: obj._id },
        payments: payments.map(p => { const po = p.toObject(); return { ...po, id: po._id }; }),
        summary: {
          totalFees: Number(customer.totalFees),
          amountPaid: Number(customer.amountPaid),
          pendingAmount: Number(customer.pendingAmount),
          paymentStatus: customer.paymentStatus
        }
      }
    });
  } catch (error) {
    console.error('getStudentInvoice error:', error);
    res.status(500).json({ success: false, message: 'Server error generating student invoice' });
  }
};

export const getOrgInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const org = await Organization.findById(id);
    if (!org) return res.status(404).json({ success: false, message: 'Organization not found' });

    const contacts = await OrganizationContact.find({ organizationId: id });

    const year = new Date().getFullYear();
    const shortId = id.toString().slice(-6).toUpperCase();
    const invoiceNumber = org.invoiceNumber || `INV-B2B-${year}-${shortId}`;

    const obj = org.toObject();
    res.status(200).json({
      success: true,
      data: {
        invoiceNumber,
        invoiceDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }),
        dueDate: org.dueDate ? new Date(org.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : 'N/A',
        org: { ...obj, id: obj._id },
        contacts: contacts.map(c => { const co = c.toObject(); return { ...co, id: co._id }; }),
        summary: {
          contractValue: Number(org.contractValue),
          gstAmount: Number(org.gstAmount),
          totalWithGst: Number(org.contractValue) + Number(org.gstAmount),
          paymentStatus: org.paymentStatus
        }
      }
    });
  } catch (error) {
    console.error('getOrgInvoice error:', error);
    res.status(500).json({ success: false, message: 'Server error generating org invoice' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// CSV EXPORT ENDPOINTS
// ─────────────────────────────────────────────────────────────────────────────

export const exportStudentsCSV = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    const headers = ['Name','Email','Phone','Program','Batch','Enrollment Date','Total Fees','Amount Paid','Pending Amount','Payment Status','Course Progress','Completion Status'];
    const rows = customers.map(c => [
      c.name, c.email, c.phone || '', c.programPurchased, c.batch,
      new Date(c.enrollmentDate).toLocaleDateString('en-IN'),
      c.totalFees, c.amountPaid, c.pendingAmount, c.paymentStatus,
      `${c.courseProgress}%`, c.completionStatus
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));

    const csv = [headers.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="edmentor_students_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('exportStudentsCSV error:', error);
    res.status(500).json({ success: false, message: 'Export failed' });
  }
};

export const exportLeadsCSV = async (req, res) => {
  try {
    const leads = await Lead.find().populate('assignedTo', 'name').sort({ createdAt: -1 });
    const headers = ['Name','Email','Phone','City','Source','Interested Program','Expected Budget','Status','Priority','Assigned To','Created Date'];
    const rows = leads.map(l => [
      l.name, l.email, l.phone || '', l.city || '', l.source,
      l.interestedProgram || '', l.expectedBudget || 0, l.status, l.priority,
      l.assignedTo ? l.assignedTo.name : 'Unassigned',
      new Date(l.createdAt).toLocaleDateString('en-IN')
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));

    const csv = [headers.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="edmentor_leads_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('exportLeadsCSV error:', error);
    res.status(500).json({ success: false, message: 'Export failed' });
  }
};

export const exportPaymentsCSV = async (req, res) => {
  try {
    const payments = await StudentPayment.find().populate('customerId', 'name email programPurchased batch').sort({ paymentDate: -1 });
    const headers = ['Student Name','Email','Program','Batch','Amount Paid','Payment Method','Payment Date','Notes'];
    const rows = payments.map(p => [
      p.customerId ? p.customerId.name : 'Unknown',
      p.customerId ? p.customerId.email : '',
      p.customerId ? p.customerId.programPurchased : '',
      p.customerId ? p.customerId.batch : '',
      p.amountPaid,
      p.paymentMethod || '',
      new Date(p.paymentDate).toLocaleDateString('en-IN'),
      p.notes || ''
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));

    const csv = [headers.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="edmentor_payments_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('exportPaymentsCSV error:', error);
    res.status(500).json({ success: false, message: 'Export failed' });
  }
};
