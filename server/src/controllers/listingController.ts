import { Request, Response } from 'express';
import prisma from '../config/db';
import cloudinary from '../config/cloudinary';
import { AuthRequest } from '../middleware/authMiddleware';

const uploadToCloudinary = (buffer: Buffer): Promise<string> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'campus-marketplace' },
      (error, result) => {
        if (error || !result) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
};

export const createListing = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, price, category, condition, listingType, isNegotiable, meetupSpot } = req.body;
    const files = req.files as Express.Multer.File[];

    if (!title || !description || !price || !category || !condition || !meetupSpot) {
      res.status(400).json({ message: 'All required fields must be filled' });
      return;
    }

    const imageUrls: string[] = [];
    if (files && files.length > 0) {
      for (const file of files) {
        const url = await uploadToCloudinary(file.buffer);
        imageUrls.push(url);
      }
    }

    const listing = await prisma.listing.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        category,
        condition,
        listingType: listingType || 'SELL',
        isNegotiable: isNegotiable === 'true' || isNegotiable === true,
        meetupSpot,
        images: imageUrls,
        sellerId: req.user!.id,
      },
    });

    res.status(201).json(listing);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create listing', error });
  }
};

export const getListings = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, search, listingType, minPrice, maxPrice } = req.query;

    const listings = await prisma.listing.findMany({
      where: {
        status: { not: 'SOLD' },
        ...(category ? { category: String(category) } : {}),
        ...(listingType ? { listingType: String(listingType) as 'SELL' | 'RENT' } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: String(search), mode: 'insensitive' } },
                { description: { contains: String(search), mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(minPrice || maxPrice
          ? {
              price: {
                ...(minPrice ? { gte: parseFloat(String(minPrice)) } : {}),
                ...(maxPrice ? { lte: parseFloat(String(maxPrice)) } : {}),
              },
            }
          : {}),
      },
      include: {
        seller: {
          select: { id: true, name: true, department: true, semester: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch listings', error });
  }
};

export const updateListingStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { status } = req.body;

    const listing = await prisma.listing.findUnique({ where: { id } });
    if (!listing) {
      res.status(404).json({ message: 'Listing not found' });
      return;
    }

    if (listing.sellerId !== req.user?.id && req.user?.role !== 'ADMIN') {
      res.status(403).json({ message: 'Not authorized to update this listing' });
      return;
    }

    const updated = await prisma.listing.update({
      where: { id },
      data: { status },
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update status', error });
  }
};
