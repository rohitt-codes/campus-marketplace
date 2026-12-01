import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';
import prisma from '../config/db';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

// Admin banane ka secret route
router.get('/setup-admin', async (req, res) => {
  try {
    const { email, secret } = req.query;
    if (!email || secret !== process.env.JWT_SECRET) {
      res.status(403).json({ message: 'Invalid email or secret' });
      return;
    }

    const user = await prisma.user.update({
      where: { email: String(email) },
      data: { role: 'ADMIN', status: 'APPROVED' },
      select: { id: true, name: true, email: true, role: true, status: true },
    });

    res.json({ message: 'Admin approved successfully!', user });
  } catch (error) {
    res.status(404).json({ message: 'User not found with this email', error });
  }
});

export default router;
