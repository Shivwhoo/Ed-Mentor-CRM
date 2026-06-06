import mongoose from 'mongoose';

const ticketTimelineSchema = new mongoose.Schema({
  ticketId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',
    required: true
  },
  status: {
    type: String,
    required: true
  },
  note: {
    type: String
  },
  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

const TicketTimeline = mongoose.model('TicketTimeline', ticketTimelineSchema);
export default TicketTimeline;
