import { useEffect, useState } from 'react';
import api from '../services/api';
import { User } from '../types';

export default function AdminDashboard() {
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/pending-users');
      setPendingUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch pending users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const handleStatusUpdate = async (userId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { status });
      setPendingUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Approval Panel</h1>
        <p className="text-sm text-gray-500">
          Verify student IDs before granting marketplace access.
        </p>
      </div>

      {loading ? (
        <div className="text-gray-500">Loading pending requests...</div>
      ) : pendingUsers.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border text-center text-gray-500">
          No pending student approvals right now.
        </div>
      ) : (
        <div className="space-y-4">
          {pendingUsers.map((student) => (
            <div
              key={student.id}
              className="bg-white p-4 rounded-xl border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <h3 className="font-semibold text-gray-900">{student.name}</h3>
                <p className="text-sm text-gray-600">{student.email}</p>
                <p className="text-xs text-gray-500">
                  {student.department || 'N/A'} • Semester {student.semester || 'N/A'}
                </p>
                {student.collegeIdUrl && (
                  <a
                    href={student.collegeIdUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-xs text-indigo-600 hover:underline mt-1"
                  >
                    View Student ID Card →
                  </a>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleStatusUpdate(student.id, 'APPROVED')}
                  className="bg-emerald-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-emerald-700"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleStatusUpdate(student.id, 'REJECTED')}
                  className="bg-red-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
