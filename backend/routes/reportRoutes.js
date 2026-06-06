import express from 'express';
import { getSalesReports, getSupportReports, getBusinessReports, getActivityLogs } from '../controllers/reportController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

router.get('/sales', authorize('admin', 'sales'), getSalesReports);
router.get('/support', authorize('admin', 'support'), getSupportReports);
router.get('/business', authorize('admin'), getBusinessReports);
router.get('/activity-logs', authorize('admin'), getActivityLogs);


export default router;
