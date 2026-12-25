
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import Job
from .job_serializers import JobPostingSerializer


class MyJobPostingView(APIView):
    permission_classes = [IsAuthenticated]

    def check_role(self, request):
        return request.user.role in [
            "individual",
            "organization",
        ]

    def get_queryset(self, request):
        return (
            Job.objects
            .filter(posted_by=request.user)
            .prefetch_related("categories")
            .order_by("-created_at")
        )

    # ======================================
    # GET: VIEW OWN JOBS
    # POST: CREATE A JOB
    # ======================================

    def get(self, request):
        if not self.check_role(request):
            return Response(
                {"message": "Only individual and organization accounts can access this page."},
                status=status.HTTP_403_FORBIDDEN,
            )

        jobs = self.get_queryset(request)

        serializer = JobPostingSerializer(
            jobs,
            many=True,
            context={"request": request},
        )

        return Response({
            "message": "Your job postings retrieved successfully.",
            "count": jobs.count(),
            "jobs": serializer.data,
        })

    def post(self, request):
        if not self.check_role(request):
            return Response(
                {"message": "Only individual and organization accounts can post jobs."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = JobPostingSerializer(
            data=request.data,
            context={"request": request},
        )

        if serializer.is_valid():
            # Individual jobs always require admin review.
            # Verified organizations can publish verified jobs.
            verification_status = "pending"

            if (
                request.user.role == "organization"
                and request.user.verification_status == "verified"
            ):
                verification_status = "verified"

            job = serializer.save(
                posted_by=request.user,
                verification_status=verification_status,
            )

            return Response(
                {
                    "message": "Job posted successfully.",
                    "job": JobPostingSerializer(
                        job,
                        context={"request": request},
                    ).data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )


class MyJobPostingDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def check_role(self, request):
        return request.user.role in [
            "individual",
            "organization",
        ]

    def get_job(self, request, job_id):
        return get_object_or_404(
            Job.objects
            .filter(posted_by=request.user)
            .prefetch_related("categories"),
            id=job_id,
        )

    # ======================================
    # GET: VIEW ONE OWN JOB
    # ======================================

    def get(self, request, job_id):
        if not self.check_role(request):
            return Response(
                {"message": "Access denied."},
                status=status.HTTP_403_FORBIDDEN,
            )

        job = self.get_job(request, job_id)

        serializer = JobPostingSerializer(
            job,
            context={"request": request},
        )

        return Response({
            "job": serializer.data,
        })

    # ======================================
    # PATCH: UPDATE OWN JOB
    # ======================================

    def patch(self, request, job_id):
        if not self.check_role(request):
            return Response(
                {"message": "Access denied."},
                status=status.HTTP_403_FORBIDDEN,
            )

        job = self.get_job(request, job_id)

        serializer = JobPostingSerializer(
            job,
            data=request.data,
            partial=True,
            context={"request": request},
        )

        if serializer.is_valid():
            serializer.save()

            return Response({
                "message": "Job updated successfully.",
                "job": JobPostingSerializer(
                    job,
                    context={"request": request},
                ).data,
            })

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    # ======================================
    # DELETE: DELETE OWN JOB
    # ======================================

    def delete(self, request, job_id):
        if not self.check_role(request):
            return Response(
                {"message": "Access denied."},
                status=status.HTTP_403_FORBIDDEN,
            )

        job = self.get_job(request, job_id)
        job.delete()

        return Response({
            "message": "Job deleted successfully.",
        })
