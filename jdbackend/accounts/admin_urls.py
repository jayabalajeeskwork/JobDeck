
from django.urls import path

from .admin_views import (
    AdminUserManagementView,
    AdminUserDetailView,
    AdminDashboardSummaryView,
)

from .admin_organization_views import (
    AdminOrganizationManagementView,
)

from .admin_job_views import (
    AdminJobManagementView,
    AdminJobDetailView,
)


urlpatterns = [
    # Dashboard
    path(
        "dashboard/summary/",
        AdminDashboardSummaryView.as_view(),
        name="admin-dashboard-summary",
    ),

    # User Management
    path(
        "users/",
        AdminUserManagementView.as_view(),
        name="admin-users",
    ),

    path(
        "users/<int:user_id>/",
        AdminUserDetailView.as_view(),
        name="admin-user-detail",
    ),

    # Organization Management
    path(
        "organizations/",
        AdminOrganizationManagementView.as_view(),
        name="admin-organizations",
    ),

    path(
        "organizations/<int:user_id>/",
        AdminOrganizationManagementView.as_view(),
        name="admin-organization-detail",
    ),

    # Job Management
    path(
        "jobs/",
        AdminJobManagementView.as_view(),
        name="admin-jobs",
    ),

    path(
        "jobs/<int:job_id>/",
        AdminJobDetailView.as_view(),
        name="admin-job-detail",
    ),
]
