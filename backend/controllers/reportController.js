import { Lead, Customer, Ticket, User, Organization, ActivityLog } from '../models/index.js';

export const getSalesReports = async (req, res) => {
  try {
    // Lead Source Performance
    const sourceAgg = await Lead.aggregate([
      { $group: { _id: "$source", count: { $sum: 1 } } }
    ]);
    const leadSources = sourceAgg.map(ls => ({
      source: ls._id,
      count: ls.count
    }));

    // Conversion Rates per Lead Stage
    const stageAgg = await Lead.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    const conversionStages = stageAgg.map(cs => ({
      status: cs._id,
      count: cs.count
    }));

    // Total Revenue Generated
    const sumResult = await Customer.aggregate([
      {
        $group: {
          _id: null,
          totalPaid: { $sum: "$amountPaid" },
          totalBilled: { $sum: "$totalFees" },
          totalPending: { $sum: "$pendingAmount" }
        }
      }
    ]);
    
    const totals = sumResult.length > 0 ? sumResult[0] : { totalPaid: 0, totalBilled: 0, totalPending: 0 };

    res.status(200).json({
      success: true,
      data: {
        leadSources,
        conversionStages,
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
    // Ticket Categories Breakdown
    const catAgg = await Ticket.aggregate([
      { $group: { _id: "$issueType", count: { $sum: 1 } } }
    ]);
    const ticketCategories = catAgg.map(cat => ({
      issueType: cat._id,
      count: cat.count
    }));

    // Average Resolution Time (in minutes)
    const avgTimeResult = await Ticket.aggregate([
      { $match: { status: { $in: ['Resolved', 'Closed'] } } },
      { $group: { _id: null, avgTime: { $avg: "$resolutionTime" } } }
    ]);
    const avgResolutionTime = avgTimeResult.length > 0 ? Math.round(Number(avgTimeResult[0].avgTime)) || 0 : 0;

    // Engineer performance (resolved ticket counts)
    const engineers = await User.find({ role: 'support' });

    const engineerPerf = await Promise.all(engineers.map(async (eng) => {
      const assignedCount = await Ticket.countDocuments({ assignedTo: eng._id });
      const resolvedCount = await Ticket.countDocuments({
        assignedTo: eng._id,
        status: { $in: ['Resolved', 'Closed'] }
      });
      return {
        id: eng._id,
        name: eng.name,
        assignedCount,
        resolvedCount
      };
    }));

    res.status(200).json({
      success: true,
      data: {
        ticketCategories,
        avgResolutionTime,
        engineerPerformance: engineerPerf
      }
    });
  } catch (error) {
    console.error('getSupportReports error:', error);
    res.status(500).json({ success: false, message: 'Server error generating support reports' });
  }
};

export const getBusinessReports = async (req, res) => {
  try {
    // Revenue by Program
    const revenueByProgramAgg = await Customer.aggregate([
      {
        $group: {
          _id: "$programPurchased",
          revenue: { $sum: "$amountPaid" },
          enrollmentCount: { $sum: 1 }
        }
      }
    ]);
    const revenueByProgram = revenueByProgramAgg.map(r => ({
      programPurchased: r._id,
      revenue: Number(r.revenue),
      enrollmentCount: r.enrollmentCount
    }));

    // Revenue by Month
    const customers = await Customer.find({}).select('amountPaid createdAt');
    const monthlyRevenueMap = {};
    customers.forEach(c => {
      const date = new Date(c.createdAt);
      const monthYear = date.toLocaleString('default', { month: 'short', year: 'numeric' });
      monthlyRevenueMap[monthYear] = (monthlyRevenueMap[monthYear] || 0) + Number(c.amountPaid);
    });

    const monthlyRevenue = Object.entries(monthlyRevenueMap).map(([month, revenue]) => ({
      month,
      revenue
    }));

    // B2B Client Organizations contribution
    const b2bContributionDocs = await Organization.find({}).select('name contractValue paymentStatus');
    const b2bContributions = b2bContributionDocs.map(c => {
      const obj = c.toObject();
      return { ...obj, id: obj._id };
    });

    res.status(200).json({
      success: true,
      data: {
        revenueByProgram,
        monthlyRevenue,
        b2bContributions
      }
    });
  } catch (error) {
    console.error('getBusinessReports error:', error);
    res.status(500).json({ success: false, message: 'Server error generating business reports' });
  }
};

export const getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find()
      .populate('userId', 'name role')
      .sort({ createdAt: -1 })
      .limit(100);
      
    const formatted = logs.map(l => {
      const obj = l.toObject();
      return {
        ...obj,
        id: obj._id,
        actor: obj.userId ? obj.userId.name : 'System/API'
      };
    });
    
    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getActivityLogs error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving activity logs' });
  }
};

