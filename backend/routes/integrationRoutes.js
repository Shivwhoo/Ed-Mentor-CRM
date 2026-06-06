import express from 'express';
import { websiteLeadCapture, studentRegister, corporateInquiry, lmsSyncWebhook } from '../controllers/integrationController.js';

const router = express.Router();

router.post('/lead-capture', websiteLeadCapture);
router.post('/student-register', studentRegister);
router.post('/corporate-inquiry', corporateInquiry);
router.post('/lms-sync', lmsSyncWebhook);

export default router;
