import mongoose from 'mongoose';

const studentPaymentSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  amountPaid: {
    type: Number,
    required: true
  },
  paymentDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  paymentMethod: {
    type: String
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});

const StudentPayment = mongoose.model('StudentPayment', studentPaymentSchema);
export default StudentPayment;
