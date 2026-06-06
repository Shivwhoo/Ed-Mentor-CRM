import mongoose from 'mongoose';

const leadTimelineSchema = new mongoose.Schema({
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: true
  },
  stage: {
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

const LeadTimeline = mongoose.model('LeadTimeline', leadTimelineSchema);
export default LeadTimeline;
