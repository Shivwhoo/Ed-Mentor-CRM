import express from 'express';
import { getUsers, createUser, updateUserStatus, getUserDashboard } from '../controllers/userController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.route('/')
  .get(getUsers)
  .post(createUser);

router.route('/:id/status')
  .put(updateUserStatus);

router.route('/:id/dashboard')
  .get(getUserDashboard);

export default router;
