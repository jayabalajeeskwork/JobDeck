from django.contrib import admin
from .models import Job, JobCategory


@admin.register(JobCategory)
class JobCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "is_active", "created_at")
    search_fields = ("name",)
    list_filter = ("is_active",)


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "posted_by",
        "job_type",
        "verification_status",
        "is_active",
        "deadline",
        "created_at",
    )

    search_fields = (
        "title",
        "city",
        "state",
        "posted_by__username",
    )

    list_filter = (
        "job_type",
        "verification_status",
        "is_active",
    )

    filter_horizontal = ("categories",)
