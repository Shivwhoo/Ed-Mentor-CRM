import express from 'express';
import {
  getSalesReports, getSupportReports, getBusinessReports, getActivityLogs,
  getStudentInvoice, getOrgInvoice,
  exportStudentsCSV, exportLeadsCSV, exportPaymentsCSV
} from '../controllers/reportController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();
router.use(protect);

// Existing reports
router.get('/sales', authorize('admin', 'sales'), getSalesReports);
router.get('/support', authorize('admin', 'support'), getSupportReports);
router.get('/business', authorize('admin'), getBusinessReports);
router.get('/activity-logs', authorize('admin'), getActivityLogs);

// Invoice endpoints
router.get('/invoice/student/:id', authorize('admin', 'sales', 'support'), getStudentInvoice);
router.get('/invoice/org/:id', authorize('admin', 'sales'), getOrgInvoice);

// CSV Export endpoints (admin only)
router.get('/export/students', authorize('admin'), exportStudentsCSV);
router.get('/export/leads', authorize('admin', 'sales'), exportLeadsCSV);
router.get('/export/payments', authorize('admin'), exportPaymentsCSV);

export default router;
