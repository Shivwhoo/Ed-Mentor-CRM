import express from 'express';
import {
  getOrganizations, createOrganization, updateOrganization,
  getOrgContacts, createOrgContact,
  getOrgOpportunities, createOrgOpportunity,
  getOrgPrograms, createOrgProgram
} from '../controllers/b2bController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin', 'sales'));

// Organizations
router.route('/')
  .get(getOrganizations)
  .post(createOrganization);

router.route('/:id')
  .put(updateOrganization);

// Contacts
router.route('/:orgId/contacts')
  .get(getOrgContacts)
  .post(createOrgContact);

// Opportunities
router.route('/:orgId/opportunities')
  .get(getOrgOpportunities)
  .post(createOrgOpportunity);

// Programs
router.route('/:orgId/programs')
  .get(getOrgPrograms)
  .post(createOrgProgram);

export default router;
