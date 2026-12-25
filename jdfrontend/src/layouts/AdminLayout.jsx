
import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import "./AdminLayout.css";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const titles = {
    "/admin": "Admin Overview",
    "/admin/users": "User Management",
    "/admin/organizations": "Organizations",
    "/admin/jobs": "Job Management",
    "/admin/verification": "Verification",
    "/admin/categories": "Categories",
    "/admin/settings": "Settings",
  };

  const title = titles[location.pathname] || "Admin Workspace";

  return (
    <div className="admin-layout">
      <Sidebar
        role="admin"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="admin-main">
        <Header
          title={title}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="admin-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
