import mongoose from 'mongoose';

const corporateProgramSchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  programName: {
    type: String,
    required: true
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  assignedTrainer: {
    type: String
  },
  employeeCount: {
    type: Number
  },
  deliveryMode: {
    type: String,
    enum: ['Online', 'Offline', 'Hybrid'],
    default: 'Online',
    required: true
  }
}, {
  timestamps: true
});

const CorporateProgram = mongoose.model('CorporateProgram', corporateProgramSchema);
export default CorporateProgram;
