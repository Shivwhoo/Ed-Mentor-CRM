import mongoose from 'mongoose';

const organizationContactSchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  designation: {
    type: String
  },
  department: {
    type: String
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String
  }
}, {
  timestamps: true
});

const OrganizationContact = mongoose.model('OrganizationContact', organizationContactSchema);
export default OrganizationContact;
