import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function CreateListing() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Books');
  const [condition, setCondition] = useState('LIKE_NEW');
  const [listingType, setListingType] = useState('SELL');
  const [meetupSpot, setMeetupSpot] = useState('Central Library');
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [images, setImages] = useState<FileList | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('category', category);
      formData.append('condition', condition);
      formData.append('listingType', listingType);
      formData.append('meetupSpot', meetupSpot);
      formData.append('isNegotiable', String(isNegotiable));

      if (images) {
        Array.from(images).forEach((file) => {
          formData.append('images', file);
        });
      }

      await api.post('/listings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-6 rounded-xl border shadow-sm">
      <h1 className="text-2xl font-bold mb-1">Post an Item</h1>
      <p className="text-sm text-gray-500 mb-6">Sell or rent your item to verified campus students</p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm"
            placeholder="e.g., Casio fx-991EX Scientific Calculator"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm"
            placeholder="Mention age, defects (if any), and included accessories..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Price (₹)</label>
            <input
              type="number"
              required
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              placeholder="500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Listing Type</label>
            <select
              value={listingType}
              onChange={(e) => setListingType(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="SELL">Sell</option>
              <option value="RENT">Rent</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="Books">Books</option>
              <option value="Electronics">Electronics</option>
              <option value="Hostel">Hostel</option>
              <option value="Cycles">Cycles</option>
              <option value="Lab Gear">Lab Gear</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Condition</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="NEW">New</option>
              <option value="LIKE_NEW">Like New</option>
              <option value="USED">Used</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Campus Meetup Spot</label>
          <select
            value={meetupSpot}
            onChange={(e) => setMeetupSpot(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="Central Library">Central Library</option>
            <option value="Main Canteen">Main Canteen</option>
            <option value="Hostel Gate">Hostel Gate</option>
            <option value="Academic Block">Academic Block</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Photos (up to 4)</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => setImages(e.target.files)}
            className="w-full text-sm text-gray-600"
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isNegotiable}
            onChange={(e) => setIsNegotiable(e.target.checked)}
          />
          Price is negotiable
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Uploading...' : 'Publish Listing'}
        </button>
      </form>
    </div>
  );
}
