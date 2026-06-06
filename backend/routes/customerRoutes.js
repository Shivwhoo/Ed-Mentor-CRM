import express from 'express';
import { getCustomers, getCustomerById, updateCustomer, recordPayment, createCustomer } from '../controllers/customerController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getCustomers)
  .post(createCustomer);


router.route('/:id')
  .get(getCustomerById)
  .put(updateCustomer);

router.route('/:id/payments')
  .post(recordPayment);

export default router;
