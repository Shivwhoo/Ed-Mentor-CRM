import mongoose from 'mongoose';

const corporateOpportunitySchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  trainingRequirement: {
    type: String,
    required: true
  },
  employeeCount: {
    type: Number
  },
  expectedBudget: {
    type: Number
  },
  proposedRevenue: {
    type: Number
  },
  trainingType: {
    type: String
  },
  duration: {
    type: String
  },
  proposalStatus: {
    type: String,
    enum: ['Draft', 'Sent', 'Negotiation', 'Approved', 'Rejected'],
    default: 'Draft',
    required: true
  }
}, {
  timestamps: true
});

const CorporateOpportunity = mongoose.model('CorporateOpportunity', corporateOpportunitySchema);
export default CorporateOpportunity;
