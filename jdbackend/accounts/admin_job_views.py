
from django.db.models import Q
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from jobs.models import Job
from jobs.serializers import JobCategorySerializer


# ==========================================
# ADMIN JOB SERIALIZER
# ==========================================

from rest_framework import serializers


class AdminJobSerializer(serializers.ModelSerializer):
    posted_by_username = serializers.CharField(
        source="posted_by.username",
        read_only=True,
    )

    posted_by_name = serializers.CharField(
        source="posted_by.full_name",
        read_only=True,
    )

    posted_by_role = serializers.CharField(
        source="posted_by.role",
        read_only=True,
    )

    categories = serializers.StringRelatedField(
        many=True,
        read_only=True,
    )

    is_expired = serializers.BooleanField(
        read_only=True,
    )

    class Meta:
        model = Job
        fields = [
            "id",
            "posted_by",
            "posted_by_username",
            "posted_by_name",
            "posted_by_role",
            "title",
            "description",
            "job_type",
            "categories",
            "skills",
            "deadline",
            "experience",
            "min_salary",
            "max_salary",
            "vacancies",
            "location",
            "city",
            "state",
            "pincode",
            "hr_name",
            "hr_email",
            "hr_phone",
            "location_url",
            "website",
            "verification_status",
            "is_active",
            "is_expired",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields


# ==========================================
# ADMIN JOB MANAGEMENT
# ==========================================

class AdminJobManagementView(APIView):
    permission_classes = [IsAuthenticated]

    def check_admin(self, request):
        return request.user.role == "admin"

    def get_queryset(self):
        return (
            Job.objects
            .select_related("posted_by")
            .prefetch_related("categories")
            .order_by("-created_at")
        )

    def get(self, request):
        if not self.check_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        jobs = self.get_queryset()

        # Search
        search = request.query_params.get(
            "search", ""
        ).strip()

        if search:
            jobs = jobs.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(posted_by__username__icontains=search)
                | Q(posted_by__full_name__icontains=search)
                | Q(city__icontains=search)
                | Q(state__icontains=search)
                | Q(skills__icontains=search)
            )

        # Filter by job type
        job_type = request.query_params.get(
            "job_type", ""
        ).strip()

        if job_type:
            jobs = jobs.filter(job_type=job_type)

        # Filter by verification status
        verification_status = request.query_params.get(
            "verification_status", ""
        ).strip()

        if verification_status in [
            "pending",
            "verified",
            "rejected",
        ]:
            jobs = jobs.filter(
                verification_status=verification_status
            )

        # Filter by active status
        active_status = request.query_params.get(
            "active", ""
        ).strip()

        if active_status == "true":
            jobs = jobs.filter(is_active=True)

        elif active_status == "false":
            jobs = jobs.filter(is_active=False)

        # Filter by posting role
        posted_by_role = request.query_params.get(
            "posted_by_role", ""
        ).strip()

        if posted_by_role in [
            "individual",
            "organization",
        ]:
            jobs = jobs.filter(
                posted_by__role=posted_by_role
            )

        # Filter expired / non-expired jobs
        expired = request.query_params.get(
            "expired", ""
        ).strip()

        from django.utils import timezone

        today = timezone.localdate()

        if expired == "true":
            jobs = jobs.filter(deadline__lt=today)

        elif expired == "false":
            jobs = jobs.filter(deadline__gte=today)

        serializer = AdminJobSerializer(
            jobs,
            many=True,
        )

        return Response({
            "message": "Jobs retrieved successfully.",
            "count": jobs.count(),
            "jobs": serializer.data,
        })


# ==========================================
# ADMIN JOB DETAIL AND ACTIONS
# ==========================================

class AdminJobDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_job(self, job_id):
        return get_object_or_404(
            Job.objects
            .select_related("posted_by")
            .prefetch_related("categories"),
            id=job_id,
        )

    def check_admin(self, request):
        return request.user.role == "admin"

    def get(self, request, job_id):
        if not self.check_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        job = self.get_job(job_id)

        return Response({
            "job": AdminJobSerializer(job).data,
        })

    def patch(self, request, job_id):
        if not self.check_admin(request):
            return Response(
                {"message": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        job = self.get_job(job_id)

        verification_status = request.data.get(
            "verification_status"
        )

        is_active = request.data.get("is_active")

        allowed_verification_statuses = [
            "pending",
            "verified",
            "rejected",
        ]

        if verification_status is not None:
            if verification_status not in allowed_verification_statuses:
                return Response(
                    {
                        "message": "Invalid verification status."
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            job.verification_status = verification_status

        if is_active is not None:
            if not isinstance(is_active, bool):
                return Response(
                    {
                        "message": "is_active must be true or false."
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            job.is_active = is_active

        if (
            verification_status is None
            and is_active is None
        ):
            return Response(
                {
                    "message": "Provide verification_status or is_active."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        job.save()

        return Response({
            "message": "Job updated successfully.",
            "job": AdminJobSerializer(job).data,
        })
