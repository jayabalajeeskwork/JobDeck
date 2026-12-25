
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import Job, SavedJob
from .job_serializers import JobPostingSerializer


class SavedJobsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role not in ["individual", "organization"]:
            return Response(
                {"message": "You are not allowed to view saved jobs."},
                status=status.HTTP_403_FORBIDDEN
            )

        saved_items = (
            SavedJob.objects
            .filter(user=request.user)
            .select_related("job", "job__posted_by")
            .prefetch_related("job__categories")
            .order_by("-saved_at")
        )

        jobs = [item.job for item in saved_items]

        serializer = JobPostingSerializer(
            jobs,
            many=True,
            context={"request": request}
        )

        return Response({
            "message": "Saved jobs retrieved successfully.",
            "count": saved_items.count(),
            "jobs": serializer.data
        })


class SavedJobDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def check_role(self, request):
        return request.user.role in ["individual", "organization"]

    def post(self, request, job_id):
        if not self.check_role(request):
            return Response(
                {"message": "You are not allowed to save jobs."},
                status=status.HTTP_403_FORBIDDEN
            )

        job = get_object_or_404(
            Job,
            id=job_id,
            is_active=True,
            deadline__gte=timezone.localdate(),
            verification_status__in=["pending", "verified"]
        )

        saved_job, created = SavedJob.objects.get_or_create(
            user=request.user,
            job=job
        )

        if not created:
            return Response({
                "message": "This job is already in your saved jobs.",
                "saved": True
            }, status=status.HTTP_200_OK)

        return Response({
            "message": "Job saved successfully.",
            "saved": True,
            "saved_job_id": saved_job.id
        }, status=status.HTTP_201_CREATED)

    def delete(self, request, job_id):
        if not self.check_role(request):
            return Response(
                {"message": "You are not allowed to modify saved jobs."},
                status=status.HTTP_403_FORBIDDEN
            )

        saved_job = get_object_or_404(
            SavedJob,
            user=request.user,
            job_id=job_id
        )

        saved_job.delete()

        return Response({
            "message": "Job removed from saved jobs successfully.",
            "saved": False
        }, status=status.HTTP_200_OK)
