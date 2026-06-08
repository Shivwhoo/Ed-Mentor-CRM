import mongoose from 'mongoose';
import { crmEmitter } from '../utils/emitter.js';

const followUpSchema = new mongoose.Schema({
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: true
  },
  followUpDate: {
    type: Date,
    required: true
  },
  type: {
    type: String,
    enum: ['Call', 'WhatsApp', 'Email', 'Meeting', 'Demo'],
    default: 'Call',
    required: true
  },
  notes: {
    type: String
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Missed'],
    default: 'Pending',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

followUpSchema.post('save', function(doc) {
  crmEmitter.emit('update', { type: 'LEADS' });
});

const FollowUp = mongoose.model('FollowUp', followUpSchema);
export default FollowUp;
