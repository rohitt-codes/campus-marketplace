import { useEffect, useState } from 'react';
import api from '../services/api';
import { Listing } from '../types';

const CATEGORIES = ['All', 'Books', 'Electronics', 'Hostel', 'Cycles', 'Lab Gear'];

const DEMO_LISTINGS: Listing[] = [
  {
    id: 'demo-1',
    title: 'Casio fx-991EX ClassWiz Scientific Calculator',
    description: '1 year used, works like new. Perfect for B.Tech exams, matrices, and calculus.',
    price: 750,
    category: 'Electronics',
    condition: 'LIKE_NEW',
    listingType: 'SELL',
    status: 'AVAILABLE',
    isNegotiable: true,
    meetupSpot: 'Central Library',
    images: ['https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80'],
    createdAt: new Date().toISOString(),
    seller: { id: 's1', name: 'Aarav Sharma', department: 'CSE', semester: 6 },
  },
  {
    id: 'demo-2',
    title: 'Hero Sprint 26T Geared Cycle',
    description: 'Smooth gears, new brake pads, includes lock and bell. Selling before final semester ends.',
    price: 4200,
    category: 'Cycles',
    condition: 'USED',
    listingType: 'SELL',
    status: 'AVAILABLE',
    isNegotiable: true,
    meetupSpot: 'Hostel Gate',
    images: ['https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=600&q=80'],
    createdAt: new Date().toISOString(),
    seller: { id: 's2', name: 'Rohan Verma', department: 'ME', semester: 8 },
  },
  {
    id: 'demo-3',
    title: 'Data Structures & Algorithms (Cormen CLRS) + Notes',
    description: 'Clean condition, minimal highlights. Includes handwritten semester exam notes.',
    price: 450,
    category: 'Books',
    condition: 'LIKE_NEW',
    listingType: 'SELL',
    status: 'AVAILABLE',
    isNegotiable: false,
    meetupSpot: 'Academic Block',
    images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80'],
    createdAt: new Date().toISOString(),
    seller: { id: 's3', name: 'Priya Singh', department: 'IT', semester: 5 },
  },
  {
    id: 'demo-4',
    title: 'Mini Drafter + Engineering Drawing Kit',
    description: 'Complete 1st-year ED kit with rolling scale, sheet holder tube, and mini drafter.',
    price: 250,
    category: 'Lab Gear',
    condition: 'USED',
    listingType: 'RENT',
    status: 'AVAILABLE',
    isNegotiable: true,
    meetupSpot: 'Main Canteen',
    images: ['https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80'],
    createdAt: new Date().toISOString(),
    seller: { id: 's4', name: 'Kabir Patel', department: 'Civil', semester: 4 },
  },
  {
    id: 'demo-5',
    title: 'Study Table Lamp (Rechargeable LED)',
    description: '3 brightness modes, USB-C charging, great for late-night hostel study sessions.',
    price: 350,
    category: 'Hostel',
    condition: 'NEW',
    listingType: 'SELL',
    status: 'AVAILABLE',
    isNegotiable: false,
    meetupSpot: 'Hostel Gate',
    images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80'],
    createdAt: new Date().toISOString(),
    seller: { id: 's5', name: 'Neha Gupta', department: 'ECE', semester: 3 },
  },
  {
    id: 'demo-6',
    title: 'White Lab Coat (Size M) + Chemistry Goggles',
    description: 'Washed and ironed, used only for 1 semester. No stains.',
    price: 200,
    category: 'Lab Gear',
    condition: 'LIKE_NEW',
    listingType: 'SELL',
    status: 'AVAILABLE',
    isNegotiable: true,
    meetupSpot: 'Central Library',
    images: ['https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=600&q=80'],
    createdAt: new Date().toISOString(),
    seller: { id: 's6', name: 'Aditya Joshi', department: 'CSE', semester: 2 },
  },
];

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [listingType, setListingType] = useState('');
  const [loading, setLoading] = useState(true);

  const filterDemoItems = () => {
    return DEMO_LISTINGS.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesType = !listingType || item.listingType === listingType;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCategory && matchesType && matchesSearch;
    });
  };

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (category !== 'All') params.category = category;
      if (listingType) params.listingType = listingType;

      const res = await api.get('/listings', { params });
      const realItems: Listing[] = res.data || [];
      setListings([...realItems, ...filterDemoItems()]);
    } catch (err) {
      console.error('Failed to load listings, showing demo items', err);
      setListings(filterDemoItems());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [category, listingType]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-3">
        <input
          type="text"
          placeholder="Search books, calculators, cycles, hostel essentials..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchListings()}
          className="flex-1 border rounded-lg px-4 py-2 bg-white"
        />
        <select
          value={listingType}
          onChange={(e) => setListingType(e.target.value)}
          className="border rounded-lg px-3 py-2 bg-white"
        >
          <option value="">All Types</option>
          <option value="SELL">For Sale</option>
          <option value="RENT">For Rent</option>
        </select>
        <button
          onClick={fetchListings}
          className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-medium"
        >
          Search
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border ${
              category === cat
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-center text-gray-500 py-10">Loading items...</p>
      ) : listings.length === 0 ? (
        <p className="text-center text-gray-500 py-10">No listings found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item) => (
            <div key={item.id} className="bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
              <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden relative">
                {item.images?.[0] ? (
                  <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-gray-400 text-sm">No image</span>
                )}
                {item.id.startsWith('demo-') && (
                  <span className="absolute top-2 right-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded">
                    Demo
                  </span>
                )}
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                    {item.listingType} · {item.category}
                  </span>
                  <span className="text-xs text-gray-500">{item.condition.replace('_', ' ')}</span>
                </div>
                <h3 className="font-semibold text-lg truncate">{item.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-2">{item.description}</p>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xl font-bold text-gray-900">
                    ₹{item.price}{item.listingType === 'RENT' ? '/sem' : ''}
                  </span>
                  {item.isNegotiable && (
                    <span className="text-xs text-green-600 font-medium">Negotiable</span>
                  )}
                </div>
                <div className="text-xs text-gray-500 border-t pt-2 flex justify-between">
                  <span>Seller: {item.seller.name}</span>
                  <span>Meetup: {item.meetupSpot}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
