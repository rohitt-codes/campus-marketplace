import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CreateListing from './pages/CreateListing';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const { user, logout, loading } = useAuth();

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-indigo-600">
          Campus Marketplace
        </Link>
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link to="/" className="hover:text-indigo-600">Browse</Link>
          {user ? (
            <>
              <Link to="/create" className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg">
                + Sell / Rent
              </Link>
              {user.role === 'ADMIN' && (
                <Link to="/admin" className="text-amber-600 hover:underline">
                  Admin Panel
                </Link>
              )}
              <button onClick={logout} className="text-gray-600 hover:text-red-600">
                Logout ({user.name})
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-indigo-600">Login</Link>
              <Link to="/register" className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>

      <main className="flex-1 max-w-6xl w-full mx-auto p-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
          <Route path="/create" element={user ? <CreateListing /> : <Navigate to="/login" />} />
          <Route
            path="/admin"
            element={user?.role === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/" />}
          />
        </Routes>
      </main>
    </div>
  );
}
