import mongoose from 'mongoose';
import { crmEmitter } from '../utils/emitter.js';

const customerSchema = new mongoose.Schema({
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead'
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String
  },
  college: {
    type: String
  },
  degree: {
    type: String
  },
  graduationYear: {
    type: Number
  },
  company: {
    type: String
  },
  role: {
    type: String
  },
  programPurchased: {
    type: String,
    required: true
  },
  enrollmentDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  batch: {
    type: String,
    required: true
  },
  duration: {
    type: String
  },
  totalFees: {
    type: Number,
    default: 0,
    required: true
  },
  amountPaid: {
    type: Number,
    default: 0,
    required: true
  },
  pendingAmount: {
    type: Number,
    default: 0,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['Paid', 'Partially Paid', 'Pending', 'Refunded'],
    default: 'Pending',
    required: true
  },
  courseProgress: {
    type: Number,
    default: 0,
    required: true
  },
  completionStatus: {
    type: String,
    enum: ['Not Started', 'In Progress', 'Completed'],
    default: 'Not Started',
    required: true
  }
}, {
  timestamps: true
});

customerSchema.post('save', function(doc) {
  crmEmitter.emit('update', { type: 'CUSTOMERS' });
});

const Customer = mongoose.model('Customer', customerSchema);
export default Customer;
