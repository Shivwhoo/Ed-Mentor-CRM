import mongoose from 'mongoose';
import { crmEmitter } from '../utils/emitter.js';

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  role: {
    type: String,
    enum: ['admin', 'sales', 'support']
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'Info',
    required: true
  },
  isRead: {
    type: Boolean,
    default: false,
    required: true
  }
}, {
  timestamps: true
});

notificationSchema.post('save', function(doc) {
  crmEmitter.emit('update', { type: 'NOTIFICATIONS' });
});

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
