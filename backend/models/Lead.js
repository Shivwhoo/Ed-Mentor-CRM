import mongoose from 'mongoose';
import { crmEmitter } from '../utils/emitter.js';

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String
  },
  city: {
    type: String
  },
  college: {
    type: String
  },
  company: {
    type: String
  },
  designation: {
    type: String
  },
  source: {
    type: String,
    enum: ['Website', 'Referral', 'LinkedIn', 'Facebook Ads', 'Google Ads', 'Webinar', 'Corporate Inquiry', 'Walk-in', 'Manual Entry'],
    default: 'Manual Entry',
    required: true
  },
  interestedProgram: {
    type: String
  },
  expectedBudget: {
    type: Number,
    default: 0
  },
  notes: {
    type: String
  },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost'],
    default: 'New',
    required: true
  },
  priority: {
    type: String,
    enum: ['Hot', 'Warm', 'Cold'],
    default: 'Cold',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Opportunity Fields
  opportunityId: {
    type: String
  },
  expectedRevenue: {
    type: Number,
    default: 0
  },
  expectedClosingDate: {
    type: Date
  },
  closingProbability: {
    type: Number,
    default: 10
  },
  lostReason: {
    type: String
  }
}, {
  timestamps: true
});

leadSchema.post('save', function(doc) {
  crmEmitter.emit('update', { type: 'LEADS' });
});

const Lead = mongoose.model('Lead', leadSchema);
export default Lead;
