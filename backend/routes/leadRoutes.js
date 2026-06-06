import express from 'express';
import {
  getLeads, createLead, updateLead, bulkAssignLeads, getLeadTimeline,
  getFollowUps, createFollowUp, updateFollowUpStatus
} from '../controllers/leadController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

// Lead operations
router.route('/')
  .get(getLeads)
  .post(createLead);

router.route('/bulk-assign')
  .post(authorize('admin'), bulkAssignLeads);

router.route('/:id')
  .put(updateLead);

router.route('/:id/timeline')
  .get(getLeadTimeline);

// Follow-ups operations
router.route('/follow-ups/all')
  .get(getFollowUps);

router.route('/follow-ups')
  .post(createFollowUp);

router.route('/follow-ups/:id/status')
  .put(updateFollowUpStatus);

export default router;
