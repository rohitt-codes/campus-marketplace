import { Router } from 'express';
import { getPendingUsers, updateUserStatus } from '../controllers/adminController';
import { protect } from '../middleware/authMiddleware';
import { adminOnly } from '../middleware/adminMiddleware';

const router = Router();

router.use(protect, adminOnly);

router.get('/pending-users', getPendingUsers);
router.patch('/users/:userId/status', updateUserStatus);

export default router;
