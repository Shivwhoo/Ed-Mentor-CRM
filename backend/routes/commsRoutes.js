import express from 'express';
import {
  getCommsLogs, createCommLog,
  getTemplates, createTemplate,
  getCampaigns, dispatchCampaign
} from '../controllers/commsController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

// Logs
router.route('/logs')
  .get(getCommsLogs)
  .post(createCommLog);

// Templates
router.route('/templates')
  .get(getTemplates)
  .post(createTemplate);

// Campaigns
router.route('/campaigns')
  .get(getCampaigns)
  .post(dispatchCampaign);

export default router;
