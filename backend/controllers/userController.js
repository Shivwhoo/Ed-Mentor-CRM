import bcrypt from 'bcryptjs';
import { User, Lead, Ticket, ActivityLog } from '../models/index.js';

export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    console.error('getUsers error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving users' });
  }
};

export const createUser = async (req, res) => {
  try {
    const { name, email, password, role, phone, department, employeeId } = req.body;

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password || 'EdMentor123!', salt);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
      phone,
      department,
      employeeId,
      status: 'active'
    });

    // Log action
    await ActivityLog.create({
      userId: req.user._id,
      action: 'Staff Creation',
      details: `Created new user ${user.name} (${user.email}) as role ${user.role}`,
      ipAddress: req.ip
    });

    res.status(201).json({ success: true, data: user });
  } catch (error) {
    console.error('createUser error:', error);
    res.status(500).json({ success: false, message: 'Server error creating user' });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'inactive', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.status = status;
    await user.save();

    // Log action
    await ActivityLog.create({
      userId: req.user._id,
      action: 'Staff Status Update',
      details: `Updated user ${user.name} status to ${status}`,
      ipAddress: req.ip
    });

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    console.error('updateUserStatus error:', error);
    res.status(500).json({ success: false, message: 'Server error updating user status' });
  }
};

export const getUserDashboard = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Leads handled
    const totalLeads = await Lead.countDocuments({ assignedTo: id });
    const convertedLeads = await Lead.countDocuments({ assignedTo: id, status: 'Converted' });
    const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

    // Tickets handled
    const totalTickets = await Ticket.countDocuments({ assignedTo: id });
    const resolvedTickets = await Ticket.countDocuments({
      assignedTo: id,
      status: { $in: ['Resolved', 'Closed'] }
    });
    const resolutionRate = totalTickets > 0 ? Math.round((resolvedTickets / totalTickets) * 100) : 0;

    // Activity Logs
    const logs = await ActivityLog.find({ userId: id }).limit(15).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        user,
        stats: {
          leadsHandled: totalLeads,
          ticketsHandled: totalTickets,
          conversionRate,
          resolutionRate,
          lastLogin: user.lastLogin
        },
        activityLogs: logs
      }
    });
  } catch (error) {
    console.error('getUserDashboard error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching user dashboard data' });
  }
};
