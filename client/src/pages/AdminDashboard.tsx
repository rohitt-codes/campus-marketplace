import { useEffect, useState } from 'react';
import api from '../services/api';
import { User, Listing } from '../types';

interface Stats {
  totalUsers: number;
  pendingUsers: number;
  activeListings: number;
  soldListings: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    pendingUsers: 0,
    activeListings: 0,
    soldListings: 0,
  });
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [activeTab, setActiveTab] = useState<'pending' | 'users' | 'listings'>('pending');
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, pendingRes, usersRes, listingsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/pending-users'),
        api.get('/admin/users'),
        api.get('/listings'),
      ]);
      setStats(statsRes.data);
      setPendingUsers(pendingRes.data);
      setAllUsers(usersRes.data);
      setListings(listingsRes.data);
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUserAction = async (userId: string, status: 'APPROVED' | 'REJECTED' | 'BANNED') => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { status });
      fetchDashboardData();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleDeleteListing = async (id: string) => {
    try {
      await api.delete(`/admin/listings/${id}`);
      setListings((prev) => prev.filter((item) => item.id !== id));
      setStats((prev) => ({ ...prev, activeListings: Math.max(0, prev.activeListings - 1) }));
    } catch (err) {
      console.error('Failed to delete listing', err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Admin Dashboard</h2>
        <p className="text-sm text-gray-500">Manage student approvals, users, and campus listings.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <p className="text-xs text-gray-500 font-medium uppercase">Total Users</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">{stats.totalUsers}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <p className="text-xs text-gray-500 font-medium uppercase">Pending Approvals</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{stats.pendingUsers}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <p className="text-xs text-gray-500 font-medium uppercase">Active Listings</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{stats.activeListings}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <p className="text-xs text-gray-500 font-medium uppercase">Sold Items</p>
          <p className="text-2xl font-bold text-gray-700 mt-1">{stats.soldListings}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b pb-2">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            activeTab === 'pending' ? 'bg-indigo-600 text-white' : 'bg-white border text-gray-700'
          }`}
        >
          Pending Approvals ({pendingUsers.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            activeTab === 'users' ? 'bg-indigo-600 text-white' : 'bg-white border text-gray-700'
          }`}
        >
          All Users ({allUsers.length})
        </button>
        <button
          onClick={() => setActiveTab('listings')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            activeTab === 'listings' ? 'bg-indigo-600 text-white' : 'bg-white border text-gray-700'
          }`}
        >
          Manage Listings ({listings.length})
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500 py-6">Loading dashboard...</p>
      ) : (
        <>
          {/* Tab 1: Pending Approvals */}
          {activeTab === 'pending' && (
            <div className="space-y-3">
              {pendingUsers.length === 0 ? (
                <div className="bg-white p-6 rounded-xl border text-center text-gray-500">
                  No pending student approvals right now.
                </div>
              ) : (
                pendingUsers.map((student) => (
                  <div
                    key={student.id}
                    className="bg-white p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-semibold text-lg">{student.name}</h3>
                      <p className="text-sm text-gray-600">
                        {student.email} · {student.department || 'N/A'} (Sem {student.semester || '-'})
                      </p>
                      {student.collegeIdUrl && (
                        <a
                          href={student.collegeIdUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-indigo-600 hover:underline mt-1 inline-block"
                        >
                          View College ID Card
                        </a>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUserAction(student.id, 'APPROVED')}
                        className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleUserAction(student.id, 'REJECTED')}
                        className="bg-red-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 2: All Users */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-xl border overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 border-b text-gray-600">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {allUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="p-3 font-medium">{u.name}</td>
                      <td className="p-3 text-gray-600">{u.email}</td>
                      <td className="p-3">{u.role}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            u.status === 'APPROVED'
                              ? 'bg-green-100 text-green-700'
                              : u.status === 'PENDING'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="p-3">
                        {u.role !== 'ADMIN' && (
                          <button
                            onClick={() =>
                              handleUserAction(u.id, u.status === 'BANNED' ? 'APPROVED' : 'BANNED')
                            }
                            className="text-xs font-medium text-red-600 hover:underline"
                          >
                            {u.status === 'BANNED' ? 'Unban' : 'Ban'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 3: Manage Listings */}
          {activeTab === 'listings' && (
            <div className="space-y-3">
              {listings.length === 0 ? (
                <div className="bg-white p-6 rounded-xl border text-center text-gray-500">
                  No active listings posted yet. Click "+ Sell / Rent" to post one!
                </div>
              ) : (
                listings.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-4 rounded-xl border flex items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-semibold">{item.title}</h3>
                      <p className="text-sm text-gray-600">
                        ₹{item.price} · {item.category} · Posted by {item.seller.name}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteListing(item.id)}
                      className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
