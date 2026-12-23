import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import OpportunitiesPage from './pages/public/OpportunitiesPage';
import OpportunityDetailsPage from './pages/public/OpportunityDetailsPage';

// Shared Pages
import DonationDetailsPage from './pages/shared/DonationDetailsPage';
import ProfilePage from './pages/shared/ProfilePage';

// Volunteer Pages
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard';
import MyApplicationsPage from './pages/volunteer/MyApplicationsPage';
import MyDonationsPage from './pages/volunteer/MyDonationsPage';
import CreateDonationPage from './pages/volunteer/CreateDonationPage';

// Coordinator Pages
import CoordinatorDashboard from './pages/coordinator/CoordinatorDashboard';
import ManageOpportunitiesPage from './pages/coordinator/ManageOpportunitiesPage';
import OpportunityFormPage from './pages/coordinator/OpportunityFormPage';
import ManageApplicationsPage from './pages/coordinator/ManageApplicationsPage';
import ManageDonationsPage from './pages/coordinator/ManageDonationsPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/opportunities" element={<OpportunitiesPage />} />
            <Route path="/opportunities/:id" element={<OpportunityDetailsPage />} />

            {/* Donation receipt/status is shared by its owner and coordinators. */}
            <Route element={<ProtectedRoute allowedRoles={['volunteer', 'coordinator', 'admin']} />}>
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/donations/:id" element={<DonationDetailsPage />} />
            </Route>

            {/* Volunteer Routes */}
            <Route element={<ProtectedRoute allowedRoles={['volunteer']} />}>
              <Route path="/volunteer/dashboard" element={<VolunteerDashboard />} />
              <Route path="/volunteer/opportunities" element={<OpportunitiesPage insideDashboard />} />
              <Route path="/volunteer/opportunities/:id" element={<OpportunityDetailsPage insideDashboard />} />
              <Route path="/volunteer/applications" element={<MyApplicationsPage />} />
              <Route path="/volunteer/donations" element={<MyDonationsPage />} />
              <Route path="/volunteer/donations/new" element={<CreateDonationPage />} />
            </Route>

            {/* Coordinator & Admin Shared Management Routes */}
            <Route element={<ProtectedRoute allowedRoles={['coordinator', 'admin']} />}>
              <Route path="/coordinator/opportunities/new" element={<OpportunityFormPage />} />
              <Route path="/coordinator/opportunities/:id/edit" element={<OpportunityFormPage />} />
            </Route>

            {/* Coordinator Routes */}
            <Route element={<ProtectedRoute allowedRoles={['coordinator']} />}>
              <Route path="/coordinator/dashboard" element={<CoordinatorDashboard />} />
              <Route path="/coordinator/opportunities" element={<ManageOpportunitiesPage />} />
              <Route path="/coordinator/applications" element={<ManageApplicationsPage />} />
              <Route path="/coordinator/donations" element={<ManageDonationsPage />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/opportunities" element={<ManageOpportunitiesPage />} />
              <Route path="/admin/applications" element={<ManageApplicationsPage />} />
              <Route path="/admin/donations" element={<ManageDonationsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
