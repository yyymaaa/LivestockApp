import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from '@pages/Login';
import NotFound from '@pages/NotFound';
import Dashboard from '@pages/Dashboard';
import Users from '@pages/Users';
import EditUser from '@pages/EditUser';
import Listings from '@pages/Listings';
import EditListing from '@pages/EditListing';
import Reports from '@pages/Reports';
import Notifications from '@pages/Notifications';
import Settings from '@pages/Settings';
import Profile from '@pages/Profile';
import ProtectedRoute from '@components/ProtectedRoute';
import AdminLayout from '@components/AdminLayout';

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public Route */}
        <Route path="/login" element={<Login />} />

        {/* Protected Admin Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="/admin/users/edit/:userId" element={<EditUser />} />
          <Route path="listings" element={<Listings />} />
          <Route path="/editListings/:id" element={<EditListing />} />
          <Route path="reports" element={<Reports />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/*If no page found it gives this*/}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
