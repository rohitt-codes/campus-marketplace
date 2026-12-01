import { Router } from 'express';
import { createListing, getListings, updateListingStatus } from '../controllers/listingController';
import { protect } from '../middleware/authMiddleware';
import { upload } from '../middleware/uploadMiddleware';

const router = Router();

router.get('/', getListings);
router.post('/', protect, upload.array('images', 4), createListing);
router.patch('/:id/status', protect, updateListingStatus);

export default router;
