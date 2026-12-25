
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Authentication Pages
import Login from "./pages/auth/Login";
import IndividualRegister from "./pages/auth/IndividualRegister";
import OrganizationRegister from "./pages/auth/OrganizationRegister";

// Admin Layout
import AdminLayout from "./layouts/AdminLayout";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminOrganizations from "./pages/admin/AdminOrganizations";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminJobs from "./pages/admin/AdminJobs";

// Individual and Organization Layout
import RoleLayout from "./layouts/RoleLayout";

// Shared Job Pages
import CreateJob from "./pages/shared/CreateJob";
import MyJobs from "./pages/shared/MyJobs";
import EditJob from "./pages/shared/EditJob";
import BrowseJobs from "./pages/shared/BrowseJobs";
import SavedJobs from "./pages/shared/SavedJobs";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* Default Route */}
          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          {/* Authentication Routes */}
          <Route path="/login" element={<Login />} />

          <Route
            path="/register/individual"
            element={<IndividualRegister />}
          />

          <Route
            path="/register/organization"
            element={<OrganizationRegister />}
          />

          {/* Admin Routes */}
          <Route
            element={<ProtectedRoute allowedRoles={["admin"]} />}
          >
            <Route path="/admin" element={<AdminLayout />}>

              <Route index element={<AdminDashboard />} />

              <Route path="users" element={<AdminUsers />} />

              <Route
                path="organizations"
                element={<AdminOrganizations />}
              />

              <Route path="jobs" element={<AdminJobs />} />

              <Route
                path="categories"
                element={<AdminCategories />}
              />

            </Route>
          </Route>

          {/* Individual Routes */}
          <Route
            element={<ProtectedRoute allowedRoles={["individual"]} />}
          >
            <Route
              path="/individual"
              element={<RoleLayout role="individual" />}
            >

              <Route
                index
                element={
                  <div className="role-placeholder">
                    <h2>Individual Dashboard</h2>
                    <p>Welcome to your JobDeck workspace.</p>
                  </div>
                }
              />

              <Route
                path="browse-jobs"
                element={<BrowseJobs role="individual" />}
              />

              <Route
                path="saved-jobs"
                element={<SavedJobs role="individual" />}
              />

              <Route
                path="jobs"
                element={<MyJobs role="individual" />}
              />

              <Route
                path="jobs/create"
                element={<CreateJob role="individual" />}
              />

              <Route
                path="jobs/:jobId/edit"
                element={<EditJob role="individual" />}
              />

            </Route>
          </Route>

          {/* Organization Routes */}
          <Route
            element={<ProtectedRoute allowedRoles={["organization"]} />}
          >
            <Route
              path="/organization"
              element={<RoleLayout role="organization" />}
            >

              <Route
                index
                element={
                  <div className="role-placeholder">
                    <h2>Organization Dashboard</h2>
                    <p>Welcome to your organization workspace.</p>
                  </div>
                }
              />

              <Route
                path="browse-jobs"
                element={<BrowseJobs role="organization" />}
              />

              <Route
                path="saved-jobs"
                element={<SavedJobs role="organization" />}
              />

              <Route
                path="jobs"
                element={<MyJobs role="organization" />}
              />

              <Route
                path="jobs/create"
                element={<CreateJob role="organization" />}
              />

              <Route
                path="jobs/:jobId/edit"
                element={<EditJob role="organization" />}
              />

            </Route>
          </Route>

          {/* Unknown Routes */}
          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
