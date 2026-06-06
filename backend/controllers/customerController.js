import { Customer, StudentPayment, ActivityLog } from '../models/index.js';

export const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ enrollmentDate: -1 });
    // Format response to include ID compatibility
    const formatted = customers.map(c => {
      const obj = c.toObject();
      return {
        ...obj,
        id: obj._id
      };
    });
    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('getCustomers error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving customers' });
  }
};

export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;
    const customerObj = await Customer.findById(id);

    if (!customerObj) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const payments = await StudentPayment.find({ customerId: id }).sort({ paymentDate: -1 });

    const customer = customerObj.toObject();
    customer.id = customer._id;
    customer.payments = payments.map(p => {
      const pObj = p.toObject();
      return { ...pObj, id: pObj._id };
    });

    res.status(200).json({ success: true, data: customer });
  } catch (error) {
    console.error('getCustomerById error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching customer details' });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const customer = await Customer.findById(id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Apply updates
    Object.assign(customer, updates);
    await customer.save();

    // Re-calculate pending fees if total or paid fees changed
    if (updates.totalFees !== undefined || updates.amountPaid !== undefined) {
      customer.pendingAmount = customer.totalFees - customer.amountPaid;
      if (customer.pendingAmount <= 0) {
        customer.paymentStatus = 'Paid';
      } else if (customer.amountPaid > 0) {
        customer.paymentStatus = 'Partially Paid';
      } else {
        customer.paymentStatus = 'Pending';
      }
      await customer.save();
    }

    const formatted = customer.toObject();
    formatted.id = formatted._id;

    res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('updateCustomer error:', error);
    res.status(500).json({ success: false, message: 'Server error updating customer' });
  }
};

export const recordPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { amountPaid, paymentMethod, notes } = req.body;

    const customer = await Customer.findById(id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Record the payment in ledger
    const payment = await StudentPayment.create({
      customerId: id,
      amountPaid: Number(amountPaid),
      paymentMethod,
      notes
    });

    // Update customer fee sums
    customer.amountPaid = Number(customer.amountPaid) + Number(amountPaid);
    customer.pendingAmount = customer.totalFees - customer.amountPaid;

    if (customer.pendingAmount <= 0) {
      customer.paymentStatus = 'Paid';
    } else {
      customer.paymentStatus = 'Partially Paid';
    }

    await customer.save();

    await ActivityLog.create({
      userId: req.user._id,
      action: 'Payment Recorded',
      details: `Recorded student payment of ${amountPaid} for customer ${customer.name}`,
      ipAddress: req.ip
    });

    const fCustomer = customer.toObject();
    fCustomer.id = fCustomer._id;

    res.status(201).json({ success: true, data: { customer: fCustomer, payment } });
  } catch (error) {
    console.error('recordPayment error:', error);
    res.status(500).json({ success: false, message: 'Server error recording payment' });
  }
};

export const createCustomer = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      college,
      degree,
      graduationYear,
      company,
      role,
      programPurchased,
      batch,
      totalFees = 0,
      amountPaid = 0,
      courseProgress = 0,
      completionStatus = 'Not Started'
    } = req.body;

    if (!name || !email || !programPurchased || !batch) {
      return res.status(400).json({ success: false, message: 'Name, email, program purchased, and batch are required fields' });
    }

    const customerExists = await Customer.findOne({ email: email.toLowerCase() });
    if (customerExists) {
      return res.status(400).json({ success: false, message: 'Student with this email already exists' });
    }

    const pendingAmount = Number(totalFees) - Number(amountPaid);
    let paymentStatus = 'Pending';
    if (pendingAmount <= 0) {
      paymentStatus = 'Paid';
    } else if (Number(amountPaid) > 0) {
      paymentStatus = 'Partially Paid';
    }

    const customer = await Customer.create({
      name,
      email: email.toLowerCase(),
      phone,
      college: college || '',
      degree: degree || 'Unspecified',
      graduationYear: graduationYear ? Number(graduationYear) : new Date().getFullYear(),
      company: company || 'N/A',
      role: role || 'Student',
      programPurchased,
      batch,
      totalFees: Number(totalFees),
      amountPaid: Number(amountPaid),
      pendingAmount,
      paymentStatus,
      courseProgress: Number(courseProgress),
      completionStatus
    });

    let payment = null;
    if (Number(amountPaid) > 0) {
      payment = await StudentPayment.create({
        customerId: customer._id,
        amountPaid: Number(amountPaid),
        paymentMethod: 'UPI',
        notes: 'Initial fee payment recorded upon manual profile creation.'
      });
    }

    await ActivityLog.create({
      userId: req.user._id,
      action: 'Student Created',
      details: `Manually created student profile for ${name}`,
      ipAddress: req.ip
    });

    const formatted = customer.toObject();
    formatted.id = formatted._id;

    res.status(201).json({ success: true, data: formatted });
  } catch (error) {
    console.error('createCustomer error:', error);
    res.status(500).json({ success: false, message: 'Server error creating student profile' });
  }
};

