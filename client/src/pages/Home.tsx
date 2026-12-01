import { useEffect, useState } from 'react';
import api from '../services/api';
import { Listing } from '../types';

const CATEGORIES = ['All', 'Books', 'Electronics', 'Hostel', 'Cycles', 'Lab Gear'];

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [listingType, setListingType] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (category !== 'All') params.category = category;
      if (listingType) params.listingType = listingType;

      const res = await api.get('/listings', { params });
      setListings(res.data);
    } catch (err) {
      console.error('Failed to load listings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [category, listingType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchListings();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Search books, calculator, cycle, hostel essentials..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={listingType}
            onChange={(e) => setListingType(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="">All Types</option>
            <option value="SELL">For Sale</option>
            <option value="RENT">For Rent</option>
          </select>
          <button
            type="submit"
            className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                category === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading listings...</div>
      ) : listings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border text-gray-500">
          No items found. Try changing filters or be the first to post!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border shadow-sm overflow-hidden flex flex-col"
            >
              <div className="h-48 bg-gray-100 relative">
                {item.images && item.images.length > 0 ? (
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                    No Image
                  </div>
                )}
                <span className="absolute top-2 left-2 bg-indigo-600 text-white text-xs px-2 py-0.5 rounded font-medium">
                  {item.listingType}
                </span>
                <span className="absolute top-2 right-2 bg-white/90 text-gray-800 text-xs px-2 py-0.5 rounded font-medium">
                  {item.condition.replace('_', ' ')}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-gray-900 line-clamp-1">{item.title}</h3>
                    <span className="font-bold text-indigo-600 whitespace-nowrap">
                      ₹{item.price}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                </div>

                <div className="pt-3 border-t text-xs text-gray-600 space-y-1">
                  <div className="flex justify-between">
                    <span>Category: <strong>{item.category}</strong></span>
                    {item.isNegotiable && (
                      <span className="text-emerald-600 font-medium">Negotiable</span>
                    )}
                  </div>
                  <div>Meetup: <strong>{item.meetupSpot}</strong></div>
                  <div className="text-gray-400">
                    Posted by {item.seller.name}
                    {item.seller.department ? ` (${item.seller.department})` : ''}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
