
from django.urls import path

from .category_views import (
    AdminCategoryManagementView,
    AdminCategoryDetailView,
)
from .public_views import ActiveJobCategoryView
from .job_views import MyJobPostingView, MyJobPostingDetailView
from .browse_views import BrowseJobsView
from .saved_views import SavedJobsView, SavedJobDetailView


urlpatterns = [
    # Categories
    path("categories/", AdminCategoryManagementView.as_view(), name="admin-categories"),
    path("categories/<int:category_id>/", AdminCategoryDetailView.as_view(), name="admin-category-detail"),
    path("categories/active/", ActiveJobCategoryView.as_view(), name="active-job-categories"),

    # My Job Postings
    path("my/", MyJobPostingView.as_view(), name="my-job-postings"),
    path("my/<int:job_id>/", MyJobPostingDetailView.as_view(), name="my-job-posting-detail"),

    # Browse Jobs
    path("browse/", BrowseJobsView.as_view(), name="browse-jobs"),

    # Saved Jobs
    path("saved/", SavedJobsView.as_view(), name="saved-jobs"),
    path("saved/<int:job_id>/", SavedJobDetailView.as_view(), name="saved-job-detail"),
]
