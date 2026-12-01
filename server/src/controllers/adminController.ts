import { Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';

export const getAdminStats = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [totalUsers, pendingUsers, activeListings, soldListings] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: 'PENDING' } }),
      prisma.listing.count({ where: { status: { not: 'SOLD' } } }),
      prisma.listing.count({ where: { status: 'SOLD' } }),
    ]);

    res.json({ totalUsers, pendingUsers, activeListings, soldListings });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stats', error });
  }
};

export const getPendingUsers = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      where: { status: 'PENDING' },
      select: {
        id: true,
        name: true,
        email: true,
        collegeIdUrl: true,
        department: true,
        semester: true,
        status: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch pending users', error });
  }
};

export const getAllUsers = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
        semester: true,
        role: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error });
  }
};

export const updateUserStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = String(req.params.userId);
    const { status } = req.body;

    if (!['APPROVED', 'REJECTED', 'BANNED'].includes(status)) {
      res.status(400).json({ message: 'Invalid status value' });
      return;
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { status },
      select: { id: true, name: true, email: true, status: true },
    });

    res.json({ message: `User status updated to ${status}`, user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user status', error });
  }
};

export const deleteListingAdmin = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    await prisma.listing.delete({ where: { id } });
    res.json({ message: 'Listing deleted by admin' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete listing', error });
  }
};
