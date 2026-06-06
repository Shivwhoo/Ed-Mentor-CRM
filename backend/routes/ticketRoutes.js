import express from 'express';
import { getTickets, createTicket, updateTicket, getTicketTimeline } from '../controllers/ticketController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getTickets)
  .post(createTicket);

router.route('/:id')
  .put(updateTicket);

router.route('/:id/timeline')
  .get(getTicketTimeline);

export default router;
