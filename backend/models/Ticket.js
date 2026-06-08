import mongoose from 'mongoose';
import { crmEmitter } from '../utils/emitter.js';

const ticketSchema = new mongoose.Schema({
  ticketId: {
    type: String,
    required: true,
    unique: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer'
  },
  customerName: {
    type: String,
    required: true
  },
  issueType: {
    type: String,
    enum: ['Technical', 'Academic', 'Finance', 'Certification', 'General', 'LMS Access', 'Syllabus/Content'],
    default: 'General',
    required: true
  },
  description: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium',
    required: true
  },
  attachmentUrl: {
    type: String
  },
  status: {
    type: String,
    enum: ['Open', 'Assigned', 'In Progress', 'Waiting for Customer', 'Resolved', 'Closed'],
    default: 'Open',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolutionTime: {
    type: Number // in minutes
  },
  resolvedAt: {
    type: Date
  }
}, {
  timestamps: true
});

ticketSchema.post('save', function(doc) {
  crmEmitter.emit('update', { type: 'TICKETS' });
});

const Ticket = mongoose.model('Ticket', ticketSchema);
export default Ticket;
