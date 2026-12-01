import { Router } from 'express';
import {
  getAdminStats,
  getPendingUsers,
  getAllUsers,
  updateUserStatus,
  deleteListingAdmin,
} from '../controllers/adminController';
import { protect } from '../middleware/authMiddleware';
import { adminOnly } from '../middleware/adminMiddleware';

const router = Router();

router.use(protect, adminOnly);

router.get('/stats', getAdminStats);
router.get('/pending-users', getPendingUsers);
router.get('/users', getAllUsers);
router.patch('/users/:userId/status', updateUserStatus);
router.delete('/listings/:id', deleteListingAdmin);

export default router;
