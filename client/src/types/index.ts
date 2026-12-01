export interface User {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
  status?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'BANNED';
  department?: string;
  semester?: number;
  collegeIdUrl?: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: 'NEW' | 'LIKE_NEW' | 'USED';
  listingType: 'SELL' | 'RENT';
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
  isNegotiable: boolean;
  meetupSpot: string;
  images: string[];
  createdAt: string;
  seller: {
    id: string;
    name: string;
    department?: string;
    semester?: number;
  };
}
