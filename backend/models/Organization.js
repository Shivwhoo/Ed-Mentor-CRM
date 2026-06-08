import mongoose from 'mongoose';
import { crmEmitter } from '../utils/emitter.js';

const organizationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  industry: {
    type: String
  },
  website: {
    type: String
  },
  size: {
    type: String
  },
  gstNumber: {
    type: String
  },
  address: {
    type: String
  },
  city: {
    type: String
  },
  state: {
    type: String
  },
  country: {
    type: String
  },
  // Corporate Payments
  contractValue: {
    type: Number,
    default: 0
  },
  invoiceNumber: {
    type: String
  },
  gstAmount: {
    type: Number,
    default: 0
  },
  dueDate: {
    type: Date
  },
  paymentStatus: {
    type: String,
    enum: ['Paid', 'Partially Paid', 'Pending', 'Overdue'],
    default: 'Pending',
    required: true
  }
}, {
  timestamps: true
});

organizationSchema.post('save', function(doc) {
  crmEmitter.emit('update', { type: 'B2B' });
});

const Organization = mongoose.model('Organization', organizationSchema);
export default Organization;
