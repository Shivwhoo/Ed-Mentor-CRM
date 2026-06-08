import mongoose from 'mongoose';
import { crmEmitter } from '../utils/emitter.js';

const communicationSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  recipientEmail: {
    type: String
  },
  recipientPhone: {
    type: String
  },
  channel: {
    type: String,
    enum: ['Email', 'Call', 'WhatsApp', 'Meeting'],
    required: true
  },
  subject: {
    type: String
  },
  notes: {
    type: String
  },
  duration: {
    type: Number // in seconds
  },
  status: {
    type: String
  },
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead'
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer'
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization'
  },
  opportunityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CorporateOpportunity'
  }
}, {
  timestamps: true
});

communicationSchema.post('save', function(doc) {
  crmEmitter.emit('update', { type: 'COMMS' });
});

const Communication = mongoose.model('Communication', communicationSchema);
export default Communication;
