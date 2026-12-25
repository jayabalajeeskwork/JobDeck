
from django.db.models import Q
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Job
from .job_serializers import JobPostingSerializer


class BrowseJobsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        # Only Individual and Organization users can browse jobs.
        if request.user.role not in ["individual", "organization"]:
            return Response(
                {"message": "You are not allowed to browse jobs."},
                status=403
            )

        # Base queryset: active, non-expired, non-rejected jobs.
        jobs = Job.objects.filter(
            is_active=True,
            deadline__gte=timezone.localdate(),
            verification_status__in=["pending", "verified"]
        ).select_related(
            "posted_by",
            "posted_by__organization_profile"
        ).prefetch_related(
            "categories"
        )

        # Search: title, description, skills, location,
        # city, state, organization name, and poster name.
        search = request.query_params.get("search", "").strip()

        if search:
            jobs = jobs.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(skills__icontains=search) |
                Q(location__icontains=search) |
                Q(city__icontains=search) |
                Q(state__icontains=search) |
                Q(posted_by__full_name__icontains=search) |
                Q(posted_by__username__icontains=search) |
                Q(
                    posted_by__organization_profile__organization_name__icontains=search
                )
            )

        # Category filter.
        category = request.query_params.get("category", "").strip()

        if category:
            if category.isdigit():
                jobs = jobs.filter(categories__id=int(category))
            else:
                jobs = jobs.filter(
                    categories__name__icontains=category
                )

        # Job type filter.
        job_type = request.query_params.get("job_type", "").strip()

        if job_type:
            jobs = jobs.filter(job_type=job_type)

        # Experience filter.
        experience = request.query_params.get("experience", "").strip()

        if experience:
            jobs = jobs.filter(experience__icontains=experience)

        # Location filter.
        location = request.query_params.get("location", "").strip()

        if location:
            jobs = jobs.filter(
                Q(location__icontains=location) |
                Q(city__icontains=location) |
                Q(state__icontains=location) |
                Q(pincode__icontains=location)
            )

        # Verification filter.
        verification = request.query_params.get(
            "verification", ""
        ).strip()

        if verification in ["pending", "verified"]:
            jobs = jobs.filter(
                verification_status=verification
            )

        # Sorting.
        sort = request.query_params.get("sort", "newest").strip()

        if sort == "deadline":
            jobs = jobs.order_by("deadline", "-created_at")
        elif sort == "oldest":
            jobs = jobs.order_by("created_at")
        else:
            jobs = jobs.order_by("-created_at")

        # Avoid duplicate jobs when multiple categories match.
        jobs = jobs.distinct()

        serializer = JobPostingSerializer(
            jobs,
            many=True,
            context={"request": request}
        )

        return Response({
            "message": "Jobs retrieved successfully.",
            "count": jobs.count(),
            "jobs": serializer.data
        })
