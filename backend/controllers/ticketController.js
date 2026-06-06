import { Ticket, TicketTimeline, User, Notification } from '../models/index.js';

export const getTickets = async (req, res) => {
  try {
    let tickets;

    if (req.user.role === 'support') {
      tickets = await Ticket.find({ assignedTo: req.user._id })
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 });
    } else {
      tickets = await Ticket.find()
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 });
    }

    // Format response to include supportEngineer key for frontend
    const formatted = tickets.map(t => {
      const obj = t.toObject();
      return {
        ...obj,
        id: obj._id,
        supportEngineer: obj.assignedTo
      };
    });

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getTickets error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving tickets' });
  }
};

export const createTicket = async (req, res) => {
  try {
    const { customerId, customerName, issueType, description, priority, attachmentUrl, assignedTo } = req.body;

    const count = await Ticket.countDocuments();
    const formattedId = `TKT-${1001 + count}`;

    const ticket = await Ticket.create({
      ticketId: formattedId,
      customerId: customerId || null,
      customerName,
      issueType: issueType || 'General',
      description,
      priority: priority || 'Medium',
      attachmentUrl,
      status: assignedTo ? 'Assigned' : 'Open',
      assignedTo: assignedTo || null
    });

    // Create timeline entry
    await TicketTimeline.create({
      ticketId: ticket._id,
      status: 'Open',
      note: 'Ticket created by customer query.',
      actorId: req.user._id
    });

    if (assignedTo) {
      await TicketTimeline.create({
        ticketId: ticket._id,
        status: 'Assigned',
        note: `Assigned ticket to support engineer`,
        actorId: req.user._id
      });

      // Notify engineer
      await Notification.create({
        userId: assignedTo,
        title: 'New Ticket Assigned',
        message: `You have been assigned support ticket: ${ticket.ticketId}`,
        type: 'Info'
      });
    }

    const formatted = ticket.toObject();
    formatted.id = formatted._id;

    res.status(201).json({ success: true, data: formatted });
  } catch (error) {
    console.error('createTicket error:', error);
    res.status(500).json({ success: false, message: 'Server error creating support ticket' });
  }
};

export const updateTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, assignedTo, note } = req.body;

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    const previousStatus = ticket.status;
    const previousAssignee = ticket.assignedTo;

    // Apply fields
    if (status) ticket.status = status;
    if (priority) ticket.priority = priority;
    if (assignedTo !== undefined) ticket.assignedTo = assignedTo || null;

    if (status === 'Resolved' || status === 'Closed') {
      ticket.resolvedAt = new Date();
      // Compute resolution time in minutes
      const diffMs = ticket.resolvedAt - ticket.createdAt;
      ticket.resolutionTime = Math.round(diffMs / 60000);
    }

    await ticket.save();

    // Log timeline
    if (status && status !== previousStatus) {
      await TicketTimeline.create({
        ticketId: ticket._id,
        status: status,
        note: note || `Ticket status updated from ${previousStatus} to ${status}`,
        actorId: req.user._id
      });
    }

    // Trigger reassignment alerts
    if (assignedTo && String(assignedTo) !== String(previousAssignee)) {
      await TicketTimeline.create({
        ticketId: ticket._id,
        status: ticket.status,
        note: `Ticket reassigned to support user ID ${assignedTo}`,
        actorId: req.user._id
      });

      await Notification.create({
        userId: assignedTo,
        title: 'Ticket Assigned',
        message: `Support ticket ${ticket.ticketId} has been assigned to you.`,
        type: 'Info'
      });
    }

    const formatted = ticket.toObject();
    formatted.id = formatted._id;

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('updateTicket error:', error);
    res.status(500).json({ success: false, message: 'Server error updating ticket' });
  }
};

export const getTicketTimeline = async (req, res) => {
  try {
    const { id } = req.params;
    const timeline = await TicketTimeline.find({ ticketId: id })
      .populate('actorId', 'name role')
      .sort({ createdAt: -1 });

    const formatted = timeline.map(t => {
      const obj = t.toObject();
      return {
        ...obj,
        id: obj._id,
        actor: obj.actorId
      };
    });

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getTicketTimeline error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving ticket timeline' });
  }
};
